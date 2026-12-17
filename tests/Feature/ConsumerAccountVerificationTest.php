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

class ConsumerAccountVerificationTest extends TestCase
{
    use RefreshDatabase;

    private function fixture(bool $linked = false): array
    {
        $this->seed(RoleAndPermissionSeeder::class);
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
            'user_id' => $linked ? $user->id : null,
            'account_number' => 'ACC-0001',
            'first_name' => 'Juan',
            'middle_name' => 'Dela',
            'last_name' => 'Cruz',
            'classification_id' => $classification->id,
            'account_status' => 'active',
        ]);
        $household = Household::create([
            'consumer_id' => $consumer->id,
            'barangay_id' => $barangay->id,
            'purok_id' => $purok->id,
            'reference_number' => 'SUL-POB-000001',
            'qr_token' => (string) Str::uuid(),
            'address' => 'Purok 1, Poblacion, Sulop',
            'latitude' => 6.304,
            'longitude' => 125.328,
            'status' => 'unpaid',
        ]);

        return compact('user', 'consumer', 'household', 'classification');
    }

    private function validDetails(array $fixture): array
    {
        return [
            'account_number' => $fixture['consumer']->account_number,
            'consumer_name' => 'Juan Dela Cruz',
            'service_address' => $fixture['household']->address,
            'classification_id' => $fixture['classification']->id,
        ];
    }

    public function test_unverified_consumer_is_sent_to_verification_and_blocked_from_portal_routes(): void
    {
        $fixture = $this->fixture(linked: true);
        $billingPeriod = BillingPeriod::create([
            'name' => 'December 2026',
            'period_start' => '2026-12-01',
            'period_end' => '2026-12-31',
            'due_date' => '2027-01-15',
            'status' => 'open',
        ]);
        $bill = Bill::create([
            'household_id' => $fixture['household']->id,
            'billing_period_id' => $billingPeriod->id,
            'consumption' => 10,
            'amount' => 150,
            'due_date' => '2027-01-15',
            'status' => 'unpaid',
        ]);

        $this->actingAs($fixture['user'])
            ->get('/dashboard')
            ->assertRedirectToRoute('consumer.account-verification.show');

        foreach ([
            '/consumer/dashboard',
            '/consumer/bills',
            '/consumer/consumption',
            '/consumer/confirmations',
            '/consumer/service-requests',
            '/consumer/announcements',
            '/consumer/notifications',
        ] as $path) {
            $this->actingAs($fixture['user'])
                ->get($path)
                ->assertRedirectToRoute('consumer.account-verification.show');
        }

        $this->actingAs($fixture['user'])
            ->post("/consumer/bills/{$bill->id}/proof")
            ->assertRedirectToRoute('consumer.account-verification.show');

        $this->actingAs($fixture['user'])
            ->get('/consumer/account-verification')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('consumer/account-verification')
                ->has('classifications', 1));
    }

    public function test_matching_official_details_verify_the_existing_account_and_unlock_dashboard(): void
    {
        $fixture = $this->fixture();

        $this->actingAs($fixture['user'])
            ->post('/consumer/account-verification', $this->validDetails($fixture))
            ->assertRedirectToRoute('consumer.dashboard');

        $this->assertDatabaseHas('consumers', [
            'id' => $fixture['consumer']->id,
            'user_id' => $fixture['user']->id,
        ]);
        $this->assertNotNull($fixture['consumer']->fresh()->account_verified_at);
        $this->assertDatabaseHas('consumer_account_verifications', [
            'consumer_id' => $fixture['consumer']->id,
            'requested_by' => $fixture['user']->id,
            'status' => 'verified',
        ]);

        $this->actingAs($fixture['user']->fresh())
            ->get('/consumer/dashboard')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('consumer/dashboard')
                ->where('account.accountNumber', 'ACC-0001')
                ->where('account.name', 'Juan Dela Cruz')
                ->where('account.classification', 'Residential')
                ->where('account.serviceAddresses.0', 'Purok 1, Poblacion, Sulop'));
    }

    public function test_mismatched_details_are_recorded_without_activating_or_creating_an_account(): void
    {
        $fixture = $this->fixture();
        $details = $this->validDetails($fixture);
        $details['service_address'] = 'Different address';

        $this->actingAs($fixture['user'])
            ->post('/consumer/account-verification', $details)
            ->assertSessionHasErrors([
                'verification' => 'We could not verify these details against the official water account records. Check the information against your latest water bill and try again. If you still need help, contact the Municipal Water System Office. A review request has been recorded.',
            ]);

        $this->assertNull($fixture['consumer']->fresh()->user_id);
        $this->assertNull($fixture['consumer']->fresh()->account_verified_at);
        $this->assertSame(1, Consumer::count());
        $this->assertDatabaseHas('consumer_account_verifications', [
            'consumer_id' => $fixture['consumer']->id,
            'status' => 'needs_review',
        ]);

        $this->actingAs($fixture['user']->fresh())
            ->get('/consumer/account-verification')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('reviewPending', true)
                ->component('consumer/account-verification'));
    }

    public function test_consumer_can_correct_a_failed_submission_and_verify_the_account(): void
    {
        $fixture = $this->fixture();
        $details = $this->validDetails($fixture);
        $details['consumer_name'] = 'Incorrect Name';

        $this->actingAs($fixture['user'])
            ->post('/consumer/account-verification', $details)
            ->assertSessionHasErrors('verification');

        $this->actingAs($fixture['user']->fresh())
            ->post('/consumer/account-verification', $this->validDetails($fixture))
            ->assertRedirectToRoute('consumer.dashboard');

        $this->assertNotNull($fixture['consumer']->fresh()->account_verified_at);
        $this->assertDatabaseHas('consumer_account_verifications', [
            'consumer_id' => $fixture['consumer']->id,
            'status' => 'superseded',
        ]);
        $this->assertDatabaseHas('consumer_account_verifications', [
            'consumer_id' => $fixture['consumer']->id,
            'status' => 'verified',
        ]);
    }

    public function test_claimed_water_account_cannot_be_linked_to_a_second_user(): void
    {
        $first = $this->fixture();
        $this->actingAs($first['user'])
            ->post('/consumer/account-verification', $this->validDetails($first))
            ->assertRedirectToRoute('consumer.dashboard');

        $secondUser = User::factory()->create([
            'role' => 'consumer',
            'email_verified_at' => now(),
            'force_password_change' => false,
        ]);
        $secondUser->assignRole('consumer');
        $details = $this->validDetails($first);

        $this->actingAs($secondUser)
            ->post('/consumer/account-verification', $details)
            ->assertSessionHasErrors('verification');

        $this->assertSame($first['user']->id, $first['consumer']->fresh()->user_id);
        $this->assertSame(0, Consumer::where('user_id', $secondUser->id)->count());
        $this->assertNull($secondUser->consumer()->first());
    }

    public function test_user_cannot_link_a_second_water_account(): void
    {
        $first = $this->fixture();
        $this->actingAs($first['user'])
            ->post('/consumer/account-verification', $this->validDetails($first))
            ->assertRedirectToRoute('consumer.dashboard');

        $second = Consumer::create([
            'account_number' => 'ACC-0002',
            'first_name' => 'Juan',
            'middle_name' => 'Dela',
            'last_name' => 'Cruz',
            'classification_id' => $first['classification']->id,
            'account_status' => 'active',
        ]);
        Household::create([
            'consumer_id' => $second->id,
            'barangay_id' => $first['household']->barangay_id,
            'purok_id' => $first['household']->purok_id,
            'reference_number' => 'SUL-POB-000002',
            'qr_token' => (string) Str::uuid(),
            'address' => 'Purok 2, Poblacion, Sulop',
            'latitude' => 6.305,
            'longitude' => 125.329,
            'status' => 'unpaid',
        ]);

        $this->actingAs($first['user'])
            ->post('/consumer/account-verification', [
                'account_number' => $second->account_number,
                'consumer_name' => 'Juan Dela Cruz',
                'service_address' => 'Purok 2, Poblacion, Sulop',
                'classification_id' => $first['classification']->id,
            ])
            ->assertSessionHasErrors('verification');

        $this->assertNull($second->fresh()->user_id);
        $this->assertSame($first['consumer']->id, $first['user']->consumer()->firstOrFail()->id);
    }

    public function test_verification_requires_all_fields_and_does_not_create_records_on_invalid_input(): void
    {
        $fixture = $this->fixture();

        $this->actingAs($fixture['user'])
            ->post('/consumer/account-verification', [])
            ->assertSessionHasErrors([
                'account_number',
                'consumer_name',
                'service_address',
                'classification_id',
            ]);

        $this->assertDatabaseCount('consumer_account_verifications', 0);
        $this->assertNull($fixture['consumer']->fresh()->account_verified_at);
    }
}
