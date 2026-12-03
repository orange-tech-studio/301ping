<?php

use App\Models\Hyperlink;
use App\Models\User;
use App\Support\Plans;
use Laravel\Paddle\Subscription;
use Laravel\Paddle\SubscriptionItem;

test('guests and non-admin users cannot access admin users page', function () {
    $user = User::factory()->create();

    $this->get(route('admin.users'))
        ->assertRedirect(route('login'));

    $this->actingAs($user)
        ->get(route('admin.users'))
        ->assertNotFound();
});

test('admin users page lists users with subscription type, hyperlinks count, and supports search', function () {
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
    Hyperlink::factory()->for($freeUser)->count(3)->create();

    $paidUser = User::factory()->create([
        'name' => 'Bob Subscriber',
        'email' => 'bob@example.com',
        'created_at' => now(),
    ]);
    Hyperlink::factory()->for($paidUser)->count(5)->create();

    $plusUser = User::factory()->create([
        'name' => 'Charlie Plus',
        'email' => 'charlie@example.com',
        'created_at' => now()->addMinutes(5),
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
        ->get(route('admin.users'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Users')
            ->where('search', '')
            ->where('users.total', 4)
            ->has('users.data', 4)
            ->where('users.data.0.id', $plusUser->id)
            ->where('users.data.0.subscription.tier', 'Redirect Plus')
            ->where('users.data.0.subscription.is_subscribed', true)
            ->where('users.data.1.id', $paidUser->id)
            ->where('users.data.1.hyperlinks_count', 5)
            ->where('users.data.1.subscription.tier', 'Redirect')
            ->where('users.data.1.subscription.is_subscribed', true)
            ->where('users.data.2.id', $freeUser->id)
            ->where('users.data.2.hyperlinks_count', 3)
            ->where('users.data.2.subscription.tier', 'Free')
            ->where('users.data.2.subscription.is_subscribed', false)
            ->where('users.data.3.id', $admin->id)
            ->where('users.data.3.subscription.tier', 'Free'));

    $this->actingAs($admin)
        ->get(route('admin.users', ['search' => 'bob@example.com']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Users')
            ->where('search', 'bob@example.com')
            ->where('users.total', 1)
            ->has('users.data', 1)
            ->where('users.data.0.name', 'Bob Subscriber')
            ->where('users.data.0.subscription.tier', 'Redirect')
            ->where('users.data.0.subscription.is_subscribed', true));
});
