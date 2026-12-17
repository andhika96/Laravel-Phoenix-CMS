@php
    $author = ($metadata['author'] ?? true) && $article->relationLoaded('author') ? $article->author : null;
    $authorName = $author?->fullname ?: $author?->username;
    $showDate = ($metadata['date'] ?? true) && $article->created_at;
    $showReadingTime = $metadata['reading_time'] ?? true;
@endphp
@if ($authorName || $showDate || $showReadingTime)
    <div class="article-blog-meta">
        @if ($authorName)<span>{{ $authorName }}</span>@endif
        @if ($showDate)<time datetime="{{ $article->created_at->toDateString() }}">{{ $article->created_at->format('d M Y') }}</time>@endif
        @if ($showReadingTime)<span>{{ max(1, (int) ceil(str_word_count(strip_tags((string) $article->content)) / 220)) }} {{ t('min read') }}</span>@endif
    </div>
@endif
