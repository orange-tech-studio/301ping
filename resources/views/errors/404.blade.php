<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <title>Page not found - 301 Ping</title>
    <meta name="description" content="The page or short link you requested could not be found. Find your way back to 301 Ping.">
    <meta name="robots" content="noindex,follow">

    @include('partials.fonts')

    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
    <link rel="manifest" href="/site.webmanifest">

    @include('partials.umami')
    @include('partials.google-tag-manager')

    @vite(['resources/css/app.css'])
</head>
<body class="bg-paper font-grotesk text-ink antialiased">
    <a href="#main" class="sr-only z-50 bg-ink px-4 py-3 text-paper focus:not-sr-only focus:absolute focus:left-4 focus:top-4">Skip to main content</a>

    <header class="border-b border-line bg-paper">
        <div class="mx-auto flex h-16 max-w-grid items-center justify-between gap-6 px-6 sm:h-[72px] md:px-10 lg:px-16">
            <a href="{{ route('home') }}" aria-label="301 Ping home" class="shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
                <img src="/301ping.svg" alt="" class="h-9 w-auto">
            </a>

            <nav aria-label="Primary" class="flex items-center gap-5 sm:gap-8">
                <a href="{{ route('pricing') }}" class="hidden py-2 text-sm text-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:inline-block">Pricing</a>
                <a href="{{ route('blog.index') }}" class="hidden py-2 text-sm text-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:inline-block">Blog</a>
                @auth
                    <a href="{{ route('dashboard') }}" class="border border-ink px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">Dashboard</a>
                @else
                    <a href="{{ route('login') }}" class="border border-ink px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">Log in</a>
                @endauth
            </nav>
        </div>
    </header>

    <main id="main">
        <section aria-labelledby="not-found-heading" class="border-b border-line">
            <div class="mx-auto grid max-w-grid gap-10 px-6 py-14 md:px-10 md:py-20 lg:grid-cols-12 lg:items-center lg:gap-16 lg:px-16 lg:py-24">
                <div class="lg:col-span-6">
                    <p class="font-mono text-sm text-accent-dark">Error 404</p>
                    <h1 id="not-found-heading" class="mt-5 max-w-xl font-editorial text-5xl font-normal leading-[1.05] tracking-tight text-ink sm:text-6xl lg:text-7xl">
                        This page isn't on the map.
                    </h1>
                    <p class="mt-6 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
                        The page or short link you're looking for may have moved, expired, or never existed. Check the address and try again, or head home to find your way.
                    </p>
                    <div class="mt-8 flex flex-wrap gap-3">
                        <a href="{{ route('home') }}" class="inline-flex min-h-12 items-center justify-center border border-ink bg-ink px-6 py-3 text-sm font-semibold text-paper transition-colors hover:border-accent-dark hover:bg-accent-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-dark">
                            Go to homepage
                        </a>
                        @auth
                            <a href="{{ route('links') }}" class="inline-flex min-h-12 items-center justify-center border border-line px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-dark">Your links</a>
                        @else
                            <a href="{{ route('documentation.api') }}" class="inline-flex min-h-12 items-center justify-center border border-line px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-dark">API documentation</a>
                        @endauth
                    </div>
                </div>

                <div aria-hidden="true" class="relative overflow-hidden bg-ink px-6 py-8 text-paper sm:px-10 sm:py-10 lg:col-span-6">
                    <div class="flex items-center justify-between border-b border-paper/20 pb-5 font-mono text-xs text-paper/70">
                        <span>301p.ing /</span>
                        <span>Route not found</span>
                    </div>
                    <div class="relative py-10 sm:py-14">
                        <div class="absolute left-0 right-0 top-1/2 border-t border-dashed border-paper/30"></div>
                        <div class="relative mx-auto flex h-36 w-36 items-center justify-center rounded-full border border-accent bg-ink sm:h-48 sm:w-48">
                            <span class="font-editorial text-6xl leading-none text-paper sm:text-7xl">404</span>
                        </div>
                    </div>
                    <div class="flex items-center justify-between gap-4 border-t border-paper/20 pt-5 font-mono text-xs text-paper/70">
                        <span>One link. Many directions.</span>
                        <span class="h-2 w-2 shrink-0 bg-accent"></span>
                    </div>
                </div>
            </div>
        </section>

        <section aria-labelledby="explore-heading">
            <div class="mx-auto max-w-grid px-6 py-14 md:px-10 md:py-20 lg:px-16">
                <div class="grid gap-8 lg:grid-cols-12 lg:gap-12">
                    <div class="lg:col-span-4">
                        <h2 id="explore-heading" class="font-editorial text-4xl font-normal leading-tight text-ink sm:text-5xl">There's more to explore.</h2>
                        <p class="mt-4 max-w-sm text-base text-muted">Create, organize, and learn more about the links you share.</p>
                    </div>
                    <nav aria-label="Explore 301 Ping" class="grid border-t border-line sm:grid-cols-2 lg:col-span-8">
                        <a href="{{ route('services.qr-code-logo') }}" class="group border-b border-line py-5 sm:pr-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-dark">
                            <span class="block text-lg font-bold text-ink group-hover:text-accent-dark">Branded QR codes</span>
                            <span class="mt-1 block text-sm leading-relaxed text-muted">Make a QR code with your logo.</span>
                        </a>
                        <a href="{{ route('services.link-analytics') }}" class="group border-b border-line py-5 sm:pl-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-dark">
                            <span class="block text-lg font-bold text-ink group-hover:text-accent-dark">Link analytics</span>
                            <span class="mt-1 block text-sm leading-relaxed text-muted">See how your links are performing.</span>
                        </a>
                        <a href="{{ route('services.broken-destinations') }}" class="group border-b border-line py-5 sm:pr-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-dark">
                            <span class="block text-lg font-bold text-ink group-hover:text-accent-dark">Link monitoring</span>
                            <span class="mt-1 block text-sm leading-relaxed text-muted">Keep an eye on broken destinations.</span>
                        </a>
                        <a href="{{ route('services.custom-links') }}" class="group border-b border-line py-5 sm:pl-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-dark">
                            <span class="block text-lg font-bold text-ink group-hover:text-accent-dark">Custom links</span>
                            <span class="mt-1 block text-sm leading-relaxed text-muted">Create links that are easy to remember.</span>
                        </a>
                    </nav>
                </div>
            </div>
        </section>
    </main>

    <footer class="border-t-4 border-accent bg-ink text-paper">
        <div class="mx-auto max-w-grid px-6 py-10 md:px-10 lg:px-16">
            <div class="flex flex-col gap-8 border-b border-paper/20 pb-8 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <a href="{{ route('home') }}" class="inline-flex items-baseline text-2xl font-bold tracking-tight text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
                        301<span class="text-accent">Ping</span><span class="ml-1.5 h-2 w-2 self-center bg-accent" aria-hidden="true"></span>
                    </a>
                    <p class="mt-2 max-w-xs text-sm text-paper/70">Clear, useful links that get people where they're going.</p>
                </div>
                <nav aria-label="Footer">
                    <ul class="flex flex-wrap gap-x-6 gap-y-3 text-sm text-paper/80">
                        <li><a href="{{ route('pricing') }}" class="hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">Pricing</a></li>
                        <li><a href="{{ route('safety') }}" class="hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">Link safety</a></li>
                        <li><a href="{{ route('blog.index') }}" class="hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">Blog</a></li>
                        <li><a href="{{ route('documentation.api') }}" class="hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">API docs</a></li>
                        <li><a href="{{ route('sitemap') }}" class="hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">Sitemap</a></li>
                    </ul>
                </nav>
            </div>
            <div class="flex flex-col gap-4 pt-6 font-mono text-xs text-paper/70 sm:flex-row sm:items-center sm:justify-between">
                <p>© {{ date('Y') }} 301 Ping</p>
                <nav aria-label="Legal">
                    <ul class="flex flex-wrap gap-x-5 gap-y-2">
                        <li><a href="{{ route('privacy') }}" class="hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">Privacy</a></li>
                        <li><a href="{{ route('terms') }}" class="hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">Terms</a></li>
                        <li><a href="{{ route('refund-policy') }}" class="hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">Refunds</a></li>
                    </ul>
                </nav>
            </div>
        </div>
    </footer>
</body>
</html>
