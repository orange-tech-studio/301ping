<?php

use App\Models\Hyperlink;
use App\Models\User;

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
    Hyperlink::factory()->for($owner)->count(15)->create();
    Hyperlink::factory()->for($owner)->create([
        'url' => 'https://example.com/needle-destination',
        'shot_slug' => 'need',
    ]);

    $this->actingAs($admin)
        ->getJson(route('service.admin.links'))
        ->assertOk()
        ->assertJsonPath('search', '')
        ->assertJsonPath('links.total', 16)
        ->assertJsonPath('links.current_page', 1)
        ->assertJsonPath('links.last_page', 2)
        ->assertJsonCount(15, 'links.data');

    $this->actingAs($admin)
        ->getJson(route('service.admin.links', ['search' => 'needle']))
        ->assertOk()
        ->assertJsonPath('search', 'needle')
        ->assertJsonPath('links.total', 1)
        ->assertJsonCount(1, 'links.data')
        ->assertJsonPath('links.data.0.shot_slug', 'need');
});
