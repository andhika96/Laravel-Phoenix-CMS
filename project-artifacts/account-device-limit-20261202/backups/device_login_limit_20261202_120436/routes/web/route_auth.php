<?php

use Illuminate\Support\Facades\Route;
use Laravel\Socialite\Facades\Socialite;

/* Authenticaton Login, Logout & Signup */

// Redirect empty page index auth to auth/login
Route::redirect('/auth', '/auth/login');

// Redirect url default laravel to new custom url
Route::redirect('/login', '/auth/login')->name('login');

Route::controller(App\Http\Controllers\Web\Auth\Auth_Controller::class)->group(function()
{
	Route::get('/', 'login')->name('cms.core.auth');
	Route::get('auth/login', 'login')->name('cms.core.auth.login');
	Route::post('auth/login', 'authenticate')->name('cms.core.auth.login.authenticate');

	Route::get('auth/signup', 'signup')->name('cms.core.auth.signup');
	Route::post('auth/signup', 'signupProcess')->name('cms.core.auth.signup.process');

	Route::get('auth/logout', 'logout')->name('cms.core.auth.logout');
	Route::get('auth/logout_sso', 'logoutSSO')->name('cms.core.auth.logout.sso');

	Route::get('auth/forgotpassword', 'forgotpassword')->name('cms.core.auth.forgotpassword');
	Route::post('auth/forgotpassword', 'forgotpasswordProcess')->name('cms.core.auth.forgotpassword.process');

	Route::get('auth/recoveryaccount', 'resetpassword')->name('cms.core.auth.resetpassword');
	Route::post('auth/recoveryaccount', 'resetpasswordProcess')->name('cms.core.auth.resetpassword.process');

	// Check username and email
	Route::get('/auth/checkdata', 'checkUserData')->name('cms.core.auth.user.checkdata');
});

/*
Route::get('/oauth/azure', function ()
{
	return Socialite::driver('azure')->redirect();
});

Route::get('/oauth/azure/callback', function ()
{
	dd($user = Socialite::driver('azure')->stateless()->user());
});
*/
