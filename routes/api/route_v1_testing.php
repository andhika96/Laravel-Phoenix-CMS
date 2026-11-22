<?php

use Illuminate\Support\Facades\Route;

Route::name('cms.core.')
->middleware(['guest'])
->prefix('testing')
->group(function()
{
	Route::controller(\Testing\Testing_Controller::class)->group(function()
	{
		Route::get('/benchmark-db', 'benchmark')->name('testing.benchmark')->withoutMiddleware('throttle:api');
		Route::get('/benchmark-db2', 'benchmark2')->name('testing.benchmark2')->withoutMiddleware('throttle:api');
	});
});
