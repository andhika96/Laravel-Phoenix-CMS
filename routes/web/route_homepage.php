<?php

use Illuminate\Support\Facades\Route;

// Route::get('/', function()
// {
// 	return view('welcome');
// });

Route::controller(App\Http\Controllers\Web\Homepage\Homepage_Controller::class)->group(function()
{
	Route::get('/home', 'index')->name('cms.core.homepage');
	Route::get('/home/listdata', 'listData')->name('cms.core.homepage.listdata');
});
