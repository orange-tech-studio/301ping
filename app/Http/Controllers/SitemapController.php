<?php

namespace App\Http\Controllers;

use App\Services\BlogService;
use App\Services\ProductUpdateFileService;
use Illuminate\Http\Response;

class SitemapController extends Controller
{
    public function __construct(
        private readonly BlogService $blog,
        private readonly ProductUpdateFileService $updates,
    ) {}

    public function __invoke(): Response
    {
        $baseUrl = rtrim(config('app.url'), '/');
        $pageRoutes = [
            'home',
            'pricing',
            'founder',
            'safety',
            'comparison.bitly',
            'comparison.tinyurl',
            'blog.index',
            'whats-new.public',
            'documentation.api',
            'services.qr-code-logo',
            'services.link-tags',
            'services.link-analytics',
            'services.custom-links',
            'services.broken-destinations',
            'services.edit-destination',
            'services.password-protected-links',
            'services.link-expiration',
            'services.premium-short-links',
            'privacy',
            'terms',
            'refund-policy',
        ];

        $urls = array_map(
            fn (string $routeName): string => $baseUrl . route($routeName, absolute: false),
            $pageRoutes,
        );

        $urls = array_merge($urls, $this->blog->all()
            ->map(fn (array $post): string => $baseUrl . route('blog.show', $post['slug'], false))
            ->all());

        $urls = array_merge($urls, $this->updates->all()
            ->map(fn (array $update): string => $baseUrl . route('whats-new.show', $update['slug'], false))
            ->all());

        return response()->view('sitemap', ['urls' => $urls])
            ->header('Content-Type', 'application/xml; charset=UTF-8');
    }
}
