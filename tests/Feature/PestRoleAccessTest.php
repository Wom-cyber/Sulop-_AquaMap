<?php

use App\Models\Barangay;
use App\Models\Bill;
use App\Models\BillingPeriod;
use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\Household;
use App\Models\Purok;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Support\Str;

function qaRoleUser(string $role): User
{
    app(RoleAndPermissionSeeder::class)->run();
    $user = User::factory()->create([
        'role' => $role,
        'email_verified_at' => now(),
        'two_factor_confirmed_at' => $role === 'consumer' ? null : now(),
    ]);
    $user->assignRole($role);

    return $user;
}

function qaConsumerFixture(): array
{
    $consumerUser = qaRoleUser('consumer');
    $classification = ConsumerClassification::create([
        'name' => 'Residential',
        'slug' => 'residential',
        'is_active' => true,
    ]);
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
    $consumer = Consumer::create([
        'user_id' => $consumerUser->id,
        'account_number' => 'ACC-PAGE',
        'first_name' => 'Page',
        'last_name' => 'Consumer',
        'classification_id' => $classification->id,
        'account_status' => 'active',
        'account_verified_at' => now(),
    ]);
    $household = Household::create([
        'consumer_id' => $consumer->id,
        'barangay_id' => $barangay->id,
        'purok_id' => $purok->id,
        'reference_number' => 'SUL-POB-000001',
        'qr_token' => (string) Str::uuid(),
        'latitude' => 6.3039,
        'longitude' => 125.3278,
        'status' => 'unpaid',
    ]);
    $period = BillingPeriod::create([
        'name' => 'December 2026',
        'period_start' => '2026-12-01',
        'period_end' => '2026-12-31',
        'due_date' => '2027-01-15',
        'status' => 'closed',
    ]);
    $bill = Bill::create([
        'household_id' => $household->id,
        'billing_period_id' => $period->id,
        'consumption' => 20,
        'amount' => 360,
        'due_date' => '2027-01-15',
        'status' => 'unpaid',
    ]);

    return compact('consumerUser', 'household', 'bill');
}

function qaAssertPage(Tests\TestCase $test, User $user, string $url, string $component): void
{
    $request = $test->actingAs($user);
    if ($url === '/settings/security') {
        $request = $request->withSession([
            'auth.password_confirmed_at' => now()->timestamp,
        ]);
    }

    $request->get($url)
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component($component));
}

test('super admin can visit every allowed page', function () {
    $superAdmin = qaRoleUser('super_admin');
    $pages = [
        ['/dashboard', 'dashboard'],
        ['/settings/profile', 'settings/profile'],
        ['/settings/security', 'settings/security'],
        ['/settings/appearance', 'settings/appearance'],
        ['/password/change-required', 'auth/change-password-required'],
        ['/consumers', 'consumers/index'],
        ['/households', 'households/index'],
        ['/imports/households', 'imports/households'],
        ['/meter-readings', 'meter-readings/index'],
        ['/billing', 'billing/index'],
        ['/gcash-import', 'gcash/index'],
        ['/payment-map', 'map/index'],
        ['/overdue-notices', 'overdue/index'],
        ['/service-requests', 'service-requests/staff'],
        ['/announcements/manage', 'announcements/staff'],
        ['/households-at-risk', 'risk/index'],
        ['/reports?type=consumers', 'reports/index'],
        ['/admin/users', 'admin/users/index'],
        ['/admin/classifications', 'admin/classifications/index'],
        ['/admin/water-rates', 'admin/water-rates/index'],
        ['/admin/billing-periods', 'admin/billing-periods/index'],
        ['/admin/reference-data', 'admin/reference/index'],
        ['/admin/settings', 'admin/settings/index'],
        ['/admin/audit-logs', 'admin/audit/index'],
    ];

    foreach ($pages as [$url, $component]) {
        qaAssertPage($this, $superAdmin, $url, $component);
    }
});

test('staff can visit every allowed page', function () {
    $staff = qaRoleUser('staff');
    $pages = [
        ['/dashboard', 'dashboard'],
        ['/settings/profile', 'settings/profile'],
        ['/settings/security', 'settings/security'],
        ['/settings/appearance', 'settings/appearance'],
        ['/password/change-required', 'auth/change-password-required'],
        ['/consumers', 'consumers/index'],
        ['/households', 'households/index'],
        ['/imports/households', 'imports/households'],
        ['/meter-readings', 'meter-readings/index'],
        ['/billing', 'billing/index'],
        ['/gcash-import', 'gcash/index'],
        ['/payment-map', 'map/index'],
        ['/overdue-notices', 'overdue/index'],
        ['/service-requests', 'service-requests/staff'],
        ['/announcements/manage', 'announcements/staff'],
        ['/households-at-risk', 'risk/index'],
        ['/reports?type=consumers', 'reports/index'],
    ];

    foreach ($pages as [$url, $component]) {
        qaAssertPage($this, $staff, $url, $component);
    }
});

test('consumer can visit every allowed page', function () {
    $fixture = qaConsumerFixture();
    $consumer = $fixture['consumerUser'];
    $pages = [
        ['/settings/profile', 'settings/profile'],
        ['/settings/security', 'settings/security'],
        ['/settings/appearance', 'settings/appearance'],
        ['/password/change-required', 'auth/change-password-required'],
        ['/consumer/dashboard', 'consumer/dashboard'],
        ['/consumer/bills', 'consumer/bills/index'],
        ['/consumer/bills/'.$fixture['bill']->id, 'consumer/bills/show'],
        ['/consumer/consumption', 'consumer/consumption/index'],
        ['/consumer/confirmations', 'consumer/confirmations/index'],
        ['/consumer/service-requests', 'service-requests/consumer'],
        ['/consumer/announcements', 'announcements/consumer'],
        ['/consumer/notifications', 'notifications/index'],
    ];

    foreach ($pages as [$url, $component]) {
        qaAssertPage($this, $consumer, $url, $component);
    }

    $this->actingAs($consumer)
        ->get('/dashboard')
        ->assertRedirect(route('consumer.dashboard'));
});

test('roles are forbidden from pages they must not access', function () {
    $superAdmin = qaRoleUser('super_admin');
    $staff = qaRoleUser('staff');
    $fixture = qaConsumerFixture();
    $consumer = $fixture['consumerUser'];

    foreach ([
        '/consumer/dashboard',
        '/consumer/bills',
        '/consumer/bills/'.$fixture['bill']->id,
        '/consumer/consumption',
        '/consumer/confirmations',
        '/consumer/service-requests',
        '/consumer/announcements',
        '/consumer/notifications',
    ] as $url) {
        $this->actingAs($superAdmin)->get($url)->assertForbidden();
        $this->actingAs($staff)->get($url)->assertForbidden();
    }

    foreach ([
        '/admin/users',
        '/admin/classifications',
        '/admin/water-rates',
        '/admin/billing-periods',
        '/admin/reference-data',
        '/admin/settings',
        '/admin/audit-logs',
    ] as $url) {
        $this->actingAs($staff)->get($url)->assertForbidden();
        $this->actingAs($consumer)->get($url)->assertForbidden();
    }

    foreach ([
        '/consumers',
        '/households',
        '/imports/households',
        '/meter-readings',
        '/billing',
        '/gcash-import',
        '/payment-map',
        '/overdue-notices',
        '/service-requests',
        '/announcements/manage',
        '/households-at-risk',
        '/reports?type=consumers',
    ] as $url) {
        $this->actingAs($consumer)->get($url)->assertForbidden();
    }
});

test('public and authentication pages render their exact inertia components', function () {
    $fixture = qaConsumerFixture();

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('welcome'));

    $this->get('/login')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('auth/login'));

    $this->get('/forgot-password')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('auth/forgot-password'));

    $this->get('/reset-password/test-token?email=test@example.test')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('auth/reset-password'));

    $challengeUser = qaRoleUser('consumer');
    $this->withSession(['login.id' => $challengeUser->id])
        ->get('/two-factor-challenge')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('auth/two-factor-challenge'));

    $this->get('/qr/'.$fixture['household']->qr_token)
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('households/public'));

    $unverified = User::factory()->unverified()->create([
        'role' => 'staff',
        'two_factor_confirmed_at' => now(),
    ]);
    $this->actingAs($unverified)
        ->get('/email/verify')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('auth/verify-email'));

    $verified = qaRoleUser('consumer');
    $this->actingAs($verified)
        ->get('/user/confirm-password')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('auth/confirm-password'));
});
