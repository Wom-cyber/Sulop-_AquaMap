<?php

namespace Tests\Feature\Admin;

use App\Models\Barangay;
use App\Models\Consumer;
use App\Models\ConsumerAccountVerification;
use App\Models\ConsumerClassification;
use App\Models\Household;
use App\Models\Purok;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class ConsumerAccountVerificationTest extends TestCase
{
    use RefreshDatabase;

    private function fixture(): array
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $admin = User::factory()->create([
            'role' => 'super_admin',
            'email_verified_at' => now(),
            'two_factor_confirmed_at' => now(),
        ]);
        $admin->assignRole('super_admin');
        $user = User::factory()->create([
            'role' => 'consumer',
            'email_verified_at' => now(),
            'force_password_change' => false,
        ]);
        $user->assignRole('consumer');
        $barangay = Barangay::create([
            'name' => 'Poblacion',
            'code' => 'POB',
            'is_active' => true,
        ]);
        $purok = Purok::create([
            'barangay_id' => $barangay->id,
            'name' => 'Purok 1',
            'is_active' => true,
        ]);
        $classification = ConsumerClassification::create([
            'name' => 'Residential',
            'slug' => 'residential',
            'is_active' => true,
        ]);
        $consumer = Consumer::create([
            'account_number' => 'ACC-REVIEW',
            'first_name' => 'Maria',
            'last_name' => 'Santos',
            'classification_id' => $classification->id,
            'account_status' => 'active',
        ]);
        $household = Household::create([
            'consumer_id' => $consumer->id,
            'barangay_id' => $barangay->id,
            'purok_id' => $purok->id,
            'reference_number' => 'SUL-POB-000003',
            'qr_token' => (string) Str::uuid(),
            'address' => 'Purok 1, Poblacion, Sulop',
            'latitude' => 6.304,
            'longitude' => 125.328,
            'status' => 'unpaid',
        ]);

        return compact('admin', 'user', 'consumer', 'household', 'classification');
    }

    private function submitMismatch(array $fixture): ConsumerAccountVerification
    {
        $this->actingAs($fixture['user'])
            ->post('/consumer/account-verification', [
                'account_number' => $fixture['consumer']->account_number,
                'consumer_name' => 'Maria Santos',
                'service_address' => 'Different address',
                'classification_id' => $fixture['classification']->id,
            ])
            ->assertSessionHasErrors('verification');

        return ConsumerAccountVerification::query()->latest('id')->firstOrFail();
    }

    public function test_super_admin_can_review_and_unlink_a_water_account_with_history(): void
    {
        $fixture = $this->fixture();
        $verification = $this->submitMismatch($fixture);

        $this->actingAs($fixture['admin'])
            ->get('/admin/water-account-verifications')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/water-account-verifications/index')
                ->has('accounts.data', 1)
                ->has('verifications.data', 1));

        $this->actingAs($fixture['admin'])
            ->patch("/admin/water-account-verifications/{$verification->id}", [
                'decision' => 'approved',
                'decision_reason' => 'Confirmed the account against the municipal register.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('consumers', [
            'id' => $fixture['consumer']->id,
            'user_id' => $fixture['user']->id,
        ]);
        $this->assertNotNull($fixture['consumer']->fresh()->account_verified_at);
        $this->assertDatabaseHas('consumer_account_verifications', [
            'id' => $verification->id,
            'status' => 'approved',
            'reviewed_by' => $fixture['admin']->id,
        ]);

        $this->actingAs($fixture['admin'])
            ->post("/admin/water-accounts/{$fixture['consumer']->id}/unlink", [
                'reason' => 'Correcting a mistaken user association.',
            ])
            ->assertRedirect();

        $this->assertNull($fixture['consumer']->fresh()->user_id);
        $this->assertNull($fixture['consumer']->fresh()->account_verified_at);
        $this->assertDatabaseHas('consumer_account_verifications', [
            'consumer_id' => $fixture['consumer']->id,
            'status' => 'unlinked',
            'reviewed_by' => $fixture['admin']->id,
        ]);
        $this->assertSame(2, ConsumerAccountVerification::count());

        $this->actingAs($fixture['user'])
            ->get('/consumer/dashboard')
            ->assertRedirectToRoute('consumer.account-verification.show');
    }

    public function test_super_admin_can_reject_a_request_without_linking_the_account(): void
    {
        $fixture = $this->fixture();
        $verification = $this->submitMismatch($fixture);

        $this->actingAs($fixture['admin'])
            ->patch("/admin/water-account-verifications/{$verification->id}", [
                'decision' => 'rejected',
                'decision_reason' => 'The submitted service address was not confirmed.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('consumer_account_verifications', [
            'id' => $verification->id,
            'status' => 'rejected',
            'reviewed_by' => $fixture['admin']->id,
        ]);
        $this->assertNull($fixture['consumer']->fresh()->user_id);
        $this->assertNull($fixture['consumer']->fresh()->account_verified_at);
    }

    public function test_staff_cannot_view_super_admin_verification_management(): void
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $staff = User::factory()->create([
            'role' => 'staff',
            'email_verified_at' => now(),
            'two_factor_confirmed_at' => now(),
        ]);
        $staff->assignRole('staff');

        $this->actingAs($staff)
            ->get('/admin/water-account-verifications')
            ->assertForbidden();
    }
}
