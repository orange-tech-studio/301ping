<?php

use App\Models\Hyperlink;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Laravel\Paddle\Subscription;

test('admin links page renders without any data', function () {
    $admin = User::factory()->create();
    config(['admin.user_ids' => [$admin->id]]);

    $this->actingAs($admin)
        ->get(route('admin.links'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Admin/Links'));
});

test('admin links data endpoint lists links with pagination and supports search', function () {
    $admin = User::factory()->create();
    config(['admin.user_ids' => [$admin->id]]);

    $owner = User::factory()->create();
    Hyperlink::factory()->for($owner)->count(50)->create();
    Hyperlink::factory()->for($owner)->create([
        'url' => 'https://example.com/needle-destination',
        'shot_slug' => 'need',
    ]);

    $this->actingAs($admin)
        ->getJson(route('service.admin.links'))
        ->assertOk()
        ->assertJsonPath('search', '')
        ->assertJsonPath('links.total', 51)
        ->assertJsonPath('links.current_page', 1)
        ->assertJsonPath('links.last_page', 2)
        ->assertJsonCount(50, 'links.data');

    $this->actingAs($admin)
        ->getJson(route('service.admin.links', ['search' => 'needle']))
        ->assertOk()
        ->assertJsonPath('search', 'needle')
        ->assertJsonPath('links.total', 1)
        ->assertJsonCount(1, 'links.data')
        ->assertJsonPath('links.data.0.shot_slug', 'need');
});

test('admin links data endpoint supports sorting by visits and slug', function () {
    $admin = User::factory()->create();
    config(['admin.user_ids' => [$admin->id]]);

    $lowVisits = Hyperlink::factory()->create(['shot_slug' => 'zebra', 'visits' => 2]);
    $highVisits = Hyperlink::factory()->create(['shot_slug' => 'alpha', 'visits' => 20]);

    $this->actingAs($admin)
        ->getJson(route('service.admin.links', ['sort' => 'visits', 'direction' => 'desc']))
        ->assertOk()
        ->assertJsonPath('sort', 'visits')
        ->assertJsonPath('direction', 'desc')
        ->assertJsonPath('links.data.0.id', $highVisits->id)
        ->assertJsonPath('links.data.1.id', $lowVisits->id);

    $this->actingAs($admin)
        ->getJson(route('service.admin.links', ['sort' => 'slug', 'direction' => 'asc']))
        ->assertOk()
        ->assertJsonPath('links.data.0.id', $highVisits->id)
        ->assertJsonPath('links.data.1.id', $lowVisits->id);
});

test('admin links data includes each owners premium expiry and renewal dates', function () {
    $admin = User::factory()->create();
    $owner = User::factory()->create();
    config(['admin.user_ids' => [$admin->id], 'cashier.api_key' => 'test_api_key']);

    $renewing = Hyperlink::factory()->for($owner)->create(['is_premium_slug' => true]);
    $expiring = Hyperlink::factory()->for($owner)->create(['is_premium_slug' => true]);
    $missing = Hyperlink::factory()->for($owner)->create(['is_premium_slug' => true]);
    $ownerless = Hyperlink::factory()->create(['is_premium_slug' => true]);
    $standard = Hyperlink::factory()->for($owner)->create(['is_premium_slug' => false]);
    $renewal = now()->addMonth()->startOfDay();
    $expiry = now()->addDays(14)->startOfDay();

    Subscription::create([
        'billable_id' => $owner->id,
        'billable_type' => $owner->getMorphClass(),
        'type' => $renewing->premiumSlugSubscriptionType(),
        'paddle_id' => 'sub_admin_renewing',
        'status' => Subscription::STATUS_ACTIVE,
    ]);
    Subscription::create([
        'billable_id' => $owner->id,
        'billable_type' => $owner->getMorphClass(),
        'type' => $expiring->premiumSlugSubscriptionType(),
        'paddle_id' => 'sub_admin_expiring',
        'status' => Subscription::STATUS_CANCELED,
        'ends_at' => $expiry,
    ]);

    Http::fake([
        '*/subscriptions/sub_admin_renewing*' => Http::response([
            'data' => [
                'next_transaction' => [
                    'details' => ['totals' => ['grand_total' => '100', 'currency_code' => 'USD']],
                    'billing_period' => ['starts_at' => $renewal->toISOString()],
                ],
            ],
        ]),
    ]);

    $response = $this->actingAs($admin)->getJson(route('service.admin.links'))->assertOk();
    $links = collect($response->json('links.data'))->keyBy('id');

    expect($links[$renewing->id]['is_premium_slug'])->toBeTrue()
        ->and($links[$renewing->id]['premium_slug_renews_at'])->toBe($renewal->format('F, d Y'))
        ->and($links[$renewing->id]['premium_slug_canceled'])->toBeFalse()
        ->and($links[$expiring->id]['is_premium_slug'])->toBeTrue()
        ->and($links[$expiring->id]['premium_slug_renews_at'])->toBe($expiry->format('F, d Y'))
        ->and($links[$expiring->id]['premium_slug_canceled'])->toBeTrue()
        ->and($links[$missing->id]['is_premium_slug'])->toBeTrue()
        ->and($links[$missing->id]['premium_slug_renews_at'])->toBeNull()
        ->and($links[$ownerless->id]['is_premium_slug'])->toBeTrue()
        ->and($links[$ownerless->id]['premium_slug_renews_at'])->toBeNull()
        ->and($links[$standard->id]['is_premium_slug'])->toBeFalse()
        ->and($links[$standard->id]['premium_slug_renews_at'])->toBeNull()
        ->and($links[$renewing->id]['user'])->not->toHaveKey('subscriptions');
});

test('admin links reports an unavailable date when paddle cannot provide a renewal', function () {
    $admin = User::factory()->create();
    $owner = User::factory()->create();
    config(['admin.user_ids' => [$admin->id], 'cashier.api_key' => 'test_api_key']);
    $link = Hyperlink::factory()->for($owner)->create(['is_premium_slug' => true]);

    Subscription::create([
        'billable_id' => $owner->id,
        'billable_type' => $owner->getMorphClass(),
        'type' => $link->premiumSlugSubscriptionType(),
        'paddle_id' => 'sub_admin_unavailable',
        'status' => Subscription::STATUS_ACTIVE,
    ]);

    Http::fake(['*/subscriptions/sub_admin_unavailable*' => Http::response([], 500)]);
    Log::spy();

    $this->actingAs($admin)
        ->getJson(route('service.admin.links'))
        ->assertOk()
        ->assertJsonPath('links.data.0.is_premium_slug', true)
        ->assertJsonPath('links.data.0.premium_slug_renews_at', null);

    Log::shouldHaveReceived('warning')->once();
});
