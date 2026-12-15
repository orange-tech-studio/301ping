<?php

use App\Services\DevToService;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

uses(TestCase::class);

test('it publishes an article to dev.to with the api key header and filtered payload', function () {
    Http::fake([
        'https://dev.to/api/articles' => Http::response([
            'id' => 123,
            'url' => 'https://dev.to/someone/my-article-abc',
        ], 201),
    ]);

    $service = new DevToService('test-api-key');

    $result = $service->publishArticle([
        'title' => 'My Article',
        'body_markdown' => '# Hello world',
        'published' => true,
        'series' => null,
        'main_image' => null,
        'canonical_url' => 'https://301p.ing/blog/my-article',
        'description' => 'A description',
        'tags' => 'urlshortener,laravel',
        'organization_id' => null,
    ]);

    expect($result)->toBe([
        'id' => 123,
        'url' => 'https://dev.to/someone/my-article-abc',
    ]);

    Http::assertSent(function ($request) {
        $article = $request->data()['article'];

        return $request->url() === 'https://dev.to/api/articles'
            && $request->hasHeader('api-key', 'test-api-key')
            && $article['title'] === 'My Article'
            && $article['body_markdown'] === '# Hello world'
            && $article['published'] === true
            && $article['canonical_url'] === 'https://301p.ing/blog/my-article'
            && $article['tags'] === 'urlshortener,laravel'
            && ! array_key_exists('series', $article)
            && ! array_key_exists('main_image', $article)
            && ! array_key_exists('organization_id', $article);
    });
});

test('it throws when the api key is not configured', function () {
    config(['services.devto.api_key' => null]);

    $service = new DevToService;

    $service->publishArticle([
        'title' => 'My Article',
        'body_markdown' => '# Hello world',
    ]);
})->throws(RuntimeException::class, 'The dev.to API key is not configured. Set DEVTO_API_KEY in your environment.');

test('it throws when dev.to responds with a failure status', function () {
    Http::fake([
        'https://dev.to/api/articles' => Http::response(['error' => 'Unauthorized'], 401),
    ]);

    $service = new DevToService('invalid-key');

    $service->publishArticle([
        'title' => 'My Article',
        'body_markdown' => '# Hello world',
    ]);
})->throws(RuntimeException::class, 'Failed to publish article to dev.to: [401]');
