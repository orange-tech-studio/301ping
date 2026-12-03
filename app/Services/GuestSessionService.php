<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Cookie as SymfonyCookie;

class GuestSessionService
{
    public const string COOKIE_NAME = 'guest_session_token';

    public const int COOKIE_LIFETIME_MINUTES = 43200; // 30 days

    /**
     * Get or create a guest session token and its hashed ID.
     *
     * @return array{0: string, 1: SymfonyCookie|null}
     */
    public static function getOrCreateGuestSessionId(Request $request): array
    {
        $rawToken = $request->cookie(self::COOKIE_NAME);

        if (is_string($rawToken) && self::isValidToken($rawToken)) {
            return [self::hashToken($rawToken), null];
        }

        $rawToken = Str::random(64);
        $cookie = self::makeCookie($rawToken);

        return [self::hashToken($rawToken), $cookie];
    }

    /**
     * Get the hashed guest session ID from request cookie, if present and valid.
     */
    public static function getSessionIdFromRequest(Request $request): ?string
    {
        $rawToken = $request->cookie(self::COOKIE_NAME);

        if (is_string($rawToken) && self::isValidToken($rawToken)) {
            return self::hashToken($rawToken);
        }

        return null;
    }

    public static function hashToken(string $rawToken): string
    {
        return hash('sha256', $rawToken);
    }

    public static function isValidToken(string $token): bool
    {
        return strlen($token) >= 32 && strlen($token) <= 128 && preg_match('/^[a-zA-Z0-9_-]+$/', $token) === 1;
    }

    public static function makeCookie(string $rawToken): SymfonyCookie
    {
        $secure = (bool) (config('session.secure', false) || app()->isProduction());

        return Cookie::make(
            name: self::COOKIE_NAME,
            value: $rawToken,
            minutes: self::COOKIE_LIFETIME_MINUTES,
            path: '/',
            domain: config('session.domain'),
            secure: $secure,
            httpOnly: true,
            raw: false,
            sameSite: 'lax'
        );
    }

    public static function forgetCookie(): SymfonyCookie
    {
        return Cookie::forget(
            name: self::COOKIE_NAME,
            path: '/',
            domain: config('session.domain')
        );
    }
}
