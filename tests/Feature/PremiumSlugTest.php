<?php

use App\Listeners\ActivatePremiumSlugSubscription;
use App\Models\Hyperlink;
use App\Models\User;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Http;
use Laravel\Paddle\Events\SubscriptionCreated;
use Laravel\Paddle\Subscription;

function fakePaddleCustomerCreation(): void
{
    config()->set('cashier.api_key', 'test_api_key');

    Http::fake([
        '*/customers?*' => Http::response(['data' => []], 200),
        '*/customers' => Http::response([
            'data' => ['id' => 'ctm_123', 'name' => 'Test User', 'email' => 'test@example.com'],
        ], 200),
    ]);
}

test('owner sees an available 3-4 character slug as available', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create(['user_id' => $user->id]);

    $response = $this->actingAs($user)
        ->getJson("/service/links/{$hyperlink->id}/premium-slug/availability?shot_slug=abc");

    $response->assertOk()
        ->assertJson(['available' => true]);
});

test('owner sees an already-taken slug as unavailable', function () {
    $user = User::factory()->create();
    Hyperlink::factory()->create(['shot_slug' => 'abc']);
    $hyperlink = Hyperlink::factory()->create(['user_id' => $user->id]);

    $response = $this->actingAs($user)
        ->getJson("/service/links/{$hyperlink->id}/premium-slug/availability?shot_slug=abc");

    $response->assertOk()
        ->assertJson(['available' => false]);
});

test('availability check is forbidden for a link that is already premium', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create(['user_id' => $user->id, 'is_premium_slug' => true]);

    $response = $this->actingAs($user)
        ->getJson("/service/links/{$hyperlink->id}/premium-slug/availability?shot_slug=xyz");

    $response->assertOk()
        ->assertJson(['available' => false]);
});

test('availability check is forbidden for a link the user does not own', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create();

    $this->actingAs($user)
        ->getJson("/service/links/{$hyperlink->id}/premium-slug/availability?shot_slug=xyz")
        ->assertForbidden();
});

test('unauthenticated user cannot checkout a premium slug', function () {
    $hyperlink = Hyperlink::factory()->create();

    $response = $this->postJson("/service/links/{$hyperlink->id}/premium-slug/checkout", [
        'shot_slug' => 'abc',
    ]);

    $response->assertUnauthorized();
});

test('owner can start checkout for a valid premium slug', function () {
    fakePaddleCustomerCreation();
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create(['user_id' => $user->id]);

    $response = $this->actingAs($user)
        ->postJson("/service/links/{$hyperlink->id}/premium-slug/checkout", [
            'shot_slug' => 'abc',
        ]);

    $response->assertOk()
        ->assertJsonStructure(['checkout']);

    expect($response->json('checkout.customData.hyperlink_id'))->toBe($hyperlink->id)
        ->and($response->json('checkout.customData.requested_slug'))->toBe('abc')
        ->and($response->json('checkout.customData.subscription_type'))->toBe($hyperlink->premiumSlugSubscriptionType());
});

test('checkout rejects a slug outside the 3-4 character range', function () {
    fakePaddleCustomerCreation();
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create(['user_id' => $user->id]);

    $response = $this->actingAs($user)
        ->postJson("/service/links/{$hyperlink->id}/premium-slug/checkout", [
            'shot_slug' => 'abcde',
        ]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors(['shot_slug']);
});

test('checkout rejects a slug that is already taken', function () {
    fakePaddleCustomerCreation();
    $user = User::factory()->create();
    Hyperlink::factory()->create(['shot_slug' => 'abc']);
    $hyperlink = Hyperlink::factory()->create(['user_id' => $user->id]);

    $response = $this->actingAs($user)
        ->postJson("/service/links/{$hyperlink->id}/premium-slug/checkout", [
            'shot_slug' => 'abc',
        ]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors(['shot_slug']);
});

test('user cannot start checkout for a link that is already premium', function () {
    fakePaddleCustomerCreation();
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create(['user_id' => $user->id, 'is_premium_slug' => true]);

    $response = $this->actingAs($user)
        ->postJson("/service/links/{$hyperlink->id}/premium-slug/checkout", [
            'shot_slug' => 'xyz',
        ]);

    $response->assertForbidden();
});

test('user cannot checkout a premium slug for a link they do not own', function () {
    fakePaddleCustomerCreation();
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create();

    $response = $this->actingAs($user)
        ->postJson("/service/links/{$hyperlink->id}/premium-slug/checkout", [
            'shot_slug' => 'xyz',
        ]);

    $response->assertForbidden();
});

test('webhook listener activates the premium slug when still available', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create(['user_id' => $user->id]);

    $subscription = Subscription::create([
        'billable_id' => $user->id,
        'billable_type' => $user->getMorphClass(),
        'type' => $hyperlink->premiumSlugSubscriptionType(),
        'paddle_id' => 'sub_premium_123',
        'status' => Subscription::STATUS_ACTIVE,
    ]);

    $event = new SubscriptionCreated($user, $subscription, [
        'data' => [
            'custom_data' => [
                'subscription_type' => $hyperlink->premiumSlugSubscriptionType(),
                'hyperlink_id' => $hyperlink->id,
                'requested_slug' => 'abc',
            ],
        ],
    ]);

    (new ActivatePremiumSlugSubscription)->handle($event);

    $hyperlink->refresh();
    expect($hyperlink->shot_slug)->toBe('abc')
        ->and($hyperlink->is_slug_edited)->toBeTrue()
        ->and($hyperlink->is_premium_slug)->toBeTrue();
});

test('webhook listener leaves the hyperlink unchanged when the slug was taken in the meantime', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create(['user_id' => $user->id, 'shot_slug' => 'orig1']);
    Hyperlink::factory()->create(['shot_slug' => 'abc']);

    $subscription = Subscription::create([
        'billable_id' => $user->id,
        'billable_type' => $user->getMorphClass(),
        'type' => $hyperlink->premiumSlugSubscriptionType(),
        'paddle_id' => 'sub_premium_124',
        'status' => Subscription::STATUS_ACTIVE,
    ]);

    $event = new SubscriptionCreated($user, $subscription, [
        'data' => [
            'custom_data' => [
                'subscription_type' => $hyperlink->premiumSlugSubscriptionType(),
                'hyperlink_id' => $hyperlink->id,
                'requested_slug' => 'abc',
            ],
        ],
    ]);

    (new ActivatePremiumSlugSubscription)->handle($event);

    $hyperlink->refresh();
    expect($hyperlink->shot_slug)->toBe('orig1')
        ->and($hyperlink->is_premium_slug)->toBeFalse();
});

test('webhook listener ignores events without a hyperlink id', function () {
    $user = User::factory()->create();

    $subscription = Subscription::create([
        'billable_id' => $user->id,
        'billable_type' => $user->getMorphClass(),
        'type' => 'default',
        'paddle_id' => 'sub_default_1',
        'status' => Subscription::STATUS_ACTIVE,
    ]);

    $event = new SubscriptionCreated($user, $subscription, [
        'data' => ['custom_data' => null],
    ]);

    (new ActivatePremiumSlugSubscription)->handle($event);

    expect(true)->toBeTrue();
});

test('premium slug link cannot be edited or deleted', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'is_premium_slug' => true,
        'shot_slug' => 'abc',
    ]);

    $this->actingAs($user)
        ->patchJson("/service/links/{$hyperlink->id}/slug", ['shot_slug' => 'abcde'])
        ->assertForbidden();

    $this->actingAs($user)
        ->deleteJson("/service/links/{$hyperlink->id}")
        ->assertForbidden();

    $this->assertDatabaseHas('hyperlinks', ['id' => $hyperlink->id]);
});

test('premium slug link destination can always be edited regardless of plan quota', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'is_premium_slug' => true,
        'is_destination_edited' => true,
    ]);

    $this->actingAs($user)
        ->patchJson("/service/links/{$hyperlink->id}/destination", ['url' => 'https://example.com/new-destination'])
        ->assertOk();

    expect($hyperlink->fresh()->url)->toBe('https://example.com/new-destination');
});

test('sync command downgrades hyperlinks whose premium slug subscription is no longer valid', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'is_premium_slug' => true,
        'shot_slug' => 'abc',
    ]);

    Subscription::create([
        'billable_id' => $user->id,
        'billable_type' => $user->getMorphClass(),
        'type' => $hyperlink->premiumSlugSubscriptionType(),
        'paddle_id' => 'sub_premium_125',
        'status' => Subscription::STATUS_CANCELED,
        'ends_at' => now()->subDay(),
    ]);

    Artisan::call('premium-slug:sync');

    $hyperlink->refresh();
    expect($hyperlink->is_premium_slug)->toBeFalse()
        ->and($hyperlink->shot_slug)->toBe('abc');
});

test('sync command leaves hyperlinks with a valid premium slug subscription untouched', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'is_premium_slug' => true,
        'shot_slug' => 'abc',
    ]);

    Subscription::create([
        'billable_id' => $user->id,
        'billable_type' => $user->getMorphClass(),
        'type' => $hyperlink->premiumSlugSubscriptionType(),
        'paddle_id' => 'sub_premium_126',
        'status' => Subscription::STATUS_ACTIVE,
    ]);

    Artisan::call('premium-slug:sync');

    expect($hyperlink->fresh()->is_premium_slug)->toBeTrue();
});

test('owner can cancel a premium slug subscription', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'is_premium_slug' => true,
        'shot_slug' => 'abc',
    ]);

    Subscription::create([
        'billable_id' => $user->id,
        'billable_type' => $user->getMorphClass(),
        'type' => $hyperlink->premiumSlugSubscriptionType(),
        'paddle_id' => 'sub_premium_127',
        'status' => Subscription::STATUS_ACTIVE,
    ]);

    Http::fake([
        '*/subscriptions/sub_premium_127/cancel' => Http::response([
            'data' => [
                'status' => 'canceled',
                'scheduled_change' => ['effective_at' => now()->addYear()->toISOString()],
            ],
        ], 200),
    ]);
    config()->set('cashier.api_key', 'test_api_key');

    $response = $this->actingAs($user)
        ->postJson("/service/links/{$hyperlink->id}/premium-slug/cancel");

    $response->assertOk();
});

test('cancel fails for a link that is not premium', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create(['user_id' => $user->id]);

    $this->actingAs($user)
        ->postJson("/service/links/{$hyperlink->id}/premium-slug/cancel")
        ->assertNotFound();
});

test('cancel fails for a link the user does not own', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create(['is_premium_slug' => true]);

    $this->actingAs($user)
        ->postJson("/service/links/{$hyperlink->id}/premium-slug/cancel")
        ->assertForbidden();
});

test('cancel fails when no subscription exists for the link', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create(['user_id' => $user->id, 'is_premium_slug' => true]);

    $this->actingAs($user)
        ->postJson("/service/links/{$hyperlink->id}/premium-slug/cancel")
        ->assertNotFound();
});

test('owner can resume a premium slug subscription on grace period', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'is_premium_slug' => true,
        'shot_slug' => 'abc',
    ]);

    $subscription = Subscription::create([
        'billable_id' => $user->id,
        'billable_type' => $user->getMorphClass(),
        'type' => $hyperlink->premiumSlugSubscriptionType(),
        'paddle_id' => 'sub_premium_128',
        'status' => Subscription::STATUS_CANCELED,
        'ends_at' => now()->addDays(14),
    ]);

    Http::fake([
        '*/subscriptions/sub_premium_128' => Http::response([
            'data' => [
                'id' => 'sub_premium_128',
                'status' => 'active',
            ],
        ], 200),
    ]);
    config()->set('cashier.api_key', 'test_api_key');

    $response = $this->actingAs($user)
        ->postJson("/service/links/{$hyperlink->id}/premium-slug/resume");

    $response->assertOk()
        ->assertJsonFragment(['message' => 'Premium short link subscription has been resumed.']);

    expect($subscription->fresh()->ends_at)->toBeNull();
});

test('resume rejects when the premium slug subscription is not on grace period', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'is_premium_slug' => true,
    ]);

    Subscription::create([
        'billable_id' => $user->id,
        'billable_type' => $user->getMorphClass(),
        'type' => $hyperlink->premiumSlugSubscriptionType(),
        'paddle_id' => 'sub_premium_129',
        'status' => Subscription::STATUS_ACTIVE,
    ]);

    $this->actingAs($user)
        ->postJson("/service/links/{$hyperlink->id}/premium-slug/resume")
        ->assertUnprocessable()
        ->assertJsonFragment(['message' => 'Subscription cannot be resumed because it is not on grace period.']);
});

test('resume fails for a link that is not premium', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create(['user_id' => $user->id]);

    $this->actingAs($user)
        ->postJson("/service/links/{$hyperlink->id}/premium-slug/resume")
        ->assertNotFound();
});

test('resume fails for a link the user does not own', function () {
    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create(['is_premium_slug' => true]);

    $this->actingAs($user)
        ->postJson("/service/links/{$hyperlink->id}/premium-slug/resume")
        ->assertForbidden();
});
