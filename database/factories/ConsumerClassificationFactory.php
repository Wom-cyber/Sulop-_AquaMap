<?php

namespace Database\Factories;

use App\Models\ConsumerClassification;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ConsumerClassification>
 */
class ConsumerClassificationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->randomElement(['Residential', 'Commercial', 'Industrial', 'Institutional']),
            'slug' => fake()->unique()->slug(),
            'is_active' => true,
        ];
    }
}
