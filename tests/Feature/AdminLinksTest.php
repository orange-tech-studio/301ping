<?php

use App\Models\Hyperlink;
use App\Models\User;

test('admin links page lists links with pagination and supports search', function () {
    $admin = User::factory()->create();
    config(['admin.user_ids' => [$admin->id]]);

    $owner = User::factory()->create();
    Hyperlink::factory()->for($owner)->count(15)->create();
    Hyperlink::factory()->for($owner)->create([
        'url' => 'https://example.com/needle-destination',
        'shot_slug' => 'need',
    ]);

    $this->actingAs($admin)
        ->get(route('admin.links'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Links')
            ->where('search', '')
            ->where('links.total', 16)
            ->where('links.current_page', 1)
            ->where('links.last_page', 2)
            ->has('links.data', 15));

    $this->actingAs($admin)
        ->get(route('admin.links', ['search' => 'needle']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Links')
            ->where('search', 'needle')
            ->where('links.total', 1)
            ->has('links.data', 1)
            ->where('links.data.0.shot_slug', 'need'));
});
