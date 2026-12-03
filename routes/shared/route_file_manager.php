<?php

use App\Http\Controllers\Api\V2\FileManagerV2Controller;
use Illuminate\Support\Facades\Route;
use Spatie\Permission\Middleware\RoleMiddleware;

Route::get('/bootstrap', [FileManagerV2Controller::class, 'bootstrap'])->name('bootstrap');
Route::get('/profiles', [FileManagerV2Controller::class, 'profiles'])->name('profiles.index');
Route::get('/settings', [FileManagerV2Controller::class, 'settings'])->name('settings.show')->middleware($fileManagerSettingsMiddleware ?? []);
Route::put('/settings', [FileManagerV2Controller::class, 'saveSettings'])->name('settings.save')
    ->middleware($fileManagerSettingsMiddleware ?? RoleMiddleware::using(['Super Admin', 'Administrator'], 'web'));
Route::post('/settings/test', [FileManagerV2Controller::class, 'testSettingsConnection'])->name('settings.test')->middleware($fileManagerSettingsMiddleware ?? []);
Route::get('/assets', [FileManagerV2Controller::class, 'browse'])->name('assets.browse');
Route::get('/folders', [FileManagerV2Controller::class, 'folders'])->name('folders.index');
Route::get('/assets/details', [FileManagerV2Controller::class, 'details'])->name('assets.details');
Route::patch('/assets', [FileManagerV2Controller::class, 'rename'])->name('assets.rename');

Route::post('/folders', [FileManagerV2Controller::class, 'createFolder'])->name('folders.create');
Route::post('/assets/upload', [FileManagerV2Controller::class, 'upload'])->name('assets.upload');
Route::post('/assets/move', [FileManagerV2Controller::class, 'move'])->name('assets.move');
Route::post('/assets/star', [FileManagerV2Controller::class, 'toggleStar'])->name('assets.star');
Route::delete('/assets', [FileManagerV2Controller::class, 'delete'])->name('assets.delete');
Route::post('/assets/delete-preview', [FileManagerV2Controller::class, 'deletePreview'])->name('assets.delete_preview');
Route::post('/assets/delete-batch', [FileManagerV2Controller::class, 'deleteMany'])->name('assets.delete_many');
Route::get('/assets/preview', [FileManagerV2Controller::class, 'preview'])->name('assets.preview');
Route::get('/assets/download', [FileManagerV2Controller::class, 'download'])->name('assets.download');

Route::post('/uploads', [FileManagerV2Controller::class, 'startUpload'])->name('uploads.start');
Route::post('/uploads/batches', [FileManagerV2Controller::class, 'beginFolderUploadBatch'])->name('uploads.batches.start');
Route::post('/uploads/batches/{batch}/complete', [FileManagerV2Controller::class, 'completeFolderUploadBatch'])->whereUuid('batch')->name('uploads.batches.complete');
Route::post('/uploads/{upload}/chunks/{part}', [FileManagerV2Controller::class, 'uploadChunk'])->whereNumber('part')->name('uploads.chunk');
Route::post('/uploads/{upload}/complete', [FileManagerV2Controller::class, 'completeUpload'])->name('uploads.complete');
Route::delete('/uploads/{upload}', [FileManagerV2Controller::class, 'cancelUpload'])->name('uploads.cancel');
