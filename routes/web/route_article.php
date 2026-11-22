<?php

use Illuminate\Support\Facades\Route;

Route::name('cms.core.')
	->prefix('article')
	->group(function()
	{
		Route::controller(App\Http\Controllers\Web\Article\ArticleFrontendController::class)->group(function()
		{
			Route::get('/', 'index')->name('article');
			Route::get('/listdata', 'listData')->name('article.listdata');
			Route::post('/{idOrSlug}/unlock', 'unlock')->name('article.unlock')->middleware('throttle:5,1');
			Route::get('/{idOrSlug}', 'detail')->name('article.detail');
		});
	});
