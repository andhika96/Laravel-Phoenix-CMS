<?php

use App\Http\Controllers\Web\Manage_CoverImage\Manage_CoverImage_Controller;
use App\Http\Middleware\ApiMenuPermission;
use App\Http\Middleware\ApiCoverImagePayload;
use App\Models\CoverImage\CoverImage;
use Illuminate\Support\Facades\Route;

Route::prefix('manage_coverimage')->name('manage_coverimage.')->controller(Manage_CoverImage_Controller::class)->group(function (): void {
    $access = ApiMenuPermission::class.':manage_coverimage,';

    Route::get('/', 'listData')->name('index')->middleware($access.'read data');
    Route::post('/', 'store')->name('store')->middleware([$access.'add data', ApiCoverImagePayload::class]);
    Route::get('/{idOrSlug}', 'detailData')->whereNumber('idOrSlug')->name('show')->middleware($access.'read data,'.CoverImage::class);
    Route::put('/{idOrSlug}', 'update')->whereNumber('idOrSlug')->name('update')->middleware([$access.'edit data,'.CoverImage::class, ApiCoverImagePayload::class]);
    Route::delete('/{idOrSlug}', 'delete')->whereNumber('idOrSlug')->name('destroy')->middleware($access.'delete data,'.CoverImage::class);
});
