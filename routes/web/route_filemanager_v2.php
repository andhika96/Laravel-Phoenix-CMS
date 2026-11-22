<?php

use App\Http\Controllers\Web\FileManagerV2\FileManagerV2PageController;
use Illuminate\Support\Facades\Route;

/*
| This file is registered before the legacy generic /storage/{path} fallback.
| It prevents every direct URL into storage/app/public/filemanager_v2, including
| runtime chunks and cache files, while V2 serves files through authenticated API
| routes below.
*/
Route::any('/storage/filemanager_v2/{path?}', static function () {
    abort(404);
})->where('path', '.*')->name('filemanager_v2.storage_guard');

Route::middleware(['auth', 'checkSuspended'])->group(function (): void {
    Route::get('/admin/file-manager-v2', FileManagerV2PageController::class)
        ->name('filemanager_v2.index');

    Route::prefix('/api/v2/file-manager')->name('filemanager_v2.')->group(function (): void {
        require __DIR__.'/../shared/route_file_manager.php';
    });
});
