<?php

namespace Tests\Feature\Admin;

use App\Models\BillingPeriod;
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

    public function test_super_admin_can_create_user_without_an_additional_totp_prompt(): void
    {
        $admin = $this->superAdmin();

        $this->actingAs($admin)
            ->post('/admin/users', [
                'name' => 'QA Staff',
                'email' => 'qa.staff@example.test',
                'password' => 'Password123!456',
                'role' => 'staff',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('users', [
            'email' => 'qa.staff@example.test',
            'role' => 'staff',
            'account_status' => 'active',
            'force_password_change' => true,
        ]);

        $staff = User::where('email', 'qa.staff@example.test')->firstOrFail();
        $this->assertNotNull($staff->email_verified_at);
    }

    public function test_super_admin_can_filter_users_by_role_status_and_search(): void
    {
        $admin = $this->superAdmin();
        User::factory()->create([
            'name' => 'Mara Water Staff',
            'email' => 'mara.staff@example.test',
            'role' => 'staff',
            'account_status' => 'active',
        ]);
        User::factory()->create([
            'name' => 'Inactive Water Staff',
            'email' => 'inactive.staff@example.test',
            'role' => 'staff',
            'account_status' => 'inactive',
        ]);
        User::factory()->create([
            'name' => 'Awaiting Account Verification',
            'email' => 'awaiting.consumer@example.test',
            'role' => 'consumer',
        ]);

        $this->actingAs($admin)
            ->get('/admin/users?search=Mara&role=staff&status=active')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/users/index')
                ->where('filters.search', 'Mara')
                ->where('filters.role', 'staff')
                ->where('filters.status', 'active')
                ->has('users.data', 1)
                ->where('users.data.0.name', 'Mara Water Staff')
                ->where('counts.total', 4)
                ->where('counts.active', 3)
                ->where('counts.inactive', 1)
                ->where('counts.pending', 1));

        $this->get('/admin/users?status=pending')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('filters.status', 'pending')
                ->has('users.data', 1)
                ->where('users.data.0.name', 'Awaiting Account Verification'));
    }

    public function test_user_list_rejects_unapproved_sort_columns(): void
    {
        $admin = $this->superAdmin();

        $this->actingAs($admin)
            ->get('/admin/users?sort=name%3Bdrop%20table%20users')
            ->assertSessionHasErrors('sort');
    }

    public function test_super_admin_can_deactivate_a_user_without_an_additional_totp_prompt(): void
    {
        $admin = $this->superAdmin();
        $user = User::factory()->create(['role' => 'staff']);

        $this->actingAs($admin)
            ->patch("/admin/users/{$user->id}", [
                'account_status' => 'inactive',
            ])
            ->assertRedirect();

        $this->assertSame('inactive', $user->fresh()->account_status);
    }

    public function test_super_admin_cannot_deactivate_their_own_account(): void
    {
        $admin = $this->superAdmin();

        $this->actingAs($admin)
            ->patch("/admin/users/{$admin->id}", [
                'account_status' => 'inactive',
            ])
            ->assertSessionHasErrors('account_status');

        $this->assertSame('active', $admin->fresh()->account_status);
    }

    public function test_super_admin_can_move_user_to_trash_and_trashed_users_cannot_log_in(): void
    {
        $admin = $this->superAdmin();
        $user = User::factory()->create(['role' => 'staff']);

        $this->actingAs($admin)
            ->delete("/admin/users/{$user->id}")
            ->assertRedirect();

        $this->assertSoftDeleted('users', ['id' => $user->id]);

        auth()->logout();
        $this->post('/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->assertSessionHasErrors('email');
        $this->assertGuest();

        $this->actingAs($admin)
            ->get('/admin/users?view=trash')
            ->assertOk();
    }

    public function test_super_admin_can_restore_a_trashed_user_without_an_additional_totp_prompt(): void
    {
        $admin = $this->superAdmin();
        $user = User::factory()->create(['role' => 'staff']);
        $user->delete();

        $this->actingAs($admin)
            ->post("/admin/users/{$user->id}/restore")
            ->assertRedirect();

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'deleted_at' => null,
            'account_status' => 'inactive',
        ]);
    }

    public function test_super_admin_can_create_billing_period(): void
    {
        $admin = $this->superAdmin();

        $this->actingAs($admin)
            ->post('/admin/billing-periods', [
                'name' => 'January 2027',
                'period_start' => '2027-01-01',
                'period_end' => '2027-01-31',
                'due_date' => '2027-02-15',
                'status' => 'open',
            ])
            ->assertRedirect();

        $period = BillingPeriod::where('name', 'January 2027')->firstOrFail();
        $this->assertSame('2027-02-15', $period->due_date->toDateString());
    }

    public function test_classification_change_is_recorded_in_audit_log(): void
    {
        $admin = $this->superAdmin();

        $this->actingAs($admin)
            ->post('/admin/classifications', [
                'name' => 'Government',
                'slug' => 'government',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('activity_log', [
            'event' => 'created',
            'description' => 'Super Admin created classification',
        ]);
    }
}
