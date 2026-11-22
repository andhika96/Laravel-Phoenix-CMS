<?php

use Illuminate\Support\Facades\Route;

/* Testing */

Route::name('cms.core.')
	->prefix('testing')
	->namespace('App\Http\Controllers\Web\Testing')
	->group(function()
	{
		Route::controller(\Testing_Controller::class)->group(function()
		{
			// Route::get('/', 'index')->name('testing')->middleware('auth', 'permission:read data');
			// Route::get('/add', 'add')->name('testing.add')->middleware('auth', 'permission:submit data');
			Route::get('/benchmark-db', 'benchmark')->name('testing.benchmark');
		});
	});
