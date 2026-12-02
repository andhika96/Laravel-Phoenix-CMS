<?php

use Illuminate\Support\Facades\Route;

Route::name('auth.')
	->middleware(['guest'])
	->prefix('auth')
	->controller(Auth\Auth_Controller::class)
	->group(function()
	{
		Route::post('/login', 'authenticate')->name('login');
		Route::post('/login/2fa', 'verifyTwoFactor')->name('login.two-factor')->middleware('throttle:30,5,two-factor-login');
		Route::post('/login/devices', 'confirmLoginDevices')->name('login.devices')->middleware('throttle:30,5,two-factor-login');
		Route::post('/signup', 'signupProcess')->name('signup');
	});
