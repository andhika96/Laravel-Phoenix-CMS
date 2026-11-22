<?php

namespace App\Http\Controllers\Api\v1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Article\PublicArticleResource;
use App\Support\Article\PublicArticleQuery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicArticleController extends Controller
{
    public function show(Request $request, PublicArticleQuery $articles, string $idOrSlug): JsonResponse
    {
        $article = $articles->eligible()
            ->where(ctype_digit($idOrSlug) ? 'id' : 'uri', $idOrSlug)
            ->firstOrFail();

        return response()->json([
            'data' => PublicArticleResource::make($article)->resolve($request) + ['content' => $article->content],
        ]);
    }
}
