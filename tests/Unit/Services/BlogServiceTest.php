<?php

use App\Services\BlogService;
use Tests\TestCase;

uses(TestCase::class);

test('it rewrites root-relative markdown links to absolute urls', function () {
    config(['app.url' => 'https://301p.ing']);

    $service = new BlogService;

    $markdown = 'Read [what a URL shortener is](/blog/what-is-a-url-shortener) and see our [pricing](/pricing).';

    expect($service->absoluteLinks($markdown))
        ->toBe('Read [what a URL shortener is](https://301p.ing/blog/what-is-a-url-shortener) and see our [pricing](https://301p.ing/pricing).');
});

test('it rewrites root-relative markdown image sources to absolute urls', function () {
    config(['app.url' => 'https://301p.ing']);

    $service = new BlogService;

    $markdown = 'See this chart: ![chart](/images/chart.png)';

    expect($service->absoluteLinks($markdown))
        ->toBe('See this chart: ![chart](https://301p.ing/images/chart.png)');
});

test('it leaves already-absolute and protocol-relative links untouched', function () {
    config(['app.url' => 'https://301p.ing']);

    $service = new BlogService;

    $markdown = 'See [short.io](https://short.io/features/) or [this](//cdn.example.com/a.png).';

    expect($service->absoluteLinks($markdown))->toBe($markdown);
});
