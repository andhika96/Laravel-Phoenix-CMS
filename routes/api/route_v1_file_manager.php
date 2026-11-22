<?php

use Illuminate\Support\Facades\Route;
use Spatie\Permission\Middleware\RoleMiddleware;

Route::prefix('file-manager')->name('file_manager.')->group(function (): void {
    $fileManagerSettingsMiddleware = RoleMiddleware::using(['Super Admin', 'Administrator'], 'api');

    require __DIR__.'/../shared/route_file_manager.php';
});
