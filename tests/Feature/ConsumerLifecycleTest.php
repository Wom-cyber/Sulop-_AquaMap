<?php

namespace Tests\Feature;

use App\Models\Barangay;
use App\Models\Bill;
use App\Models\BillingPeriod;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\Household;
use App\Models\Purok;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class ConsumerLifecycleTest extends TestCase
{
    use RefreshDatabase;

    private function staff(string $role = 'staff'): User
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $user = User::factory()->create([
            'role' => $role,
            'email_verified_at' => now(),
            'two_factor_confirmed_at' => now(),
        ]);
        $user->assignRole($role);

        return $user;
    }

    private function consumerFixture(string $status = 'active', bool $withHousehold = true): array
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $classification = ConsumerClassification::create([
            'name' => 'Residential',
            'slug' => 'residential',
            'is_active' => true,
        ]);
        $barangay = Barangay::create([
            'name' => 'Test Barangay',
            'code' => 'TST',
            'is_active' => true,
        ]);
        $purok = Purok::create([
            'barangay_id' => $barangay->id,
            'name' => 'Purok One',
            'is_active' => true,
        ]);
        $user = User::factory()->create([
            'role' => 'consumer',
            'account_status' => $status,
        ]);
        $user->assignRole('consumer');
        $consumer = Consumer::factory()->create([
            'user_id' => $user->id,
            'classification_id' => $classification->id,
            'account_status' => $status,
        ]);
        $household = $withHousehold
            ? Household::factory()->create([
                'consumer_id' => $consumer->id,
                'barangay_id' => $barangay->id,
                'purok_id' => $purok->id,
                'reference_number' => 'SUL-'.$barangay->code.'-000001',
                'qr_token' => (string) Str::uuid(),
            ])
            : null;

        return compact('consumer', 'user', 'household', 'barangay', 'purok');
    }

    public function test_staff_can_activate_and_deactivate_consumer_accounts(): void
    {
        $staff = $this->staff();
        $fixture = $this->consumerFixture();

        $this->actingAs($staff)
            ->patch(route('consumers.update', $fixture['consumer']), ['account_status' => 'inactive'])
            ->assertRedirect();

        $this->assertSame('inactive', $fixture['consumer']->fresh()->account_status);
        $this->assertSame('inactive', $fixture['user']->fresh()->account_status);

        $this->actingAs($staff)
            ->patch(route('consumers.update', $fixture['consumer']), ['account_status' => 'active'])
            ->assertRedirect();

        $this->assertSame('active', $fixture['consumer']->fresh()->account_status);
        $this->assertSame('active', $fixture['user']->fresh()->account_status);
    }

    public function test_trashing_consumer_preserves_bills_and_restore_returns_original_status(): void
    {
        $staff = $this->staff();
        $fixture = $this->consumerFixture('suspended');
        $billingPeriod = BillingPeriod::create([
            'name' => 'Test Billing Period',
            'period_start' => now()->startOfMonth()->toDateString(),
            'period_end' => now()->endOfMonth()->toDateString(),
            'due_date' => now()->addDays(15)->toDateString(),
            'status' => 'published',
        ]);
        $bill = Bill::factory()->create([
            'household_id' => $fixture['household']->id,
            'billing_period_id' => $billingPeriod->id,
        ]);

        $this->actingAs($staff)
            ->delete(route('consumers.destroy', $fixture['consumer']))
            ->assertRedirect();

        $this->assertSoftDeleted('consumers', ['id' => $fixture['consumer']->id]);
        $this->assertSoftDeleted('households', ['id' => $fixture['household']->id]);
        $this->assertDatabaseHas('bills', ['id' => $bill->id]);
        $this->assertSame('inactive', $fixture['user']->fresh()->account_status);

        $this->actingAs($staff)
            ->post(route('consumers.restore', $fixture['consumer']->id))
            ->assertRedirect();

        $this->assertDatabaseHas('consumers', [
            'id' => $fixture['consumer']->id,
            'deleted_at' => null,
            'account_status' => 'suspended',
        ]);
        $this->assertDatabaseHas('households', [
            'id' => $fixture['household']->id,
            'deleted_at' => null,
            'trashed_with_consumer_at' => null,
        ]);
        $this->assertSame('suspended', $fixture['user']->fresh()->account_status);
    }

    public function test_restore_does_not_restore_households_trashed_separately(): void
    {
        $staff = $this->staff();
        $fixture = $this->consumerFixture();
        $separatelyTrashedHousehold = $fixture['household'];
        $separatelyTrashedHousehold->delete();

        $this->actingAs($staff)->delete(route('consumers.destroy', $fixture['consumer']));
        $this->actingAs($staff)->post(route('consumers.restore', $fixture['consumer']->id));

        $this->assertSoftDeleted('households', [
            'id' => $fixture['household']->id,
        ]);
        $this->assertDatabaseHas('households', [
            'id' => $separatelyTrashedHousehold->id,
            'trashed_with_consumer_at' => null,
        ]);
    }

    public function test_only_super_admin_can_permanently_delete_and_history_blocks_deletion(): void
    {
        $fixture = $this->consumerFixture();
        $staff = $this->staff();
        $superAdmin = $this->staff('super_admin');

        $this->actingAs($staff)->delete(route('consumers.destroy', $fixture['consumer']));
        $this->actingAs($staff)
            ->delete(route('consumers.force-delete', $fixture['consumer']->id))
            ->assertForbidden();

        $this->actingAs($superAdmin)
            ->from(route('consumers.index', ['view' => 'trash']))
            ->delete(route('consumers.force-delete', $fixture['consumer']->id))
            ->assertRedirect(route('consumers.index', ['view' => 'trash']))
            ->assertSessionHasErrors('consumer');

        $this->assertSoftDeleted('consumers', ['id' => $fixture['consumer']->id]);
    }

    public function test_super_admin_can_permanently_delete_consumer_without_linked_history(): void
    {
        $superAdmin = $this->staff('super_admin');
        $fixture = $this->consumerFixture('active', false);

        $this->actingAs($superAdmin)->delete(route('consumers.destroy', $fixture['consumer']));
        $this->actingAs($superAdmin)
            ->delete(route('consumers.force-delete', $fixture['consumer']->id))
            ->assertRedirect();

        $this->assertDatabaseMissing('consumers', ['id' => $fixture['consumer']->id]);
        $this->assertDatabaseMissing('users', ['id' => $fixture['user']->id]);
    }
}
