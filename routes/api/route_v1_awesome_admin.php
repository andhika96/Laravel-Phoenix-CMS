<?php

use App\Http\Controllers\Api\v1\AdminDataController;
use App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_Language_Controller;
use App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_Permission_Controller;
use App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_Role_Controller;
use App\Http\Controllers\Web\Awesome_Admin\Awesome_Admin_User_Controller;
use App\Support\FrontendMenuBuilder;
use Illuminate\Support\Facades\Route;
use Spatie\Permission\Middleware\RoleMiddleware;

Route::prefix('awesome_admin')->name('awesome_admin.')
    ->middleware(RoleMiddleware::using(['Super Admin', 'Administrator'], 'api'))
    ->group(function (): void {
        Route::get('/config', [AdminDataController::class, 'config'])->name('config.show');
        Route::get('/themes', [AdminDataController::class, 'themes'])->name('themes.index');
        Route::get('/smtp', [AdminDataController::class, 'smtp'])->name('smtp.index');
        Route::get('/header-navigation', [AdminDataController::class, 'headerNavigation'])->name('header_navigation.show');
        Route::get('/users', [Awesome_Admin_User_Controller::class, 'listData'])->name('users.index');
        Route::get('/roles', [Awesome_Admin_Role_Controller::class, 'listData'])->name('roles.index');
        Route::get('/permissions', [Awesome_Admin_Permission_Controller::class, 'listData'])->name('permissions.index');
        Route::get('/languages', [Awesome_Admin_Language_Controller::class, 'listData'])->name('languages.index');
        Route::get('/menus/backend', static fn () => response()->json(['data' => get_all_menus()]))->name('menus.backend');
        Route::get('/menus/frontend', static fn () => response()->json(['data' => FrontendMenuBuilder::items()]))->name('menus.frontend');
    });
