<?php

use Inertia\Testing\AssertableInertia;

it('renders the use cases directory with collection metadata', function () {
    $html = $this->get('/use-cases')
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('UseCases/Index'))
        ->getContent();

    expect($html)
        ->toContain('<title inertia>Use Cases for Short Links and QR Codes - 301 ping</title>')
        ->toContain('"@type":"CollectionPage"')
        ->toContain('/use-cases/temporary-link-sharing');
});

it('renders every published use case with independent metadata', function () {
    foreach (config('use_cases.published') as $slug => $useCase) {
        $html = $this->get("/use-cases/{$slug}")
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('UseCases/Show'))
            ->getContent();

        expect($html)
            ->toContain("<title inertia>{$useCase['seo_title']} - 301 ping</title>")
            ->toContain('rel="canonical" href="' . rtrim(config('app.url'), '/') . "/use-cases/{$slug}" . '"')
            ->toContain('"@type":"WebPage"');
    }
});

it('returns not found for an unpublished use case', function () {
    $this->get('/use-cases/not-published-yet')->assertNotFound();
});

it('includes published use cases in the sitemap', function () {
    $xml = $this->get('/sitemap.xml')->assertOk()->getContent();

    expect($xml)
        ->toContain('/use-cases')
        ->toContain('/use-cases/temporary-link-sharing')
        ->toContain('/use-cases/social-media-link-tracking');
});
