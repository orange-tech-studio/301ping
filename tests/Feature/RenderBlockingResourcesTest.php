<?php

use App\Models\User;

it('loads the font stylesheet asynchronously with a noscript fallback', function (string $url, int $status) {
    $this->withoutVite();

    $html = $this->get($url)->assertStatus($status)->getContent();
    $document = new DOMDocument;
    @$document->loadHTML($html);
    $xpath = new DOMXPath($document);

    expect($xpath->query('//link[contains(@href, "fonts.bunny.net/css") and @rel="preload" and @as="style" and @onload]')->length)->toBe(1)
        ->and($xpath->query('//noscript/link[contains(@href, "fonts.bunny.net/css") and @rel="stylesheet"]')->length)->toBe(1)
        ->and($xpath->query('//link[contains(@href, "fonts.bunny.net/css") and @rel="stylesheet" and not(ancestor::noscript)]')->length)->toBe(0);
})->with([
    ['/', 200],
    ['/missing/page', 404],
]);

it('defers Paddle and initializes it with the configured token and sandbox', function () {
    config()->set('cashier.client_side_token', 'test_client_token');
    config()->set('cashier.seller_id', 123);
    config()->set('cashier.sandbox', true);
    $this->withoutVite();

    $html = $this->get('/')->assertOk()->getContent();
    $document = new DOMDocument;
    @$document->loadHTML($html);
    $xpath = new DOMXPath($document);

    expect($xpath->query('//script[@src="https://cdn.paddle.com/paddle/v2/paddle.js" and @defer and following-sibling::*[1][self::script and contains(text(), "previousElementSibling.addEventListener")]]')->length)->toBe(1)
        ->and($html)->toContain("Paddle.Environment.set('sandbox');")
        ->toContain('Paddle.Initialize({"token":"test_client_token"});')
        ->not->toContain('"seller":123');
});

it('preserves Paddle seller and customer settings', function () {
    config()->set('cashier.client_side_token', null);
    config()->set('cashier.seller_id', 123);
    config()->set('cashier.retain_key', 456);
    config()->set('cashier.sandbox', false);
    $this->withoutVite();

    $user = User::factory()->create();
    $user->customer()->create([
        'paddle_id' => 'ctm_test',
        'name' => $user->name,
        'email' => $user->email,
    ]);

    $this->actingAs($user)->get('/')->assertOk()
        ->assertSee('Paddle.Initialize({"pwAuth":456,"seller":123,"pwCustomer":{"id":"ctm_test"}});', false)
        ->assertDontSee("Paddle.Environment.set('sandbox');", false);
});
