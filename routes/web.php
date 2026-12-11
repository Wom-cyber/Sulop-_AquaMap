<?php

use App\Http\Controllers\ConsumerPasswordResetController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::middleware(['password.changed', 'two-factor.enabled'])->group(function () {
        Route::inertia('dashboard', 'dashboard')->name('dashboard');
    });
});

Route::middleware('auth')->group(function () {
    Route::inertia('password/change-required', 'auth/change-password-required')
        ->name('password.change-required');

    Route::patch('password/change-required', [ConsumerPasswordResetController::class, 'update'])
        ->name('password.change-required.update');

    Route::post('consumers/{consumer}/reset-password', [ConsumerPasswordResetController::class, 'reset'])
        ->middleware('can:update,consumer')
        ->name('consumers.reset-password');
});

require __DIR__.'/settings.php';
