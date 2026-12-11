<?php

namespace App\Providers;

use App\Models\Announcement;
use App\Models\Barangay;
use App\Models\Bill;
use App\Models\BillingPeriod;
use App\Models\ConsumerClassification;
use App\Models\GcashPayment;
use App\Models\MeterReading;
use App\Models\PaymentProof;
use App\Models\Purok;
use App\Models\Report;
use App\Models\ServiceRequest;
use App\Models\SystemSetting;
use App\Models\User;
use App\Models\WaterRate;
use App\Policies\AnnouncementPolicy;
use App\Policies\BillPolicy;
use App\Policies\GcashPaymentPolicy;
use App\Policies\MeterReadingPolicy;
use App\Policies\PaymentProofPolicy;
use App\Policies\ReportPolicy;
use App\Policies\ServiceRequestPolicy;
use App\Policies\SuperAdminPolicy;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        Gate::policy(User::class, SuperAdminPolicy::class);
        Gate::policy(ConsumerClassification::class, SuperAdminPolicy::class);
        Gate::policy(WaterRate::class, SuperAdminPolicy::class);
        Gate::policy(BillingPeriod::class, SuperAdminPolicy::class);
        Gate::policy(Barangay::class, SuperAdminPolicy::class);
        Gate::policy(Purok::class, SuperAdminPolicy::class);
        Gate::policy(SystemSetting::class, SuperAdminPolicy::class);
        Gate::policy(MeterReading::class, MeterReadingPolicy::class);
        Gate::policy(Bill::class, BillPolicy::class);
        Gate::policy(PaymentProof::class, PaymentProofPolicy::class);
        Gate::policy(GcashPayment::class, GcashPaymentPolicy::class);
        Gate::policy(ServiceRequest::class, ServiceRequestPolicy::class);
        Gate::policy(Announcement::class, AnnouncementPolicy::class);
        Gate::policy(Report::class, ReportPolicy::class);
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
