<?php

use App\Http\Controllers\Api\v1\NotificationController;
use Illuminate\Support\Facades\Route;

Route::prefix('notification')->name('notification.')->controller(NotificationController::class)->group(function (): void {
    Route::get('/', 'index')->name('index');
    Route::patch('/{id}/read', 'markRead')->whereNumber('id')->name('read');
});
