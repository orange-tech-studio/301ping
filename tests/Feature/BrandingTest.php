<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('branding page renders without exposing data through inertia props', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get('/branding')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Branding'));
});

test('branding page requires authentication', function () {
    $this->get('/branding')->assertRedirect('/login');
});

test('branding settings endpoint returns the signed-in users logos and plan limit', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->getJson(route('service.branding.settings'))
        ->assertOk()
        ->assertJson([
            'logos' => [],
            'logoLimit' => 0,
        ]);
});

test('branding settings endpoint requires authentication', function () {
    $this->getJson(route('service.branding.settings'))->assertUnauthorized();
});
