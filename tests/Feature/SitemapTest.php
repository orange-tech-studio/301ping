<?php

test('sitemap lists public pages and excludes account pages', function () {
    config(['app.url' => 'https://301p.ing']);

    $response = $this->get('/sitemap.xml');

    $response->assertOk()
        ->assertHeader('content-type', 'application/xml; charset=UTF-8')
        ->assertSee('<?xml version="1.0" encoding="UTF-8"?>', false)
        ->assertSee('<loc>https://301p.ing/</loc>', false)
        ->assertSee('<loc>https://301p.ing/pricing</loc>', false)
        ->assertSee('<loc>https://301p.ing/founder</loc>', false)
        ->assertSee('<loc>https://301p.ing/safety</loc>', false)
        ->assertSee('<loc>https://301p.ing/vs/bitly</loc>', false)
        ->assertSee('<loc>https://301p.ing/vs/tinyurl</loc>', false)
        ->assertSee('<loc>https://301p.ing/blog/are-url-shorteners-safe</loc>', false)
        ->assertSee('<loc>https://301p.ing/services/custom-links</loc>', false)
        ->assertSee('<loc>https://301p.ing/services/link-analytics</loc>', false)
        ->assertSee('<loc>https://301p.ing/services/qr-code-logo</loc>', false)
        ->assertSee('<loc>https://301p.ing/services/link-tags</loc>', false)
        ->assertSee('<loc>https://301p.ing/services/broken-destinations</loc>', false)
        ->assertSee('<loc>https://301p.ing/services/edit-destination</loc>', false)
        ->assertSee('<loc>https://301p.ing/services/password-protected-links</loc>', false)
        ->assertSee('<loc>https://301p.ing/services/link-expiration</loc>', false)
        ->assertSee('<loc>https://301p.ing/services/premium-short-links</loc>', false)
        ->assertDontSee('/login', false)
        ->assertDontSee('/dashboard', false);
});
