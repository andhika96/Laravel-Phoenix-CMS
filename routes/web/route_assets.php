<?php

use App\Http\Controllers\Web\CmsMediaController;
use Illuminate\Support\Facades\Route;

/* New route for asset files URL */

Route::get('assets/css/shared/{stylesheet}.css', App\Http\Controllers\Web\SharedStylesheetController::class)
	->withoutMiddleware('web')
	->where('stylesheet', 'extending-css-bootstrap-5|phoenix-cms|theme-responsive-typography');

Route::get('/storage/{path}', CmsMediaController::class)
	->withoutMiddleware('web')
	->where('path', '.*');
