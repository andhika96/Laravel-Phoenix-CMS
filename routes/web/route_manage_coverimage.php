<?php

use Illuminate\Support\Facades\Route;

Route::name('cms.core.')
	->prefix('manage_coverimage')
	->namespace('App\Http\Controllers\Web\Manage_CoverImage')
	->group(function()
	{
		Route::controller(App\Http\Controllers\Web\Manage_CoverImage\Manage_CoverImage_Controller::class)->group(function()
		{
			Route::get('/', 'index')->name('manage_coverimage')->middleware('auth', 'checkSuspended', 'permission:read data');

			Route::get('/add', 'add')->name('manage_coverimage.add')->middleware('auth', 'checkSuspended', 'permission:add data');
			Route::post('create', 'store')->name('manage_coverimage.store')->middleware('auth', 'checkSuspended', 'permission:submit data');

			Route::get('/edit/{idOrSlug}', 'edit')->name('manage_coverimage.edit')->middleware('auth', 'checkSuspended', 'permission:update data');
			Route::post('update/{idOrSlug}', 'update')->name('manage_coverimage.update')->middleware('auth', 'checkSuspended', 'permission:submit data');

			Route::post('/delete/{idOrSlug}', 'delete')->name('manage_coverimage.delete')->middleware('auth', 'checkSuspended', 'permission:delete data');
			Route::get('/delete_single_data/{idOrSlug}', 'deleteSingleCoverImageData')->name('manage_coverimage.delete.singledata')->middleware('auth', 'checkSuspended', 'permission:delete data');

			Route::get('/detaildata/{idOrSlug}', 'detailData')->name('manage_coverimage.detaildata')->middleware('auth', 'checkSuspended', 'permission:read data');
			Route::get('/listdata', 'listData')->name('manage_coverimage.listdata')->middleware('auth', 'checkSuspended', 'permission:read data');
		});
	});
