<?php

use Illuminate\Support\Facades\Route;

/* Installation Setup */

Route::controller(App\Http\Controllers\Web\Setup\Setup_Controller::class)->group(function()
{
	Route::get('/setup', 'index')->name('cms.core.setup');
	Route::get('/setup/success', 'setup_success')->name('cms.core.setup_success');
	Route::post('setup/process', 'process')->name('cms.core.auth.setup.process');
	// Route::post('setup/process', 'process')->name('cms.core.auth.setup.process');
});
