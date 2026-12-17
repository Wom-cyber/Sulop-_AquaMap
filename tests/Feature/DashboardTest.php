<?php

namespace Tests\Feature;

use App\Models\Barangay;
use App\Models\Bill;
use App\Models\BillingPeriod;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\ElectronicConfirmation;
use App\Models\Household;
use App\Models\Purok;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $user = User::factory()->create([
            'role' => 'staff',
            'two_factor_confirmed_at' => now(),
        ]);
        $user->assignRole('staff');
        $this->actingAs($user);

        $response = $this->get(route('dashboard'));
        $response->assertOk()->assertInertia(fn ($page) => $page->component('dashboard'));
    }

    public function test_staff_see_real_household_status_counts_and_mapped_locations()
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $staff = User::factory()->create([
            'role' => 'staff',
            'two_factor_confirmed_at' => now(),
        ]);
        $staff->assignRole('staff');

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
        $classification = ConsumerClassification::factory()->create();

        foreach (['paid', 'pending_verification', 'unpaid', 'warning', 'disconnection_notice'] as $index => $status) {
            $consumer = Consumer::factory()->create([
                'classification_id' => $classification->id,
            ]);

            Household::factory()->create([
                'consumer_id' => $consumer->id,
                'barangay_id' => $barangay->id,
                'purok_id' => $purok->id,
                'status' => $status,
                'latitude' => 6.5966959 + ($index / 1000),
                'longitude' => 125.3449838 + ($index / 1000),
            ]);
        }

        $this->actingAs($staff)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('dashboard')
                ->where('metrics.totalHouseholds', 5)
                ->where('metrics.paid', 1)
                ->where('metrics.pendingVerification', 1)
                ->where('metrics.unpaid', 1)
                ->where('metrics.warning', 1)
                ->where('metrics.disconnection', 1)
                ->where('mapPreview.locationCount', 5)
                ->has('mapPreview.households', 5)
            );
    }

    public function test_dashboard_shows_current_month_confirmed_collections_and_recent_activity()
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $staff = User::factory()->create([
            'role' => 'staff',
            'two_factor_confirmed_at' => now(),
        ]);
        $staff->assignRole('staff');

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
        $household = Household::factory()->create([
            'barangay_id' => $barangay->id,
            'purok_id' => $purok->id,
            'reference_number' => 'SUL-POB-123456',
        ]);
        $billingPeriod = BillingPeriod::create([
            'name' => 'Current Dashboard Test Period',
            'period_start' => now()->startOfMonth()->toDateString(),
            'period_end' => now()->endOfMonth()->toDateString(),
            'due_date' => now()->endOfMonth()->addDays(15)->toDateString(),
            'status' => 'closed',
        ]);
        $bill = Bill::create([
            'household_id' => $household->id,
            'billing_period_id' => $billingPeriod->id,
            'consumption' => 12,
            'amount' => 240,
            'due_date' => $billingPeriod->due_date,
            'status' => 'paid',
        ]);
        ElectronicConfirmation::create([
            'bill_id' => $bill->id,
            'confirmation_number' => 'EPC-DASHBOARD-TEST',
            'amount' => 240,
            'confirmed_at' => now(),
            'confirmed_by' => $staff->id,
        ]);

        $this->actingAs($staff)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('metrics.collectionsThisMonth', 240)
                ->where('recentActivity.0.title', 'Payment confirmed')
                ->where('recentActivity.0.description', 'SUL-POB-123456 · PHP 240.00')
            );
    }

    public function test_consumer_is_redirected_to_their_own_dashboard()
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $consumer = User::factory()->create(['role' => 'consumer']);
        $consumer->assignRole('consumer');

        $this->actingAs($consumer)
            ->get(route('dashboard'))
            ->assertRedirect(route('consumer.account-verification.show'));
    }
}
