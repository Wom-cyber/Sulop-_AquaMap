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
use Illuminate\Database\QueryException;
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

    private function householdFixture(bool $withHousehold = true): array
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
        $household = $withHousehold
            ? Household::create([
                'consumer_id' => $consumer->id,
                'barangay_id' => $barangay->id,
                'purok_id' => $purok->id,
                'reference_number' => 'SUL-TST-000001',
                'qr_token' => (string) Str::uuid(),
                'latitude' => 6.3039,
                'longitude' => 125.3278,
                'status' => 'unpaid',
            ])
            : null;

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
        $fixture = $this->householdFixture(false);

        $this->actingAs($staff)
            ->get('/households')
            ->assertInertia(fn ($page) => $page
                ->component('households/index')
                ->has('consumers', 1)
                ->where('consumers.0.id', $fixture['consumer']->id));

        $response = $this->actingAs($staff)->post('/households', [
            'consumer_id' => $fixture['consumer']->id,
            'barangay_id' => $fixture['barangay']->id,
            'purok_id' => $fixture['purok']->id,
            'address' => 'Test address',
            'latitude' => 6.3040,
            'longitude' => 125.3280,
        ]);

        $response->assertRedirect()
            ->assertInertiaFlash('toast', [
                'type' => 'success',
                'message' => 'Household and QR reference created successfully.',
            ]);
        $this->assertDatabaseHas('households', [
            'barangay_id' => $fixture['barangay']->id,
            'purok_id' => $fixture['purok']->id,
            'latitude' => 6.3040,
        ]);
    }

    public function test_staff_can_open_household_account_from_map_link(): void
    {
        $staff = $this->staff();
        $fixture = $this->householdFixture();

        $this->actingAs($staff)
            ->get('/households/'.$fixture['household']->id)
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('households/show')
                ->where('household.reference_number', $fixture['household']->reference_number)
                ->where('household.consumer.account_number', $fixture['consumer']->account_number)
                ->has('bills', 0));
    }

    public function test_consumer_cannot_be_assigned_to_a_second_active_household(): void
    {
        $staff = $this->staff();
        $fixture = $this->householdFixture();

        $this->actingAs($staff)
            ->post('/households', [
                'consumer_id' => $fixture['consumer']->id,
                'barangay_id' => $fixture['barangay']->id,
                'purok_id' => $fixture['purok']->id,
                'address' => 'A duplicate address',
                'latitude' => 6.3040,
                'longitude' => 125.3280,
            ])
            ->assertSessionHasErrors('consumer_id');

        $this->assertDatabaseCount('households', 1);
    }

    public function test_database_enforces_one_active_household_per_consumer(): void
    {
        $fixture = $this->householdFixture();

        $this->expectException(QueryException::class);

        Household::create([
            'consumer_id' => $fixture['consumer']->id,
            'barangay_id' => $fixture['barangay']->id,
            'purok_id' => $fixture['purok']->id,
            'reference_number' => 'SUL-TST-000002',
            'qr_token' => (string) Str::uuid(),
            'address' => 'Duplicate service address',
            'latitude' => 6.3040,
            'longitude' => 125.3280,
            'status' => 'unpaid',
        ]);
    }

    public function test_consumer_can_receive_a_new_active_household_after_old_one_is_trashed(): void
    {
        $staff = $this->staff();
        $fixture = $this->householdFixture();
        $fixture['household']->delete();

        $this->actingAs($staff)
            ->post('/households', [
                'consumer_id' => $fixture['consumer']->id,
                'barangay_id' => $fixture['barangay']->id,
                'purok_id' => $fixture['purok']->id,
                'address' => 'Replacement address',
                'latitude' => 6.3040,
                'longitude' => 125.3280,
            ])
            ->assertRedirect();

        $this->assertSoftDeleted('households', ['id' => $fixture['household']->id]);
        $this->assertDatabaseHas('households', [
            'consumer_id' => $fixture['consumer']->id,
            'reference_number' => 'SUL-TST-000002',
            'deleted_at' => null,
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

    public function test_staff_can_filter_consumers_by_classification_barangay_purok_and_status(): void
    {
        $staff = $this->staff();
        $fixture = $this->householdFixture();

        $this->actingAs($staff)
            ->get('/consumers?classification='.$fixture['classification']->id
                .'&barangay='.$fixture['barangay']->id
                .'&purok='.$fixture['purok']->id
                .'&account_status=active')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('consumers/index')
                ->where('consumers.data.0.account_number', 'ACC-0001')
                ->has('barangaySummaries')
                ->has('barangaySummaries.0', fn ($barangay) => $barangay
                    ->has('id')
                    ->has('name')
                    ->has('code')
                    ->has('consumer_count')
                    ->has('household_count')));
    }
}
