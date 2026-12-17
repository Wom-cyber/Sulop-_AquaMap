<?php

namespace Tests\Feature;

use App\Models\Barangay;
use App\Models\Bill;
use App\Models\BillingPeriod;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\GcashPayment;
use App\Models\Household;
use App\Models\Purok;
use App\Models\SystemSetting;
use App\Models\User;
use App\Services\PaymentMatcher;
use App\Services\HouseholdCreditService;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class GcashPaymentTest extends TestCase
{
    use RefreshDatabase;

    private function staffAndBill(): array
    {
        $this->seed(RoleAndPermissionSeeder::class);

        $staff = User::factory()->create([
            'role' => 'staff',
            'email_verified_at' => now(),
            'two_factor_confirmed_at' => now(),
        ]);
        $secret = app(Google2FA::class)->generateSecretKey(32);
        $staff->forceFill(['two_factor_secret' => encrypt($secret)])->save();
        $staff->assignRole('staff');

        $consumerUser = User::factory()->create(['role' => 'consumer']);
        $consumerUser->assignRole('consumer');
        $barangay = Barangay::create(['name' => 'Poblacion', 'code' => 'POB', 'is_active' => true]);
        $purok = Purok::create(['barangay_id' => $barangay->id, 'name' => 'Purok 1', 'is_active' => true]);
        $classification = ConsumerClassification::create(['name' => 'Residential', 'slug' => 'residential', 'is_active' => true]);
        $consumer = Consumer::create([
            'user_id' => $consumerUser->id,
            'account_number' => 'ACC-GCASH',
            'first_name' => 'GCash',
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
            'status' => 'pending_verification',
        ]);

        SystemSetting::create(['key' => 'gcash_service_fee', 'value' => '15.00', 'group' => 'payment']);
        SystemSetting::create(['key' => 'tolerance_gcash_amount', 'value' => '15.00', 'group' => 'payment']);

        return compact('staff', 'bill', 'secret');
    }

    public function test_matcher_tolerates_configurable_gcash_fee(): void
    {
        $fixture = $this->staffAndBill();
        $payment = GcashPayment::create([
            'reference_number' => 'SUL-POB-000001',
            'amount' => 375,
            'payment_date' => now(),
            'match_status' => 'unknown_reference',
            'gcash_imported_at' => now(),
        ]);

        app(PaymentMatcher::class)->match($payment);

        $payment->refresh();
        $this->assertSame('matched', $payment->match_status);
        $this->assertSame($fixture['bill']->id, $payment->bill_id);
    }

    public function test_payment_confirmation_requires_a_fresh_totp_code(): void
    {
        $fixture = $this->staffAndBill();
        $payment = GcashPayment::create([
            'reference_number' => 'SUL-POB-000001',
            'amount' => 375,
            'payment_date' => now(),
            'match_status' => 'matched',
            'bill_id' => $fixture['bill']->id,
            'gcash_imported_at' => now(),
        ]);

        $this->actingAs($fixture['staff'])
            ->post('/gcash-confirm', [
                'gcash_payment_id' => $payment->id,
            ])
            ->assertSessionHasErrors('totp_code');

        $this->assertSame('pending_verification', $fixture['bill']->fresh()->status);
        $this->assertDatabaseCount('electronic_confirmations', 0);
    }

    public function test_staff_can_confirm_a_matched_payment_with_a_fresh_totp_code(): void
    {
        $fixture = $this->staffAndBill();
        $payment = GcashPayment::create([
            'reference_number' => 'SUL-POB-000001',
            'amount' => 375,
            'payment_date' => now(),
            'match_status' => 'matched',
            'bill_id' => $fixture['bill']->id,
            'gcash_imported_at' => now(),
        ]);

        $this->actingAs($fixture['staff'])
            ->post('/gcash-confirm', [
                'gcash_payment_id' => $payment->id,
                'totp_code' => app(Google2FA::class)->getCurrentOtp($fixture['secret']),
            ])
            ->assertRedirect();

        $this->assertSame('paid', $fixture['bill']->fresh()->status);
        $this->assertSame('paid', $fixture['bill']->household->fresh()->status);
        $this->assertDatabaseHas('electronic_confirmations', [
            'bill_id' => $fixture['bill']->id,
            'gcash_payment_id' => $payment->id,
        ]);
    }

    public function test_confirmed_partial_payment_excludes_the_gcash_service_fee(): void
    {
        $fixture = $this->staffAndBill();
        $fixture['bill']->update(['amount' => 1000]);
        $payment = GcashPayment::create([
            'reference_number' => 'SUL-POB-000001',
            'amount' => 415,
            'payment_date' => now(),
            'match_status' => 'unknown_reference',
            'gcash_imported_at' => now(),
        ]);
        app(PaymentMatcher::class)->match($payment);
        $payment->refresh();

        $this->actingAs($fixture['staff'])
            ->post('/gcash-confirm', [
                'gcash_payment_id' => $payment->id,
                'totp_code' => app(Google2FA::class)->getCurrentOtp($fixture['secret']),
            ])
            ->assertRedirect();

        $bill = $fixture['bill']->fresh();
        $this->assertSame('partial_payment', $payment->match_status);
        $this->assertSame('partially_paid', $bill->status);
        $this->assertSame(400.0, $bill->paidAmount());
        $this->assertSame(600.0, $bill->outstandingBalance());
        $this->assertDatabaseHas('electronic_confirmations', [
            'gcash_payment_id' => $payment->id,
            'amount' => 400,
            'imported_amount' => 415,
            'applied_amount' => 400,
            'service_fee_amount' => 15,
            'remaining_balance' => 600,
        ]);
    }

    public function test_overpayment_pays_later_bills_then_keeps_the_remainder_as_credit(): void
    {
        $fixture = $this->staffAndBill();
        $nextPeriod = BillingPeriod::create([
            'name' => 'February 2027',
            'period_start' => '2027-02-01',
            'period_end' => '2027-02-28',
            'due_date' => '2027-03-15',
            'status' => 'open',
        ]);
        $nextBill = Bill::create([
            'household_id' => $fixture['bill']->household_id,
            'billing_period_id' => $nextPeriod->id,
            'consumption' => 20,
            'amount' => 200,
            'due_date' => '2027-03-15',
            'status' => 'unpaid',
        ]);
        $payment = GcashPayment::create([
            'reference_number' => 'SUL-POB-000001',
            'amount' => 700,
            'payment_date' => now(),
            'match_status' => 'unknown_reference',
            'gcash_imported_at' => now(),
        ]);
        app(PaymentMatcher::class)->match($payment);
        $payment->refresh();

        $this->actingAs($fixture['staff'])
            ->post('/gcash-confirm', [
                'gcash_payment_id' => $payment->id,
                'totp_code' => app(Google2FA::class)->getCurrentOtp($fixture['secret']),
            ])
            ->assertRedirect();

        $confirmation = \App\Models\ElectronicConfirmation::where('gcash_payment_id', $payment->id)->firstOrFail();
        $this->assertSame('overpayment', $payment->match_status);
        $this->assertSame('paid', $fixture['bill']->fresh()->status);
        $this->assertSame('paid', $nextBill->fresh()->status);
        $this->assertSame(360.0, $fixture['bill']->fresh()->paidAmount());
        $this->assertSame(200.0, $nextBill->fresh()->paidAmount());
        $this->assertSame(685.0, (float) $confirmation->amount);
        $this->assertSame(700.0, (float) $confirmation->imported_amount);
        $this->assertSame(560.0, (float) $confirmation->applied_amount);
        $this->assertSame(125.0, (float) $confirmation->credit_amount);
        $this->assertSame(15.0, (float) $confirmation->service_fee_amount);
        $this->assertSame(125.0, app(HouseholdCreditService::class)->balance($fixture['bill']->household));
    }

    public function test_a_totp_code_cannot_be_reused_for_another_payment_confirmation(): void
    {
        $fixture = $this->staffAndBill();
        $payment = GcashPayment::create([
            'reference_number' => 'SUL-POB-000001',
            'amount' => 375,
            'payment_date' => now(),
            'match_status' => 'matched',
            'bill_id' => $fixture['bill']->id,
            'gcash_imported_at' => now(),
        ]);
        $code = app(Google2FA::class)->getCurrentOtp($fixture['secret']);

        $this->actingAs($fixture['staff'])
            ->post('/gcash-confirm', [
                'gcash_payment_id' => $payment->id,
                'totp_code' => $code,
            ])
            ->assertRedirect();

        $nextPeriod = BillingPeriod::create([
            'name' => 'February 2027',
            'period_start' => '2027-02-01',
            'period_end' => '2027-02-28',
            'due_date' => '2027-03-15',
            'status' => 'open',
        ]);
        $nextBill = Bill::create([
            'household_id' => $fixture['bill']->household_id,
            'billing_period_id' => $nextPeriod->id,
            'consumption' => 20,
            'amount' => 360,
            'due_date' => '2027-03-15',
            'status' => 'pending_verification',
        ]);
        $nextPayment = GcashPayment::create([
            'reference_number' => 'SUL-POB-000001',
            'amount' => 375,
            'payment_date' => now(),
            'match_status' => 'matched',
            'bill_id' => $nextBill->id,
            'gcash_imported_at' => now(),
        ]);

        $this->post('/gcash-confirm', [
            'gcash_payment_id' => $nextPayment->id,
            'totp_code' => $code,
        ])->assertSessionHasErrors('totp_code');

        $this->assertSame('pending_verification', $nextBill->fresh()->status);
        $this->assertDatabaseCount('electronic_confirmations', 1);
    }

    public function test_totp_confirmation_attempts_are_rate_limited(): void
    {
        $fixture = $this->staffAndBill();
        $payment = GcashPayment::create([
            'reference_number' => 'SUL-POB-000001',
            'amount' => 375,
            'payment_date' => now(),
            'match_status' => 'matched',
            'bill_id' => $fixture['bill']->id,
            'gcash_imported_at' => now(),
        ]);
        $validCode = app(Google2FA::class)->getCurrentOtp($fixture['secret']);
        $invalidCode = $validCode === '000000' ? '000001' : '000000';

        $this->actingAs($fixture['staff']);

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->post('/gcash-confirm', [
                'gcash_payment_id' => $payment->id,
                'totp_code' => $invalidCode,
            ])->assertSessionHasErrors('totp_code');
        }

        $this->post('/gcash-confirm', [
            'gcash_payment_id' => $payment->id,
            'totp_code' => $validCode,
        ])->assertSessionHasErrors('totp_code');

        $this->assertSame('pending_verification', $fixture['bill']->fresh()->status);
        $this->assertDatabaseCount('electronic_confirmations', 0);
    }

    public function test_reimported_payment_is_flagged_and_requires_manual_separation_before_matching(): void
    {
        $fixture = $this->staffAndBill();
        $this->actingAs($fixture['staff']);
        $emailLine = 'GCASH_PAYMENT|SUL-POB-000001|375.00|2027-01-20 10:30:00';

        $this->post('/gcash-import', [
            'email_file' => UploadedFile::fake()->createWithContent('gcash-payment.eml', $emailLine),
        ])->assertRedirect();

        $original = GcashPayment::query()->firstOrFail();
        $this->assertSame('matched', $original->match_status);

        $fixture['bill']->update(['status' => 'paid', 'paid_at' => now()]);
        $nextPeriod = BillingPeriod::create([
            'name' => 'February 2027',
            'period_start' => '2027-02-01',
            'period_end' => '2027-02-28',
            'due_date' => '2027-03-15',
            'status' => 'open',
        ]);
        $nextBill = Bill::create([
            'household_id' => $fixture['bill']->household_id,
            'billing_period_id' => $nextPeriod->id,
            'consumption' => 20,
            'amount' => 360,
            'due_date' => '2027-03-15',
            'status' => 'unpaid',
        ]);

        $this->post('/gcash-import', [
            'email_file' => UploadedFile::fake()->createWithContent(
                'gcash-payment.eml',
                'GCASH_PAYMENT|SUL-POB-000001|375.00|2027-01-20 10:30:00',
            ),
        ])->assertRedirect()->assertSessionHas('success', fn (string $message) => str_contains($message, 'possible duplicate'));

        $duplicate = GcashPayment::query()->where('id', '<>', $original->id)->firstOrFail();
        $this->assertSame('possible_duplicate', $duplicate->match_status);
        $this->assertSame($original->id, $duplicate->duplicate_of_id);
        $this->assertNull($duplicate->bill_id);

        $this->get('/gcash-import')
            ->assertInertia(fn ($page) => $page
                ->component('gcash/index')
                ->has('possibleDuplicates', 1)
                ->where('possibleDuplicates.0.id', $duplicate->id));

        $this->post('/gcash-confirm', [
            'gcash_payment_id' => $duplicate->id,
            'totp_code' => app(Google2FA::class)->getCurrentOtp($fixture['secret']),
        ])->assertSessionHasErrors('gcash_payment_id');

        $this->post("/gcash-import/{$duplicate->id}/mark-separate")
            ->assertRedirect()
            ->assertSessionHas('success');

        $duplicate->refresh();
        $this->assertSame('matched', $duplicate->match_status);
        $this->assertNull($duplicate->duplicate_of_id);
        $this->assertSame($nextBill->id, $duplicate->bill_id);

        $this->post('/gcash-confirm', [
            'gcash_payment_id' => $duplicate->id,
            'totp_code' => app(Google2FA::class)->getCurrentOtp($fixture['secret']),
        ])->assertRedirect();

        $this->assertSame('paid', $nextBill->fresh()->status);
    }

    public function test_equal_payments_with_distinct_timestamps_are_not_flagged_as_duplicates(): void
    {
        $fixture = $this->staffAndBill();
        $this->actingAs($fixture['staff']);

        $this->post('/gcash-import', [
            'email_file' => UploadedFile::fake()->createWithContent(
                'gcash-payment.eml',
                'GCASH_PAYMENT|SUL-POB-000001|375.00|2027-01-20 10:30:00',
            ),
        ])->assertRedirect();

        $original = GcashPayment::query()->firstOrFail();
        $fixture['bill']->update(['status' => 'paid', 'paid_at' => now()]);
        $nextPeriod = BillingPeriod::create([
            'name' => 'February 2027',
            'period_start' => '2027-02-01',
            'period_end' => '2027-02-28',
            'due_date' => '2027-03-15',
            'status' => 'open',
        ]);
        $nextBill = Bill::create([
            'household_id' => $fixture['bill']->household_id,
            'billing_period_id' => $nextPeriod->id,
            'consumption' => 20,
            'amount' => 375,
            'due_date' => '2027-03-15',
            'status' => 'unpaid',
        ]);

        $this->post('/gcash-import', [
            'email_file' => UploadedFile::fake()->createWithContent(
                'gcash-payment.eml',
                'GCASH_PAYMENT|SUL-POB-000001|375.00|2027-01-20 10:31:00',
            ),
        ])->assertRedirect();

        $separatePayment = GcashPayment::query()->where('id', '<>', $original->id)->firstOrFail();
        $this->assertNull($separatePayment->duplicate_of_id);
        $this->assertSame('matched', $separatePayment->match_status);
        $this->assertSame($nextBill->id, $separatePayment->bill_id);
    }
}
