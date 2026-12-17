<?php

namespace Tests\Unit;

use App\Models\Barangay;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\Household;
use App\Models\Purok;
use App\Models\User;
use App\Models\WaterRate;
use App\Models\WaterRateTier;
use App\Services\RateCalculator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RateCalculatorTest extends TestCase
{
    use RefreshDatabase;

    private function householdFixture(): Household
    {
        $barangay = Barangay::create(['name' => 'Poblacion', 'code' => 'POB', 'is_active' => true]);
        $purok = Purok::create(['barangay_id' => $barangay->id, 'name' => 'Purok 1', 'is_active' => true]);
        $classification = ConsumerClassification::create(['name' => 'Residential', 'slug' => 'residential', 'is_active' => true]);
        $user = User::factory()->create(['role' => 'consumer']);
        $consumer = Consumer::create([
            'user_id' => $user->id,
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
            'qr_token' => fake()->uuid(),
            'latitude' => 6.3039,
            'longitude' => 125.3278,
            'status' => 'unpaid',
        ]);

        $rate = WaterRate::create([
            'classification_id' => $classification->id,
            'effective_date' => '2026-01-01',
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

        return $household;
    }

    public function test_minimum_charge_applies_at_and_below_included_usage(): void
    {
        $household = $this->householdFixture();

        $this->assertSame(180.0, app(RateCalculator::class)->calculate($household, 10, '2026-02-01'));
    }

    public function test_tiered_rate_applies_to_usage_above_minimum(): void
    {
        $household = $this->householdFixture();

        $this->assertSame(270.0, app(RateCalculator::class)->calculate($household, 15, '2026-02-01'));
    }

    public function test_calculation_breakdown_keeps_the_bill_total_and_records_the_applied_tier(): void
    {
        $household = $this->householdFixture();

        $breakdown = app(RateCalculator::class)->calculateWithBreakdown($household, 15, '2026-02-01');

        $this->assertSame(270.0, $breakdown['amount']);
        $this->assertSame(180.0, $breakdown['minimumCharge']);
        $this->assertSame(10, $breakdown['minimumCubicMeters']);
        $this->assertSame(5.0, $breakdown['tierCharges'][0]['cubicMeters']);
        $this->assertSame(18.0, $breakdown['tierCharges'][0]['ratePerCubicMeter']);
        $this->assertSame(90.0, $breakdown['tierCharges'][0]['amount']);
    }

    public function test_negative_consumption_is_rejected(): void
    {
        $household = $this->householdFixture();

        $this->expectException(\InvalidArgumentException::class);
        app(RateCalculator::class)->calculate($household, -1, '2026-02-01');
    }
}
