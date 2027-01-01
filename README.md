<p align="center">
    <img src="public/301ping.svg" alt="301 Ping logo" width="360">
</p>

<h1 align="center">301 Ping</h1>

<p align="center">
    A reliable URL management platform for creating, securing, organizing, and monitoring short links.
</p>

<p align="center">
    <a href="https://301p.ing">Website</a>
    ·
    <a href="https://301p.ing/documentation/api">API documentation</a>
    ·
    <a href="https://github.com/msamgan/ms0">Repository</a>
</p>

## Overview

301 Ping provides a central platform for teams and individuals that need dependable short links without giving up control of their destinations. It combines link creation, redirect handling, access controls, organization, QR codes, analytics, billing, and an authenticated API in one application.

The platform is built for operational reliability and secure link delivery:

- Guest and authenticated link creation
- Persistent link ownership and account management
- Password-protected and expiring destinations
- Link health monitoring and destination management
- Tags, search, filtering, and pagination for link libraries
- Visit tracking and analytics
- Branded QR codes
- Browser extensions for Chrome and Firefox
- Token-authenticated API access
- Subscription billing and premium link capabilities
- Administrative dashboards for users, links, and redirects

## Product capabilities

### Link management

- Create short links from the web application, browser extensions, or the API.
- Redirect visitors to validated HTTP and HTTPS destinations.
- Reuse an existing short link when the destination already exists.
- Claim links created as a guest and associate them with an account.
- Edit destinations while preserving link history and operational visibility.
- Search by destination or slug, filter by tag, and manage links in a paginated library.
- Copy links and download high-resolution QR codes with the 301 Ping logo.

### Access and lifecycle controls

- Protect destinations with a password.
- Set an expiration date for links that should only be available for a defined period.
- Support premium and managed short-link capabilities through subscription plans.
- Track link health and surface broken or unavailable destinations.

### Organization and analytics

- Create, update, search, and delete tags.
- Attach tags to links for consistent organization.
- Track visits and view recent activity for individual links.
- Receive email notifications when owned links reach 5, 10, 20, 40, and subsequent doubling visit milestones.
- Receive a weekly email summary of links created or visited during the past week, including visit counts and dates.
- Review account-level link and visit summaries from the dashboard.
- Use platform analytics for operational monitoring and product insights.

### Integrations

- Chrome extension: [301 Ping URL Shortener](https://chromewebstore.google.com/detail/ms0org-url-shortener/goaddbeloaeledjpkaankdiglhnmpdld)
- Firefox extension: [301 Ping URL Shortener](https://addons.mozilla.org/en-US/firefox/addon/301ping-url-shortener/)
- Google authentication through Laravel Socialite
- Paddle subscription billing
- Sentry error monitoring and performance telemetry
- Dev.to publishing for managed blog content

## Technology

| Layer             | Technology                                                                   |
| ----------------- | ---------------------------------------------------------------------------- |
| Backend           | PHP 8.4+, Laravel 13                                                         |
| Web application   | Inertia.js, React 18, Tailwind CSS                                           |
| Asset pipeline    | Vite                                                                         |
| Database          | MySQL or another Laravel-supported database                                  |
| Authentication    | Laravel authentication, email verification, Sanctum-compatible access tokens |
| API documentation | OpenAPI through L5-Swagger                                                   |
| Testing           | Pest, PHPUnit, in-memory SQLite                                              |
| Observability     | Sentry for Laravel and React                                                 |

## Requirements

- PHP 8.4 or newer
- Composer
- Node.js and npm
- MySQL or another database supported by Laravel
- A configured mail transport for production email delivery

## Installation

### 1. Install dependencies

```sh
composer install
npm ci
```

### 2. Configure the application

```sh
cp .env.example .env
php artisan key:generate
```

Configure the database, mail transport, application URL, and any optional integrations in `.env`. The example environment is configured for MySQL.

### 3. Prepare the database

```sh
php artisan migrate
```

### 4. Start the application

Run the Laravel and Vite processes in separate terminals during development:

```sh
php artisan serve
```

```sh
npm run dev
```

The application will be available at the URL printed by Laravel. Build optimized frontend assets with:

```sh
npm run build
```

## API

The API exposes an authenticated endpoint for creating short links. Generate or regenerate an access token from the authenticated dashboard, then send it as a bearer token:

```sh
curl --request POST \
  --url "https://your-domain.example/api/shorten" \
  --header "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  --header "Content-Type: application/json" \
  --data '{"url":"https://example.com/very/long/url"}'
```

Successful responses contain the short URL:

```json
{
    "status": true,
    "message": "Shortened Url created successfully",
    "short_url": "https://your-domain.example/abc123"
}
```

The endpoint returns `401` for missing or invalid credentials and `422` for invalid or unsafe destinations. Complete request and response details are available in the interactive [API documentation](https://301p.ing/documentation/api).

## URL safety

Every destination is validated before a short link is created. The default policy:

- Accepts HTTP and HTTPS destinations only
- Blocks configured dangerous domains and keywords
- Rejects private and reserved hosts
- Enforces the configured file-extension allowlist

Review and maintain the policy in [`config/url_safety.php`](config/url_safety.php) before deploying the application in a new environment.

## Production operations

Before deploying, configure:

- `APP_ENV`, `APP_URL`, and a secure `APP_KEY`
- A production database and queue connection
- A real mail provider and verified sender address
- Paddle credentials and webhook signing configuration for billing
- Google OAuth credentials if social sign-in is enabled
- Sentry DSNs and release metadata for backend and frontend monitoring
- `ADMIN_USER_IDS` for administrative access

For a production release, install dependencies without development packages, cache Laravel configuration and routes, run migrations, and build frontend assets:

```sh
composer install --no-dev --optimize-autoloader
npm ci
php artisan migrate --force
php artisan optimize
npm run build
```

Run queue workers and the Laravel scheduler using the process manager used by your deployment environment. Do not expose development servers or commit secrets such as OAuth, Paddle, Sentry, or Dev.to credentials.

## Observability

301 Ping supports Sentry for backend and frontend error reporting, traces, logs, Session Replay, and scheduled-task check-ins. Set `SENTRY_LARAVEL_DSN` and `VITE_SENTRY_DSN` to enable reporting. Frontend Sentry configuration is read during the asset build, so `VITE_SENTRY_DSN` must be available before `npm run build`.

When source maps are uploaded, use `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT`, and `SENTRY_RELEASE`. Keep authentication tokens outside the repository and deployment logs.

## Content publishing

Blog content in [`content/blog`](content/blog) can be cross-posted to Dev.to:

```sh
php artisan blog:publish-devto what-is-a-url-shortener
```

Posts are saved as drafts by default. Use `--publish` to publish immediately and `--series=` to assign a Dev.to series. Configure `DEVTO_API_KEY` and, when required, `DEVTO_ORGANIZATION_ID`.

## Quality checks

Run the automated test suite with:

```sh
php artisan test
```

Generate the OpenAPI specification with:

```sh
composer openapi
```

The project uses Pest for application tests, Laravel Pint for PHP formatting, and Prettier for frontend formatting.

## Security

Do not report security vulnerabilities through public issues. Use the private contact listed in [`public/.well-known/security.txt`](public/.well-known/security.txt), and review its expiry date before each release.

## License

301 Ping is released under the MIT License.
