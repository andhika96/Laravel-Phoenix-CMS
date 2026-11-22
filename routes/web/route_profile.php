<?php

use Illuminate\Support\Facades\Route;

Route::name('cms.core.')
	->prefix('profile')
	->namespace('App\Http\Controllers\Web\Profile')
	->group(function()
	{
		Route::controller(\Profile_Controller::class)->group(function()
		{
			Route::get('/', 'index')->name('profile')->middleware('auth', 'checkSuspended');
		});
	});
