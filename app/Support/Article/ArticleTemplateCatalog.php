<?php

namespace App\Support\Article;

final class ArticleTemplateCatalog
{
    private const ARCHIVE = [
        'minimal-reading-list' => [
            'label' => 'Minimal Reading List',
            'description' => 'Focused rows for calm, long-form discovery.',
            'eyebrow' => 'Journal',
            'header_description' => 'Thoughtful reads on design, technology, and the web.',
            'best_for' => 'Long-form reading',
            'view' => 'article.templates.archive.minimal-reading-list',
            'preview_image' => 'assets/images/article/template-previews/minimal-reading-list.svg',
        ],
        'featured-blog' => [
            'label' => 'Featured Blog',
            'description' => 'Lead with a split photo and headline, then a gallery of recent stories.',
            'eyebrow' => 'Journal',
            'header_title' => 'Recent articles',
            'header_description' => '',
            'best_for' => 'Featured stories',
            'view' => 'article.templates.archive.featured-blog',
            'preview_image' => 'assets/images/article/template-previews/featured-blog.svg',
        ],
        'blog-news' => [
            'label' => 'Blog & News',
            'description' => 'A centered introduction, topic filters, and equal-size article cards.',
            'eyebrow' => '',
            'header_description' => 'Explore the latest news, insights, and stories.',
            'best_for' => 'News and updates',
            'view' => 'article.templates.archive.blog-news',
            'preview_image' => 'assets/images/article/template-previews/blog-news.svg',
        ],
    ];

    private const DETAIL = [
        'focused-reader' => [
            'label' => 'Focused Reader',
            'description' => 'Clean long-form reading without distractions.',
            'best_for' => 'Quiet reading',
            'view' => 'article.templates.detail.focused-reader',
            'preview_image' => 'assets/images/article/template-previews/focused-reader.svg',
        ],
    ];

    public function archive(): array
    {
        return self::ARCHIVE;
    }

    public function detail(): array
    {
        return self::DETAIL;
    }

    public function templates(string $surface): array
    {
        return $surface === 'detail' ? self::DETAIL : self::ARCHIVE;
    }

    public function defaultSettings(): array
    {
        return [
            'archive_template' => 'minimal-reading-list',
            'detail_template' => 'focused-reader',
            'archive_per_page' => 12,
        ];
    }

    public function isAllowed(string $surface, string $key): bool
    {
        return array_key_exists($key, $this->templates($surface));
    }

    public function view(string $surface, string $key): string
    {
        $templates = $this->templates($surface);

        return $templates[$key]['view'] ?? $templates[array_key_first($templates)]['view'];
    }
}
