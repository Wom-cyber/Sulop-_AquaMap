<?php

namespace Tests\Unit;

use App\Models\Barangay;
use App\Models\Bill;
use App\Models\BillingPeriod;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\Household;
use App\Models\Purok;
use App\Models\SystemSetting;
use App\Models\User;
use App\Services\HouseholdStatusService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class HouseholdStatusServiceTest extends TestCase
{
    use RefreshDatabase;

    private function householdFixture(): Household
    {
        SystemSetting::create(['key' => 'warning_overdue_months', 'value' => '1', 'group' => 'status']);
        SystemSetting::create(['key' => 'disconnection_overdue_months', 'value' => '3', 'group' => 'status']);

        $barangay = Barangay::create(['name' => 'Poblacion', 'code' => 'POB', 'is_active' => true]);
        $purok = Purok::create(['barangay_id' => $barangay->id, 'name' => 'Purok 1', 'is_active' => true]);
        $classification = ConsumerClassification::create(['name' => 'Residential', 'slug' => 'residential', 'is_active' => true]);
        $user = User::factory()->create(['role' => 'consumer']);
        $consumer = Consumer::create([
            'user_id' => $user->id,
            'account_number' => 'ACC-STATUS',
            'first_name' => 'Status',
            'last_name' => 'Test',
            'classification_id' => $classification->id,
            'account_status' => 'active',
        ]);

        return Household::create([
            'consumer_id' => $consumer->id,
            'barangay_id' => $barangay->id,
            'purok_id' => $purok->id,
            'reference_number' => 'SUL-POB-000001',
            'qr_token' => (string) Str::uuid(),
            'latitude' => 6.3039,
            'longitude' => 125.3278,
            'status' => 'unpaid',
        ]);
    }

    private function bill(Household $household, string $status, string $dueDate): Bill
    {
        $period = BillingPeriod::create([
            'name' => 'Status '.$dueDate,
            'period_start' => $dueDate,
            'period_end' => $dueDate,
            'due_date' => $dueDate,
            'status' => 'closed',
        ]);

        return Bill::create([
            'household_id' => $household->id,
            'billing_period_id' => $period->id,
            'consumption' => 10,
            'amount' => 180,
            'due_date' => $dueDate,
            'status' => $status,
        ]);
    }

    public function test_three_unpaid_overdue_bills_return_disconnection_notice(): void
    {
        $household = $this->householdFixture();
        $this->bill($household, 'unpaid', '2026-01-15');
        $this->bill($household, 'unpaid', '2026-02-15');
        $this->bill($household, 'unpaid', '2026-03-15');

        $result = app(HouseholdStatusService::class)->compute($household, now()->create(2026, 4, 15));

        $this->assertSame('disconnection_notice', $result['status']);
    }

    public function test_pending_verification_takes_precedence_over_unpaid_current_bill(): void
    {
        $household = $this->householdFixture();
        $this->bill($household, 'pending_verification', '2026-12-31');

        $result = app(HouseholdStatusService::class)->compute($household, now()->create(2026, 12, 11));

        $this->assertSame('pending_verification', $result['status']);
    }

    public function test_paid_household_returns_paid(): void
    {
        $household = $this->householdFixture();
        $this->bill($household, 'paid', '2026-12-31');

        $result = app(HouseholdStatusService::class)->compute($household, now()->create(2026, 12, 11));

        $this->assertSame('paid', $result['status']);
    }
}
