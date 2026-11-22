<?php

use App\Http\Controllers\Api\v1\AccountController;
use Illuminate\Support\Facades\Route;

Route::prefix('account')->name('account.')->controller(AccountController::class)->group(function (): void {
    Route::get('/', 'show')->name('show');
    Route::patch('/', 'update')->name('update');
});
