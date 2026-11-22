<?php

use App\Http\Controllers\Api\v1\PublicArticleController;
use App\Http\Controllers\Web\Article\ArticleFrontendController;
use Illuminate\Support\Facades\Route;

Route::prefix('article')->name('article.')->group(function (): void {
    Route::get('/', [ArticleFrontendController::class, 'listData'])->name('index');
    Route::get('/{idOrSlug}', [PublicArticleController::class, 'show'])->name('show');
});
