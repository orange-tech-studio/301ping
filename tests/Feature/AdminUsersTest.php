<?php

use App\Models\Hyperlink;
use App\Models\User;
use App\Support\Plans;
use Laravel\Paddle\Subscription;
use Laravel\Paddle\SubscriptionItem;

test('guests and non-admin users cannot access admin users data endpoint', function () {
    $user = User::factory()->create();

    $this->getJson(route('service.admin.users'))
        ->assertUnauthorized();

    $this->actingAs($user)
        ->getJson(route('service.admin.users'))
        ->assertNotFound();
});

test('admin users data endpoint lists users with subscription type, hyperlinks count, and supports search', function () {
    $admin = User::factory()->create([
        'name' => 'Admin Boss',
        'email' => 'admin@example.com',
        'created_at' => now()->subDays(2),
    ]);
    config(['admin.user_ids' => [$admin->id]]);

    $freeUser = User::factory()->create([
        'name' => 'Alice Free',
        'email' => 'alice@example.com',
        'created_at' => now()->subDay(),
    ]);
    Hyperlink::factory()->for($freeUser)->count(3)->create(['visits' => 2]);

    $paidUser = User::factory()->create([
        'name' => 'Bob Subscriber',
        'email' => 'bob@example.com',
        'created_at' => now(),
    ]);
    Hyperlink::factory()->for($paidUser)->count(5)->create(['visits' => 3]);

    $plusUser = User::factory()->create([
        'name' => 'Charlie Plus',
        'email' => 'charlie@example.com',
        'created_at' => now()->addMinutes(5),
    ]);
    $unverifiedUser = User::factory()->unverified()->create([
        'name' => 'Unverified User',
        'email' => 'unverified@example.com',
        'created_at' => now()->addMinutes(10),
    ]);

    $subscription = Subscription::create([
        'billable_id' => $paidUser->id,
        'billable_type' => $paidUser->getMorphClass(),
        'type' => 'default',
        'paddle_id' => 'sub_123456',
        'status' => Subscription::STATUS_ACTIVE,
    ]);

    SubscriptionItem::create([
        'subscription_id' => $subscription->id,
        'product_id' => 'pro_123',
        'price_id' => Plans::resolvePriceId('redirect_monthly'),
        'status' => 'active',
        'quantity' => 1,
    ]);

    $plusSubscription = Subscription::create([
        'billable_id' => $plusUser->id,
        'billable_type' => $plusUser->getMorphClass(),
        'type' => 'default',
        'paddle_id' => 'sub_654321',
        'status' => Subscription::STATUS_ACTIVE,
    ]);

    SubscriptionItem::create([
        'subscription_id' => $plusSubscription->id,
        'product_id' => 'pro_456',
        'price_id' => Plans::resolvePriceId('redirect_plus_annual'),
        'status' => 'active',
        'quantity' => 1,
    ]);

    $this->actingAs($admin)
        ->getJson(route('service.admin.users'))
        ->assertOk()
        ->assertJsonPath('search', '')
        ->assertJsonPath('users.total', 5)
        ->assertJsonCount(5, 'users.data')
        ->assertJsonPath('users.data.0.id', $unverifiedUser->id)
        ->assertJsonPath('users.data.1.id', $plusUser->id)
        ->assertJsonPath('users.data.1.subscription.tier', 'Redirect Plus')
        ->assertJsonPath('users.data.1.subscription.is_subscribed', true)
        ->assertJsonPath('users.data.2.id', $paidUser->id)
        ->assertJsonPath('users.data.2.hyperlinks_count', 5)
        ->assertJsonPath('users.data.2.hyperlinks_sum_visits', 15)
        ->assertJsonPath('users.data.2.subscription.tier', 'Redirect')
        ->assertJsonPath('users.data.2.subscription.is_subscribed', true)
        ->assertJsonPath('users.data.3.id', $freeUser->id)
        ->assertJsonPath('users.data.3.hyperlinks_count', 3)
        ->assertJsonPath('users.data.3.hyperlinks_sum_visits', 6)
        ->assertJsonPath('users.data.3.subscription.tier', 'Free')
        ->assertJsonPath('users.data.3.subscription.is_subscribed', false)
        ->assertJsonPath('users.data.4.id', $admin->id)
        ->assertJsonPath('users.data.4.subscription.tier', 'Free');

    $this->actingAs($admin)
        ->getJson(route('service.admin.users', ['search' => 'bob@example.com']))
        ->assertOk()
        ->assertJsonPath('search', 'bob@example.com')
        ->assertJsonPath('users.total', 1)
        ->assertJsonCount(1, 'users.data')
        ->assertJsonPath('users.data.0.name', 'Bob Subscriber')
        ->assertJsonPath('users.data.0.subscription.tier', 'Redirect')
        ->assertJsonPath('users.data.0.subscription.is_subscribed', true);

    $this->actingAs($admin)
        ->getJson(route('service.admin.users', ['verification_status' => 'verified']))
        ->assertOk()
        ->assertJsonPath('verificationStatus', 'verified')
        ->assertJsonPath('users.total', 4)
        ->assertJsonCount(4, 'users.data')
        ->assertJsonMissing(['email' => 'unverified@example.com']);

    $this->actingAs($admin)
        ->getJson(route('service.admin.users', ['verification_status' => 'unverified']))
        ->assertOk()
        ->assertJsonPath('verificationStatus', 'unverified')
        ->assertJsonPath('users.total', 1)
        ->assertJsonCount(1, 'users.data')
        ->assertJsonPath('users.data.0.email', 'unverified@example.com')
        ->assertJsonPath('users.data.0.email_verified_at', null);
});

test('admin users data endpoint supports sorting by link and visit totals', function () {
    $admin = User::factory()->create();
    config(['admin.user_ids' => [$admin->id]]);

    $fewVisits = User::factory()->create(['name' => 'Few Visits']);
    Hyperlink::factory()->for($fewVisits)->count(2)->create(['visits' => 3]);

    $manyVisits = User::factory()->create(['name' => 'Many Visits']);
    Hyperlink::factory()->for($manyVisits)->count(4)->create(['visits' => 8]);

    $response = $this->actingAs($admin)
        ->getJson(route('service.admin.users', ['sort' => 'visits', 'direction' => 'desc']))
        ->assertOk()
        ->assertJsonPath('sort', 'visits')
        ->assertJsonPath('direction', 'desc');

    expect(collect($response->json('users.data'))->pluck('id')->take(2)->all())
        ->toBe([$manyVisits->id, $fewVisits->id]);
});
