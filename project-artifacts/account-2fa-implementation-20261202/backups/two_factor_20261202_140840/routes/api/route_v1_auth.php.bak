<?php

use Illuminate\Support\Facades\Route;

Route::name('auth.')
	->middleware(['guest'])
	->prefix('auth')
	->controller(Auth\Auth_Controller::class)
	->group(function()
	{
		Route::post('/login', 'authenticate')->name('login');
		Route::post('/signup', 'signupProcess')->name('signup');
	});
