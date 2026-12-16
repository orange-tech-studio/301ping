<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('the not found page offers current product and recovery links', function (string $url) {
    $this->withoutVite();

    $this->get($url)
        ->assertNotFound()
        ->assertSee('Page not found - 301 Ping')
        ->assertSee('name="robots" content="noindex,follow"', false)
        ->assertSee("This page isn't on the map.", false)
        ->assertSee('href="' . route('home') . '"', false)
        ->assertSee('href="' . route('documentation.api') . '"', false)
        ->assertSee('href="' . route('services.qr-code-logo') . '"', false)
        ->assertSee('href="' . route('services.link-analytics') . '"', false)
        ->assertSee('href="' . route('services.broken-destinations') . '"', false)
        ->assertSee('href="' . route('services.custom-links') . '"', false)
        ->assertSee('href="' . route('login') . '"', false);
})->with(['/missing/page', '/missing-short-link']);

test('the not found page links signed-in users to their workspace', function () {
    $this->withoutVite();

    $this->actingAs(User::factory()->create())
        ->get('/missing/page')
        ->assertNotFound()
        ->assertSee('href="' . route('dashboard') . '"', false)
        ->assertSee('href="' . route('links') . '"', false)
        ->assertDontSee('href="' . route('login') . '"', false);
});
