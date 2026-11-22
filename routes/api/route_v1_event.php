<?php

use App\Http\Controllers\Web\Event\Event_Controller;
use Illuminate\Support\Facades\Route;

Route::prefix('event')->name('event.')->controller(Event_Controller::class)->group(function (): void {
    Route::get('/', 'listData')->name('index');
    Route::get('/registrations', 'registrations')->name('registrations.index');
    Route::get('/occurrences/{occurrenceId}', 'occurrence')->whereNumber('occurrenceId')->name('occurrences.show');
    Route::post('/occurrences/{occurrenceId}/register', 'register')->whereNumber('occurrenceId')->name('occurrences.register');
    Route::post('/occurrences/{occurrenceId}/cancel', 'cancel')->whereNumber('occurrenceId')->name('occurrences.cancel');
    Route::get('/{idOrSlug}', 'detailData')->name('show');
});
