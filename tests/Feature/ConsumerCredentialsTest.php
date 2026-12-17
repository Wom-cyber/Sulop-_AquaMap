<?php

namespace Tests\Feature;

use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ConsumerCredentialsTest extends TestCase
{
    use RefreshDatabase;

    private function staff(): User
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $user = User::factory()->create([
            'role' => 'staff',
            'email_verified_at' => now(),
            'two_factor_confirmed_at' => now(),
        ]);
        $user->assignRole('staff');

        return $user;
    }

    public function test_staff_receives_the_temporary_password_after_creating_a_consumer(): void
    {
        $staff = $this->staff();
        $classification = ConsumerClassification::create([
            'name' => 'Residential',
            'slug' => 'residential',
            'is_active' => true,
        ]);

        $this->actingAs($staff)
            ->post(route('consumers.store'), [
                'name' => 'Test Consumer',
                'email' => 'consumer@example.com',
                'first_name' => 'Test',
                'last_name' => 'Consumer',
                'classification_id' => $classification->id,
                'account_status' => 'active',
            ])
            ->assertRedirect()
            ->assertSessionHas('temporaryPassword');

        $temporaryPassword = session('temporaryPassword');
        $consumer = User::query()->where('email', 'consumer@example.com')->firstOrFail();

        $this->assertIsString($temporaryPassword);
        $this->assertTrue(Hash::check($temporaryPassword, $consumer->password));
        $this->assertTrue($consumer->force_password_change);

        $this->get(route('consumers.index'))
            ->assertInertia(fn ($page) => $page
                ->component('consumers/index')
                ->where('temporaryPassword', $temporaryPassword));
    }

    public function test_consumer_does_not_receive_a_staff_temporary_password(): void
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $consumer = User::factory()->create([
            'role' => 'consumer',
            'email_verified_at' => now(),
        ]);
        $consumer->assignRole('consumer');
        $classification = ConsumerClassification::create([
            'name' => 'Residential',
            'slug' => 'residential',
            'is_active' => true,
        ]);
        Consumer::create([
            'user_id' => $consumer->id,
            'account_number' => 'ACC-CREDENTIALS',
            'first_name' => 'Test',
            'last_name' => 'Consumer',
            'classification_id' => $classification->id,
            'account_status' => 'active',
            'account_verified_at' => now(),
        ]);

        $this->actingAs($consumer)
            ->withSession(['temporaryPassword' => 'staff-only-secret'])
            ->get(route('consumer.notifications'))
            ->assertInertia(fn ($page) => $page
                ->component('notifications/index')
                ->missing('temporaryPassword'));
    }

    public function test_staff_can_reset_a_consumer_password_without_a_fresh_totp_code(): void
    {
        $staff = $this->staff();
        $classification = ConsumerClassification::create([
            'name' => 'Residential',
            'slug' => 'residential',
            'is_active' => true,
        ]);
        $consumerUser = User::factory()->create([
            'role' => 'consumer',
            'password' => 'OriginalPassword123!',
        ]);
        $consumerUser->assignRole('consumer');
        $consumer = Consumer::create([
            'user_id' => $consumerUser->id,
            'account_number' => 'ACC-RESET-TOTP',
            'first_name' => 'Test',
            'last_name' => 'Consumer',
            'classification_id' => $classification->id,
            'account_status' => 'active',
            'account_verified_at' => now(),
        ]);

        $this->actingAs($staff)
            ->post(route('consumers.reset-password', $consumer))
            ->assertRedirect()
            ->assertSessionHas('temporaryPassword');

        $temporaryPassword = session('temporaryPassword');
        $this->assertIsString($temporaryPassword);
        $this->assertTrue(Hash::check($temporaryPassword, $consumerUser->fresh()->password));
        $this->assertTrue($consumerUser->fresh()->force_password_change);
    }

    public function test_super_admin_can_reset_an_unlinked_consumer_login(): void
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $superAdmin = User::factory()->create([
            'role' => 'super_admin',
            'email_verified_at' => now(),
            'two_factor_confirmed_at' => now(),
        ]);
        $superAdmin->assignRole('super_admin');

        $consumerUser = User::factory()->create([
            'role' => 'consumer',
            'account_status' => 'pending',
            'password' => 'OriginalPassword123!',
        ]);
        $consumerUser->assignRole('consumer');

        $this->actingAs($superAdmin)
            ->post(route('admin.users.reset-password', $consumerUser))
            ->assertRedirect()
            ->assertSessionHas('temporaryPassword');

        $temporaryPassword = session('temporaryPassword');
        $consumerUser->refresh();

        $this->assertIsString($temporaryPassword);
        $this->assertTrue(Hash::check($temporaryPassword, $consumerUser->password));
        $this->assertTrue($consumerUser->force_password_change);
        $this->assertNotNull($consumerUser->temporary_password_expires_at);
        $this->assertNull($consumerUser->consumer);
    }

    public function test_staff_cannot_use_the_super_admin_user_reset_route(): void
    {
        $staff = $this->staff();
        $consumerUser = User::factory()->create(['role' => 'consumer']);
        $consumerUser->assignRole('consumer');

        $this->actingAs($staff)
            ->post(route('admin.users.reset-password', $consumerUser))
            ->assertForbidden();
    }
}
