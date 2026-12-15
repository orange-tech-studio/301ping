<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Adapter for the dev.to (Forem) API used to publish articles.
 *
 * @see https://developers.forem.com/api/v1#tag/articles/operation/createArticle
 */
class DevToService
{
    private const string API_URL = 'https://dev.to/api/articles';

    private readonly string $apiKey;

    public function __construct(?string $apiKey = null)
    {
        $this->apiKey = $apiKey ?? (string) config('services.devto.api_key');
    }

    /**
     * Publish (or save as a draft) an article on dev.to.
     *
     * @param  array{title: string, body_markdown: string, published?: bool, series?: string|null, main_image?: string|null, canonical_url?: string|null, description?: string|null, tags?: string|null, organization_id?: int|string|null}  $article
     * @return array<string, mixed>
     */
    public function publishArticle(array $article): array
    {
        if ($this->apiKey === '') {
            throw new RuntimeException('The dev.to API key is not configured. Set DEVTO_API_KEY in your environment.');
        }

        $response = Http::withHeaders([
            'api-key' => $this->apiKey,
        ])->post(self::API_URL, [
            'article' => array_filter(
                $article,
                fn (mixed $value): bool => $value !== null && $value !== ''
            ),
        ]);

        if ($response->failed()) {
            throw new RuntimeException("Failed to publish article to dev.to: [{$response->status()}] {$response->body()}");
        }

        return $response->json();
    }
}
