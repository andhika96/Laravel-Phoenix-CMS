<?php

use App\Http\Middleware\ApiV1Json;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')
	->name('api.v1.')
	->group(function()
	{
		Route::namespace('App\Http\Controllers\Api\v1')->group(function (): void {
			require __DIR__.'/api/route_v1_auth.php';
			require __DIR__.'/api/route_v1_testing.php';
		});

		Route::middleware([ApiV1Json::class.':api', 'checkSuspended'])->group(function (): void {
			require __DIR__.'/api/route_v1_account.php';
			require __DIR__.'/api/route_v1_dashboard.php';
			require __DIR__.'/api/route_v1_notification.php';
			require __DIR__.'/api/route_v1_article.php';
			require __DIR__.'/api/route_v1_event.php';
			require __DIR__.'/api/route_v1_manage_article.php';
			require __DIR__.'/api/route_v1_manage_event.php';
			require __DIR__.'/api/route_v1_manage_coverimage.php';
			require __DIR__.'/api/route_v1_workflow.php';
			require __DIR__.'/api/route_v1_awesome_admin.php';
			require __DIR__.'/api/route_v1_file_manager.php';
		});
	});
