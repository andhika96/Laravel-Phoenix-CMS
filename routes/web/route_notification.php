<?php

use Illuminate\Support\Facades\Route;

Route::name('cms.core.')
	->prefix('notification')
	->namespace('App\Http\Controllers\Web\Notification')
	->group(function()
	{
		Route::controller(\Notification_Controller::class)->group(function()
		{
			Route::get('/', 'index')->name('notification')->middleware('auth', 'checkSuspended');

			Route::get('/empty', 'emptyNotification')->name('notification.empty')->middleware('auth', 'checkSuspended');
			Route::get('/filled', 'filledNotification')->name('notification.filled')->middleware('auth', 'checkSuspended');

			Route::get('/testing', 'notificationTestingPage')->name('notification.testing_page')->middleware('auth', 'checkSuspended');
		});
	});
