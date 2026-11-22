<?php

use App\Http\Controllers\Web\Manage_Event\Manage_Event_Controller;
use App\Http\Middleware\ApiMenuPermission;
use Illuminate\Support\Facades\Route;

Route::prefix('manage_event')->name('manage_event.')->controller(Manage_Event_Controller::class)->group(function (): void {
    $access = ApiMenuPermission::class.':manage_event,';

    Route::get('/', 'listData')->name('index')->middleware($access.'read data');
    Route::post('/', 'store')->name('store')->middleware($access.'add data');
    Route::patch('/bulk', 'bulkUpdate')->name('bulk_update')->middleware($access.'edit data');

    Route::get('/categories', 'listCategories')->name('categories.index')->middleware($access.'read data');
    Route::post('/categories', 'storeCategory')->name('categories.store')->middleware($access.'add data');
    Route::put('/categories/{idOrSlug}', 'updateCategory')->whereNumber('idOrSlug')->name('categories.update')->middleware($access.'edit data');
    Route::delete('/categories/{idOrSlug}', 'deleteCategory')->whereNumber('idOrSlug')->name('categories.destroy')->middleware($access.'delete data');

    Route::patch('/registrations/{registrationId}/attendance', 'markAttendance')->whereNumber('registrationId')->name('registrations.attendance')->middleware($access.'edit data');
    Route::get('/{idOrSlug}/registrations', 'registrations')->name('registrations.index')->middleware($access.'read data');
    Route::get('/{idOrSlug}/occurrences', 'listOccurrences')->name('occurrences.index')->middleware($access.'read data');
    Route::post('/{idOrSlug}/occurrences', 'storeOccurrence')->name('occurrences.store')->middleware($access.'add data');
    Route::put('/{idOrSlug}/occurrences/{occurrenceId}', 'updateOccurrence')->whereNumber('occurrenceId')->name('occurrences.update')->middleware($access.'edit data');
    Route::post('/{idOrSlug}/occurrences/{occurrenceId}/cancel', 'cancelOccurrence')->whereNumber('occurrenceId')->name('occurrences.cancel')->middleware($access.'edit data');
    Route::delete('/{idOrSlug}/occurrences/{occurrenceId}', 'deleteOccurrence')->whereNumber('occurrenceId')->name('occurrences.destroy')->middleware($access.'delete data');

    Route::get('/{idOrSlug}', 'detailData')->name('show')->middleware($access.'read data');
    Route::put('/{idOrSlug}', 'update')->name('update')->middleware($access.'edit data');
    Route::delete('/{idOrSlug}', 'delete')->name('destroy')->middleware($access.'delete data');
});
