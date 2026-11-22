<?php

use App\Http\Controllers\Web\Workflow\WorkflowController;
use App\Http\Middleware\WorkflowAccess;
use Illuminate\Support\Facades\Route;

Route::prefix('workflow')->name('workflow.')->controller(WorkflowController::class)->whereNumber('workflow')->group(function (): void {
    $access = WorkflowAccess::class.':';

    Route::get('/', 'data')->name('index')->middleware($access.'read data');
    Route::post('/', 'store')->name('store')->middleware($access.'add data');
    Route::get('/{workflow}', 'show')->name('show')->middleware($access.'read data');
    Route::put('/{workflow}', 'update')->name('update')->middleware($access.'edit data');
    Route::post('/{workflow}/publish', 'publish')->name('publish')->middleware($access.'edit data');
    Route::post('/{workflow}/duplicate', 'duplicate')->name('duplicate')->middleware($access.'add data');
    Route::post('/{workflow}/archive', 'archive')->name('archive')->middleware($access.'delete data');
    Route::post('/{workflow}/simulate', 'simulate')->name('simulate')->middleware($access.'edit data');
    Route::get('/{workflow}/runs', 'runs')->name('runs')->middleware($access.'read data');
});
