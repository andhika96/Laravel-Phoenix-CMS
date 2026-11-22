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

			Route::get('/general', 'general')->name('account.general')->middleware('auth', 'checkSuspended');
			Route::get('/profilepicture', 'profilePicture')->name('account.profilePicture')->middleware('auth', 'checkSuspended');
			Route::post('/profilepicture', 'updateProfilePicture')->name('account.updateProfilePicture')->middleware('auth', 'checkSuspended');
		});
	});
