<?php

use App\Models\User;
use Illuminate\Support\Str;

test('an authenticated user can list only their notifications with unread count and details', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();

    $notification = $user->notifications()->create([
        'id' => (string) Str::uuid(),
        'type' => 'App\\Notifications\\VisitMilestoneNotification',
        'data' => [
            'type' => 'visit_milestone',
            'title' => 'Visit milestone reached',
            'message' => 'Your short link reached 5 visits.',
            'shot_slug' => 'launch',
            'visits' => 5,
            'url' => route('links.show', 'launch'),
        ],
    ]);
    $otherUser->notifications()->create([
        'id' => (string) Str::uuid(),
        'type' => 'App\\Notifications\\LoginNotification',
        'data' => ['title' => 'Other user'],
    ]);

    $this->actingAs($user)
        ->getJson(route('service.notifications.index'))
        ->assertOk()
        ->assertJsonPath('unread_count', 1)
        ->assertJsonPath('notifications.data.0.id', $notification->id)
        ->assertJsonPath('notifications.data.0.details.visits', 5)
        ->assertJsonPath('notifications.data.0.url', route('links.show', 'launch'));
});

test('a user can mark their notification as read but cannot mark another users notification', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    $notification = $user->notifications()->create([
        'id' => (string) Str::uuid(),
        'type' => 'custom',
        'data' => ['title' => 'Read me'],
    ]);
    $otherNotification = $otherUser->notifications()->create([
        'id' => (string) Str::uuid(),
        'type' => 'custom',
        'data' => ['title' => 'Not yours'],
    ]);

    $this->actingAs($user)
        ->patchJson(route('service.notifications.read', $notification->id))
        ->assertOk()
        ->assertJsonPath('unread_count', 0);

    expect($notification->refresh()->read_at)->not->toBeNull();

    $this->actingAs($user)
        ->patchJson(route('service.notifications.read', $otherNotification->id))
        ->assertNotFound();
});

test('a user can mark all of their notifications as read', function () {
    $user = User::factory()->create();

    foreach (range(1, 2) as $index) {
        $user->notifications()->create([
            'id' => (string) Str::uuid(),
            'type' => 'custom',
            'data' => ['title' => "Notification {$index}"],
        ]);
    }

    $this->actingAs($user)
        ->postJson(route('service.notifications.read-all'))
        ->assertOk()
        ->assertJsonPath('unread_count', 0);

    expect($user->fresh()->unreadNotifications)->toHaveCount(0);
});

test('a user can filter notifications by category, unread state, and action requirement', function () {
    $user = User::factory()->create();

    $user->notifications()->create([
        'id' => (string) Str::uuid(),
        'type' => 'custom',
        'data' => [
            'title' => 'Needs attention',
            'category' => 'link_health',
            'requires_action' => true,
        ],
    ]);
    $readNotification = $user->notifications()->create([
        'id' => (string) Str::uuid(),
        'type' => 'custom',
        'data' => [
            'title' => 'Activity update',
            'category' => 'links',
            'requires_action' => false,
        ],
        'read_at' => now(),
    ]);

    $this->actingAs($user)
        ->getJson(route('service.notifications.index', [
            'category' => 'link_health',
            'unread' => 1,
            'action_required' => 1,
        ]))
        ->assertOk()
        ->assertJsonCount(1, 'notifications.data')
        ->assertJsonPath('notifications.data.0.title', 'Needs attention');

    $this->actingAs($user)
        ->patchJson(route('service.notifications.unread', $readNotification->id))
        ->assertOk()
        ->assertJsonPath('unread_count', 2);

    expect($readNotification->refresh()->read_at)->toBeNull();
});
