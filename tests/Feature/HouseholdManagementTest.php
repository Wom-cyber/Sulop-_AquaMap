<?php

namespace Tests\Feature;

use App\Models\Barangay;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\Household;
use App\Models\Purok;
use App\Models\User;
use App\Services\HouseholdReferenceService;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class HouseholdManagementTest extends TestCase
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

    private function householdFixture(): array
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $barangay = Barangay::create(['name' => 'Test Barangay', 'code' => 'TST', 'is_active' => true]);
        $purok = Purok::create(['barangay_id' => $barangay->id, 'name' => 'Purok One', 'is_active' => true]);
        $classification = ConsumerClassification::create(['name' => 'Residential', 'slug' => 'residential', 'is_active' => true]);
        $consumerUser = User::factory()->create(['role' => 'consumer']);
        $consumerUser->assignRole('consumer');
        $consumer = Consumer::create([
            'user_id' => $consumerUser->id,
            'account_number' => 'ACC-0001',
            'first_name' => 'Private',
            'last_name' => 'Name',
            'classification_id' => $classification->id,
            'account_status' => 'active',
            'activated_at' => now(),
        ]);
        $household = Household::create([
            'consumer_id' => $consumer->id,
            'barangay_id' => $barangay->id,
            'purok_id' => $purok->id,
            'reference_number' => 'SUL-TST-000001',
            'qr_token' => (string) Str::uuid(),
            'latitude' => 6.3039,
            'longitude' => 125.3278,
            'status' => 'unpaid',
        ]);

        return compact('barangay', 'purok', 'classification', 'consumer', 'household');
    }

    public function test_public_qr_page_exposes_no_personal_name(): void
    {
        $fixture = $this->householdFixture();

        $response = $this->get('/qr/'.$fixture['household']->qr_token);

        $response->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('households/public')
                ->where('referenceNumber', 'SUL-TST-000001')
                ->where('currentBillAmount', null)
                ->where('dueDate', null)
                ->missing('consumer')
                ->missing('address')
                ->missing('firstName')
                ->missing('lastName'));
    }

    public function test_staff_can_create_household_with_unique_reference(): void
    {
        $staff = $this->staff();
        $fixture = $this->householdFixture();

        $response = $this->actingAs($staff)->post('/households', [
            'consumer_id' => $fixture['consumer']->id,
            'barangay_id' => $fixture['barangay']->id,
            'purok_id' => $fixture['purok']->id,
            'address' => 'Test address',
            'latitude' => 6.3040,
            'longitude' => 125.3280,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('households', [
            'barangay_id' => $fixture['barangay']->id,
            'purok_id' => $fixture['purok']->id,
            'latitude' => 6.3040,
        ]);
    }

    public function test_reference_number_uses_barangay_code_and_is_never_reused(): void
    {
        $fixture = $this->householdFixture();
        $reference = app(HouseholdReferenceService::class)->generate($fixture['barangay']);

        $this->assertSame('SUL-TST-000002', $reference);

        $fixture['household']->delete();
        $deletedReference = app(HouseholdReferenceService::class)->generate($fixture['barangay']);
        $this->assertSame('SUL-TST-000002', $deletedReference);
    }

    public function test_consumer_cannot_create_household(): void
    {
        $fixture = $this->householdFixture();

        $this->actingAs($fixture['consumer']->user)
            ->post('/households', [])
            ->assertForbidden();
    }
}
