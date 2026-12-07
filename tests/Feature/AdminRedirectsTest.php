<?php

use App\Models\Analytic;
use App\Models\Hyperlink;
use App\Models\User;

test('guests and non-admin users cannot access admin redirects data endpoint', function () {
    $user = User::factory()->create();

    $this->getJson(route('service.admin.redirects'))
        ->assertUnauthorized();

    $this->actingAs($user)
        ->getJson(route('service.admin.redirects'))
        ->assertNotFound();
});

test('admin redirects data endpoint lists redirects in latest order with pagination and supports search', function () {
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
        ->getJson(route('service.admin.redirects'))
        ->assertOk()
        ->assertJsonPath('search', '')
        ->assertJsonPath('redirects.total', 16)
        ->assertJsonPath('redirects.current_page', 1)
        ->assertJsonPath('redirects.last_page', 2)
        ->assertJsonCount(15, 'redirects.data')
        ->assertJsonPath('redirects.data.0.id', $needleAnalytic->id);

    $this->actingAs($admin)
        ->getJson(route('service.admin.redirects', ['search' => 'specialreferer']))
        ->assertOk()
        ->assertJsonPath('search', 'specialreferer')
        ->assertJsonPath('redirects.total', 1)
        ->assertJsonCount(1, 'redirects.data')
        ->assertJsonPath('redirects.data.0.id', $needleAnalytic->id);
});
