<?php

use Illuminate\Support\Facades\Route;
use Modules\Core\Http\Controllers\CoreController;
use Modules\Core\Http\Controllers\MainControllerAuthController;
use Modules\Core\Http\Controllers\MainControllerDashboardController;
use Modules\Core\Http\Controllers\SessionController;
use Modules\Core\Http\Middleware\EnsurePlatformControllerAuthenticated;

Route::post('/session/keep-alive', [SessionController::class, 'keepAlive'])->name('session.keep-alive');
Route::post('/session/inactivity-timeout', [SessionController::class, 'timeout'])->name('session.inactivity-timeout');

// =========================================================================
// ORYTINGO MAIN CONTROLLER PORTAL (Isolated Owner Guard, Bypasses App Lock)
// =========================================================================
Route::prefix('orytingo')->name('orytingo.')->group(function () {
    Route::get('/', fn () => redirect()->route('orytingo.control'));
    Route::get('/login', [MainControllerAuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [MainControllerAuthController::class, 'login'])
        ->middleware('throttle:10,1')
        ->name('login.submit');

    Route::middleware([EnsurePlatformControllerAuthenticated::class])->group(function () {
        Route::post('/logout', [MainControllerAuthController::class, 'logout'])->name('logout');
        Route::get('/control', [MainControllerDashboardController::class, 'index'])->name('control');
        Route::post('/control/license/lock', [MainControllerDashboardController::class, 'toggleLock'])->name('control.license.lock');
        Route::post('/control/license/settings', [MainControllerDashboardController::class, 'updateLicenseSettings'])->name('control.license.settings');
        Route::post('/control/license/payment', [MainControllerDashboardController::class, 'recordPayment'])->name('control.license.payment');
        Route::post('/control/animations/{animation}', [MainControllerDashboardController::class, 'updateAnimation'])->name('control.animations.update');
    });
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('cores', CoreController::class)->names('core');
});
