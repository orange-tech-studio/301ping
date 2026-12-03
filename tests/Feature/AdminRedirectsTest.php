<?php

use App\Models\Analytic;
use App\Models\Hyperlink;
use App\Models\User;

test('guests and non-admin users cannot access admin redirects page', function () {
    $user = User::factory()->create();

    $this->get(route('admin.redirects'))
        ->assertRedirect(route('login'));

    $this->actingAs($user)
        ->get(route('admin.redirects'))
        ->assertNotFound();
});

test('admin redirects page lists redirects in latest order with pagination and supports search', function () {
    $admin = User::factory()->create();
    config(['admin.user_ids' => [$admin->id]]);

    $owner = User::factory()->create(['name' => 'John Doe', 'email' => 'john@example.com']);
    $link = Hyperlink::factory()->for($owner)->create([
        'url' => 'https://example.com/target-destination',
        'shot_slug' => 'testslug',
    ]);

    // Create 15 older analytics
    for ($i = 0; $i < 15; $i++) {
        Analytic::factory()->for($link)->create([
            'url' => 'https://example.com/target-destination',
            'created_at' => now()->subMinutes(100 - $i),
        ]);
    }

    // Create the newest analytic with specific needle
    $needleAnalytic = Analytic::factory()->for($link)->create([
        'url' => 'https://example.com/target-needle-destination',
        'ip' => '192.168.1.100',
        'referer' => 'https://specialreferer.com/search',
        'created_at' => now(),
    ]);

    $this->actingAs($admin)
        ->get(route('admin.redirects'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Redirects')
            ->where('search', '')
            ->where('redirects.total', 16)
            ->where('redirects.current_page', 1)
            ->where('redirects.last_page', 2)
            ->has('redirects.data', 15)
            ->where('redirects.data.0.id', $needleAnalytic->id));

    $this->actingAs($admin)
        ->get(route('admin.redirects', ['search' => 'specialreferer']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Redirects')
            ->where('search', 'specialreferer')
            ->where('redirects.total', 1)
            ->has('redirects.data', 1)
            ->where('redirects.data.0.id', $needleAnalytic->id));
});
