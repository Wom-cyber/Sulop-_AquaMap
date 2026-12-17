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
use App\Models\MeterReading;
use App\Models\PaymentProof;
use App\Models\Purok;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\TestCase;

class ConsumerPortalTest extends TestCase
{
    use RefreshDatabase;

    private function createSecondConsumerOnly(): array
    {
        $consumerUser = User::factory()->create([
            'email' => 'second@example.com',
            'role' => 'consumer',
            'email_verified_at' => now(),
        ]);
        $consumerUser->assignRole('consumer');

        $classification = ConsumerClassification::firstOrFail();
        $consumer = Consumer::create([
            'user_id' => $consumerUser->id,
            'account_number' => 'ACC-SECOND',
            'first_name' => 'Second',
            'last_name' => 'Consumer',
            'classification_id' => $classification->id,
            'account_status' => 'active',
            'account_verified_at' => now(),
        ]);
        $household = Household::create([
            'consumer_id' => $consumer->id,
            'barangay_id' => Barangay::firstOrFail()->id,
            'purok_id' => Purok::firstOrFail()->id,
            'reference_number' => 'SUL-POB-000002',
            'qr_token' => (string) Str::uuid(),
            'latitude' => 6.3040,
            'longitude' => 125.3280,
            'status' => 'unpaid',
        ]);

        return compact('consumerUser', 'household');
    }

    private function createConsumerBill(string $email): array
    {
        $this->seed(RoleAndPermissionSeeder::class);

        $consumerUser = User::factory()->create([
            'email' => $email,
            'role' => 'consumer',
            'email_verified_at' => now(),
        ]);
        $consumerUser->assignRole('consumer');

        $barangay = Barangay::create(['name' => 'Poblacion', 'code' => 'POB', 'is_active' => true]);
        $purok = Purok::create(['barangay_id' => $barangay->id, 'name' => 'Purok 1', 'is_active' => true]);
        $classification = ConsumerClassification::create(['name' => 'Residential', 'slug' => 'residential', 'is_active' => true]);
        $consumer = Consumer::create([
            'user_id' => $consumerUser->id,
            'account_number' => 'ACC-PORTAL',
            'first_name' => 'Portal',
            'last_name' => 'Consumer',
            'classification_id' => $classification->id,
            'account_status' => 'active',
            'account_verified_at' => now(),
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
            'name' => 'January 2027',
            'period_start' => '2027-01-01',
            'period_end' => '2027-01-31',
            'due_date' => '2027-02-15',
            'status' => 'open',
        ]);
        $bill = Bill::create([
            'household_id' => $household->id,
            'billing_period_id' => $period->id,
            'consumption' => 20,
            'amount' => 360,
            'due_date' => '2027-02-15',
            'status' => 'unpaid',
        ]);

        return compact('consumerUser', 'household', 'bill');
    }

    public function test_consumer_cannot_view_another_consumers_bill(): void
    {
        $first = $this->createConsumerBill('first@example.com');
        $second = $this->createSecondConsumerOnly();

        $this->actingAs($second['consumerUser'])
            ->get("/consumer/bills/{$first['bill']->id}")
            ->assertForbidden();
    }

    public function test_bill_detail_shows_calculation_and_payment_progress_for_its_owner(): void
    {
        $fixture = $this->createConsumerBill('bill-details@example.com');
        $reading = MeterReading::create([
            'household_id' => $fixture['household']->id,
            'billing_period_id' => $fixture['bill']->billing_period_id,
            'previous_reading' => 120,
            'current_reading' => 140,
            'consumption' => 20,
            'encoded_by' => null,
        ]);
        $fixture['bill']->update([
            'meter_reading_id' => $reading->id,
            'rate_breakdown' => [
                'effectiveDate' => '2027-01-01',
                'minimumCharge' => 180.0,
                'minimumCubicMeters' => 10,
                'consumption' => 20.0,
                'tierCharges' => [[
                    'fromCubicMeters' => 11.0,
                    'toCubicMeters' => 20.0,
                    'cubicMeters' => 10.0,
                    'ratePerCubicMeter' => 18.0,
                    'amount' => 180.0,
                ]],
                'excessCharge' => null,
                'amount' => 360.0,
            ],
        ]);
        PaymentProof::create([
            'bill_id' => $fixture['bill']->id,
            'uploaded_by' => $fixture['consumerUser']->id,
            'file_path' => 'payment-proofs/private-receipt.jpg',
            'original_name' => 'private-receipt.jpg',
            'mime_type' => 'image/jpeg',
            'file_size' => 100,
            'screenshot_uploaded_at' => '2026-12-10 09:00:00',
        ]);
        $payment = GcashPayment::create([
            'reference_number' => $fixture['household']->reference_number,
            'amount' => 360,
            'payment_date' => '2026-12-10 08:00:00',
            'match_status' => 'matched',
            'bill_id' => $fixture['bill']->id,
            'gcash_imported_at' => '2026-12-11 09:00:00',
        ]);
        $staff = User::factory()->create(['role' => 'staff']);
        $confirmation = ElectronicConfirmation::create([
            'bill_id' => $fixture['bill']->id,
            'gcash_payment_id' => $payment->id,
            'confirmation_number' => 'EPC-20261212-TEST0001',
            'amount' => 360,
            'imported_amount' => 375,
            'applied_amount' => 360,
            'service_fee_amount' => 15,
            'confirmed_at' => '2026-12-12 09:00:00',
            'confirmed_by' => $staff->id,
        ]);
        BillPaymentAllocation::create([
            'bill_id' => $fixture['bill']->id,
            'gcash_payment_id' => $payment->id,
            'source_type' => 'gcash',
            'amount' => 360,
        ]);
        $fixture['bill']->update([
            'status' => 'paid',
            'paid_at' => '2026-12-12 09:00:00',
        ]);

        $this->actingAs($fixture['consumerUser'])
            ->get("/consumer/bills/{$fixture['bill']->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('consumer/bills/show')
                ->where('gcashUrl', 'https://gcash.com/')
                ->where('gcashQrCodeDataUri', fn ($dataUri) => str_starts_with($dataUri, 'data:image/svg+xml;base64,'))
                ->where('bill.rate_breakdown.amount', 360)
                ->where('bill.meter_reading.previous_reading', '120.00')
                ->where('bill.meter_reading.current_reading', '140.00')
                ->where('bill.paid_amount', 360)
                ->where('bill.balance_due', 0)
                ->where('paymentHistory.0.appliedAmount', '360.00')
                ->has('paymentTimeline', 4)
                ->where('paymentTimeline.0.key', 'bill-issued')
                ->where('paymentTimeline.1.state', 'complete')
                ->where('paymentTimeline.2.state', 'complete')
                ->where('paymentTimeline.3.detail', $confirmation->confirmation_number));
    }

    public function test_older_bill_shows_saved_amount_and_next_payment_step_without_a_snapshot(): void
    {
        $fixture = $this->createConsumerBill('older-bill@example.com');

        $this->actingAs($fixture['consumerUser'])
            ->get("/consumer/bills/{$fixture['bill']->id}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('consumer/bills/show')
                ->where('bill.amount', '360.00')
                ->where('bill.rate_breakdown', null)
                ->where('paymentTimeline.1.state', 'current')
                ->where('paymentTimeline.2.state', 'upcoming')
                ->where('paymentTimeline.3.state', 'upcoming'));
    }

    public function test_proof_upload_moves_bill_to_pending_and_stores_private_file(): void
    {
        Storage::fake('local');
        $fixture = $this->createConsumerBill('proof@example.com');

        $this->actingAs($fixture['consumerUser'])
            ->post("/consumer/bills/{$fixture['bill']->id}/proof", [
                'proof' => UploadedFile::fake()->image('receipt.jpg', 800, 600),
            ])
            ->assertRedirect();

        $fixture['bill']->refresh();
        $this->assertSame('pending_verification', $fixture['bill']->status);
        $this->assertSame('pending_verification', $fixture['household']->fresh()->status);
        $this->assertDatabaseHas('payment_proofs', ['bill_id' => $fixture['bill']->id]);
        $proof = $fixture['bill']->paymentProofs()->first();
        Storage::disk('local')->assertExists($proof->file_path);
    }

    public function test_paid_bill_rejects_another_payment_proof(): void
    {
        Storage::fake('local');
        $fixture = $this->createConsumerBill('paid@example.com');
        $fixture['bill']->update(['status' => 'paid', 'paid_at' => now()]);

        $this->actingAs($fixture['consumerUser'])
            ->post("/consumer/bills/{$fixture['bill']->id}/proof", [
                'proof' => UploadedFile::fake()->image('receipt.png'),
            ])
            ->assertSessionHasErrors('proof');

        $this->assertSame(0, $fixture['bill']->paymentProofs()->count());
    }

    public function test_consumer_cannot_access_another_household_or_receipt_file(): void
    {
        Storage::fake('local');
        $first = $this->createConsumerBill('first-privacy@example.com');
        $second = $this->createSecondConsumerOnly();
        $period = BillingPeriod::firstOrFail();
        $secondBill = Bill::create([
            'household_id' => $second['household']->id,
            'billing_period_id' => $period->id,
            'consumption' => 20,
            'amount' => 360,
            'due_date' => '2027-02-15',
            'status' => 'pending_verification',
        ]);
        $proof = PaymentProof::create([
            'bill_id' => $secondBill->id,
            'uploaded_by' => $second['consumerUser']->id,
            'file_path' => 'payment-proofs/cross-consumer.jpg',
            'original_name' => 'cross-consumer.jpg',
            'mime_type' => 'image/jpeg',
            'file_size' => 100,
            'screenshot_uploaded_at' => now(),
        ]);
        Storage::disk('local')->put($proof->file_path, 'private receipt');

        $this->actingAs($first['consumerUser'])
            ->get('/households')
            ->assertForbidden();

        $this->actingAs($first['consumerUser'])
            ->get("/payment-proofs/{$proof->id}/file")
            ->assertForbidden();
    }

    public function test_consumer_can_download_own_electronic_confirmation(): void
    {
        $fixture = $this->createConsumerBill('confirmation@example.com');
        $fixture['bill']->update(['status' => 'paid', 'paid_at' => now()]);
        $confirmation = ElectronicConfirmation::create([
            'bill_id' => $fixture['bill']->id,
            'gcash_payment_id' => null,
            'confirmation_number' => 'EPC-QA-000001',
            'amount' => 360,
            'confirmed_at' => now(),
            'confirmed_by' => $fixture['consumerUser']->id,
        ]);

        $this->actingAs($fixture['consumerUser'])
            ->get("/payment-confirmations/{$confirmation->id}/download")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
    }

    public function test_dashboard_includes_meter_readings_and_original_gcash_payment_date(): void
    {
        $fixture = $this->createConsumerBill('dashboard-details@example.com');
        $staff = User::factory()->create(['role' => 'staff']);
        $period = BillingPeriod::firstOrFail();
        $reading = MeterReading::create([
            'household_id' => $fixture['household']->id,
            'billing_period_id' => $period->id,
            'previous_reading' => 105,
            'current_reading' => 125,
            'consumption' => 20,
            'encoded_by' => $staff->id,
        ]);
        $fixture['bill']->update([
            'meter_reading_id' => $reading->id,
            'status' => 'paid',
            'paid_at' => now(),
        ]);
        $payment = GcashPayment::create([
            'reference_number' => $fixture['household']->reference_number,
            'amount' => 360,
            'payment_date' => '2027-02-02 09:30:00',
            'match_status' => 'matched',
            'bill_id' => $fixture['bill']->id,
            'staff_confirmed_at' => now(),
        ]);
        $confirmation = ElectronicConfirmation::create([
            'bill_id' => $fixture['bill']->id,
            'gcash_payment_id' => $payment->id,
            'confirmation_number' => 'EPC-DASHBOARD-0001',
            'amount' => 360,
            'confirmed_at' => now(),
            'confirmed_by' => $staff->id,
        ]);

        $this->actingAs($fixture['consumerUser'])
            ->get('/consumer/dashboard')
            ->assertInertia(fn ($page) => $page
                ->component('consumer/dashboard')
                ->where('recentBills.0.meter_reading.previous_reading', '105.00')
                ->where('recentBills.0.meter_reading.current_reading', '125.00')
                ->where('recentBills.0.consumption', '20.00')
                ->where('recentTransactions.0.confirmationNumber', $confirmation->confirmation_number)
                ->where('recentTransactions.0.paymentDate', $payment->payment_date->toIso8601String()));
    }
}
