<?php

use Inertia\Testing\AssertableInertia;

it('renders search and social metadata in the homepage response', function () {
    $html = $this->get('/')->assertOk()->getContent();

    expect($html)
        ->toContain('name="description" content="Shorten URLs for free with 301 Ping. Create custom short links and branded QR codes, track visits, and organize links in one place."')
        ->toContain('rel="canonical"')
        ->toContain('property="og:title"')
        ->toContain('name="twitter:card"')
        ->toContain('"@type":"Organization"')
        ->toContain('"@type":"WebSite"')
        ->toContain('"publisher":{"@id":"' . rtrim(config('app.url'), '/') . '/#organization"}')
        ->not->toContain('"@type":"SoftwareApplication"')
        ->toContain('https://addons.mozilla.org/en-US/firefox/addon/301ping-url-shortener/');
});

it('renders search metadata for every service page', function (string $path, string $title, string $description) {
    $html = $this->get($path)->assertOk()->getContent();

    expect($html)
        ->toContain('<title inertia>' . $title . ' - 301 ping</title>')
        ->toContain('name="description" content="' . $description . '"')
        ->toContain('rel="canonical"');
})->with([
    ['/services/custom-links', 'Custom URL Shortener', 'Create custom short links with memorable words instead of random characters. Start free, organize links, track visits, and share URLs people can recall.'],
    ['/services/link-analytics', 'URL Shortener with Tracking', 'Track short link visits with 301 Ping. See visit counts for free, explore detailed link analytics on paid plans, and choose a plan that fits your campaigns.'],
    ['/services/qr-code-logo', 'URL Shortener with QR Codes', 'Create a short link and downloadable QR code for menus, packaging, events, or campaigns. Add your logo on paid plans, then share a code that keeps working.'],
    ['/services/link-tags', 'Organize Short Links with Tags', 'Organize short links with tags for campaigns, clients, and channels. Filter your link library, find destinations faster, and review visits. Start with 301 Ping.'],
    ['/services/broken-destinations', 'Broken Link Monitoring for Short URLs', 'Monitor short-link destinations for broken pages with recurring checks. Review flagged URLs, update destinations, and keep shared links working. See limits.'],
    ['/services/edit-destination', 'Edit Short Link Destinations', 'Edit a short link destination without changing its public URL. Keep shared links and QR codes working when campaigns change. Update it in 301 Ping today.'],
    ['/services/password-protected-links', 'Password Protected Short Links', 'Password protect short links so visitors enter a password before continuing to a destination. Manage links in your account, explore plan details, and start now.'],
    ['/services/link-expiration', 'Short Link Expiration', 'Set an expiry date for short links and let them close automatically when the date passes. Manage time-sensitive links for events, offers, forms, and temporary resources.'],
    ['/services/premium-short-links', 'Premium Short Links', 'Get a premium short link with a distinctive three- or four-character slug. Reserve a memorable address for campaigns, portfolios, or your brand with 301 Ping.'],
]);

it('renders a self-referencing canonical url without a stray query string', function (string $path) {
    $html = $this->get($path)->assertOk()->getContent();

    expect($html)->toContain('rel="canonical" href="' . rtrim(config('app.url'), '/') . $path . '"');
})->with([
    '/services/custom-links',
    '/services/edit-destination',
    '/services/link-tags',
    '/services/link-analytics',
    '/services/qr-code-logo',
    '/services/broken-destinations',
    '/services/password-protected-links',
    '/services/link-expiration',
    '/services/premium-short-links',
    '/terms',
    '/refund-policy',
    '/documentation/api',
]);

it('renders the password protected links service page', function () {
    $this->get('/services/password-protected-links')
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('Services/PasswordProtectedLinks'));
});

it('renders the premium short links service page', function () {
    $this->get('/services/premium-short-links')
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('Services/PremiumShortLinks'));
});

it('renders the link expiration service page', function () {
    $this->get('/services/link-expiration')
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('Services/LinkExpiration'));
});

it('renders product offers in the pricing response', function () {
    $html = $this->get('/pricing')->assertOk()->getContent();

    expect($html)
        ->toContain('property="og:description"')
        ->toContain('"@type":"Product"')
        ->toContain('"price":"0"')
        ->toContain('"price":"5"')
        ->toContain('"price":"10"')
        ->toContain('"@type":"FAQPage"')
        ->toContain('Do 301 Ping short links expire?');
});

it('renders dedicated comparison pages with FAQ structured data', function (string $path, string $competitor, string $title) {
    $html = $this->get($path)
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Comparisons/Show')
            ->where('competitor', $competitor))
        ->getContent();

    expect($html)
        ->toContain($title)
        ->toContain('"@type":"FAQPage"');
})->with([
    ['/vs/bitly', 'Bitly', '301 Ping vs Bitly'],
    ['/vs/tinyurl', 'TinyURL', '301 Ping vs TinyURL'],
]);

it('renders a public link safety page', function () {
    $this->get('/safety')
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Safety')
            ->where('seo.title', 'Link Safety'));
});

it('renders post-specific metadata for blog articles', function () {
    $html = $this->get('/blog/best-url-shorteners-2026')->assertOk()->getContent();

    expect($html)
        ->toContain('property="og:type" content="article"')
        ->toContain('name="description" content="Compare the best URL shorteners in 2026, including Bitly, 301 Ping, and TinyURL.')
        ->toContain('/blog/best-url-shorteners-2026');
});
