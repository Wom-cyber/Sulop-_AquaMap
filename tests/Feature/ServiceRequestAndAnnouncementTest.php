<?php

namespace Tests\Feature;

use App\Models\Consumer;
use App\Models\ConsumerClassification;
use App\Models\ServiceRequest;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ServiceRequestAndAnnouncementTest extends TestCase
{
    use RefreshDatabase;

    private function consumerAndStaff(): array
    {
        $this->seed(RoleAndPermissionSeeder::class);

        $classification = ConsumerClassification::create(['name' => 'Residential', 'slug' => 'residential', 'is_active' => true]);
        $consumerUser = User::factory()->create([
            'role' => 'consumer',
            'email_verified_at' => now(),
        ]);
        $consumerUser->assignRole('consumer');
        $consumer = Consumer::create([
            'user_id' => $consumerUser->id,
            'account_number' => 'ACC-SR',
            'first_name' => 'Service',
            'last_name' => 'Consumer',
            'classification_id' => $classification->id,
            'account_status' => 'active',
            'account_verified_at' => now(),
        ]);

        $staff = User::factory()->create([
            'role' => 'staff',
            'email_verified_at' => now(),
            'two_factor_confirmed_at' => now(),
        ]);
        $staff->assignRole('staff');

        return compact('consumerUser', 'consumer', 'staff');
    }

    public function test_consumer_can_submit_service_request(): void
    {
        $fixture = $this->consumerAndStaff();

        $this->actingAs($fixture['consumerUser'])
            ->post('/consumer/service-requests', [
                'category' => 'leak',
                'subject' => 'Pipe leak',
                'description' => 'There is a visible leak near the meter.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('service_requests', [
            'consumer_id' => $fixture['consumer']->id,
            'subject' => 'Pipe leak',
            'status' => 'submitted',
        ]);
    }

    public function test_staff_can_update_service_request_and_notify_consumer(): void
    {
        $fixture = $this->consumerAndStaff();
        $request = ServiceRequest::create([
            'consumer_id' => $fixture['consumer']->id,
            'category' => 'meter',
            'subject' => 'Meter issue',
            'description' => 'Meter is not moving.',
            'status' => 'submitted',
        ]);

        $this->actingAs($fixture['staff'])
            ->patch("/service-requests/{$request->id}", [
                'status' => 'reviewing',
                'staff_response' => 'A staff member will inspect the meter.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('service_requests', [
            'id' => $request->id,
            'status' => 'reviewing',
            'staff_response' => 'A staff member will inspect the meter.',
        ]);
        $this->assertDatabaseHas('notifications', [
            'notifiable_id' => $fixture['consumerUser']->id,
        ]);
    }

    public function test_announcement_is_visible_to_staff_and_creates_in_app_notification(): void
    {
        $fixture = $this->consumerAndStaff();

        $this->actingAs($fixture['staff'])
            ->post('/announcements', [
                'title' => 'Scheduled Interruption',
                'body' => 'Water service will pause from 2 PM to 4 PM.',
                'published_at' => now()->subMinute()->toDateTimeString(),
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('announcements', ['title' => 'Scheduled Interruption']);
        $this->assertDatabaseHas('notifications', ['notifiable_id' => $fixture['consumerUser']->id]);
    }
}
