<?php

namespace Tests\Feature;

use App\Models\Barangay;
use App\Models\Bill;
use App\Models\BillingPeriod;
use App\Models\ConsumerClassification;
use App\Models\ElectronicConfirmation;
use App\Models\GcashPayment;
use App\Models\Household;
use App\Models\Purok;
use App\Models\SystemSetting;
use App\Models\User;
use App\Services\HouseholdStatusService;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class FullBillingWorkflowTest extends TestCase
{
    use RefreshDatabase;

    private function roleUser(string $role): User
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $user = User::factory()->create([
            'role' => $role,
            'email_verified_at' => now(),
            'two_factor_confirmed_at' => now(),
        ]);
        $user->assignRole($role);

        return $user;
    }

    public function test_complete_billing_cycle_from_rate_to_paid_confirmation(): void
    {
        Storage::fake('local');
        $superAdmin = $this->roleUser('super_admin');
        $staff = $this->roleUser('staff');
        $staffTotpSecret = app(Google2FA::class)->generateSecretKey(32);
        $staff->forceFill(['two_factor_secret' => encrypt($staffTotpSecret)])->save();

        $classification = ConsumerClassification::create([
            'name' => 'Residential',
            'slug' => 'residential',
            'is_active' => true,
        ]);
        $barangay = Barangay::create([
            'name' => 'Poblacion',
            'code' => 'POB',
            'is_active' => true,
        ]);
        $purok = Purok::create([
            'barangay_id' => $barangay->id,
            'name' => 'Purok 1',
            'is_active' => true,
        ]);
        $period = BillingPeriod::create([
            'name' => 'December 2026',
            'period_start' => '2026-12-01',
            'period_end' => '2026-12-31',
            'due_date' => '2027-01-15',
            'status' => 'open',
        ]);
        SystemSetting::create([
            'key' => 'high_consumption_cubic_meters',
            'value' => '100',
            'group' => 'billing',
        ]);
        SystemSetting::create([
            'key' => 'tolerance_gcash_amount',
            'value' => '15.00',
            'group' => 'payment',
        ]);
        SystemSetting::create([
            'key' => 'gcash_service_fee',
            'value' => '15.00',
            'group' => 'payment',
        ]);

        $this->actingAs($superAdmin)
            ->post('/admin/water-rates', [
                'classification_id' => $classification->id,
                'effective_date' => '2026-12-01',
                'minimum_charge' => 180,
                'minimum_cubic_meters' => 10,
                'excess_rate' => 18,
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('water_rates', [
            'classification_id' => $classification->id,
            'minimum_charge' => 180,
            'minimum_cubic_meters' => 10,
            'excess_rate' => 18,
        ]);

        $this->actingAs($staff)
            ->post('/consumers', [
                'name' => 'Workflow Consumer',
                'email' => 'workflow@example.test',
                'phone' => '09171234567',
                'first_name' => 'Workflow',
                'middle_name' => null,
                'last_name' => 'Consumer',
                'classification_id' => $classification->id,
                'account_status' => 'active',
            ])
            ->assertRedirect();

        $consumerUser = User::where('email', 'workflow@example.test')->firstOrFail();
        $consumerUser->forceFill([
            'email_verified_at' => now(),
            'force_password_change' => false,
        ])->save();

        $consumer = $consumerUser->consumer()->firstOrFail();

        $this->actingAs($staff)
            ->post('/households', [
                'consumer_id' => $consumer->id,
                'barangay_id' => $barangay->id,
                'purok_id' => $purok->id,
                'address' => 'Purok 1',
                'latitude' => 6.3039,
                'longitude' => 125.3278,
            ])
            ->assertRedirect();

        $household = Household::where('consumer_id', $consumer->id)->firstOrFail();

        $this->actingAs($consumerUser)
            ->post('/consumer/account-verification', [
                'account_number' => $consumer->account_number,
                'consumer_name' => 'Workflow Consumer',
                'service_address' => $household->address,
                'classification_id' => $classification->id,
            ])
            ->assertRedirectToRoute('consumer.dashboard');
        $this->assertNotNull($consumer->fresh()->account_verified_at);

        $this->actingAs($staff)
            ->post('/meter-readings', [
                'billing_period_id' => $period->id,
                'barangay_id' => $barangay->id,
                'purok_id' => $purok->id,
                'readings' => [
                    [
                        'household_id' => $household->id,
                        'current_reading' => 25,
                    ],
                ],
            ])
            ->assertRedirect();

        $this->actingAs($staff)
            ->post('/billing/generate', [
                'billing_period_id' => $period->id,
                'household_ids' => [$household->id],
            ])
            ->assertRedirect();

        $bill = Bill::where('household_id', $household->id)
            ->where('billing_period_id', $period->id)
            ->firstOrFail();

        $this->assertSame('450.00', $bill->amount);
        $this->assertSame('unpaid', $bill->status);

        $this->actingAs($consumerUser->fresh())
            ->post("/consumer/bills/{$bill->id}/proof", [
                'proof' => UploadedFile::fake()->image('receipt.jpg', 800, 600),
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors()
            ->assertSessionHas('success', 'Payment screenshot uploaded. The bill is now awaiting staff verification.');

        $bill->refresh();
        $this->assertSame('pending_verification', $bill->status);
        $this->assertNull($bill->paid_at);

        $this->actingAs($staff)
            ->post('/gcash-import', [
                'email_file' => UploadedFile::fake()->createWithContent(
                    'gcash-payment.eml',
                    "GCASH_PAYMENT|{$household->reference_number}|465.00|2026-12-11 10:30:00",
                ),
            ])
            ->assertRedirect();

        $payment = GcashPayment::where('reference_number', $household->reference_number)
            ->where('bill_id', $bill->id)
            ->firstOrFail();
        $this->assertSame('matched', $payment->match_status);

        $this->actingAs($staff)
            ->post('/gcash-confirm', [
                'gcash_payment_id' => $payment->id,
                'totp_code' => app(Google2FA::class)->getCurrentOtp($staffTotpSecret),
            ])
            ->assertRedirect();

        $bill->refresh();
        $this->assertSame('paid', $bill->status);
        $this->assertNotNull($bill->paid_at);
        $this->assertDatabaseHas('electronic_confirmations', [
            'bill_id' => $bill->id,
            'gcash_payment_id' => $payment->id,
        ]);
        $this->assertTrue(ElectronicConfirmation::where('bill_id', $bill->id)->exists());

        $this->artisan('aquamap:recompute-statuses')
            ->assertSuccessful();

        $household->refresh();
        $this->assertSame('paid', $household->status);
        $this->assertSame('paid', app(HouseholdStatusService::class)->compute($household)['status']);
    }
}
