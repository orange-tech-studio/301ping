# Junie Guidelines for 301 Ping

These guidelines help Junie work effectively in this repository. Follow them unless the user explicitly requests otherwise.

## Project overview

301 Ping is a Laravel 13 + Inertia.js (React) URL shortener.

- Backend: PHP 8.4, Laravel 13, served from `app/` (Actions, Http/Controllers, Http/Requests, Http/Resources, Models, Services, Policies, Enums, Rules, Jobs, Mail, Support).
- Frontend: React via Inertia.js, built with Vite, styled with Tailwind CSS.
- API: documented with `l5-swagger` (OpenAPI), see `routes/api.php`.
- Database: migrations/factories/seeders under `database/`; MySQL in development, SQLite in-memory for tests.
- Tests: Pest/PHPUnit under `tests/Unit` and `tests/Feature`.

## Local setup

```sh
composer install
npm ci
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve   # terminal 1
npm run dev          # terminal 2
```

## Code style

- PHP formatting is enforced by Laravel Pint (`pint.json`, Laravel preset). Run `./vendor/bin/pint` before finishing PHP changes.
- JS/CSS formatting is enforced by Prettier (config in `package.json`: 4-space tabs, no semicolons, double quotes, 112 print width). Run `npx prettier --write .` for JS/React changes.
- Combined lint command: `npm run lint` (Prettier + Pint + env keys checks).
- Keep PSR-4 autoloading conventions: `App\` → `app/`, `Database\Factories\` → `database/factories/`, `Database\Seeders\` → `database/seeders/`, `Tests\` → `tests/`.
- Place new backend code in the matching existing folder (e.g. business logic in `app/Actions` or `app/Services`, validation in `app/Http/Requests`, API payload shaping in `app/Http/Resources`).

## Testing

- Run the full suite with `php artisan test`.
- Mirror the existing split: `tests/Unit` for isolated unit tests (Actions, Enums, Rules, Services), `tests/Feature` for HTTP/feature-level tests (including `tests/Feature/Api` and `tests/Feature/Auth`).
- For bug fixes, add or update a test that reproduces the bug before fixing it, then confirm it passes after the fix.
- Tests run against an in-memory SQLite database (see `phpunit.xml`); don't rely on MySQL-only features in test code.

## Conventions to preserve

- Do not introduce new top-level dependencies without clear justification; prefer existing packages already in `composer.json` / `package.json`.
- Keep URL safety checks (see `config/url_safety.php`) in mind when touching link-creation logic.
- Follow existing patterns for Inertia pages/controllers rather than introducing a parallel API style for web routes.
- Update `README.md` when user-facing features, setup steps, or the API contract change.

## Non-negotiable

1. No data is ever sent with the Inertia view (i.e. never pass data through `Inertia::render('Page', [...])`'s props, or any other Inertia view/render payload). Whenever a page needs data, create a new route in `routes/service.php` that the frontend calls (via `axios`) to fetch that data.
2. `axios` is the single HTTP client used throughout the frontend. Do not use the native `fetch` API (or any other HTTP client) for backend calls; always use `axios`, consistent with the existing codebase (see `resources/js/bootstrap.js` and the `axios` usages across `resources/js/Pages` and `resources/js/Components`).
3. Don't Repeat Yourself: if a non-trivial piece of code (backend or frontend) is used more than once, extract it into a single shared component, function, or action (e.g. a reusable React component, an `app/Actions` class, a `Service`, or a helper) rather than duplicating it. There must always be a single source of truth, so a future change never requires editing the same logic in multiple places.
4. If a controller method only returns a static Inertia view (no request-specific data or injected logic), do not keep it as a controller method: define the route directly with `Route::inertia('/path', 'Page/Component')` in `routes/web.php` and remove the now-unused controller method. Only keep a controller method for an Inertia route when it needs to pass request-dependent data or call services. Except the Blog and blog details pages, which are static Inertia views but still have controller methods to handle the dynamic blog content.
