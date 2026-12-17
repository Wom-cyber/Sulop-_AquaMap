<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const BARANGAY_CENTERS = [
        'Poblacion' => [6.5981408, 125.3448375],
        'Talas' => [6.6218804, 125.3316767],
        'Palili' => [6.6181011, 125.3554147],
        'Waterfall' => [6.5792429, 125.3281045],
        'Kiblagon' => [6.5778680, 125.3480252],
    ];

    public function up(): void
    {
        DB::table('system_settings')
            ->where('key', 'sulop_default_latitude')
            ->where('value', '6.3039')
            ->update(['value' => '6.5966959']);

        DB::table('system_settings')
            ->where('key', 'sulop_default_longitude')
            ->where('value', '125.3278')
            ->update(['value' => '125.3449838']);

        $demoHouseholds = DB::table('households')
            ->join('consumers', 'consumers.id', '=', 'households.consumer_id')
            ->join('users', 'users.id', '=', 'consumers.user_id')
            ->join('barangays', 'barangays.id', '=', 'households.barangay_id')
            ->where('users.email', 'like', 'consumer%@sulop.local')
            ->whereBetween('households.latitude', [6.29, 6.32])
            ->whereBetween('households.longitude', [125.31, 125.34])
            ->get([
                'households.id',
                'barangays.name as barangay_name',
                'users.email',
            ]);

        foreach ($demoHouseholds as $household) {
            if (! preg_match('/^consumer(\d+)@sulop\.local$/', $household->email, $matches)) {
                continue;
            }

            $center = self::BARANGAY_CENTERS[$household->barangay_name] ?? null;

            if ($center === null) {
                continue;
            }

            $number = (int) $matches[1];
            $latitudeOffset = (($number % 5) - 2) * 0.00015;
            $longitudeOffset = ((intdiv($number - 1, 5) % 5) - 2) * 0.00015;

            DB::table('households')
                ->where('id', $household->id)
                ->update([
                    'latitude' => $center[0] + $latitudeOffset,
                    'longitude' => $center[1] + $longitudeOffset,
                ]);
        }
    }

    public function down(): void
    {
        // The previous demo coordinates were outside Sulop, so this correction is intentionally irreversible.
    }
};
