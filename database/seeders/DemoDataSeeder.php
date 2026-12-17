<?php

namespace Database\Seeders;

use App\Models\Barangay;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\Household;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $superAdmin = User::factory()->create([
            'name' => 'Sulop Super Admin',
            'email' => 'superadmin@sulop.local',
            'password' => Hash::make('Password123!'),
            'role' => 'super_admin',
        ]);
        $superAdmin->assignRole('super_admin');

        foreach ([
            'Water Staff One' => 'staff1@sulop.local',
            'Water Staff Two' => 'staff2@sulop.local',
        ] as $name => $email) {
            $staff = User::factory()->create([
                'name' => $name,
                'email' => $email,
                'password' => Hash::make('Password123!'),
                'role' => 'staff',
            ]);
            $staff->assignRole('staff');
        }

        $barangays = Barangay::with('puroks')->get();
        $classifications = ConsumerClassification::all();

        for ($index = 1; $index <= 50; $index++) {
            $barangay = $barangays[($index - 1) % $barangays->count()];
            $purok = $barangay->puroks->random();
            $classification = $classifications[($index - 1) % $classifications->count()];

            $user = User::factory()->create([
                'name' => "Demo Consumer {$index}",
                'email' => "consumer{$index}@sulop.local",
                'password' => Hash::make('Password123!'),
                'role' => 'consumer',
            ]);
            $user->assignRole('consumer');

            $consumer = Consumer::create([
                'user_id' => $user->id,
                'account_number' => sprintf('ACC-%04d', $index),
                'first_name' => "Consumer{$index}",
                'last_name' => 'Demo',
                'phone' => '09'.fake()->numerify('#########'),
                'classification_id' => $classification->id,
                'account_status' => 'active',
                'activated_at' => now(),
            ]);

            Household::create([
                'consumer_id' => $consumer->id,
                'barangay_id' => $barangay->id,
                'purok_id' => $purok->id,
                'reference_number' => sprintf('SUL-%s-%06d', $barangay->code, $index),
                'qr_token' => (string) Str::uuid(),
                'address' => "{$purok->name}, {$barangay->name}",
                'latitude' => config("aquamap.map.barangay_centers.{$barangay->name}.lat")
                    + fake()->randomFloat(6, -0.0007, 0.0007),
                'longitude' => config("aquamap.map.barangay_centers.{$barangay->name}.lng")
                    + fake()->randomFloat(6, -0.0007, 0.0007),
                'status' => 'unpaid',
                'status_computed_at' => now(),
            ]);
        }
    }
}
