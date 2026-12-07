<?php

use App\Models\Hyperlink;
use Inertia\Testing\AssertableInertia as Assert;

it('renders the homepage without embedding page data in the Inertia response', function () {
    $this->get('/')
        ->assertInertia(fn (Assert $page) => $page
            ->component('Welcome'));
});

it('exposes the current short-link count via a dedicated service endpoint', function () {
    Hyperlink::factory()->count(2)->create();

    $this->getJson(route('service.home.active-link-count'))
        ->assertOk()
        ->assertJson(['activeLinkCount' => 10002]);
});
