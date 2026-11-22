<?php

use Illuminate\Support\Facades\Route;

Route::get('dashboard', static function () {
    $menu = match (site_config()?->management_menu) {
        'v1' => get_menus_with_category_v1(),
        'v2' => get_menus_with_category_v2(),
        default => [],
    };

    return response()->json(['data' => ['menu' => $menu]]);
})->name('dashboard.index');
