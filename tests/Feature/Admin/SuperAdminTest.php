<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SuperAdminTest extends TestCase
{
    use RefreshDatabase;

    private function superAdmin(): User
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $user = User::factory()->create([
            'role' => 'super_admin',
            'email_verified_at' => now(),
            'two_factor_confirmed_at' => now(),
        ]);
        $user->assignRole('super_admin');

        return $user;
    }

    public function test_staff_cannot_open_super_admin_pages(): void
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $staff = User::factory()->create([
            'role' => 'staff',
            'email_verified_at' => now(),
            'two_factor_confirmed_at' => now(),
        ]);
        $staff->assignRole('staff');

        $this->actingAs($staff)
            ->get('/admin/users')
            ->assertForbidden();
    }

    public function test_super_admin_can_create_a_classification(): void
    {
        $admin = $this->superAdmin();

        $this->actingAs($admin)
            ->post('/admin/classifications', [
                'name' => 'Government',
                'slug' => 'government',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('consumer_classifications', [
            'name' => 'Government',
            'slug' => 'government',
        ]);
    }

    public function test_super_admin_can_update_status_and_security_settings(): void
    {
        $admin = $this->superAdmin();

        $this->actingAs($admin)
            ->patch('/admin/settings', [
                'warning_overdue_months' => 2,
                'disconnection_overdue_months' => 4,
                'gcash_service_fee' => 15,
                'tolerance_gcash_amount' => 15,
                'max_login_attempts' => 5,
                'session_timeout_minutes' => 90,
                'high_consumption_cubic_meters' => 100,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('system_settings', [
            'key' => 'warning_overdue_months',
            'value' => '2',
        ]);
    }

    public function test_super_admin_can_create_barangay(): void
    {
        $admin = $this->superAdmin();

        $this->actingAs($admin)
            ->post('/admin/reference-data', [
                'type' => 'barangay',
                'name' => 'Test Barangay',
                'code' => 'TST',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('barangays', [
            'name' => 'Test Barangay',
            'code' => 'TST',
        ]);
    }
}
