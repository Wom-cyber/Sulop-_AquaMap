<?php

namespace Tests\Feature\Auth;

use App\Models\Consumer;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PhaseThreeSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_inactive_accounts_cannot_access_protected_pages(): void
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $user = User::factory()->create(['account_status' => 'suspended']);

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertRedirect('/login');
    }

    public function test_staff_users_are_redirected_to_2fa_setup_before_dashboard(): void
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $user = User::factory()->create(['role' => 'staff']);
        $user->assignRole('staff');

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertRedirect('/settings/security');

        $this->actingAs($user)
            ->get('/consumers')
            ->assertRedirect('/settings/security');
    }

    public function test_super_admin_users_are_required_to_configure_totp_before_admin_pages(): void
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $user = User::factory()->create(['role' => 'super_admin']);
        $user->assignRole('super_admin');

        $this->actingAs($user)
            ->get('/admin/users')
            ->assertRedirect('/settings/security');
    }

    public function test_staff_can_reset_a_consumer_password_and_force_a_change(): void
    {
        $this->seed(RoleAndPermissionSeeder::class);

        $staff = User::factory()->create([
            'role' => 'staff',
            'two_factor_confirmed_at' => now(),
        ]);
        $staff->assignRole('staff');
        $consumerUser = User::factory()->create(['role' => 'consumer']);
        $consumerUser->assignRole('consumer');
        $consumer = Consumer::factory()->create(['user_id' => $consumerUser->id]);

        $this->actingAs($staff)
            ->post("/consumers/{$consumer->id}/reset-password")
            ->assertRedirect();

        $consumerUser->refresh();
        $this->assertTrue($consumerUser->force_password_change);
        $this->assertNotNull($consumerUser->temporary_password_expires_at);
    }
}
