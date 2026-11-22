<?php

use Illuminate\Support\Facades\Route;

/* New Page Builder Elementor Style (Isolated) */

Route::controller(App\Http\Controllers\Web\PageBuilderElementor\PageBuilderElementor_Controller::class)->group(function()
{
	Route::get('/pagebuilder-elementor/create', 'create')->name('cms.core.pagebuilder_elementor.create');
	Route::post('/pagebuilder-elementor/store', 'store')->name('cms.core.pagebuilder_elementor.store');

	Route::get('/pagebuilder-elementor/edit/{idOrSlug}', 'edit')->name('cms.core.pagebuilder_elementor.edit');
	Route::post('/pagebuilder-elementor/update/{idOrSlug}', 'update')->name('cms.core.pagebuilder_elementor.update');

	Route::get('/pagebuilder-elementor/data/{idOrSlug}', 'getData')->name('cms.core.pagebuilder_elementor.data');
	Route::get('/pagebuilder-elementor/image-rendition', 'imageRendition')->name('cms.core.pagebuilder_elementor.image_rendition');

	Route::get('/pagebuilder-elementor/preview/{idOrSlug}', 'preview')->name('cms.core.pagebuilder_elementor.preview');
	Route::post('/pagebuilder-elementor/form/{idOrSlug}/{nodeId}', 'submitForm')
		->middleware('throttle:20,1')
		->name('cms.core.pagebuilder_elementor.form.submit');
});
