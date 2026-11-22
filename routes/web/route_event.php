<?php

use Illuminate\Support\Facades\Route;

Route::name('cms.core.')
	->prefix('event')
	->namespace('App\\Http\\Controllers\\Web\\Event')
	->middleware(['auth', 'checkSuspended'])
	->group(function()
	{
		Route::controller(App\Http\Controllers\Web\Event\Event_Controller::class)->group(function()
		{
			Route::get('/', 'index')->name('event');
			Route::get('/listdata', 'listData')->name('event.listdata');
			Route::get('/registrations', 'registrations')->name('event.registrations');
			Route::get('/occurrence/{occurrenceId}', 'occurrence')->name('event.occurrence');
			Route::post('/occurrence/{occurrenceId}/register', 'register')->name('event.occurrence.register');
			Route::post('/occurrence/{occurrenceId}/cancel', 'cancel')->name('event.occurrence.cancel');
			Route::get('/{idOrSlug}', 'detail')->name('event.detail');
		});
	});
