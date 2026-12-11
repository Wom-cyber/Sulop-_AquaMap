<?php

use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\BillingPeriodController;
use App\Http\Controllers\Admin\ClassificationController;
use App\Http\Controllers\Admin\ReferenceController;
use App\Http\Controllers\Admin\SettingsController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\WaterRateController;
use App\Http\Controllers\AnnouncementController;
use App\Http\Controllers\BillingController;
use App\Http\Controllers\ConsumerController;
use App\Http\Controllers\ConsumerPasswordResetController;
use App\Http\Controllers\ConsumerPortalController;
use App\Http\Controllers\GcashImportController;
use App\Http\Controllers\HouseholdController;
use App\Http\Controllers\HouseholdImportController;
use App\Http\Controllers\MeterReadingController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\OverdueNoticeController;
use App\Http\Controllers\PaymentConfirmationController;
use App\Http\Controllers\PaymentMapController;
use App\Http\Controllers\PaymentProofController;
use App\Http\Controllers\PublicHouseholdController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\RiskPredictionController;
use App\Http\Controllers\ServiceRequestController;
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

Route::get('qr/{token}', [PublicHouseholdController::class, 'show'])
    ->name('household.public');

Route::middleware(['auth', 'verified', 'password.changed', 'role:consumer'])
    ->prefix('consumer')
    ->name('consumer.')
    ->group(function () {
        Route::get('dashboard', [ConsumerPortalController::class, 'dashboard'])->name('dashboard');
        Route::get('bills', [ConsumerPortalController::class, 'bills'])->name('bills.index');
        Route::get('bills/{bill}', [ConsumerPortalController::class, 'showBill'])->name('bills.show');
        Route::post('bills/{bill}/proof', [PaymentProofController::class, 'store'])->name('bills.proof');
        Route::get('consumption', [ConsumerPortalController::class, 'consumption'])->name('consumption');
        Route::get('confirmations', [ConsumerPortalController::class, 'confirmations'])->name('confirmations');
        Route::get('service-requests', [ServiceRequestController::class, 'index'])->name('service-requests');
        Route::post('service-requests', [ServiceRequestController::class, 'store'])->name('service-requests.store');
        Route::get('announcements', [AnnouncementController::class, 'index'])->name('announcements');
        Route::get('notifications', [NotificationController::class, 'index'])->name('notifications');
        Route::post('notifications/{notification}/read', [NotificationController::class, 'read'])->name('notifications.read');
    });

Route::middleware(['auth', 'verified', 'password.changed'])
    ->get('payment-proofs/{paymentProof}/file', [PaymentProofController::class, 'file'])
    ->name('payment-proofs.file');

Route::middleware(['auth', 'verified', 'password.changed', 'two-factor.enabled'])
    ->middleware('role:super_admin|staff')
    ->group(function () {
        Route::get('gcash-import', [GcashImportController::class, 'index'])->name('gcash-import.index');
        Route::post('gcash-import', [GcashImportController::class, 'import'])->name('gcash-import.import');
        Route::post('gcash-confirm', [PaymentConfirmationController::class, 'confirm'])->name('gcash-confirm.confirm');
        Route::get('payment-confirmations/{confirmation}/download', [PaymentConfirmationController::class, 'download'])
            ->name('payment-confirmations.download');
    });

Route::middleware(['auth', 'verified', 'password.changed'])
    ->group(function () {
        Route::middleware('role:super_admin|staff')->group(function () {
            Route::resource('consumers', ConsumerController::class)->except(['create', 'show', 'edit']);
            Route::resource('households', HouseholdController::class)->except(['create', 'show', 'edit']);

            Route::get('households/{household}/qr', [PublicHouseholdController::class, 'qr'])
                ->name('households.qr');

            Route::get('households/print/{barangay}', [HouseholdController::class, 'printByBarangay'])
                ->name('households.print');

            Route::get('imports/households', [HouseholdImportController::class, 'index'])
                ->name('imports.households.index');
            Route::post('imports/households/preview', [HouseholdImportController::class, 'preview'])
                ->name('imports.households.preview');
            Route::post('imports/households/import', [HouseholdImportController::class, 'import'])
                ->name('imports.households.import');
            Route::get('imports/households/template', [HouseholdImportController::class, 'template'])
                ->name('imports.households.template');
            Route::get('imports/households/error-report', [HouseholdImportController::class, 'errorReport'])
                ->name('imports.households.error-report');
            Route::get('meter-readings', [MeterReadingController::class, 'index'])
                ->name('meter-readings.index');
            Route::post('meter-readings', [MeterReadingController::class, 'store'])
                ->name('meter-readings.store');
            Route::get('billing', [BillingController::class, 'index'])
                ->name('billing.index');
            Route::post('billing/generate', [BillingController::class, 'generate'])
                ->name('billing.generate');
            Route::get('payment-map', [PaymentMapController::class, 'index'])
                ->name('payment-map.index');
            Route::get('overdue-notices', [OverdueNoticeController::class, 'index'])
                ->name('overdue-notices.index');
            Route::get('service-requests', [ServiceRequestController::class, 'index'])
                ->name('service-requests.staff');
            Route::patch('service-requests/{serviceRequest}', [ServiceRequestController::class, 'update'])
                ->name('service-requests.update');
            Route::get('announcements/manage', [AnnouncementController::class, 'index'])
                ->name('announcements.manage');
            Route::post('announcements', [AnnouncementController::class, 'store'])
                ->name('announcements.store');
            Route::get('households-at-risk', [RiskPredictionController::class, 'index'])
                ->name('households-at-risk.index');
            Route::post('households-at-risk/{prediction}/remind', [RiskPredictionController::class, 'remind'])
                ->name('households-at-risk.remind');
            Route::get('reports', [ReportController::class, 'index'])->name('reports.index');
            Route::get('reports/pdf', [ReportController::class, 'pdf'])->name('reports.pdf');
            Route::get('reports/excel', [ReportController::class, 'excel'])->name('reports.excel');
        });
    });

Route::middleware(['auth', 'verified', 'password.changed', 'two-factor.enabled', 'role:super_admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('users', [UserController::class, 'index'])->name('users.index');
        Route::post('users', [UserController::class, 'store'])->name('users.store');
        Route::patch('users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

        Route::get('classifications', [ClassificationController::class, 'index'])->name('classifications.index');
        Route::post('classifications', [ClassificationController::class, 'store'])->name('classifications.store');
        Route::patch('classifications/{classification}', [ClassificationController::class, 'update'])->name('classifications.update');
        Route::delete('classifications/{classification}', [ClassificationController::class, 'destroy'])->name('classifications.destroy');

        Route::get('water-rates', [WaterRateController::class, 'index'])->name('water-rates.index');
        Route::post('water-rates', [WaterRateController::class, 'store'])->name('water-rates.store');
        Route::patch('water-rates/{waterRate}', [WaterRateController::class, 'update'])->name('water-rates.update');
        Route::delete('water-rates/{waterRate}', [WaterRateController::class, 'destroy'])->name('water-rates.destroy');

        Route::get('billing-periods', [BillingPeriodController::class, 'index'])->name('billing-periods.index');
        Route::post('billing-periods', [BillingPeriodController::class, 'store'])->name('billing-periods.store');
        Route::patch('billing-periods/{billingPeriod}', [BillingPeriodController::class, 'update'])->name('billing-periods.update');
        Route::delete('billing-periods/{billingPeriod}', [BillingPeriodController::class, 'destroy'])->name('billing-periods.destroy');

        Route::get('reference-data', [ReferenceController::class, 'index'])->name('reference.index');
        Route::post('reference-data', [ReferenceController::class, 'store'])->name('reference.store');
        Route::patch('reference-data', [ReferenceController::class, 'update'])->name('reference.update');
        Route::delete('reference-data/{type}/{id}', [ReferenceController::class, 'destroy'])->name('reference.destroy');

        Route::get('settings', [SettingsController::class, 'index'])->name('settings.index');
        Route::patch('settings', [SettingsController::class, 'update'])->name('settings.update');

        Route::get('audit-logs', [AuditLogController::class, 'index'])->name('audit.index');
    });

require __DIR__.'/settings.php';
