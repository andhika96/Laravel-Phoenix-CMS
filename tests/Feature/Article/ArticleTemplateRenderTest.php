<?php

namespace Tests\Feature\Article;

use App\Models\Article\Article;
use App\Support\Article\ArticleTemplateCatalog;
use App\Support\Article\ArticleTemplateOptions;
use Illuminate\Pagination\LengthAwarePaginator;
use Tests\CmsDatabaseTestCase;

class ArticleTemplateRenderTest extends CmsDatabaseTestCase
{
    public function test_every_registered_article_template_has_a_blade_view(): void
    {
        $catalog = app(ArticleTemplateCatalog::class);

        foreach ([$catalog->archive(), $catalog->detail()] as $templates) {
            foreach ($templates as $template) {
                $this->assertTrue(view()->exists($template['view']), $template['view'].' must exist');
            }
        }
    }

    public function test_archive_templates_use_accessible_article_links_and_numbered_pagination_contract(): void
    {
        foreach ([
            'minimal-reading-list',
            'featured-blog',
            'blog-news',
        ] as $key) {
            $source = file_get_contents(resource_path('views/article/templates/archive/'.$key.'.blade.php'));

            $this->assertStringContainsString("route('cms.core.article.detail'", $source);
            $this->assertStringContainsString("article.templates.partials.pagination", $source);
            $this->assertStringContainsString('article-image-placeholder.svg', $source);
            $this->assertStringContainsString('article-excerpt-clamp', $source);
            $this->assertStringContainsString('article.templates.partials.media-link', $source);
            $this->assertStringContainsString('article.templates.partials.archive-title', $source);
            $this->assertStringContainsString('article.templates.partials.template-shell-attributes', $source);
            $this->assertStringNotContainsString('<h4 class="article-title-clamp">', $source);
        }

        $sharedMedia = file_get_contents(resource_path('views/article/templates/partials/media-link.blade.php'));
        $this->assertStringContainsString('article-media-frame', $sharedMedia);
        $this->assertStringContainsString('article-background-media', $sharedMedia);

        foreach ([
            'focused-reader',
        ] as $key) {
            $source = file_get_contents(resource_path('views/article/templates/detail/'.$key.'.blade.php'));

            $this->assertStringContainsString('article-image-placeholder.svg', $source);
            $this->assertStringContainsString('article.templates.partials.detail-navigation', $source);
            $this->assertStringContainsString('article-detail__header', $source);
            $this->assertStringContainsString('article.templates.partials.template-shell-attributes', $source);
        }

        $pagination = file_get_contents(resource_path('views/article/templates/partials/pagination.blade.php'));
        $this->assertStringContainsString('aria-label="{{ t(\'Article pagination\') }}"', $pagination);
        $this->assertStringContainsString("aria-current=\"page\"", $pagination);
    }

    public function test_featured_blog_renders_a_placeholder_when_an_article_has_no_thumbnail(): void
    {
        $article = new Article([
            'uri' => 'featured-blog-test',
            'title' => 'Featured Blog Test',
            'content' => '<p>Preview content</p>',
        ]);
        $article->setRelation('category', null);
        $article->created_at = now();
        $articles = new LengthAwarePaginator([$article], 1, 12, 1, [
            'path' => route('cms.core.article'),
        ]);

        $html = view('article.templates.archive.featured-blog', [
            'articles' => $articles,
            'templateSettings' => null,
        ])->render();

        $this->assertStringContainsString('Recent articles', $html);
        $this->assertStringContainsString('article-image-placeholder.svg', $html);
        $this->assertStringContainsString('featured-blog-test', $html);
    }

    public function test_every_archive_renderer_places_stable_vue_slots_inside_the_shell_before_server_pagination(): void
    {
        $article = new Article([
            'uri' => 'archive-footer-slot-test',
            'title' => 'Archive Footer Slot Test',
            'content' => '<p>Preview content</p>',
        ]);
        $article->setRelation('category', null);
        $article->created_at = now();
        $articles = new LengthAwarePaginator([$article], 24, 12, 1, [
            'path' => route('cms.core.article'),
        ]);

        foreach (app(ArticleTemplateCatalog::class)->archive() as $key => $template) {
            $html = view($template['view'], [
                'articles' => $articles,
                'templateSettings' => null,
                'templateOptions' => [],
                'articleCategories' => collect(),
            ])->render();

            $shell = strpos($html, 'article-shell');
            $stateSlot = strpos($html, 'data-article-vue-list-state-slot');
            $listContent = strpos($html, 'data-article-vue-list-content');
            $controlSlot = strpos($html, 'data-article-vue-control-slot');
            $pagination = strpos($html, 'article-pagination--ssr');

            $this->assertNotFalse($shell, $key.' must render an article shell');
            $this->assertNotFalse($stateSlot, $key.' must render a stable Vue loading slot');
            $this->assertNotFalse($listContent, $key.' must render the Vue list content wrapper');
            $this->assertNotFalse($controlSlot, $key.' must render a stable Vue pagination slot');
            $this->assertNotFalse($pagination, $key.' must render SSR pagination fallback');
            $this->assertGreaterThan($shell, $stateSlot, $key.' loading slot must stay inside its article shell');
            $this->assertGreaterThan($stateSlot, $listContent, $key.' list content must follow the loading slot');
            $this->assertGreaterThan($listContent, $controlSlot, $key.' pagination slot must follow the list content');
            $this->assertGreaterThan($controlSlot, $pagination, $key.' SSR pagination must remain after the Vue pagination slot');
        }
    }

    public function test_blog_news_renders_category_links_and_configurable_card_metadata(): void
    {
        $article = new Article(['uri' => 'news-example', 'title' => 'News Example', 'content' => '<p>News excerpt</p>']);
        $article->setRelation('category', null);
        $articles = new LengthAwarePaginator([$article], 1, 12);
        $articleCategories = collect([(object) ['id' => 12, 'name' => 'Updates']]);
        $templateOptions = ['balanced_grid' => ['show_excerpt' => false, 'latest_title' => 'Newsroom']];

        $html = view('article.templates.archive.blog-news', compact('articles', 'articleCategories', 'templateOptions'))->render();

        $this->assertStringContainsString('article-topic-filters', $html);
        $this->assertStringContainsString('data-category-id="12"', $html);
        $this->assertStringContainsString('Newsroom', $html);
        $this->assertStringNotContainsString('News excerpt', $html);
    }

    public function test_public_pagination_uses_the_cms_visual_contract_with_result_context(): void
    {
        $articles = new LengthAwarePaginator(range(1, 12), 96, 12, 5, [
            'path' => route('cms.core.article'),
        ]);

        $html = view('article.templates.partials.pagination', ['articles' => $articles])->render();

        $this->assertStringContainsString('article-pagination__summary', $html);
        $this->assertStringContainsString('Showing 49–60 of 96', $html);
        $this->assertStringContainsString('ph-pagination', $html);
        $this->assertStringContainsString('aria-label="First page"', $html);
        $this->assertStringContainsString('aria-label="Last page"', $html);
        $this->assertStringContainsString('data-article-pagination-link', $html);
    }

    public function test_pagination_model_visual_overrides_and_fontawesome_arrows_reach_ssr_markup(): void
    {
        $articles = new LengthAwarePaginator(range(1, 12), 96, 12, 5, [
            'path' => route('cms.core.article'),
        ]);
        $options = app(ArticleTemplateOptions::class)->archive('minimal-reading-list', [
            'pagination' => [
                'type' => 'soft',
                'item_radius' => '1rem',
                'item_gap' => '10px',
                'item_active_background_color' => '#16a579',
                'item_active_text_color' => '#ffffff',
                'previous_icon' => 'fas fa-angle-left',
                'next_icon' => 'fas fa-arrow-right',
            ],
        ]);

        $html = view('article.templates.partials.pagination', [
            'articles' => $articles,
            'templateOptions' => $options,
        ])->render();

        $this->assertStringContainsString('article-pagination--model-soft', $html);
        $this->assertStringContainsString('--article-pagination-item-radius:1rem', $html);
        $this->assertStringContainsString('--article-pagination-item-gap:10px', $html);
        $this->assertStringContainsString('--article-pagination-item-active-background:#16a579', $html);
        $this->assertStringContainsString('fas fa-angle-left', $html);
        $this->assertStringContainsString('fas fa-arrow-right', $html);
    }

    public function test_shared_archive_fragments_render_safe_heading_media_and_shell_variables(): void
    {
        $article = new Article([
            'uri' => 'styled-article',
            'title' => 'Styled Article',
            'content' => '<p>Preview content</p>',
        ]);
        $options = app(ArticleTemplateOptions::class)->archive('minimal-reading-list', [
            'article_title' => ['tag' => 'h2'],
            'thumbnail' => [
                'mode' => 'asset',
                'fit' => 'contain',
                'frame' => ['enabled' => true, 'border_width' => '2px', 'radius' => '8px'],
            ],
            'shell' => [
                'padding' => ['enabled' => true, 'desktop' => ['top' => '2rem', 'right' => '1rem', 'bottom' => '2rem', 'left' => '1rem']],
                'frame' => ['enabled' => true, 'border_width' => '1px', 'radius' => '12px'],
            ],
        ]);

        $title = view('article.templates.partials.archive-title', compact('article', 'options'))->render();
        $media = view('article.templates.partials.media-link', [
            'href' => route('cms.core.article.detail', $article->uri),
            'class' => 'article-reading-list__media',
            'mediaUrl' => asset('assets/images/article/article-image-placeholder.svg'),
            'title' => $article->title,
            'templateOptions' => $options,
        ])->render();
        $shell = view('article.templates.partials.template-shell-attributes', ['templateOptions' => $options])->render();

        $this->assertStringContainsString('<h2 class="article-title-clamp">', $title);
        $this->assertStringContainsString('article-asset-media', $media);
        $this->assertStringContainsString('article-thumbnail-frame--custom', $media);
        $this->assertStringContainsString('data-article-shell-padding="true"', $shell);
        $this->assertStringContainsString('--article-shell-padding-desktop-top:2rem', $shell);
        $this->assertStringContainsString('data-article-shell-frame="true"', $shell);
    }

    public function test_thumbnail_modes_render_distinct_background_and_asset_markup_with_background_height(): void
    {
        $normalizer = app(ArticleTemplateOptions::class);
        $mediaArguments = [
            'href' => route('cms.core.article.detail', 'thumbnail-mode-test'),
            'class' => 'article-reading-list__media',
            'mediaUrl' => asset('assets/images/article/article-image-placeholder.svg'),
            'title' => 'Thumbnail mode test',
        ];

        $backgroundOptions = $normalizer->archive('minimal-reading-list', [
            'thumbnail' => ['mode' => 'background', 'fit' => 'contain', 'height' => '12rem'],
        ]);
        $background = view('article.templates.partials.media-link', $mediaArguments + [
            'templateOptions' => $backgroundOptions,
        ])->render();

        $assetOptions = $normalizer->archive('minimal-reading-list', [
            'thumbnail' => ['mode' => 'asset', 'fit' => 'contain', 'height' => '12rem'],
        ]);
        $asset = view('article.templates.partials.media-link', $mediaArguments + [
            'templateOptions' => $assetOptions,
        ])->render();

        $this->assertStringContainsString('article-background-media', $background);
        $this->assertStringContainsString('--article-media-image:url(', $background);
        $this->assertStringContainsString('--article-thumbnail-height:12rem', $background);
        $this->assertStringNotContainsString('<img', $background);
        $this->assertStringContainsString('article-asset-media', $asset);
        $this->assertStringContainsString('<img src=', $asset);
        $this->assertStringNotContainsString('article-background-media', $asset);
        $this->assertStringNotContainsString('--article-thumbnail-height:', $asset);
    }

    public function test_featured_blog_renders_template_specific_card_and_read_more_options(): void
    {
        $articles = collect(range(1, 4))->map(function (int $index): Article {
            $article = new Article([
                'uri' => 'featured-blog-'.$index,
                'title' => 'Featured Blog Article '.$index,
                'content' => '<p>Featured Blog preview content.</p>',
            ]);
            $article->setRelation('category', null);
            $article->created_at = now()->subDays($index);

            return $article;
        });
        $paginator = new LengthAwarePaginator($articles, 4, 12, 1, ['path' => route('cms.core.article')]);
        $options = app(ArticleTemplateOptions::class)->archive('featured-blog', [
            'thumbnail' => ['mode' => 'background'],
            'editorial_journal' => [
                'lead_grid' => [
                    'divider' => ['enabled' => false],
                    'spacing' => ['with_divider' => '1rem', 'without_divider' => '3rem'],
                ],
                'thumbnail' => ['edge_to_edge' => true],
                'card' => [
                    'border' => ['enabled' => true, 'type' => 'dotted', 'width' => '2px', 'color' => '#123456', 'radius' => '4px 8px 12px 16px'],
                    'background' => ['type' => 'image', 'color' => '#ffffff', 'image' => '/userfiles/articles/editorial-bg.jpg'],
                    'height' => ['mode' => 'fixed', 'desktop' => '22rem', 'tablet' => '20rem', 'mobile' => '18rem'],
                ],
                'read_more' => ['enabled' => true, 'position' => 'right', 'icon' => 'fas fa-angle-right'],
            ],
        ]);

        $html = view('article.templates.archive.featured-blog', [
            'articles' => $paginator,
            'templateOptions' => $options,
            'templateSettings' => null,
            'articleCategories' => collect(),
        ])->render();

        $this->assertStringContainsString('article-editorial-lead--without-divider', $html);
        $this->assertStringContainsString('article-editorial-grid--height-fixed', $html);
        $this->assertStringContainsString('--article-editorial-lead-grid-spacing:3rem', $html);
        $this->assertStringContainsString('article-editorial-card--thumbnail-edge', $html);
        $this->assertStringContainsString('article-editorial-card--border', $html);
        $this->assertStringContainsString('article-editorial-card__body', $html);
        $this->assertStringContainsString('--article-editorial-card-border-style:dotted', $html);
        $this->assertStringContainsString('--article-editorial-card-border-width:2px', $html);
        $this->assertStringContainsString('--article-editorial-card-border-color:#123456', $html);
        $this->assertStringContainsString('--article-editorial-card-border-radius:4px 8px 12px 16px', $html);
        $this->assertStringContainsString('article-editorial-card--background-image', $html);
        $this->assertStringContainsString('--article-editorial-card-background-image:url(', $html);
        $this->assertStringContainsString('--article-editorial-card-height-desktop:22rem', $html);
        $this->assertStringContainsString('--article-editorial-card-height-tablet:20rem', $html);
        $this->assertStringContainsString('--article-editorial-card-height-mobile:18rem', $html);
        $this->assertSame(4, substr_count($html, 'article-text-link article-editorial-read-more'));
        $this->assertSame(4, substr_count($html, 'fas fa-angle-right'));
        $this->assertStringContainsString('article-editorial-read-more--right', $html);
    }

    public function test_featured_blog_keeps_existing_featured_link_when_optional_read_more_is_disabled(): void
    {
        $article = new Article([
            'uri' => 'featured-blog-default-link',
            'title' => 'Featured Blog Default Link',
            'content' => '<p>Preview content</p>',
        ]);
        $article->setRelation('category', null);
        $article->created_at = now();
        $articles = new LengthAwarePaginator([$article], 1, 12, 1, ['path' => route('cms.core.article')]);
        $options = app(ArticleTemplateOptions::class)->archive('featured-blog');

        $html = view('article.templates.archive.featured-blog', [
            'articles' => $articles,
            'templateOptions' => $options,
            'templateSettings' => null,
            'articleCategories' => collect(),
        ])->render();

        $this->assertStringContainsString('Read article', $html);
        $this->assertStringNotContainsString('article-editorial-read-more', $html);
    }

    public function test_every_archive_and_detail_renderer_receives_normalized_structured_template_styles(): void
    {
        $article = new Article([
            'uri' => 'template-style-render-test',
            'title' => 'Template Style Render Test',
            'content' => '<p>Preview content</p><h2>Section</h2>',
        ]);
        $article->setRelation('category', null);
        $article->setRelation('author', null);
        $article->created_at = now();
        $articles = new LengthAwarePaginator([$article], 24, 12, 1, ['path' => route('cms.core.article')]);
        $normalizer = app(ArticleTemplateOptions::class);

        foreach (app(ArticleTemplateCatalog::class)->archive() as $key => $template) {
            $options = $normalizer->archive($key, [
                'thumbnail' => ['mode' => 'asset', 'fit' => 'contain', 'frame' => ['enabled' => true]],
                'shell' => ['padding' => ['enabled' => true, 'desktop' => ['top' => '2rem', 'right' => '1rem', 'bottom' => '2rem', 'left' => '1rem']]],
            ]);
            $html = view($template['view'], compact('articles', 'options') + [
                'templateOptions' => $options,
                'templateSettings' => null,
                'articleCategories' => collect(),
            ])->render();

            $this->assertStringContainsString('data-article-shell-padding="true"', $html, $key.' must receive shell padding variables');
            $this->assertStringContainsString('--article-shell-padding-desktop-top:2rem', $html, $key.' must expose normalized shell variables');
            $this->assertStringContainsString('article-asset-media', $html, $key.' must use the shared asset thumbnail mode');
        }

        foreach (app(ArticleTemplateCatalog::class)->detail() as $key => $template) {
            $options = $normalizer->detail($key, [
                'shell' => ['frame' => ['enabled' => true, 'border_width' => '2pt', 'radius' => '1rem']],
            ]);
            $html = view($template['view'], [
                'article' => $article,
                'templateOptions' => $options,
                'templateSettings' => null,
                'previousArticle' => null,
                'nextArticle' => null,
            ])->render();

            $this->assertStringContainsString('data-article-shell-frame="true"', $html, $key.' must receive the detail shell frame');
            $this->assertStringContainsString('--article-shell-frame-border-width:2pt', $html, $key.' must expose normalized detail shell variables');
        }
    }
}
