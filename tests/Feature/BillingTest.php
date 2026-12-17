<?php

namespace Tests\Feature;

use App\Models\Barangay;
use App\Models\Bill;
use App\Models\BillingPeriod;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\Household;
use App\Models\HouseholdCreditTransaction;
use App\Models\Purok;
use App\Services\HouseholdCreditService;
use App\Models\SystemSetting;
use App\Models\User;
use App\Models\WaterRate;
use App\Models\WaterRateTier;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class BillingTest extends TestCase
{
    use RefreshDatabase;

    private function staffAndFixture(): array
    {
        $this->seed(RoleAndPermissionSeeder::class);
        SystemSetting::create(['key' => 'high_consumption_cubic_meters', 'value' => '100', 'group' => 'billing']);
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
            'account_number' => 'ACC-0001',
            'first_name' => 'Test',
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
        $rate = WaterRate::create([
            'classification_id' => $classification->id,
            'effective_date' => '2027-01-01',
            'minimum_charge' => 180,
            'minimum_cubic_meters' => 10,
            'excess_rate' => 18,
            'is_active' => true,
        ]);
        WaterRateTier::create([
            'water_rate_id' => $rate->id,
            'from_cubic_meters' => 11,
            'to_cubic_meters' => null,
            'rate_per_cubic_meter' => 18,
        ]);

        return compact('staff', 'barangay', 'purok', 'household', 'period');
    }

    public function test_staff_rejects_negative_meter_reading_change(): void
    {
        $fixture = $this->staffAndFixture();

        $this->actingAs($fixture['staff'])
            ->post('/meter-readings', [
                'billing_period_id' => $fixture['period']->id,
                'barangay_id' => $fixture['barangay']->id,
                'purok_id' => $fixture['purok']->id,
                'readings' => [
                    ['household_id' => $fixture['household']->id, 'current_reading' => -5],
                ],
            ])
            ->assertSessionHasErrors();

        $this->assertDatabaseMissing('meter_readings', ['household_id' => $fixture['household']->id]);
    }

    public function test_staff_generates_bill_from_reading(): void
    {
        $fixture = $this->staffAndFixture();

        $this->actingAs($fixture['staff'])
            ->post('/meter-readings', [
                'billing_period_id' => $fixture['period']->id,
                'barangay_id' => $fixture['barangay']->id,
                'purok_id' => $fixture['purok']->id,
                'readings' => [
                    ['household_id' => $fixture['household']->id, 'current_reading' => 25],
                ],
            ])
            ->assertRedirect();

        $this->actingAs($fixture['staff'])
            ->post('/billing/generate', [
                'billing_period_id' => $fixture['period']->id,
                'household_ids' => [$fixture['household']->id],
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('bills', [
            'household_id' => $fixture['household']->id,
            'billing_period_id' => $fixture['period']->id,
            'consumption' => 25,
            'amount' => 450,
            'status' => 'unpaid',
        ]);

        $bill = Bill::query()
            ->where('household_id', $fixture['household']->id)
            ->where('billing_period_id', $fixture['period']->id)
            ->firstOrFail();

        $this->assertSame(450.0, (float) $bill->amount);
        $this->assertSame(450, $bill->rate_breakdown['amount']);
        $this->assertSame('2027-01-01', $bill->rate_breakdown['effectiveDate']);
    }

    public function test_existing_household_credit_is_applied_when_a_bill_is_generated(): void
    {
        $fixture = $this->staffAndFixture();
        HouseholdCreditTransaction::create([
            'household_id' => $fixture['household']->id,
            'type' => 'credit',
            'amount' => 200,
            'description' => 'Verified prior overpayment.',
        ]);

        $this->actingAs($fixture['staff'])
            ->post('/meter-readings', [
                'billing_period_id' => $fixture['period']->id,
                'barangay_id' => $fixture['barangay']->id,
                'purok_id' => $fixture['purok']->id,
                'readings' => [
                    ['household_id' => $fixture['household']->id, 'current_reading' => 25],
                ],
            ])
            ->assertRedirect();

        $this->actingAs($fixture['staff'])
            ->post('/billing/generate', [
                'billing_period_id' => $fixture['period']->id,
                'household_ids' => [$fixture['household']->id],
            ])
            ->assertRedirect();

        $bill = Bill::query()
            ->where('household_id', $fixture['household']->id)
            ->where('billing_period_id', $fixture['period']->id)
            ->firstOrFail();

        $this->assertSame('partially_paid', $bill->status);
        $this->assertSame(200.0, $bill->paidAmount());
        $this->assertSame(250.0, $bill->outstandingBalance());
        $this->assertSame(0.0, app(HouseholdCreditService::class)->balance($fixture['household']));
        $this->assertDatabaseHas('household_credit_transactions', [
            'household_id' => $fixture['household']->id,
            'bill_id' => $bill->id,
            'type' => 'application',
            'amount' => 200,
        ]);
    }
}
