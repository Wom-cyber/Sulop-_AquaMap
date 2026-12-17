<?php

namespace Tests\Feature;

use App\Models\Barangay;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\Household;
use App\Models\Purok;
use App\Models\RiskPrediction;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Str;
use Tests\TestCase;

class RiskPredictionTest extends TestCase
{
    use RefreshDatabase;

    private function householdFixture(): array
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $barangay = Barangay::create(['name' => 'Poblacion', 'code' => 'POB', 'is_active' => true]);
        $purok = Purok::create(['barangay_id' => $barangay->id, 'name' => 'Purok 1', 'is_active' => true]);
        $classification = ConsumerClassification::create(['name' => 'Residential', 'slug' => 'residential', 'is_active' => true]);
        $consumerUser = User::factory()->create(['role' => 'consumer', 'email_verified_at' => now()]);
        $consumerUser->assignRole('consumer');
        $consumer = Consumer::create([
            'user_id' => $consumerUser->id,
            'account_number' => 'ACC-RISK',
            'first_name' => 'Risk',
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

        $staff = User::factory()->create([
            'role' => 'staff',
            'email_verified_at' => now(),
            'two_factor_confirmed_at' => now(),
        ]);
        $staff->assignRole('staff');

        return compact('household', 'consumerUser', 'staff');
    }

    public function test_predict_risk_command_writes_prediction_output(): void
    {
        $fixture = $this->householdFixture();
        $json = json_encode([[
            'household_id' => $fixture['household']->id,
            'risk_score' => 0.82,
            'model_name' => 'logistic_regression',
            'prediction_month' => '2026-12-01',
            'feature_snapshot' => ['late_6_months' => 2],
        ]], JSON_THROW_ON_ERROR);

        Process::fake([
            '*' => Process::sequence([
                Process::result(),
                Process::result(),
                Process::result($json),
            ]),
        ]);

        $this->artisan('aquamap:predict-risk')
            ->assertSuccessful();

        $this->assertDatabaseHas('risk_predictions', [
            'household_id' => $fixture['household']->id,
            'risk_score' => 0.82,
            'model_name' => 'logistic_regression',
        ]);
    }

    public function test_staff_page_lists_risk_scores_and_reminder_creates_notification(): void
    {
        $fixture = $this->householdFixture();
        $prediction = RiskPrediction::create([
            'household_id' => $fixture['household']->id,
            'risk_score' => 0.91,
            'model_name' => 'decision_tree',
            'prediction_month' => '2026-12-01',
            'feature_snapshot' => ['late_6_months' => 3],
        ]);

        $this->actingAs($fixture['staff'])
            ->get('/households-at-risk')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('risk/index')
                ->where('predictions.0.risk_score', '0.910000')
                ->where('predictions.0.feature_snapshot.late_6_months', 3)
                ->where('predictionMonth', '2026-12-01'));

        $this->actingAs($fixture['staff'])
            ->post("/households-at-risk/{$prediction->id}/remind")
            ->assertRedirect();

        $this->assertDatabaseHas('notifications', [
            'notifiable_id' => $fixture['consumerUser']->id,
        ]);
    }
}
