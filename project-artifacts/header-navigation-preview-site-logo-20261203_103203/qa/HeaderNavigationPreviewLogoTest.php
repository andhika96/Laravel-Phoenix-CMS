<?php

use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Site_Config;
use App\Support\FrontendHeaderNavigationConfigNormalizer;
use Dom\HTMLDocument;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\CmsDatabaseTestCase;

final class HeaderNavigationPreviewLogoTest extends CmsDatabaseTestCase
{
    public static function branding(): array
    {
        return [
            'custom logo takes precedence over legacy icon' => ['preview-wordmark.png', 'preview-icon.png'],
            'legacy icon without a custom logo' => [null, 'preview-icon.png'],
            'default artwork without uploads' => [null, null],
        ];
    }

    #[DataProvider('branding')]
    public function test_preview_uses_saved_site_branding(?string $wordmark, ?string $icon): void
    {
        $siteName = 'Phoenix Preview QA';
        Site_Config::findOrFail(1)->update([
            'site_name' => $siteName,
            'site_brand_logo' => $wordmark,
            'site_logo' => $icon,
        ]);
        $this->actingAs(Account::findOrFail(1));

        $filename = $wordmark ?? $icon;
        $source = $filename === null
            ? asset('assets/logos/laraphoenix_onlybird_colored_2.png')
            : route('cms.admin.awesome_admin.config.logo', ['fileName' => $filename]);

        foreach ([
            $this->get(route('cms.admin.awesome_admin.header_navigation.preview_page')),
            $this->postJson(route('cms.admin.awesome_admin.header_navigation.preview_header'), [
                'is_active' => true,
                'config_json' => FrontendHeaderNavigationConfigNormalizer::defaultConfig(),
            ]),
        ] as $response) {
            $response->assertOk();
            $document = HTMLDocument::createFromString($response->getContent(), LIBXML_NOERROR);
            $brand = $document->querySelector('header .ph-fe-brand');
            $this->assertNotNull($brand);
            $image = $brand->querySelector('img');
            $this->assertSame($source, $image?->getAttribute('src'));
            $this->assertSame($wordmark === null ? $siteName : '', trim($brand->textContent));
            $this->assertSame($wordmark === null ? '' : $siteName, $image->getAttribute('alt'));
        }
    }
}
