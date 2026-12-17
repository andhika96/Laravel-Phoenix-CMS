@php
    $templateOptions = app(\App\Support\Article\ArticleTemplateOptions::class)->archive('featured-blog', $templateOptions ?? []);
    $featured = $templateOptions['editorial_journal'];
    $display = $templateOptions['display'];
    $leadOptions = $featured['lead'];
    $divider = $featured['lead_grid']['divider']['enabled'];
    $spacing = $featured['lead_grid']['spacing'][$divider ? 'with_divider' : 'without_divider'];
    $filters = $articleFilters ?? request();
    $lead = $leadOptions['enabled'] && !$filters->anyFilled(['search', 'category', 'tag']) ? $articles->first() : null;
    $support = $templateOptions['mosaic_magazine'];
    $grid = $templateOptions['grid'];
    $supportCount = $lead ? $support['supporting_count'] : 0;
    $offset = $lead ? 1 : 0;
    $groups = [
        'supporting' => [$articles->slice($offset, $supportCount), $support['match_grid'] ? $grid : $support['columns']],
        'regular' => [$articles->slice($offset + $supportCount), $grid],
    ];
    $leadStyle = '';
    $cardStyle = '--article-editorial-card-border-style:'.$featured['card']['border']['type'].';';
    $cardStyle .= '--article-editorial-card-border-width:'.$featured['card']['border']['width'].';';
    $cardStyle .= '--article-editorial-card-border-color:'.$featured['card']['border']['color'].';';
    $cardStyle .= '--article-editorial-card-border-radius:'.$featured['card']['border']['radius'].';';
    $cardStyle .= '--article-editorial-card-background-color:'.$featured['card']['background']['color'].';';
    $cardBackgroundImage = $featured['card']['background']['image'];
    $usesBackground = $featured['card']['background']['type'] === 'image' && $cardBackgroundImage !== '';
    if ($usesBackground) {
        $safeBackgroundImage = str_replace(['\\', '"'], ['', '%22'], $cardBackgroundImage);
        $cardStyle .= '--article-editorial-card-background-image:url("'.$safeBackgroundImage.'");';
    }
    foreach (['desktop', 'tablet', 'mobile'] as $device) {
        $leadStyle .= '--article-featured-height-'.$device.':'.$leadOptions['height'][$device].';';
        $cardStyle .= '--article-editorial-card-height-'.$device.':'.$featured['card']['height'][$device].';';
    }
    $cardClasses = [
        'article-editorial-card',
        'article-editorial-card--thumbnail-'.($featured['thumbnail']['edge_to_edge'] ? 'edge' : 'inset'),
        'article-editorial-card--'.($featured['card']['border']['enabled'] ? 'border' : 'no-border'),
        'article-editorial-card--height-'.$featured['card']['height']['mode'],
        'article-editorial-card--background-image' => $usesBackground,
    ];
    $readMore = $featured['read_more'];
    $readMoreClass = 'article-editorial-read-more article-editorial-read-more--'.$readMore['position'];
@endphp

<section class="article-page article-page--featured-blog">
    <div class="article-shell" @include('article.templates.partials.template-shell-attributes', ['templateOptions' => $templateOptions])>
        @include('article.templates.partials.archive-header', ['templateKey' => 'featured-blog', 'defaultEyebrow' => t('Journal'), 'defaultTitle' => t('Recent articles'), 'defaultDescription' => ''])
        <div class="article-vue-list-state-slot" data-article-vue-list-state-slot></div>
        <div data-article-vue-list-content>
            @if ($lead)
                @php
                    $leadImage = $lead->thumb_l ?: $lead->thumb_s;
                    $leadThumbnailUrl = $leadImage && Storage::disk('public')->exists($leadImage) ? Storage::url($leadImage) : asset('assets/images/article/article-image-placeholder.svg');
                @endphp
                <article class="article-editorial-lead article-editorial-lead--{{ $divider ? 'with' : 'without' }}-divider" data-featured-image="{{ $leadOptions['image_position'] }}" data-featured-ratio="{{ $leadOptions['ratio'] }}" style="{{ $leadStyle }}">
                    @include('article.templates.partials.media-link', ['href' => route('cms.core.article.detail', $lead->uri), 'class' => 'article-editorial-lead__media', 'mediaUrl' => $leadThumbnailUrl, 'title' => $lead->title])
                    <div class="article-editorial-lead__body">
                        @if ($display['category'])<span class="article-chip">{{ $lead->category?->name ?? t('Uncategorized') }}</span>@endif
                        @include('article.templates.partials.archive-title', ['article' => $lead])
                        @if ($display['excerpt'])<p class="article-excerpt-clamp">{{ \Illuminate\Support\Str::limit(trim(strip_tags((string) $lead->content)), 220) }}</p>@endif
                        @include('article.templates.partials.archive-meta', ['article' => $lead, 'metadata' => $display])
                        @if ($display['read_more'])<a class="article-text-link {{ $readMore['enabled'] ? $readMoreClass : '' }}" href="{{ route('cms.core.article.detail', $lead->uri) }}">{{ t($readMore['enabled'] ? 'Read more' : 'Read article') }} <i class="{{ $readMore['icon'] }}" aria-hidden="true"></i></a>@endif
                    </div>
                </article>
            @endif

            @if ($articles->isNotEmpty())
                <div class="article-featured-groups" style="--article-editorial-lead-grid-spacing:{{ $spacing }};">
                    @if ($articles->count() > $offset)<h2 class="article-blog-section-title">{{ t($lead ? 'More stories' : 'Latest posts') }}</h2>@endif
                    @foreach ($groups as $group => [$posts, $columns])
                        @if ($posts->isNotEmpty())
                            @php
                                $gridStyle = '';
                                foreach ($columns as $device => $count) {
                                    $tracks = $group === 'supporting' && $support['proportion'] === 'asymmetric' && $count === 2
                                        ? 'minmax(0,3fr) minmax(0,2fr)'
                                        : 'repeat('.$count.',minmax(0,1fr))';
                                    $gridStyle .= '--article-featured-grid-'.$device.':'.$tracks.';';
                                }
                            @endphp
                            <div class="article-editorial-grid article-editorial-grid--height-{{ $featured['card']['height']['mode'] }}" style="{{ $gridStyle }}">
                                @foreach ($posts as $article)
                                    @php($thumbnailUrl = $article->thumb_s && Storage::disk('public')->exists($article->thumb_s) ? Storage::url($article->thumb_s) : asset('assets/images/article/article-image-placeholder.svg'))
                                    <article @class($cardClasses) style="{{ $cardStyle }}">
                                        @include('article.templates.partials.media-link', ['href' => route('cms.core.article.detail', $article->uri), 'class' => 'article-editorial-card__media', 'mediaUrl' => $thumbnailUrl, 'title' => $article->title])
                                        <div class="article-editorial-card__body">
                                            @if ($display['category'])<span class="article-chip">{{ $article->category?->name ?? t('Uncategorized') }}</span>@endif
                                            @include('article.templates.partials.archive-title')
                                            @if ($display['excerpt'])<p class="article-excerpt-clamp">{{ \Illuminate\Support\Str::limit(trim(strip_tags((string) $article->content)), 160) }}</p>@endif
                                            @include('article.templates.partials.archive-meta', ['metadata' => $display])
                                            @if ($readMore['enabled'] && $display['read_more'])<a class="article-text-link {{ $readMoreClass }}" href="{{ route('cms.core.article.detail', $article->uri) }}">{{ t('Read more') }} <i class="{{ $readMore['icon'] }}" aria-hidden="true"></i></a>@endif
                                        </div>
                                    </article>
                                @endforeach
                            </div>
                        @endif
                    @endforeach
                </div>
            @else
                <p class="article-empty">{{ t('No articles found') }}</p>
            @endif
        </div>
        <div class="article-vue-control-slot" data-article-vue-control-slot></div>
        @include('article.templates.partials.pagination', ['articles' => $articles])
    </div>
</section>
