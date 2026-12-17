@php
    $templateOptions = app(\App\Support\Article\ArticleTemplateOptions::class)->archive('blog-news', $templateOptions ?? []);
    $cards = $templateOptions['balanced_grid'];
    $grid = $templateOptions['grid'];
    $style = '--balanced-card-padding:'.$cards['card_padding'].';--balanced-card-radius:'.$cards['card_radius'].';--balanced-excerpt-lines:'.$cards['excerpt_lines'].';';
    foreach (['desktop', 'tablet', 'mobile'] as $device) {
        $style .= '--story-gap-'.$device.':'.$cards['gap'][$device].';';
    }
    $metadata = ['date' => $cards['show_date'], 'author' => $cards['show_author'], 'reading_time' => $cards['show_reading_time']];
@endphp
<section class="article-page article-page--blog-news" data-card-style="{{ $cards['card_style'] }}" data-card-align="{{ $cards['text_align'] }}" style="{{ $style }}">
    <div class="article-shell" @include('article.templates.partials.template-shell-attributes', ['templateOptions' => $templateOptions])>
        @include('article.templates.partials.archive-header', ['templateKey' => 'blog-news', 'defaultEyebrow' => '', 'defaultTitle' => t('Blog & News'), 'defaultDescription' => t('Explore the latest news, insights, and stories.')])
        <div class="article-vue-list-state-slot" data-article-vue-list-state-slot></div>
        <div data-article-vue-list-content>
            @if ($cards['latest_title'] !== '' && $articles->isNotEmpty())
                <h2 class="article-blog-section-title">{{ t($cards['latest_title']) }}</h2>
            @endif
            <div class="article-card-grid" style="--article-template-grid-desktop:{{ $grid['desktop'] }};--article-template-grid-tablet:{{ $grid['tablet'] }};--article-template-grid-mobile:{{ $grid['mobile'] }};">
                @forelse ($articles as $article)
                    @php($thumbnailUrl = $article->thumb_s && Storage::disk('public')->exists($article->thumb_s) ? Storage::url($article->thumb_s) : asset('assets/images/article/article-image-placeholder.svg'))
                    <article class="article-card">
                        @include('article.templates.partials.media-link', ['href' => route('cms.core.article.detail', $article->uri), 'class' => 'article-card__media', 'mediaUrl' => $thumbnailUrl, 'title' => $article->title])
                        <div class="article-card__body">
                            @if ($cards['show_category'])<span class="article-chip">{{ $article->category?->name ?? t('Uncategorized') }}</span>@endif
                            @include('article.templates.partials.archive-title')
                            @if ($cards['show_excerpt'])<p class="article-excerpt-clamp">{{ \Illuminate\Support\Str::limit(trim(strip_tags((string) $article->content)), 300) }}</p>@endif
                            @include('article.templates.partials.archive-meta', ['metadata' => $metadata])
                            @if ($cards['show_read_more'])<a class="article-text-link" href="{{ route('cms.core.article.detail', $article->uri) }}">{{ t('Read article') }} <i class="fas fa-arrow-right" aria-hidden="true"></i><span class="visually-hidden">: {{ $article->title }}</span></a>@endif
                        </div>
                    </article>
                @empty
                    <p class="article-empty">{{ t('No articles found') }}</p>
                @endforelse
            </div>
        </div>
        <div class="article-vue-control-slot" data-article-vue-control-slot></div>
        @include('article.templates.partials.pagination', ['articles' => $articles])
    </div>
</section>
