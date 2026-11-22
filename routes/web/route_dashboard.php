<?php

use Illuminate\Support\Facades\Route;

Route::name('cms.core.')
	->prefix('dashboard')
	->namespace('App\Http\Controllers\Web\Dashboard')
	->group(function()
	{
		Route::controller(\Dashboard_Controller::class)->group(function()
		{
			Route::get('/', 'index')->name('dashboard')->middleware('auth', 'checkSuspended');
			Route::get('/menu', 'menu')->name('dashboard.menu')->middleware('auth', 'checkSuspended');
			Route::get('/setverticalsidebarmenu', 'setVerticalSidebarMenuCollapse')->name('dashboard.setVerticalSidebarMenuCollapse')->middleware('auth', 'checkSuspended');
			Route::get('/removeverticalsidebarmenu', 'removeVerticalSidebarMenuCollapse')->name('dashboard.removeVerticalSidebarMenuCollapse')->middleware('auth', 'checkSuspended');
			Route::get('/getisverticalsidebarmenuCollapse', 'getIsVerticalSidebarMenuCollapse')->name('dashboard.getIsVerticalSidebarMenuCollapse')->middleware('auth', 'checkSuspended');
		});
	});
