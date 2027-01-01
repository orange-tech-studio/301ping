<?php

namespace App\Http\Middleware;

use App\Models\Hyperlink;
use App\Services\BlogService;
use App\Services\GuestSessionService;
use App\Services\ProductUpdateFileService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'siteUrl' => config('app.url'),
            'seo' => $this->seoFor($request),
            'auth' => [
                'user' => $user ? array_merge($user->toArray(), [
                    'subscription' => $user->subscriptionSummary(),
                    'is_admin' => $user->isAdmin(),
                ]) : null,
            ],
            'unclaimedLinksCount' => function () use ($request, $user): int {
                $guestSessionId = $user ? GuestSessionService::getSessionIdFromRequest($request) : null;

                return $guestSessionId
                    ? Hyperlink::query()->whereNull('user_id')->where('guest_session_id', $guestSessionId)->count()
                    : 0;
            },
            'paddle' => [
                'client_side_token' => config('cashier.client_side_token'),
                'seller_id' => config('cashier.seller_id'),
                'sandbox' => (bool) config('cashier.sandbox'),
            ],
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function seoFor(Request $request): ?array
    {
        $route = $request->route();
        $routeName = $route?->getName();
        $seo = match ($routeName) {
            'blog.show' => $this->blogPostSeo($request),
            'whats-new.show' => $this->productUpdateSeo($request),
            'use-cases.show' => $this->useCaseSeo($request),
            default => config('seo.routes')[$routeName] ?? null,
        };

        if ($seo === null || $routeName === null) {
            return null;
        }

        $baseUrl = rtrim(config('app.url'), '/');
        $routeParameters = array_intersect_key($route->parameters(), array_flip($route->parameterNames()));
        $canonicalUrl = $baseUrl . route($routeName, $routeParameters, absolute: false);
        $image = $seo['image'] ?? $baseUrl . config('seo.image');

        return [
            ...$seo,
            'canonicalUrl' => $canonicalUrl,
            'image' => $image,
            'imageAlt' => $seo['imageAlt'] ?? '301 Ping logo',
            'type' => $seo['type'] ?? 'website',
            'structuredData' => $this->structuredData($routeName, $seo, $baseUrl, $canonicalUrl, $image),
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function blogPostSeo(Request $request): ?array
    {
        $slug = $request->route('slug');
        $post = is_string($slug) ? app(BlogService::class)->find($slug) : null;

        if ($post === null) {
            return null;
        }

        return [
            'title' => $post['title'],
            'description' => $post['description'],
            'image' => $post['image'],
            'imageAlt' => $post['image_alt'],
            'type' => 'article',
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function productUpdateSeo(Request $request): ?array
    {
        $slug = $request->route('slug');
        $update = is_string($slug) ? app(ProductUpdateFileService::class)->find($slug) : null;

        if ($update === null) {
            return null;
        }

        return [
            'title' => $update['seo_title'] ?: $update['title'],
            'description' => $update['meta_description'] ?: $update['summary'],
            'image' => $update['image'],
            'imageAlt' => $update['image_alt'],
            'type' => 'article',
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function useCaseSeo(Request $request): ?array
    {
        $slug = $request->route('slug');
        $useCase = is_string($slug) ? config("use_cases.published.{$slug}") : null;

        if (! is_array($useCase)) {
            return null;
        }

        return [
            'title' => $useCase['seo_title'],
            'description' => $useCase['seo_description'],
            'imageAlt' => $useCase['title'],
        ];
    }

    /**
     * @param  array<string, mixed>  $seo
     * @return array<string, mixed>|null
     */
    private function structuredData(string $routeName, array $seo, string $baseUrl, string $canonicalUrl, string $image): ?array
    {
        if (isset($seo['faqs'])) {
            return [
                '@context' => 'https://schema.org',
                '@type' => 'FAQPage',
                'mainEntity' => array_map(
                    fn (array $faq): array => [
                        '@type' => 'Question',
                        'name' => $faq['question'],
                        'acceptedAnswer' => [
                            '@type' => 'Answer',
                            'text' => $faq['answer'],
                        ],
                    ],
                    $seo['faqs'],
                ),
            ];
        }

        if ($routeName === 'use-cases.index') {
            $items = [];
            foreach (config('use_cases.published', []) as $slug => $useCase) {
                $items[] = [
                    '@type' => 'ListItem',
                    'position' => count($items) + 1,
                    'url' => $baseUrl . route('use-cases.show', $slug, false),
                    'name' => $useCase['title'],
                ];
            }

            return [
                '@context' => 'https://schema.org',
                '@type' => 'CollectionPage',
                'name' => $seo['title'],
                'description' => $seo['description'],
                'url' => $canonicalUrl,
                'mainEntity' => [
                    '@type' => 'ItemList',
                    'itemListElement' => $items,
                ],
            ];
        }

        if ($routeName === 'use-cases.show') {
            return [
                '@context' => 'https://schema.org',
                '@type' => 'WebPage',
                'name' => $seo['title'],
                'description' => $seo['description'],
                'url' => $canonicalUrl,
                'isPartOf' => [
                    '@type' => 'CollectionPage',
                    'url' => $baseUrl . route('use-cases.index', absolute: false),
                    'name' => '301 Ping use cases',
                ],
            ];
        }

        if ($routeName === 'home') {
            return [
                '@context' => 'https://schema.org',
                '@graph' => [
                    [
                        '@type' => 'Organization',
                        '@id' => $baseUrl . '/#organization',
                        'name' => '301 Ping',
                        'url' => $baseUrl . '/',
                        'logo' => $image,
                        'sameAs' => [
                            'https://github.com/msamgan',
                            'https://chromewebstore.google.com/detail/ms0org-url-shortener/goaddbeloaeledjpkaankdiglhnmpdld',
                            'https://addons.mozilla.org/en-US/firefox/addon/301ping-url-shortener/',
                        ],
                    ],
                    [
                        '@type' => 'WebSite',
                        '@id' => $baseUrl . '/#website',
                        'name' => '301 Ping',
                        'url' => $baseUrl . '/',
                        'description' => $seo['description'],
                        'publisher' => [
                            '@id' => $baseUrl . '/#organization',
                        ],
                    ],
                ],
            ];
        }

        if ($routeName === 'pricing') {
            $product = [
                '@type' => 'Product',
                'name' => '301 Ping',
                'description' => $seo['description'],
                'image' => $image,
                'brand' => [
                    '@type' => 'Brand',
                    'name' => '301 Ping',
                ],
                'offers' => array_map(
                    fn (string $name, string $price): array => [
                        '@type' => 'Offer',
                        'name' => $name,
                        'price' => $price,
                        'priceCurrency' => 'USD',
                        'url' => $canonicalUrl,
                    ],
                    ['Free', 'Redirect', 'Redirect Plus'],
                    ['0', '5', '10'],
                ),
            ];

            return [
                '@context' => 'https://schema.org',
                '@graph' => [
                    $product,
                    [
                        '@type' => 'FAQPage',
                        'mainEntity' => [
                            [
                                '@type' => 'Question',
                                'name' => 'Do 301 Ping short links expire?',
                                'acceptedAnswer' => [
                                    '@type' => 'Answer',
                                    'text' => "We don't set an expiry date on short links. For links saved to your account, export the short URLs, destinations, and tags as a CSV from your Links page. You can also change a saved link's destination without changing its short URL when your plan includes destination edits.",
                                ],
                            ],
                        ],
                    ],
                ],
            ];
        }

        return null;
    }
}
