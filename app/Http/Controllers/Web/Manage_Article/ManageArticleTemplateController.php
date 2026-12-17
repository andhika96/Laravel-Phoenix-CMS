<?php

namespace App\Http\Controllers\Web\Manage_Article;

use App\Http\Controllers\Controller;
use App\Http\Requests\Article\UpdateArticleTemplateSettingRequest;
use App\Models\Article\ArticleTemplateSetting;
use App\Support\Article\ArticleTemplateCatalog;
use App\Support\Article\ArticleTemplatePreviewFixture;
use App\Support\Article\ArticleTemplateOptions;
use App\Support\Article\ArticleWidget;
use App\Support\Article\PublicArticleQuery;
use App\Support\CkfinderSessionBridge;
use Illuminate\Http\Request;

class ManageArticleTemplateController extends Controller
{
    public function __construct(
        private readonly ArticleTemplateCatalog $catalog,
        private readonly ArticleTemplatePreviewFixture $previewFixture,
        private readonly ArticleTemplateOptions $articleTemplateOptions,
        private readonly PublicArticleQuery $publicArticleQuery,
    ) {
        date_default_timezone_set('Asia/Jakarta');
    }

    public function index(Request $request): mixed
    {
        return $this->templatesView($request, $request->query('embed') === 'detail' ? 'detail' : null);
    }

    public function widgetOptions(Request $request): mixed
    {
        return $this->templatesView($request, 'archive');
    }

    public function widgetPreview(Request $request, ArticleWidget $widget): mixed
    {
        $draft = $request->validate([
            'node' => ['required', 'string', 'max:128'],
            'settings' => ['required', 'array'],
            'settings.archiveTemplate' => ['nullable', 'string', 'max:40'],
            'settings.archivePerPage' => ['nullable', 'integer', 'in:0,12,18,24'],
            'settings.archiveOptions' => ['nullable', 'array', 'max:3'],
            'device' => ['nullable', 'in:desktop,tablet,mobile'],
        ]);

        return view('manage_article.templates.preview', $widget->archive($draft['settings'], $draft['node'], $request) + [
            'surface' => 'archive',
            'previewDevice' => $draft['device'] ?? null,
            'articleWidgetPreview' => true,
        ]);
    }

    private function templatesView(Request $request, ?string $embedMode): mixed
    {
        app(CkfinderSessionBridge::class)->prepare($request);
        $settings = ArticleTemplateSetting::current();

        $frontendArticle = $this->publicArticleQuery->eligible()->withoutEagerLoads()
            ->select(['id', 'uri'])->orderByDesc('created_at')->orderByDesc('id')->first();

        return view('manage_article.templates.index', [
            'settings' => $settings,
            'articleEmbedMode' => $embedMode,
            'frontendArchiveUrl' => route('cms.core.article'),
            'frontendDetailUrl' => $frontendArticle ? route('cms.core.article.detail', $frontendArticle->uri ?: $frontendArticle->id) : null,
            'archiveTemplates' => $this->withPreviewUrls($this->catalog->archive()),
            'detailTemplates' => $this->withPreviewUrls($this->catalog->detail()),
            'archiveTemplateOptions' => $this->articleTemplateOptions->archives((array) $settings->archive_template_options),
            'detailTemplateOptions' => $this->articleTemplateOptions->details((array) $settings->detail_template_options),
        ]);
    }

    public function update(UpdateArticleTemplateSettingRequest $request): mixed
    {
        $settings = ArticleTemplateSetting::current();
        $changes = [
            'detail_template' => $request->string('detail_template')->toString(),
            'detail_template_options' => array_replace(
                (array) $settings->detail_template_options,
                $this->articleTemplateOptions->details((array) $request->input('detail_template_options', $settings->detail_template_options ?? [])),
            ),
            'updated_by' => auth()->id(),
        ];
        if (! $request->boolean('detail_only')) {
            $changes['archive_template'] = $request->string('archive_template')->toString();
            $changes['archive_per_page'] = $request->integer('archive_per_page');
            $changes['archive_template_options'] = array_replace(
                (array) $settings->archive_template_options,
                $this->articleTemplateOptions->archives((array) $request->input('archive_template_options', $settings->archive_template_options ?? [])),
            );
        }
        $settings->fill($changes)->save();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'status' => 'success',
                'message' => t('Article templates saved successfully'),
                'data' => $settings->fresh(),
            ]);
        }

        return redirect()->back()->with('success', t('Article templates saved successfully'));
    }

    public function settings(): mixed
    {
        $settings = ArticleTemplateSetting::current();

        return response()->json([
            'data' => $settings->only([
                'archive_template', 'detail_template', 'archive_per_page', 'archive_template_options', 'detail_template_options',
            ]),
        ]);
    }

    public function preview(Request $request, string $surface, string $template): mixed
    {
        abort_unless(in_array($surface, ['archive', 'detail'], true) && $this->catalog->isAllowed($surface, $template), 404);

        $settings = ArticleTemplateSetting::current();
        $templateOptions = $this->previewOptions($request, $settings, $surface, $template);
        $previewDevice = in_array($request->query('preview_device'), ['desktop', 'tablet', 'mobile'], true)
            ? $request->query('preview_device')
            : null;
        if ($surface === 'archive') {
            $previewPath = route('cms.core.manage_article.templates.preview', ['surface' => $surface, 'template' => $template]);
            if ($request->getQueryString()) {
                $previewPath .= '?'.$request->getQueryString();
            }
            $previewArticles = $this->previewFixture->archivePaginator(
                $request->integer('page', 1),
                $previewPath,
                $template === 'featured-blog' ? 12 : 6
            );
            $popularArticles = $this->previewFixture->archivePaginator(1, $previewPath)->getCollection()->take(4);
            $previewCategories = $previewArticles->getCollection()->pluck('category')->filter()->unique('id')->values();
            $articleCategories = $previewCategories;

            return view('manage_article.templates.preview', [
                'surface' => $surface,
                'templateView' => $this->catalog->view($surface, $template),
                'articles' => $previewArticles,
                'popularArticles' => $popularArticles,
                'templateSettings' => $settings,
                'templateOptions' => $templateOptions,
                'article' => null,
                'previousArticle' => null,
                'nextArticle' => null,
                'articleCategories' => $articleCategories,
                'previewDevice' => $previewDevice,
                'isPreviewFixture' => true,
            ]);
        }

        $neighbors = $this->previewFixture->neighbors();

        return view('manage_article.templates.preview', [
            'surface' => $surface,
            'templateView' => $this->catalog->view($surface, $template),
            'article' => $this->previewFixture->detailArticle(),
            'templateSettings' => $settings,
            'templateOptions' => $templateOptions,
            'articles' => null,
            'previousArticle' => $neighbors['previous'],
            'nextArticle' => $neighbors['next'],
            'previewDevice' => $previewDevice,
            'isPreviewFixture' => true,
        ]);
    }

    private function withPreviewUrls(array $templates): array
    {
        foreach ($templates as $key => $template) {
            $templates[$key]['preview_image'] = asset(
                $template['preview_image'] ?? 'assets/images/article/article-image-placeholder.svg'
            );
        }

        return $templates;
    }

    private function previewOptions(Request $request, ArticleTemplateSetting $settings, string $surface, string $template): array
    {
        $draft = json_decode((string) $request->query('template_options', ''), true);
        $draft = is_array($draft) ? $draft : [];

        if ($surface === 'archive') {
            return $draft !== []
                ? $this->articleTemplateOptions->archive($template, $draft)
                : $this->articleTemplateOptions->storedArchive($template, (array) $settings->archive_template_options);
        }

        return $this->articleTemplateOptions->detail(
            $template,
            $draft !== [] ? $draft : (array) data_get($settings->detail_template_options, $template, [])
        );
    }
}
