<?php

namespace App\Listeners;

use App\Notifications\LoginNotification;
use Illuminate\Auth\Events\Login;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SendLoginNotification
{
    public function __construct(
        private Request $request,
    ) {}

    public function handle(Login $event): void
    {
        if (Auth::guard($event->guard)->viaRemember()) {
            return;
        }

        $event->user->notify(new LoginNotification(
            $event->user,
            [
                'ip' => $this->request->ip() ?? 'Unavailable',
                'location' => $this->location($this->request),
                'browser' => $this->browser($this->request->userAgent()),
                'device' => $this->device($this->request->userAgent()),
                'operating_system' => $this->operatingSystem($this->request->userAgent()),
                'authentication_method' => $this->request->routeIs('auth.google.callback')
                    ? 'Google'
                    : 'Email and password',
                'guard' => $event->guard,
                'remember_me' => $event->remember ? 'Yes' : 'No',
                'logged_in_at' => now()->format('F j, Y \a\t g:i A T'),
            ],
        ));
    }

    private function location(Request $request): string
    {
        $city = $request->header('CF-IPCity') ?: $request->header('CloudFront-Viewer-City');
        $country = $request->header('CF-IPCountry')
            ?: $request->header('CloudFront-Viewer-Country-Name')
            ?: $request->header('X-Country-Code');

        return collect([$city, $country])
            ->filter()
            ->join(', ') ?: 'Unavailable';
    }

    private function browser(?string $userAgent): string
    {
        if (! $userAgent) {
            return 'Unavailable';
        }

        return match (true) {
            str_contains($userAgent, 'OPR/') => 'Opera',
            str_contains($userAgent, 'Edg/') => 'Microsoft Edge',
            str_contains($userAgent, 'SamsungBrowser/') => 'Samsung Internet',
            str_contains($userAgent, 'Chrome/') => 'Google Chrome',
            str_contains($userAgent, 'Firefox/') => 'Mozilla Firefox',
            str_contains($userAgent, 'Safari/') && str_contains($userAgent, 'Version/') => 'Safari',
            default => 'Other',
        };
    }

    private function device(?string $userAgent): string
    {
        if (! $userAgent) {
            return 'Unavailable';
        }

        return match (true) {
            str_contains($userAgent, 'iPad') => 'Tablet',
            str_contains($userAgent, 'Mobile') || str_contains($userAgent, 'iPhone') => 'Mobile',
            default => 'Desktop',
        };
    }

    private function operatingSystem(?string $userAgent): string
    {
        if (! $userAgent) {
            return 'Unavailable';
        }

        return match (true) {
            str_contains($userAgent, 'Windows NT') => 'Windows',
            str_contains($userAgent, 'Android') => 'Android',
            str_contains($userAgent, 'iPhone') || str_contains($userAgent, 'iPad') => 'iOS',
            str_contains($userAgent, 'Mac OS X') => 'macOS',
            str_contains($userAgent, 'Linux') => 'Linux',
            default => 'Other',
        };
    }
}
