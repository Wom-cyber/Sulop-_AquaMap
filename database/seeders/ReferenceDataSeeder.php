<?php

namespace Database\Seeders;

use App\Models\Barangay;
use App\Models\ConsumerClassification;
use App\Models\Purok;
use App\Models\SystemSetting;
use App\Models\WaterRate;
use App\Models\WaterRateTier;
use Illuminate\Database\Seeder;

class ReferenceDataSeeder extends Seeder
{
    public function run(): void
    {
        $barangays = [
            ['name' => 'Poblacion', 'code' => 'POB', 'puroks' => ['Purok 1', 'Purok 2', 'Purok 3', 'Purok 4']],
            ['name' => 'Talas', 'code' => 'TAL', 'puroks' => ['Purok 1', 'Purok 2', 'Purok 3']],
            ['name' => 'Palili', 'code' => 'PAL', 'puroks' => ['Purok 1', 'Purok 2', 'Purok 3', 'Purok 4']],
            ['name' => 'Waterfall', 'code' => 'WAT', 'puroks' => ['Purok 1', 'Purok 2']],
            ['name' => 'Kiblagon', 'code' => 'KIB', 'puroks' => ['Purok 1', 'Purok 2', 'Purok 3']],
        ];

        foreach ($barangays as $barangayData) {
            $barangay = Barangay::create([
                'name' => $barangayData['name'],
                'code' => $barangayData['code'],
                'is_active' => true,
            ]);

            foreach ($barangayData['puroks'] as $purokName) {
                Purok::create([
                    'barangay_id' => $barangay->id,
                    'name' => $purokName,
                    'is_active' => true,
                ]);
            }
        }

        $classifications = [
            ['name' => 'Residential', 'slug' => 'residential'],
            ['name' => 'Commercial', 'slug' => 'commercial'],
            ['name' => 'Industrial', 'slug' => 'industrial'],
            ['name' => 'Institutional', 'slug' => 'institutional'],
        ];

        foreach ($classifications as $classification) {
            $model = ConsumerClassification::create($classification + ['is_active' => true]);

            $minimumCharge = match ($classification['slug']) {
                'residential' => 180.00,
                'commercial' => 300.00,
                'industrial' => 500.00,
                'institutional' => 250.00,
            };

            $rate = WaterRate::create([
                'classification_id' => $model->id,
                'effective_date' => '2026-01-01',
                'minimum_charge' => $minimumCharge,
                'minimum_cubic_meters' => 10,
                'excess_rate' => $minimumCharge / 10,
                'is_active' => true,
            ]);

            WaterRateTier::create([
                'water_rate_id' => $rate->id,
                'from_cubic_meters' => 1,
                'to_cubic_meters' => 10,
                'rate_per_cubic_meter' => 0,
            ]);
            WaterRateTier::create([
                'water_rate_id' => $rate->id,
                'from_cubic_meters' => 11,
                'to_cubic_meters' => null,
                'rate_per_cubic_meter' => $minimumCharge / 10,
            ]);
        }

        $settings = [
            'warning_overdue_months' => ['1', 'status'],
            'disconnection_overdue_months' => ['3', 'status'],
            'gcash_service_fee' => ['15.00', 'payment'],
            'tolerance_gcash_amount' => ['15.00', 'payment'],
            'max_login_attempts' => ['5', 'security'],
            'session_timeout_minutes' => ['120', 'security'],
            'sulop_default_latitude' => [(string) config('aquamap.map.center.lat'), 'map'],
            'sulop_default_longitude' => [(string) config('aquamap.map.center.lng'), 'map'],
            'high_consumption_cubic_meters' => ['100', 'billing'],
            'email_notifications_enabled' => ['0', 'notifications'],
        ];

        foreach ($settings as $key => [$value, $group]) {
            SystemSetting::create(['key' => $key, 'value' => $value, 'group' => $group]);
        }
    }
}
