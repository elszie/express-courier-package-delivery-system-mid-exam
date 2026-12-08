<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\Parcel;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $this->actingAs($user = User::factory()->create());

        $this->get('/dashboard')->assertOk();
    }

    public function test_removed_dispatch_queue_urls_redirect_to_the_dashboard(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get('/dispatch-requests')->assertRedirect(route('dashboard'));
        $this->get('/dispatch-requests/1/edit')->assertRedirect(route('dashboard'));
    }

    public function test_dashboard_shows_summary_metrics_and_recent_parcels(): void
    {
        $this->actingAs(User::factory()->create());

        $sender = Customer::query()->create(['name' => 'Sender', 'address' => 'Sender address']);
        $recipient = Customer::query()->create(['name' => 'Recipient', 'address' => 'Recipient address']);
        $parcel = Parcel::query()->create([
            'tracking_number' => 'TEST-001',
            'sender_customer_id' => $sender->id,
            'recipient_customer_id' => $recipient->id,
            'parcel_weight_kg' => 1,
            'delivery_type' => 'standard',
            'shipping_cost' => 10,
        ]);
        $parcel->statusLogs()->create([
            'sequence' => 1,
            'status' => 'received',
            'occurred_at' => now(),
        ]);

        $this->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('metrics.total_parcels', 1)
                ->where('recentParcels.0.tracking_number', 'TEST-001')
                ->where('recentParcels.0.status', 'received')
            );
    }
}
