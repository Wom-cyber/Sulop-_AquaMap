<?php

namespace Tests\Feature;

use App\Models\Barangay;
use App\Models\Bill;
use App\Models\BillPaymentAllocation;
use App\Models\BillingPeriod;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\ElectronicConfirmation;
use App\Models\GcashPayment;
use App\Models\Household;
use App\Models\PaymentProof;
use App\Models\Purok;
use App\Models\User;
use App\Services\ReportService;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class ReportTest extends TestCase
{
    use RefreshDatabase;

    private function staffAndFixture(): array
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $staff = User::factory()->create([
            'role' => 'staff',
            'email_verified_at' => now(),
            'two_factor_confirmed_at' => now(),
        ]);
        $staff->assignRole('staff');

        $barangay = Barangay::create(['name' => 'Poblacion', 'code' => 'POB', 'is_active' => true]);
        $purok = Purok::create(['barangay_id' => $barangay->id, 'name' => 'Purok 1', 'is_active' => true]);
        $classification = ConsumerClassification::create(['name' => 'Residential', 'slug' => 'residential', 'is_active' => true]);
        $consumerUser = User::factory()->create(['role' => 'consumer']);
        $consumerUser->assignRole('consumer');
        $consumer = Consumer::create([
            'user_id' => $consumerUser->id,
            'account_number' => 'ACC-REPORT',
            'first_name' => 'Report',
            'last_name' => 'Consumer',
            'classification_id' => $classification->id,
            'account_status' => 'active',
        ]);
        $household = Household::create([
            'consumer_id' => $consumer->id,
            'barangay_id' => $barangay->id,
            'purok_id' => $purok->id,
            'reference_number' => 'SUL-POB-000001',
            'qr_token' => (string) Str::uuid(),
            'latitude' => 6.3039,
            'longitude' => 125.3278,
            'status' => 'unpaid',
        ]);
        $period = BillingPeriod::create([
            'name' => 'December 2026',
            'period_start' => '2026-12-01',
            'period_end' => '2026-12-31',
            'due_date' => '2027-01-15',
            'status' => 'closed',
        ]);
        $bill = Bill::create([
            'household_id' => $household->id,
            'billing_period_id' => $period->id,
            'consumption' => 20,
            'amount' => 360,
            'due_date' => '2027-01-15',
            'status' => 'paid',
            'paid_at' => '2026-12-01 14:00:00',
        ]);

        return compact('staff', 'consumerUser', 'household', 'bill');
    }

    public function test_staff_can_view_filtered_consumer_report(): void
    {
        $fixture = $this->staffAndFixture();

        $this->actingAs($fixture['staff'])
            ->get('/reports?type=consumers')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('reports/index')
                ->where('type', 'consumers')
                ->where('rows.0.0', 'ACC-REPORT'));
    }

    public function test_consumer_cannot_access_reports(): void
    {
        $fixture = $this->staffAndFixture();

        $this->actingAs($fixture['consumerUser'])
            ->get('/reports?type=consumers')
            ->assertForbidden();
    }

    public function test_verification_time_report_calculates_monthly_average(): void
    {
        $fixture = $this->staffAndFixture();
        PaymentProof::create([
            'bill_id' => $fixture['bill']->id,
            'uploaded_by' => $fixture['consumerUser']->id,
            'file_path' => 'payment-proofs/test.jpg',
            'original_name' => 'test.jpg',
            'mime_type' => 'image/jpeg',
            'file_size' => 100,
            'screenshot_uploaded_at' => '2026-12-01 10:00:00',
        ]);
        GcashPayment::create([
            'reference_number' => 'SUL-POB-000001',
            'amount' => 360,
            'payment_date' => '2026-12-01 12:00:00',
            'match_status' => 'matched',
            'bill_id' => $fixture['bill']->id,
            'gcash_imported_at' => '2026-12-01 12:30:00',
            'staff_confirmed_at' => '2026-12-01 14:00:00',
        ]);

        $rows = app(ReportService::class)->data('verification_time', []);

        $this->assertSame(['2026-12', 1, 4.0, 0.17], $rows[0]);
    }

    public function test_billing_and_payment_reports_distinguish_bill_balance_and_payment_credit(): void
    {
        $fixture = $this->staffAndFixture();
        $fixture['bill']->update(['status' => 'partially_paid', 'paid_at' => null]);
        $payment = GcashPayment::create([
            'reference_number' => $fixture['household']->reference_number,
            'amount' => 375,
            'payment_date' => '2026-12-01 12:00:00',
            'match_status' => 'matched',
            'bill_id' => $fixture['bill']->id,
            'staff_confirmed_at' => '2026-12-01 14:00:00',
        ]);
        ElectronicConfirmation::create([
            'bill_id' => $fixture['bill']->id,
            'gcash_payment_id' => $payment->id,
            'confirmation_number' => 'EPC-REPORT-000001',
            'amount' => 360,
            'imported_amount' => 375,
            'applied_amount' => 300,
            'credit_amount' => 60,
            'service_fee_amount' => 15,
            'remaining_balance' => 60,
            'confirmed_at' => '2026-12-01 14:00:00',
            'confirmed_by' => $fixture['staff']->id,
        ]);
        BillPaymentAllocation::create([
            'bill_id' => $fixture['bill']->id,
            'gcash_payment_id' => $payment->id,
            'source_type' => 'gcash',
            'amount' => 300,
        ]);

        $billingRows = app(ReportService::class)->data('billing', []);
        $paymentRows = app(ReportService::class)->data('payments', []);

        $this->assertSame([360.0, 300.0, 60.0], array_slice($billingRows[0], 4, 3));
        $this->assertSame([375.0, 360.0, 300.0, 60.0, 15.0], array_slice($paymentRows[0], 1, 5));
    }

    public function test_pdf_and_excel_exports_are_downloadable(): void
    {
        $fixture = $this->staffAndFixture();

        $this->actingAs($fixture['staff'])
            ->get('/reports/pdf?type=consumers')
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        $this->actingAs($fixture['staff'])
            ->get('/reports/excel?type=consumers')
            ->assertDownload('sulop-consumers-report.xlsx');
    }
}
