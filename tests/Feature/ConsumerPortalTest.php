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
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\TestCase;

class ConsumerPortalTest extends TestCase
{
    use RefreshDatabase;

    private function createSecondConsumerOnly(): array
    {
        $consumerUser = User::factory()->create([
            'email' => 'second@example.com',
            'role' => 'consumer',
            'email_verified_at' => now(),
        ]);
        $consumerUser->assignRole('consumer');

        $classification = ConsumerClassification::firstOrFail();
        $consumer = Consumer::create([
            'user_id' => $consumerUser->id,
            'account_number' => 'ACC-SECOND',
            'first_name' => 'Second',
            'last_name' => 'Consumer',
            'classification_id' => $classification->id,
            'account_status' => 'active',
        ]);
        $household = Household::create([
            'consumer_id' => $consumer->id,
            'barangay_id' => Barangay::firstOrFail()->id,
            'purok_id' => Purok::firstOrFail()->id,
            'reference_number' => 'SUL-POB-000002',
            'qr_token' => (string) Str::uuid(),
            'latitude' => 6.3040,
            'longitude' => 125.3280,
            'status' => 'unpaid',
        ]);

        return compact('consumerUser', 'household');
    }

    private function createConsumerBill(string $email): array
    {
        $this->seed(RoleAndPermissionSeeder::class);

        $consumerUser = User::factory()->create([
            'email' => $email,
            'role' => 'consumer',
            'email_verified_at' => now(),
        ]);
        $consumerUser->assignRole('consumer');

        $barangay = Barangay::create(['name' => 'Poblacion', 'code' => 'POB', 'is_active' => true]);
        $purok = Purok::create(['barangay_id' => $barangay->id, 'name' => 'Purok 1', 'is_active' => true]);
        $classification = ConsumerClassification::create(['name' => 'Residential', 'slug' => 'residential', 'is_active' => true]);
        $consumer = Consumer::create([
            'user_id' => $consumerUser->id,
            'account_number' => 'ACC-PORTAL',
            'first_name' => 'Portal',
            'last_name' => 'Consumer',
            'classification_id' => $classification->id,
            'account_status' => 'active',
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
            'name' => 'January 2027',
            'period_start' => '2027-01-01',
            'period_end' => '2027-01-31',
            'due_date' => '2027-02-15',
            'status' => 'open',
        ]);
        $bill = Bill::create([
            'household_id' => $household->id,
            'billing_period_id' => $period->id,
            'consumption' => 20,
            'amount' => 360,
            'due_date' => '2027-02-15',
            'status' => 'unpaid',
        ]);

        return compact('consumerUser', 'household', 'bill');
    }

    public function test_consumer_cannot_view_another_consumers_bill(): void
    {
        $first = $this->createConsumerBill('first@example.com');
        $second = $this->createSecondConsumerOnly();

        $this->actingAs($second['consumerUser'])
            ->get("/consumer/bills/{$first['bill']->id}")
            ->assertForbidden();
    }

    public function test_proof_upload_moves_bill_to_pending_and_stores_private_file(): void
    {
        Storage::fake('local');
        $fixture = $this->createConsumerBill('proof@example.com');

        $this->actingAs($fixture['consumerUser'])
            ->post("/consumer/bills/{$fixture['bill']->id}/proof", [
                'proof' => UploadedFile::fake()->image('receipt.jpg', 800, 600),
            ])
            ->assertRedirect();

        $fixture['bill']->refresh();
        $this->assertSame('pending_verification', $fixture['bill']->status);
        $this->assertDatabaseHas('payment_proofs', ['bill_id' => $fixture['bill']->id]);
        $proof = $fixture['bill']->paymentProofs()->first();
        Storage::disk('local')->assertExists($proof->file_path);
    }

    public function test_paid_bill_rejects_another_payment_proof(): void
    {
        Storage::fake('local');
        $fixture = $this->createConsumerBill('paid@example.com');
        $fixture['bill']->update(['status' => 'paid', 'paid_at' => now()]);

        $this->actingAs($fixture['consumerUser'])
            ->post("/consumer/bills/{$fixture['bill']->id}/proof", [
                'proof' => UploadedFile::fake()->image('receipt.png'),
            ])
            ->assertSessionHasErrors('proof');

        $this->assertSame(0, $fixture['bill']->paymentProofs()->count());
    }
}
