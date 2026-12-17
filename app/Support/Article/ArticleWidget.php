<?php

namespace App\Support\Article;

use App\Models\Article\ArticleTemplateSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;

final class ArticleWidget
{
    public function __construct(
        private readonly ArticleTemplateCatalog $catalog,
        private readonly ArticleTemplateOptions $options,
        private readonly PublicArticleQuery $query,
        private readonly PublicArticleCategoryOptions $categories,
    ) {}

    public static function id(string $nodeId): string
    {
        return 'articles_'.substr(hash('sha256', $nodeId), 0, 16);
    }

    public function archive(array $widgetSettings, string $nodeId, Request $request): array
    {
        $settings = ArticleTemplateSetting::current();
        $template = is_string($widgetSettings['archiveTemplate'] ?? null) ? $widgetSettings['archiveTemplate'] : '';
        $template = $this->catalog->isAllowed('archive', $template) ? $template : $settings->archive_template;
        $options = $widgetSettings['archiveOptions'][$template] ?? null;
        $options = is_array($options)
            ? $this->options->archive($template, $options)
            : $this->options->storedArchive($template, (array) $settings->archive_template_options);

        $perPage = filter_var($widgetSettings['archivePerPage'] ?? null, FILTER_VALIDATE_INT);
        $perPage = in_array($perPage, [12, 18, 24], true) ? $perPage : (int) $settings->archive_per_page;
        $perPage = in_array($perPage, [12, 18, 24], true) ? $perPage : 12;

        $widgetId = self::id($nodeId);
        $fieldNames = [];
        $filters = [];
        $filterQuery = [];
        foreach (['search' => 120, 'category' => 18, 'tag' => 64, 'page' => 9] as $field => $limit) {
            $name = $fieldNames[$field] = $widgetId.'_'.$field;
            $value = $request->query()[$name] ?? null;
            if (! is_scalar($value)) {
                continue;
            }
            $value = mb_substr(trim((string) $value), 0, $limit);
            if ($value === '' || (in_array($field, ['category', 'page'], true) && (! ctype_digit($value) || (int) $value < 1))) {
                continue;
            }
            $filters[$field] = $filterQuery[$name] = $value;
        }

        $filterRequest = Request::create('/', 'GET', $filters);
        $preservedQuery = Arr::except($request->query(), array_values($fieldNames));
        $pageUrl = $request->url();
        $filterHref = static function (int|string|null $category) use ($fieldNames, $filterQuery, $preservedQuery, $pageUrl, $widgetId): string {
            $parameters = $preservedQuery + $filterQuery;
            unset($parameters[$fieldNames['page']], $parameters[$fieldNames['category']]);
            if ($category !== null) {
                $parameters[$fieldNames['category']] = $category;
            }

            return $pageUrl.($parameters === [] ? '' : '?'.Arr::query($parameters)).'#'.$widgetId;
        };
        $hiddenFields = [];
        foreach (explode('&', Arr::query($preservedQuery)) as $part) {
            if ($part !== '') {
                [$name, $value] = explode('=', $part, 2);
                $hiddenFields[rawurldecode($name)] = rawurldecode($value);
            }
        }

        return [
            'articleWidgetId' => $widgetId,
            'articleFilters' => $filterRequest,
            'articleFilterNames' => $fieldNames,
            'articleFilterAction' => $pageUrl.'#'.$widgetId,
            'articleHiddenFields' => $hiddenFields,
            'articleCategoryUrl' => $filterHref,
            'templateView' => $this->catalog->view('archive', $template),
            'templateSettings' => $settings,
            'templateOptions' => $options,
            'articles' => $this->query->builder($filterRequest)
                ->paginate($perPage, ['*'], $fieldNames['page'], (int) ($filters['page'] ?? 1))
                ->withPath($pageUrl)->appends($preservedQuery + $filterQuery)->fragment($widgetId),
            'articleCategories' => $this->categories->all(),
            'popularArticles' => $template === 'minimal-reading-list' ? $this->query->popular() : collect(),
        ];
    }
}
