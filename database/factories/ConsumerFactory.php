<?php

namespace Database\Factories;

use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Consumer>
 */
class ConsumerFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'account_number' => fake()->unique()->numerify('ACC-####'),
            'first_name' => fake()->firstName(),
            'middle_name' => null,
            'last_name' => fake()->lastName(),
            'phone' => fake()->numerify('09#########'),
            'classification_id' => ConsumerClassification::factory(),
            'account_status' => 'active',
            'activated_at' => now(),
        ];
    }
}
