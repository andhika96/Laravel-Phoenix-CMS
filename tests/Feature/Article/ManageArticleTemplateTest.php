<?php

namespace Tests\Feature\Article;

use App\Models\Article\ArticleTemplateSetting;
use App\Models\Awesome_Admin\Account;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ManageArticleTemplateTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
        ]);
        DB::purge('sqlite');
        DB::setDefaultConnection('sqlite');

        Schema::create('accounts', function (Blueprint $table): void {
            $table->id();
            $table->string('email')->nullable();
            $table->string('username')->nullable();
            $table->string('fullname')->nullable();
            $table->string('password')->nullable();
            $table->tinyInteger('status')->default(2);
            $table->timestamps();
        });
        Schema::create('language', function (Blueprint $table): void {
            $table->id();
            $table->string('lang', 12);
            $table->string('lang_from', 255);
            $table->string('lang_to', 255);
        });

        $migration = require database_path('migrations/2026_08_24_000007_create_article_template_settings_table.php');
        $migration->up();
        (require database_path('migrations/2026_08_25_000009_add_template_options_to_article_template_settings_table.php'))->up();
    }

    public function test_administrator_can_save_only_allowlisted_global_article_templates(): void
    {
        $admin = Account::create(['email' => 'article-template-admin@example.test', 'username' => 'article-template-admin', 'fullname' => 'Article Template Admin']);

        $this->withoutMiddleware()->actingAs($admin, 'web')->postJson(route('cms.core.manage_article.templates.update'), [
            'archive_template' => 'featured-blog',
            'detail_template' => 'focused-reader',
            'archive_per_page' => 18,
            'archive_template_options' => [
                'featured-blog' => [
                    'toolbar' => ['search' => ['enabled' => true, 'position' => 'center']],
                    'grid' => ['desktop' => 4, 'tablet' => 3, 'mobile' => 2],
                ],
            ],
            'detail_template_options' => [
                'focused-reader' => [
                    'header' => ['description' => ['enabled' => true, 'mode' => 'custom', 'text' => 'Feature copy']],
                ],
            ],
        ])->assertOk()->assertJsonPath('success', true);

        $settings = ArticleTemplateSetting::current();
        $this->assertSame('featured-blog', $settings->archive_template);
        $this->assertSame('focused-reader', $settings->detail_template);
        $this->assertSame(18, $settings->archive_per_page);
        $this->assertSame($admin->id, $settings->updated_by);
        $this->assertSame('center', data_get($settings->archive_template_options, 'featured-blog.toolbar.search.position'));
        $this->assertSame(4, data_get($settings->archive_template_options, 'featured-blog.grid.desktop'));
        $this->assertSame('custom', data_get($settings->detail_template_options, 'focused-reader.header.description.mode'));
        $this->assertSame('Feature copy', data_get($settings->detail_template_options, 'focused-reader.header.description.text'));

        $this->withoutMiddleware()->actingAs($admin, 'web')->postJson(route('cms.core.manage_article.templates.update'), [
            'archive_template' => '../../unsafe-view',
            'detail_template' => 'focused-reader',
            'archive_per_page' => 12,
        ])->assertStatus(422);

        $this->postJson(route('cms.core.manage_article.templates.update'), [
            'archive_template' => 'mosaic-magazine',
            'detail_template' => 'editorial-feature',
            'archive_per_page' => 12,
        ])->assertUnprocessable()->assertJsonValidationErrors(['archive_template', 'detail_template']);
    }

    public function test_administrator_save_persists_only_normalized_structured_style_options(): void
    {
        $admin = Account::create(['email' => 'article-template-style-admin@example.test', 'username' => 'article-template-style-admin', 'fullname' => 'Article Template Style Admin']);

        $this->withoutMiddleware()->actingAs($admin, 'web')->postJson(route('cms.core.manage_article.templates.update'), [
            'archive_template' => 'blog-news',
            'detail_template' => 'focused-reader',
            'archive_per_page' => 12,
            'archive_template_options' => [
                'blog-news' => [
                    'thumbnail' => [
                        'mode' => 'asset',
                        'fit' => 'contain',
                        'background_color' => 'rgba(12, 34, 56, 0.5)',
                        'frame' => ['enabled' => true, 'border_color' => '#123456', 'border_width' => '2pt', 'radius' => '8%'],
                    ],
                    'pagination' => [
                        'show_total' => false,
                        'position' => 'center',
                        'frame' => ['enabled' => false, 'border_width' => '20%'],
                        'padding' => ['enabled' => true, 'desktop' => ['top' => '1.25rem', 'right' => '8px', 'bottom' => '4%', 'left' => '12pt']],
                    ],
                    'article_title' => ['tag' => 'h2'],
                    'shell' => ['frame' => ['enabled' => true, 'border_width' => '1em', 'radius' => '1.5rem', 'background_color' => 'hsl(210, 40%, 50%)']],
                    'custom_css' => 'body{display:none}',
                ],
            ],
            'detail_template_options' => [
                'focused-reader' => [
                    'shell' => ['padding' => ['enabled' => true, 'mobile' => ['top' => '1rem', 'right' => '2%', 'bottom' => '4pt', 'left' => '8px']]],
                ],
            ],
        ])->assertOk()->assertJsonPath('success', true);

        $settings = ArticleTemplateSetting::current();
        $archive = data_get($settings->archive_template_options, 'blog-news');
        $detail = data_get($settings->detail_template_options, 'focused-reader');

        $this->assertSame('asset', data_get($archive, 'thumbnail.mode'));
        $this->assertSame('contain', data_get($archive, 'thumbnail.fit'));
        $this->assertSame('rgba(12, 34, 56, 0.5)', data_get($archive, 'thumbnail.background_color'));
        $this->assertSame('2pt', data_get($archive, 'thumbnail.frame.border_width'));
        $this->assertFalse(data_get($archive, 'pagination.show_total'));
        $this->assertSame('center', data_get($archive, 'pagination.position'));
        $this->assertSame('1px', data_get($archive, 'pagination.frame.border_width'));
        $this->assertSame('1.25rem', data_get($archive, 'pagination.padding.desktop.top'));
        $this->assertSame('h2', data_get($archive, 'article_title.tag'));
        $this->assertSame('hsl(210, 40%, 50%)', data_get($archive, 'shell.frame.background_color'));
        $this->assertNull(data_get($archive, 'custom_css'));
        $this->assertSame('1rem', data_get($detail, 'shell.padding.mobile.top'));
        $this->assertSame('2%', data_get($detail, 'shell.padding.mobile.right'));
    }

    public function test_administrator_save_persists_normalized_featured_blog_options(): void
    {
        $admin = Account::create(['email' => 'featured-blog-options-admin@example.test', 'username' => 'featured-blog-options-admin', 'fullname' => 'Featured Blog Options Admin']);

        $this->withoutMiddleware()->actingAs($admin, 'web')->postJson(route('cms.core.manage_article.templates.update'), [
            'archive_template' => 'featured-blog',
            'detail_template' => 'focused-reader',
            'archive_per_page' => 12,
            'archive_template_options' => [
                'featured-blog' => [
                    'thumbnail' => ['height' => '12.5rem'],
                    'editorial_journal' => [
                        'lead_grid' => ['divider' => ['enabled' => false], 'spacing' => ['without_divider' => '3rem']],
                        'thumbnail' => ['edge_to_edge' => true],
                        'card' => [
                            'border' => ['enabled' => false, 'type' => 'dashed', 'width' => '2px', 'color' => '#123456', 'radius' => '8px'],
                            'background' => ['type' => 'image', 'image' => '/userfiles/articles/editorial-bg.jpg'],
                            'height' => ['mode' => 'fixed', 'desktop' => '22rem', 'tablet' => '20rem', 'mobile' => '18rem'],
                        ],
                        'read_more' => ['enabled' => true, 'position' => 'center', 'icon' => 'fas fa-chevron-right'],
                    ],
                ],
            ],
        ])->assertOk()->assertJsonPath('success', true);

        $journal = data_get(ArticleTemplateSetting::current()->archive_template_options, 'featured-blog.editorial_journal');

        $this->assertFalse(data_get($journal, 'lead_grid.divider.enabled'));
        $this->assertSame('3rem', data_get($journal, 'lead_grid.spacing.without_divider'));
        $this->assertTrue(data_get($journal, 'thumbnail.edge_to_edge'));
        $this->assertFalse(data_get($journal, 'card.border.enabled'));
        $this->assertSame('dashed', data_get($journal, 'card.border.type'));
        $this->assertSame('/userfiles/articles/editorial-bg.jpg', data_get($journal, 'card.background.image'));
        $this->assertSame('fixed', data_get($journal, 'card.height.mode'));
        $this->assertSame('20rem', data_get($journal, 'card.height.tablet'));
        $this->assertTrue(data_get($journal, 'read_more.enabled'));
        $this->assertSame('center', data_get($journal, 'read_more.position'));
        $this->assertSame('fas fa-chevron-right', data_get($journal, 'read_more.icon'));
    }

    public function test_detail_only_save_keeps_the_current_archive_selection_and_options(): void
    {
        $admin = Account::create(['email' => 'article-editor@example.test', 'username' => 'article-editor', 'fullname' => 'Article Editor']);
        $archiveOptions = ['featured-blog' => ['grid' => ['desktop' => 4]]];
        ArticleTemplateSetting::current()->update([
            'archive_template' => 'featured-blog',
            'archive_per_page' => 24,
            'archive_template_options' => $archiveOptions,
        ]);

        $this->withoutMiddleware()->actingAs($admin, 'web')
            ->postJson(route('cms.core.manage_article.templates.update', ['detail_only' => 1]), [
                'archive_template' => 'blog-news',
                'archive_per_page' => 12,
                'archive_template_options' => ['blog-news' => ['grid' => ['desktop' => 2]]],
                'detail_template' => 'focused-reader',
                'detail_template_options' => ['focused-reader' => ['focused_reader' => ['cover_width_mode' => 'reading']]],
            ])
            ->assertOk()
            ->assertJsonPath('data.detail_template_options.focused-reader.focused_reader.cover_width_mode', 'reading');

        $settings = ArticleTemplateSetting::current();
        $this->assertSame('featured-blog', $settings->archive_template);
        $this->assertSame(24, $settings->archive_per_page);
        $this->assertSame($archiveOptions, $settings->archive_template_options);
    }

}
