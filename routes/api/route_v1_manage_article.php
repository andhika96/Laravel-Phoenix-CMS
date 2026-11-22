<?php

use App\Http\Controllers\Web\Manage_Article\ManageArticleTemplateController;
use App\Http\Controllers\Web\Manage_Article\Manage_Article_Controller;
use App\Http\Middleware\ApiMenuPermission;
use App\Http\Middleware\ApiArticlePayload;
use App\Models\Article\Article;
use App\Models\Article\Article_Status;
use Illuminate\Support\Facades\Route;

Route::prefix('manage_article')->name('manage_article.')->controller(Manage_Article_Controller::class)->group(function (): void {
    $access = ApiMenuPermission::class.':manage_article,';

    Route::get('/', 'listData')->name('index')->middleware($access.'read data');
    Route::post('/', 'store')->name('store')->middleware([$access.'add data', ApiArticlePayload::class]);
    Route::patch('/bulk', 'bulk_update')->name('bulk_update')->middleware($access.'edit data');
    Route::get('/statuses', static fn () => response()->json(['data' => Article_Status::where('is_active', 0)->get()]))
        ->name('statuses')->middleware($access.'read data');

    Route::get('/categories', 'listCategories')->name('categories.index')->middleware($access.'read data');
    Route::post('/categories', 'storeCategory')->name('categories.store')->middleware($access.'add data');
    Route::get('/categories/{idOrSlug}', 'detailDataCategory')->whereNumber('idOrSlug')->name('categories.show')->middleware($access.'read data');
    Route::put('/categories/{idOrSlug}', 'updateCategory')->whereNumber('idOrSlug')->name('categories.update')->middleware($access.'edit data');
    Route::delete('/categories/{idOrSlug}', 'deleteCategory')->whereNumber('idOrSlug')->name('categories.destroy')->middleware($access.'delete data');

    Route::get('/templates', [ManageArticleTemplateController::class, 'settings'])->name('templates.show')->middleware($access.'read data');
    Route::put('/templates', [ManageArticleTemplateController::class, 'update'])->name('templates.update')->middleware($access.'edit data');

    Route::get('/{idOrSlug}', 'detailData')->whereNumber('idOrSlug')->name('show')->middleware($access.'read data,'.Article::class);
    Route::put('/{idOrSlug}', 'update')->whereNumber('idOrSlug')->name('update')->middleware([$access.'edit data,'.Article::class, ApiArticlePayload::class]);
    Route::delete('/{idOrSlug}', 'delete')->whereNumber('idOrSlug')->name('destroy')->middleware($access.'delete data,'.Article::class);
});
