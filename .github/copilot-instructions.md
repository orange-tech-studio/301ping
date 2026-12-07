# GitHub Copilot Instructions for 301 Ping

Use these instructions to generate code and suggestions that fit this repository's stack and conventions.

## Project overview

301 Ping is a Laravel 13 + Inertia.js (React) URL shortener.

- Backend: PHP 8.4, Laravel 13. Code lives in `app/` with a layered structure: `Actions`, `Console/Commands`, `Enums`, `Http/Controllers`, `Http/Middleware`, `Http/Requests`, `Http/Resources`, `Jobs`, `Mail`, `Models`, `Policies`, `Rules`, `Services`, `Support`.
- Frontend: React rendered through Inertia.js, bundled with Vite, styled with Tailwind CSS.
- Routes: `routes/web.php` (Inertia pages), `routes/api.php` (authenticated API), `routes/auth.php`, `routes/console.php`, `routes/service.php`.
- API docs: generated via `l5-swagger` (OpenAPI annotations on controllers/requests).
- Database: Eloquent models with migrations/factories/seeders under `database/`; MySQL in development, in-memory SQLite in tests.
- Tests: Pest/PHPUnit, split into `tests/Unit` (Actions, Enums, Rules, Services) and `tests/Feature` (including `Api` and `Auth` subfolders).

## Setup and common commands

```sh
composer install
npm ci
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
npm run dev
php artisan test
```

## Coding conventions to follow

- PHP code must be Pint-compatible (Laravel preset, see `pint.json`): alphabetically ordered imports, single-space concatenation. Suggest code that would pass `./vendor/bin/pint --test`.
- JavaScript/JSX/CSS must match the Prettier config in `package.json`: 4-space indentation, no semicolons, double quotes, 112-character print width, no trailing commas.
- Respect PSR-4 namespaces: `App\` → `app/`, `Database\Factories\` → `database/factories/`, `Database\Seeders\` → `database/seeders/`, `Tests\` → `tests/`.
- Put new backend logic in the existing layer it belongs to (e.g. reusable business logic in `app/Actions` or `app/Services`, input validation in `app/Http/Requests`, API response shaping in `app/Http/Resources`), instead of adding logic directly into controllers.
- Favor Inertia page/controller patterns already used in `app/Http/Controllers` and `resources/js` for web routes; keep the authenticated token-based API separate under `routes/api.php`.
- When touching link creation or redirection logic, respect the destination validation rules in `config/url_safety.php`.

## Testing expectations

- Prefer Pest-style tests consistent with existing files in `tests/`.
- Add unit tests for isolated logic (Actions, Enums, Rules, Services) in `tests/Unit`, and HTTP-level tests in `tests/Feature`.
- Tests run against SQLite in-memory (`phpunit.xml`); avoid suggesting MySQL-specific SQL or features in test code.

## Things to avoid

- Don't add new dependencies when an existing package in `composer.json` or `package.json` already covers the need.
- Don't bypass or duplicate URL safety checks.
- Don't suggest disabling or skipping tests to make a change "pass".

## Non-negotiable

1. No data is ever sent with the Inertia view (i.e. never pass data through `Inertia::render('Page', [...])`'s props, or any other Inertia view/render payload). Whenever a page needs data, create a new route in `routes/service.php` that the frontend calls (via `axios`) to fetch that data.
2. `axios` is the single HTTP client used throughout the frontend. Do not use the native `fetch` API (or any other HTTP client) for backend calls; always use `axios`, consistent with the existing codebase (see `resources/js/bootstrap.js` and the `axios` usages across `resources/js/Pages` and `resources/js/Components`).
3. Don't Repeat Yourself: if a non-trivial piece of code (backend or frontend) is used more than once, extract it into a single shared component, function, or action (e.g. a reusable React component, an `app/Actions` class, a `Service`, or a helper) rather than duplicating it. There must always be a single source of truth, so a future change never requires editing the same logic in multiple places.
4. If a controller method only returns a static Inertia view (no request-specific data or injected logic), do not keep it as a controller method: define the route directly with `Route::inertia('/path', 'Page/Component')` in `routes/web.php` and remove the now-unused controller method. Only keep a controller method for an Inertia route when it needs to pass request-dependent data or call services. Except the Blog and blog details pages, which are static Inertia views but still have controller methods to handle the dynamic blog content.
