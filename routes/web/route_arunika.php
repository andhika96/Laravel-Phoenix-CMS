<?php

use Illuminate\Support\Facades\Route;

/* New Arunika Themes */

Route::controller(App\Http\Controllers\Web\Themes\Themes_Controller::class)->group(function()
{
	Route::get('/arunika', 'index')->name('cms.core.arunika_themes');
	Route::get('/arunika/v1', 'index')->name('cms.core.arunika_themes.v1');
	Route::get('/arunika/v1/gemini', 'gemini')->name('cms.core.arunika_themes.v1.gemini');
});
