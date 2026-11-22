<?php

use Illuminate\Support\Facades\Route;

/* New Page Builder (Legacy) */

Route::controller(App\Http\Controllers\Web\PageBuilder\PageBuilder_Controller::class)->group(function()
{
	Route::get('/pagebuilder', 'index')->name('cms.core.pagebuilder');

	Route::get('/pagebuilder/create', 'create')->name('cms.core.pagebuilder.create');
	Route::post('/pagebuilder/store', 'store')->name('cms.core.pagebuilder.store');

	Route::get('/pagebuilder/edit/{idOrSlug}', 'edit')->name('cms.core.pagebuilder.edit');
	Route::post('/pagebuilder/update/{idOrSlug}', 'update')->name('cms.core.pagebuilder.update');

	Route::get('/pagebuilder/data/{idOrSlug}', 'getData')->name('cms.core.pagebuilder.data');
	Route::get('/pagebuilder/ads', 'ads')->name('cms.core.pagebuilder.asd');
});
