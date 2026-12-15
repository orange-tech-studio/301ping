<?php

use Illuminate\Support\Facades\Http;

test('it returns failure when the blog post is not found', function () {
    $this->artisan('blog:publish-devto', ['slug' => 'does-not-exist'])
        ->expectsOutputToContain('Blog post [does-not-exist] not found.')
        ->assertFailed();
});

test('it publishes an existing blog post as a draft to dev.to by default', function () {
    config(['services.devto.api_key' => 'test-api-key', 'app.url' => 'https://301p.ing']);

    Http::fake([
        'https://dev.to/api/articles' => Http::response([
            'id' => 1,
            'url' => 'https://dev.to/someone/what-is-a-url-shortener-1a2b',
        ], 201),
    ]);

    $this->artisan('blog:publish-devto', ['slug' => 'what-is-a-url-shortener'])
        ->expectsOutputToContain('Publishing "What Is a URL Shortener? How Short Links Work" to dev.to...')
        ->expectsOutputToContain('Published to dev.to successfully: https://dev.to/someone/what-is-a-url-shortener-1a2b')
        ->assertSuccessful();

    Http::assertSent(function ($request) {
        $article = $request->data()['article'];

        return $article['title'] === 'What Is a URL Shortener? How Short Links Work'
            && $article['published'] === false
            && str_contains((string) $article['body_markdown'], 'URL shortener')
            && ! str_starts_with(trim((string) $article['body_markdown']), '---')
            && str_contains((string) $article['body_markdown'], '](https://301p.ing/blog/are-url-shorteners-safe)')
            && ! str_contains((string) $article['body_markdown'], '](/blog/are-url-shorteners-safe)');
    });
});

test('it publishes immediately when the publish option is used', function () {
    config(['services.devto.api_key' => 'test-api-key']);

    Http::fake([
        'https://dev.to/api/articles' => Http::response(['id' => 2, 'url' => 'https://dev.to/x/y'], 201),
    ]);

    $this->artisan('blog:publish-devto', ['slug' => 'what-is-a-url-shortener', '--publish' => true])
        ->assertSuccessful();

    Http::assertSent(fn ($request) => $request->data()['article']['published'] === true);
});

test('it reports an error when the dev.to api key is missing', function () {
    config(['services.devto.api_key' => null]);

    $this->artisan('blog:publish-devto', ['slug' => 'what-is-a-url-shortener'])
        ->expectsOutputToContain('The dev.to API key is not configured.')
        ->assertFailed();
});
