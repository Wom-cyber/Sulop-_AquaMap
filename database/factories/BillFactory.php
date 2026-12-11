<?php

namespace Database\Factories;

use App\Models\Bill;
use App\Models\BillingPeriod;
use App\Models\Household;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Bill>
 */
class BillFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'household_id' => Household::factory(),
            'billing_period_id' => BillingPeriod::factory(),
            'meter_reading_id' => null,
            'consumption' => fake()->randomFloat(2, 5, 40),
            'amount' => fake()->randomFloat(2, 180, 800),
            'due_date' => now()->addDays(15),
            'status' => 'unpaid',
            'paid_at' => null,
        ];
    }
}
