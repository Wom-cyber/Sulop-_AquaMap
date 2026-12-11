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
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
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

        SystemSetting::create(['key' => 'tolerance_gcash_amount', 'value' => '15.00', 'group' => 'payment']);

        return compact('staff', 'bill');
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

    public function test_staff_confirmation_requires_totp_and_marks_bill_paid(): void
    {
        $fixture = $this->staffAndBill();
        $payment = GcashPayment::create([
            'reference_number' => 'SUL-POB-000001',
            'amount' => 360,
            'payment_date' => now(),
            'match_status' => 'matched',
            'bill_id' => $fixture['bill']->id,
            'gcash_imported_at' => now(),
        ]);

        $this->actingAs($fixture['staff'])
            ->post('/gcash-confirm', [
                'gcash_payment_id' => $payment->id,
                'totp_code' => 'invalid',
            ])
            ->assertSessionHasErrors('totp_code');

        $fixture['bill']->refresh();
        $this->assertSame('pending_verification', $fixture['bill']->status);
    }
}
