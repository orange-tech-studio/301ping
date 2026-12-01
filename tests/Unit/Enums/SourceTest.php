<?php

use App\Enums\Source;
use App\Models\Hyperlink;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('source enum has expected cases and values', function () {
    expect(Source::Api->value)->toBe('api')
        ->and(Source::Web->value)->toBe('web')
        ->and(Source::Extension->value)->toBe('extension');
});

test('source enum can be instantiated from string values', function () {
    expect(Source::from('api'))->toBe(Source::Api)
        ->and(Source::from('web'))->toBe(Source::Web)
        ->and(Source::from('extension'))->toBe(Source::Extension);
});

test('hyperlink defaults source to web when created without source', function () {
    $hyperlink = Hyperlink::create([
        'url' => 'https://example.com/test-default-source',
        'shot_slug' => 'def1',
        'last_visit' => now(),
    ]);

    expect($hyperlink->source)->toBe(Source::Web)
        ->and($hyperlink->source->value)->toBe('web');

    $this->assertDatabaseHas('hyperlinks', [
        'id' => $hyperlink->id,
        'source' => 'web',
    ]);
});

test('hyperlink casts and saves explicit source enum value', function () {
    $hyperlinkApi = Hyperlink::create([
        'url' => 'https://example.com/test-api-source',
        'shot_slug' => 'api1',
        'source' => Source::Api,
        'last_visit' => now(),
    ]);

    expect($hyperlinkApi->source)->toBe(Source::Api)
        ->and($hyperlinkApi->source->value)->toBe('api');

    $this->assertDatabaseHas('hyperlinks', [
        'id' => $hyperlinkApi->id,
        'source' => 'api',
    ]);

    $hyperlinkExtension = Hyperlink::create([
        'url' => 'https://example.com/test-extension-source',
        'shot_slug' => 'ext1',
        'source' => Source::Extension,
        'last_visit' => now(),
    ]);

    expect($hyperlinkExtension->source)->toBe(Source::Extension)
        ->and($hyperlinkExtension->source->value)->toBe('extension');

    $this->assertDatabaseHas('hyperlinks', [
        'id' => $hyperlinkExtension->id,
        'source' => 'extension',
    ]);
});
