<?php

use Illuminate\Support\Facades\Route;

Route::name('cms.core.')
	->prefix('account')
	->namespace('App\Http\Controllers\Web\Account')
	->group(function()
	{
		Route::controller(\Account_Controller::class)->group(function()
		{
			Route::get('/', 'index')->name('account')->middleware('auth', 'checkSuspended', 'permission:read data');
			Route::post('/', 'update')->name('account.update')->middleware('auth', 'checkSuspended', 'permission:submit data');
			Route::post('/update', 'update')->name('account.update2')->middleware('auth', 'checkSuspended', 'permission:submit data');

			Route::get('/devices', 'devices')->name('account.devices')->middleware('auth', 'checkSuspended');
			Route::delete('/devices/{device}', 'logoutDevice')->whereUuid('device')
				->name('account.devices.logout')->middleware('auth', 'checkSuspended', 'throttle:30,1');
			Route::post('/devices/logout-all', 'logoutAllDevices')
				->name('account.devices.logoutAll')->middleware('auth', 'checkSuspended', 'throttle:30,1');
			Route::prefix('two-factor')->name('account.two-factor')->middleware('auth', 'checkSuspended')->group(function (): void {
				Route::get('/', 'twoFactor');
				Route::post('/setup', 'beginTwoFactor')->name('.setup')->middleware('throttle:5,5,two-factor-setup')->block();
				Route::post('/confirm', 'confirmTwoFactor')->name('.confirm')->middleware('throttle:5,5,two-factor-confirm')->block();
				Route::post('/cancel', 'cancelTwoFactor')->name('.cancel')->block();
				Route::post('/{operation}', 'manageTwoFactor')->whereIn('operation', ['regenerate', 'disable'])
					->name('.manage')->middleware('throttle:5,5,two-factor-manage')->block();
			});
			Route::get('/relogin', 'relogin')->name('account.relogin');

			Route::get('/general', 'general')->name('account.general')->middleware('auth', 'checkSuspended');
			Route::get('/profilepicture', 'profilePicture')->name('account.profilePicture')->middleware('auth', 'checkSuspended');
			Route::post('/profilepicture', 'updateProfilePicture')->name('account.updateProfilePicture')->middleware('auth', 'checkSuspended');
		});
	});
