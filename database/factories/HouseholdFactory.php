<?php

namespace Database\Factories;

use App\Models\Barangay;
use App\Models\Consumer;
use App\Models\Household;
use App\Models\Purok;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Household>
 */
class HouseholdFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'consumer_id' => Consumer::factory(),
            'barangay_id' => Barangay::factory(),
            'purok_id' => Purok::factory(),
            'reference_number' => fake()->unique()->numerify('SUL-POB-######'),
            'qr_token' => (string) Str::uuid(),
            'address' => fake()->address(),
            'latitude' => fake()->randomFloat(7, 6.5720, 6.6280),
            'longitude' => fake()->randomFloat(7, 125.3200, 125.3640),
            'status' => 'unpaid',
            'status_computed_at' => now(),
        ];
    }
}
