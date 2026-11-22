<?php

use Illuminate\Support\Facades\Route;

Route::name('cms.core.')
	->prefix('manage_article')
	->namespace('App\Http\Controllers\Web\Manage_Article')
	->group(function()
	{
		Route::controller(App\Http\Controllers\Web\Manage_Article\Manage_Article_Controller::class)->group(function()
		{
			Route::get('/', 'index')->name('manage_article')->middleware('auth', 'checkSuspended', 'permission:read data');
			Route::get('/templates', [App\Http\Controllers\Web\Manage_Article\ManageArticleTemplateController::class, 'index'])->name('manage_article.templates')->middleware('auth', 'checkSuspended', 'permission:read data');
			Route::post('/templates', [App\Http\Controllers\Web\Manage_Article\ManageArticleTemplateController::class, 'update'])->name('manage_article.templates.update')->middleware('auth', 'checkSuspended', 'permission:submit data');
			Route::get('/templates/preview/{surface}/{template}', [App\Http\Controllers\Web\Manage_Article\ManageArticleTemplateController::class, 'preview'])->name('manage_article.templates.preview')->middleware('auth', 'checkSuspended', 'permission:read data');

			Route::get('/add', 'add')->name('manage_article.add')->middleware('auth', 'checkSuspended', 'permission:add data');
			Route::post('create', 'store')->name('manage_article.store')->middleware('auth', 'checkSuspended', 'permission:submit data');
			Route::post('create/category', 'storeCategory')->name('manage_article.store.category')->middleware('auth', 'checkSuspended', 'permission:submit data');

			Route::get('/edit/{idOrSlug}', 'edit')->name('manage_article.edit')->middleware('auth', 'checkSuspended', 'permission:update data');
			Route::post('update/{idOrSlug}', 'update')->name('manage_article.update')->middleware('auth', 'checkSuspended', 'permission:submit data');
			Route::post('update/category/submit', 'updateCategory')->name('manage_article.update.category')->middleware('auth', 'checkSuspended', 'permission:submit data');

			Route::post('bulk_update', 'bulk_update')->name('manage_article.bulk_update')->middleware('auth', 'checkSuspended', 'permission:update data');

			Route::post('/delete/{idOrSlug}', 'delete')->name('manage_article.delete')->middleware('auth', 'checkSuspended', 'permission:delete data');
			Route::post('/delete/category/{idOrSlug}', 'deleteCategory')->name('manage_article.delete.category')->middleware('auth', 'checkSuspended', 'permission:delete data');

			Route::get('/detaildata/{idOrSlug}', 'detailData')->name('manage_article.detaildata')->middleware('auth', 'checkSuspended', 'permission:read data');
			Route::get('/detaildata/category/{idOrSlug}', 'detailDataCategory')->name('manage_article.detaildata.category')->middleware('auth', 'checkSuspended', 'permission:read data');
			Route::get('/checkdata/category/{idOrSlug}', 'checkDataCategory')->name('manage_article.checkdata.category')->middleware('auth', 'checkSuspended', 'permission:read data');

			Route::get('/listdata', 'listData')->name('manage_article.listdata')->middleware('auth', 'checkSuspended', 'permission:read data');
			Route::get('/listdata/category', 'listCategories')->name('manage_article.listdata.category')->middleware('auth', 'checkSuspended', 'permission:read data');
		});
	});
