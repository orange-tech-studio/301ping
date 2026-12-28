<?php

test('blog index lists posts newest first', function () {
    $this->get('/blog')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Blog/Index')
        ->where('posts.0.slug', 'password-protected-links-guide'));
});

test('blog index filters posts by tag', function () {
    $this->get('/blog?tag=custom-url-shortener')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Blog/Index')
        ->where('posts', fn ($posts) => $posts->every(
            fn (array $post) => in_array('custom-url-shortener', $post['tags'], true)
        )));
});

test('password protected links article is published with its guidance and links', function () {
    $this->get('/blog/password-protected-links-guide')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Blog/Show')
        ->where('post.title', 'Password-Protected Links: How to Share Links Securely in 2027')
        ->where('post.html', fn ($html) => str_contains($html, '<table>'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/services/password-protected-links"'))
        ->where('post.html', fn ($html) => str_contains($html, 'the destination itself'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/your-qr-code-is-forever-your-url-isnt"')));
});

test('2027 URL shortener comparison renders its metadata and five tools', function () {
    $this->get('/blog/best-url-shorteners-2027')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Blog/Show')
        ->where('post.title', 'Best URL Shortener in 2027: 5 Tools Compared')
        ->where('post.description', 'Compare the best URL shorteners in 2027. Find the right tool for free links, click tracking, QR codes, custom branding, and API access.')
        ->where('post.tags', ['best-url-shortener', 'best-link-shortener', 'free-url-shortener', 'url-shortener-with-tracking', 'url-shortener-with-analytics', 'custom-url-shortener', 'url-shortener-with-qr-code'])
        ->where('post.html', fn ($html) => str_contains($html, '<table>'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="https://short.io/features/"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/best-url-shorteners-2026"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/are-url-shorteners-safe"')));
});

test('custom URL shortener article renders its metadata and links', function () {
    $this->get('/blog/custom-url-shortener-guide')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Blog/Show')
        ->where('post.title', 'Custom URL Shortener: How to Create Memorable Short Links')
        ->where('post.description', 'Learn how to create a memorable custom short link, choose a clear back-half, and avoid common mistakes before sharing it online or in print.')
        ->where('post.tags', ['custom-url-shortener', 'custom-link-shortener', 'create-short-link', 'custom-short-links', 'link-management'])
        ->where('post.html', fn ($html) => str_contains($html, '<table>'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/services/custom-links"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/services/edit-destination"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/track-short-links-click-analytics-utm"')));
});

test('broken short link article is published with its metadata and internal links', function () {
    $this->get('/blog/how-to-fix-broken-short-links')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Blog/Show')
        ->where('post.title', 'How to Fix Broken Short Links Without Changing the URL')
        ->where('seo.description', 'Learn how to fix broken short links, update URL destinations, and monitor links automatically without replacing your shared links or QR codes.')
        ->where('post.html', fn ($html) => ! str_contains($html, '<h1>'))
        ->where('post.html', fn ($html) => str_contains($html, '<table>'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/your-qr-code-is-forever-your-url-isnt"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/custom-url-shortener-guide"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/services/broken-destinations"')));
});

test('premium short links article is published with its metadata and links', function () {
    $this->get('/blog/premium-short-links-guide')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Blog/Show')
        ->where('post.title', 'Premium Short Links Explained | 3 & 4 Character URLs')
        ->where('post.description', 'Discover premium short links, how to get a 3 or 4 character URL, and when a memorable short address is worth it for your business or personal brand.')
        ->where('post.date_formatted', 'December, 21 2026')
        ->where('post.tags', ['premium-short-links', 'premium-url-shortener', 'short-vanity-url', 'three-character-url', 'four-character-short-link', 'custom-short-url', 'branded-short-links'])
        ->where('post.html', fn ($html) => str_contains($html, '<table>'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/services/premium-short-links"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/custom-url-shortener-guide"')));
});

test('short link tracking article renders its metadata, comparison, and internal links', function () {
    $this->get('/blog/track-short-links-click-analytics-utm')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Blog/Show')
        ->where('post.title', 'How to Track Short Links: Analytics and UTM Guide')
        ->where('post.description', 'Learn how to track short links with click analytics and UTM parameters, test redirects, and compare campaign results across channels with consistent labels.')
        ->where('post.tags', ['short-link-tracking', 'url-shortener-with-tracking', 'link-shortener-with-analytics', 'url-shortener-analytics', 'utm-parameters', 'campaign-tracking'])
        ->where('post.html', fn ($html) => str_contains($html, '<table>'))
        ->where('post.html', fn ($html) => str_contains($html, 'utm_source=newsletter'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/what-is-a-url-shortener"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/your-qr-code-is-forever-your-url-isnt"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/url-shortener-api"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/best-url-shorteners-2026"')));
});

test('URL shortener API article renders its metadata and service links', function () {
    $this->get('/blog/url-shortener-api')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Blog/Show')
        ->where('post.title', 'How to Use a URL Shortener API to Automate Link Creation')
        ->where('post.description', 'Learn how a URL shortener API can automate link creation for apps, campaigns, and internal tools, with setup, validation, and reliability tips.')
        ->where('post.tags', ['url-shortener-api', 'link-shortener-api', 'short-link-api', 'url-shortening-service-api', 'link-shortening-service-api'])
        ->where('post.html', fn ($html) => str_contains($html, 'href="/documentation/api"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/services/link-tags"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/pricing"')));
});

test('blog post renders markdown with metadata', function () {
    $this->get('/blog/what-is-a-url-shortener')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Blog/Show')
        ->where('post.title', 'What Is a URL Shortener? How Short Links Work')
        ->where('post.tags', ['url-shortener', 'link-shortener', 'shorten-url', 'short-links', 'link-management'])
        ->where('post.html', fn ($html) => str_contains($html, '<strong>URL shortener</strong>'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/are-url-shorteners-safe"'))
        ->where('post.html', fn ($html) => str_contains($html, 'How 301 Ping can help')));
});

test('URL shortener safety article renders its metadata, guidance, and internal links', function () {
    $this->get('/blog/are-url-shorteners-safe')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Blog/Show')
        ->where('post.title', 'Are URL Shorteners Safe? How to Check a Short Link')
        ->where('post.description', 'Learn how to check a short link before clicking, reveal its destination safely, and recognize warning signs of phishing or suspicious redirects.')
        ->where('post.tags', ['safe-url-shortener', 'url-shortener-safety', 'unshorten-url', 'legitimate-url-shortener', 'get-full-link-from-short-link'])
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/what-is-a-url-shortener"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/custom-url-shortener-guide"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/your-qr-code-is-forever-your-url-isnt"'))
        ->where('post.html', fn ($html) => str_contains($html, 'href="/safety"'))
        ->where('post.html', fn ($html) => str_contains($html, 'get the full link from a short link')));
});

test('QR code blog post includes its explainer video', function () {
    $this->get('/blog/your-qr-code-is-forever-your-url-isnt')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Blog/Show')
        ->where('post.video', '/videos/301-ping-explainer-QR-Code.mp4')
        ->where('post.html', fn ($html) => str_contains($html, 'href="/blog/are-url-shorteners-safe"')));
});

test('unknown blog post returns 404', function () {
    $this->get('/blog/nope')->assertNotFound();
});

test('sitemap includes blog pages', function () {
    config(['app.url' => 'https://301p.ing']);

    $this->get('/sitemap.xml')
        ->assertSee('<loc>https://301p.ing/blog</loc>', false)
        ->assertSee('<loc>https://301p.ing/blog/what-is-a-url-shortener</loc>', false)
        ->assertSee('<loc>https://301p.ing/blog/custom-url-shortener-guide</loc>', false)
        ->assertSee('<loc>https://301p.ing/blog/are-url-shorteners-safe</loc>', false)
        ->assertSee('<loc>https://301p.ing/blog/best-url-shorteners-2027</loc>', false)
        ->assertSee('<loc>https://301p.ing/blog/premium-short-links-guide</loc>', false)
        ->assertSee('<loc>https://301p.ing/blog/track-short-links-click-analytics-utm</loc>', false)
        ->assertSee('<loc>https://301p.ing/blog/url-shortener-api</loc>', false);
});
