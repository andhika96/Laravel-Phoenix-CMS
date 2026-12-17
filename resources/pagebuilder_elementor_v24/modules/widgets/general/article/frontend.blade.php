@php
    $articleWidgetSettings = is_array($node['settings'] ?? null) ? $node['settings'] : [];
    $articleNodeId = (string) ($node['id'] ?? 'article');
    $articleWidgetContext = app(\App\Support\Article\ArticleWidget::class)->archive($articleWidgetSettings, $articleNodeId, request());
    $advanced = app(\App\Support\PageBuilderElementorV24\WidgetAdvancedStyleResolver::class)->resolve($articleWidgetSettings, $articleNodeId, request());
@endphp
<div id="{{ $advanced['id'] }}" class="article-widget-shell {{ implode(' ', $advanced['classes']) }}" data-pb-motion="{{ $advanced['motion'] }}" data-entrance-delay="{{ $advanced['entranceDelay'] }}" data-entrance-duration="{{ $advanced['entranceDuration'] }}" @foreach ($advanced['attributes'] as $attributeName => $attributeValue) {{ $attributeName }}="{{ $attributeValue }}" @endforeach>
    <div id="{{ $articleWidgetContext['articleWidgetId'] }}" class="article-widget" data-pb-article-widget>
        @include($articleWidgetContext['templateView'], $articleWidgetContext)
    </div>
</div>
@if ($advanced['css'] !== '')<style>{!! $advanced['css'] !!}</style>@endif
