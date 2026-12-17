<?php

namespace Tests\Feature;

use App\Models\Barangay;
use App\Models\Bill;
use App\Models\BillingPeriod;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\GcashPayment;
use App\Models\Household;
use App\Models\OverdueNotice;
use App\Models\Purok;
use App\Models\SystemSetting;
use App\Models\User;
use App\Services\HouseholdStatusService;
use App\Services\PaymentMatcher;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class QaBusinessRuleTest extends TestCase
{
    use RefreshDatabase;

    private function roleUser(string $role): array
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $secret = app(Google2FA::class)->generateSecretKey(32);
        $user = User::factory()->create([
            'role' => $role,
            'email_verified_at' => now(),
            'two_factor_confirmed_at' => $role === 'consumer' ? null : now(),
        ]);
        if ($role !== 'consumer') {
            $user->forceFill(['two_factor_secret' => encrypt($secret)])->save();
        }
        $user->assignRole($role);

        return [$user, $secret];
    }

    private function householdFixture(string $reference = 'SUL-POB-000001'): array
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $classification = ConsumerClassification::firstOrCreate([
            'slug' => 'residential',
        ], [
            'name' => 'Residential',
            'is_active' => true,
        ]);
        $barangay = Barangay::firstOrCreate([
            'code' => 'POB',
        ], [
            'name' => 'Poblacion',
            'is_active' => true,
        ]);
        $purok = Purok::firstOrCreate([
            'barangay_id' => $barangay->id,
            'name' => 'Purok 1',
        ], [
            'is_active' => true,
        ]);
        $consumerUser = User::factory()->create([
            'role' => 'consumer',
            'email_verified_at' => now(),
        ]);
        $consumerUser->assignRole('consumer');
        $consumer = Consumer::create([
            'user_id' => $consumerUser->id,
            'account_number' => 'ACC-'.Str::upper(Str::random(6)),
            'first_name' => 'QA',
            'last_name' => 'Consumer',
            'classification_id' => $classification->id,
            'account_status' => 'active',
        ]);
        $household = Household::create([
            'consumer_id' => $consumer->id,
            'barangay_id' => $barangay->id,
            'purok_id' => $purok->id,
            'reference_number' => $reference,
            'qr_token' => (string) Str::uuid(),
            'latitude' => 6.3039,
            'longitude' => 125.3278,
            'status' => 'unpaid',
        ]);

        return compact('consumerUser', 'classification', 'barangay', 'purok', 'household');
    }

    private function createBill(Household $household, string $status, string $dueDate): Bill
    {
        $period = BillingPeriod::query()
            ->whereDate('period_start', $dueDate)
            ->whereDate('period_end', $dueDate)
            ->first();

        if (! $period) {
            $period = BillingPeriod::create([
                'name' => 'Period '.$dueDate,
                'period_start' => $dueDate,
                'period_end' => $dueDate,
                'due_date' => $dueDate,
                'status' => 'closed',
            ]);
        }

        return Bill::create([
            'household_id' => $household->id,
            'billing_period_id' => $period->id,
            'consumption' => 10,
            'amount' => 180,
            'due_date' => $dueDate,
            'status' => $status,
            'paid_at' => $status === 'paid' ? $dueDate.' 12:00:00' : null,
        ]);
    }

    public function test_map_status_precedence_returns_dark_red_orange_amber_red_and_green(): void
    {
        SystemSetting::create(['key' => 'warning_overdue_months', 'value' => '1', 'group' => 'status']);
        SystemSetting::create(['key' => 'disconnection_overdue_months', 'value' => '3', 'group' => 'status']);
        $at = Carbon::create(2026, 12, 11);

        $dark = $this->householdFixture('SUL-POB-000001')['household'];
        $this->createBill($dark, 'unpaid', '2026-09-15');
        $this->createBill($dark, 'unpaid', '2026-10-15');
        $this->createBill($dark, 'unpaid', '2026-11-15');

        $orange = $this->householdFixture('SUL-POB-000002')['household'];
        $this->createBill($orange, 'unpaid', '2026-11-15');

        $amber = $this->householdFixture('SUL-POB-000003')['household'];
        $this->createBill($amber, 'pending_verification', '2026-11-15');

        $red = $this->householdFixture('SUL-POB-000004')['household'];
        $this->createBill($red, 'unpaid', '2027-01-15');

        $green = $this->householdFixture('SUL-POB-000005')['household'];
        $this->createBill($green, 'paid', '2026-12-15');

        $service = app(HouseholdStatusService::class);
        $this->assertSame('disconnection_notice', $service->compute($dark, $at)['status']);
        $this->assertSame('warning', $service->compute($orange, $at)['status']);
        $this->assertSame('pending_verification', $service->compute($amber, $at)['status']);
        $this->assertSame('unpaid', $service->compute($red, $at)['status']);
        $this->assertSame('paid', $service->compute($green, $at)['status']);
    }

    public function test_pending_bill_does_not_trigger_warning_or_disconnection(): void
    {
        SystemSetting::create(['key' => 'warning_overdue_months', 'value' => '1', 'group' => 'status']);
        SystemSetting::create(['key' => 'disconnection_overdue_months', 'value' => '3', 'group' => 'status']);
        $household = $this->householdFixture()['household'];
        $this->createBill($household, 'pending_verification', '2026-11-15');

        $result = app(HouseholdStatusService::class)->compute(
            $household,
            Carbon::create(2026, 12, 11),
        );

        $this->assertSame('pending_verification', $result['status']);
        $this->assertSame(0, $result['overdue_months']);
    }

    public function test_scheduler_creates_warning_and_disconnection_notices(): void
    {
        SystemSetting::create(['key' => 'warning_overdue_months', 'value' => '1', 'group' => 'status']);
        SystemSetting::create(['key' => 'disconnection_overdue_months', 'value' => '3', 'group' => 'status']);

        $warning = $this->householdFixture('SUL-POB-000001')['household'];
        $this->createBill($warning, 'unpaid', '2026-11-15');
        $disconnection = $this->householdFixture('SUL-POB-000002')['household'];
        $this->createBill($disconnection, 'unpaid', '2026-09-15');
        $this->createBill($disconnection, 'unpaid', '2026-10-15');
        $this->createBill($disconnection, 'unpaid', '2026-11-15');

        $this->artisan('aquamap:recompute-statuses')
            ->assertSuccessful();

        $this->assertDatabaseHas('overdue_notices', [
            'household_id' => $warning->id,
            'type' => 'warning',
        ]);
        $this->assertDatabaseHas('overdue_notices', [
            'household_id' => $disconnection->id,
            'type' => 'disconnection_notice',
        ]);
        $this->assertTrue(OverdueNotice::where('household_id', $warning->id)->exists());
    }

    public function test_payment_map_filters_households_by_billing_month(): void
    {
        [$staff] = $this->roleUser('staff');
        $fixture = $this->householdFixture();
        $period = BillingPeriod::create([
            'name' => 'December 2026',
            'period_start' => '2026-12-01',
            'period_end' => '2026-12-31',
            'due_date' => '2027-01-15',
            'status' => 'closed',
        ]);
        Bill::create([
            'household_id' => $fixture['household']->id,
            'billing_period_id' => $period->id,
            'consumption' => 10,
            'amount' => 180,
            'due_date' => '2027-01-15',
            'status' => 'unpaid',
        ]);
        $nextPeriod = BillingPeriod::create([
            'name' => 'January 2027',
            'period_start' => '2027-01-01',
            'period_end' => '2027-01-31',
            'due_date' => '2027-02-15',
            'status' => 'closed',
        ]);
        Bill::create([
            'household_id' => $fixture['household']->id,
            'billing_period_id' => $nextPeriod->id,
            'consumption' => 5,
            'amount' => 75,
            'due_date' => '2027-02-15',
            'status' => 'unpaid',
        ]);
        $paidPeriod = BillingPeriod::create([
            'name' => 'February 2027',
            'period_start' => '2027-02-01',
            'period_end' => '2027-02-28',
            'due_date' => '2027-03-15',
            'status' => 'closed',
        ]);
        Bill::create([
            'household_id' => $fixture['household']->id,
            'billing_period_id' => $paidPeriod->id,
            'consumption' => 10,
            'amount' => 300,
            'due_date' => '2027-03-15',
            'status' => 'paid',
            'paid_at' => '2027-03-10 12:00:00',
        ]);
        $pendingPeriod = BillingPeriod::create([
            'name' => 'November 2026',
            'period_start' => '2026-11-01',
            'period_end' => '2026-11-30',
            'due_date' => '2026-12-05',
            'status' => 'closed',
        ]);
        Bill::create([
            'household_id' => $fixture['household']->id,
            'billing_period_id' => $pendingPeriod->id,
            'consumption' => 5,
            'amount' => 90,
            'due_date' => '2026-12-05',
            'status' => 'pending_verification',
        ]);

        $this->actingAs($staff)
            ->get('/payment-map?billing_month=2026-12')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('map/index')
                ->has('households', 1)
                ->where('households.0.reference_number', $fixture['household']->reference_number)
                ->where('households.0.consumer.name', $fixture['consumerUser']->name)
                ->where('households.0.unpaidBalance', 255)
                ->where('households.0.pendingVerificationBalance', 90)
                ->where('households.0.outstandingBalance', 345)
                ->where('households.0.nextDueDate', '2026-12-05')
                ->where('mapCenter.lat', 6.5966959)
                ->where('mapCenter.lng', 125.3449838)
                ->has('barangays', 1)
                ->where('barangays.0.mapped_households_count', 1)
                ->has('mapBounds', 5));
    }

    public function test_matcher_classifies_fee_partial_overpayment_and_unknown_reference(): void
    {
        SystemSetting::create([
            'key' => 'gcash_service_fee',
            'value' => '15.00',
            'group' => 'payment',
        ]);
        SystemSetting::create([
            'key' => 'tolerance_gcash_amount',
            'value' => '15.00',
            'group' => 'payment',
        ]);
        $fixture = $this->householdFixture();
        $bill = $this->createBill($fixture['household'], 'unpaid', '2027-01-15');

        $feePayment = GcashPayment::create([
            'reference_number' => $fixture['household']->reference_number,
            'amount' => 195,
            'payment_date' => now(),
            'match_status' => 'unknown_reference',
            'gcash_imported_at' => now(),
        ]);
        app(PaymentMatcher::class)->match($feePayment);
        $this->assertSame('matched', $feePayment->refresh()->match_status);

        $partialPayment = GcashPayment::create([
            'reference_number' => $fixture['household']->reference_number,
            'amount' => 105,
            'payment_date' => now(),
            'match_status' => 'unknown_reference',
            'gcash_imported_at' => now(),
        ]);
        app(PaymentMatcher::class)->match($partialPayment);
        $partialPayment->refresh();
        $this->assertSame('partial_payment', $partialPayment->match_status);
        $this->assertSame($bill->id, $partialPayment->bill_id);

        $overpayment = GcashPayment::create([
            'reference_number' => $fixture['household']->reference_number,
            'amount' => 220,
            'payment_date' => now(),
            'match_status' => 'unknown_reference',
            'gcash_imported_at' => now(),
        ]);
        app(PaymentMatcher::class)->match($overpayment);
        $overpayment->refresh();
        $this->assertSame('overpayment', $overpayment->match_status);
        $this->assertSame($bill->id, $overpayment->bill_id);

        $mismatch = GcashPayment::create([
            'reference_number' => $fixture['household']->reference_number,
            'amount' => 0,
            'payment_date' => now(),
            'match_status' => 'unknown_reference',
            'gcash_imported_at' => now(),
        ]);
        app(PaymentMatcher::class)->match($mismatch);
        $mismatch->refresh();
        $this->assertSame('amount_mismatch', $mismatch->match_status);
        $this->assertSame($bill->id, $mismatch->bill_id);

        $unknown = GcashPayment::create([
            'reference_number' => 'SUL-POB-999999',
            'amount' => 180,
            'payment_date' => now(),
            'match_status' => 'unknown_reference',
            'gcash_imported_at' => now(),
        ]);
        app(PaymentMatcher::class)->match($unknown);
        $this->assertSame('unknown_reference', $unknown->refresh()->match_status);
    }

    public function test_login_attempt_limit_and_session_timeout_are_configurable(): void
    {
        Cache::flush();
        SystemSetting::create(['key' => 'max_login_attempts', 'value' => '1', 'group' => 'security']);
        SystemSetting::create(['key' => 'session_timeout_minutes', 'value' => '5', 'group' => 'security']);
        [$consumer] = $this->roleUser('consumer');

        $this->post('/login', [
            'email' => $consumer->email,
            'password' => 'wrong-password',
        ])
            ->assertSessionHasErrors('email');

        $this->post('/login', [
            'email' => $consumer->email,
            'password' => 'wrong-password',
        ])
            ->assertStatus(429);

        Cache::flush();
        $this->actingAs($consumer)
            ->withSession(['aquamap_last_activity' => time() - 301])
            ->get('/dashboard')
            ->assertRedirect('/login');
    }

    public function test_super_admin_can_change_water_rate_without_a_fresh_totp_code(): void
    {
        [$superAdmin] = $this->roleUser('super_admin');
        $classification = ConsumerClassification::create([
            'name' => 'Residential',
            'slug' => 'residential',
            'is_active' => true,
        ]);

        $this->actingAs($superAdmin)
            ->post('/admin/water-rates', [
                'classification_id' => $classification->id,
                'effective_date' => '2026-12-01',
                'minimum_charge' => 180,
                'minimum_cubic_meters' => 10,
                'excess_rate' => 18,
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('water_rates', [
            'classification_id' => $classification->id,
            'excess_rate' => 18,
        ]);
    }

    public function test_bulk_import_preview_lists_invalid_rows(): void
    {
        [$staff] = $this->roleUser('staff');
        $response = $this->actingAs($staff)
            ->post('/imports/households/preview', [
                'file' => UploadedFile::fake()->createWithContent(
                    'invalid.csv',
                    "name,email,barangay,purok,classification,latitude,longitude\n"
                    ."Bad Row,bad@example.test,Missing Barangay,Purok 1,Invalid,6.3039,125.3278\n",
                ),
            ])
            ->assertOk();

        $response->assertSessionHas('household_import_preview', function (array $preview) {
            return $preview['validCount'] === 0
                && $preview['errorCount'] === 1
                && str_contains(implode(' ', $preview['errors'][0]['errors']), 'barangay');
        });
    }
}
