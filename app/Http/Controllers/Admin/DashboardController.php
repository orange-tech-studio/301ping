<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Analytic;
use App\Models\Hyperlink;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $since = now()->subDays(29)->startOfDay();
        $redirectsPerDay = Analytic::query()
            ->where('created_at', '>=', $since)
            ->selectRaw('date(created_at) as day, count(*) as total')
            ->groupBy('day')
            ->pluck('total', 'day');

        $registrationsPerDay = User::query()
            ->where('created_at', '>=', $since)
            ->selectRaw('date(created_at) as day')
            ->selectRaw('sum(case when email_verified_at is not null then 1 else 0 end) as verified')
            ->selectRaw('sum(case when email_verified_at is null then 1 else 0 end) as non_verified')
            ->groupBy('day')
            ->get()
            ->keyBy('day');
        $linkCreationsPerDay = Hyperlink::query()
            ->where('created_at', '>=', $since)
            ->selectRaw('date(created_at) as day, count(*) as total')
            ->groupBy('day')
            ->pluck('total', 'day');

        $panRows = DB::table('pan_analytics')
            ->where(function ($query) {
                $query->where('hovers', '>', 0)
                    ->orWhere('clicks', '>', 0);
            })
            ->orderByDesc('clicks')
            ->orderByDesc('hovers')
            ->get();

        $panAnalytics = $panRows->map(function ($row) {
            $rawName = (string) $row->name;
            $page = '—';
            $element = $rawName;

            if (str_contains($rawName, '__')) {
                [$page, $element] = explode('__', $rawName, 2);
            } elseif (preg_match('/^\[(.*?)\]\s*(.*)$/', $rawName, $matches)) {
                $page = $matches[1];
                $element = $matches[2];
            } elseif (preg_match('/^(.*?)\s*>\s*(.*)$/', $rawName, $matches)) {
                $page = $matches[1];
                $element = $matches[2];
            } elseif (preg_match('/^(.*?)\s*:\s*(.*)$/', $rawName, $matches)) {
                $page = $matches[1];
                $element = $matches[2];
            }

            return [
                'id' => (int) $row->id,
                'name' => $rawName,
                'page' => $page,
                'element' => $element,
                'hovers' => (int) $row->hovers,
                'clicks' => (int) $row->clicks,
            ];
        })->values();

        $panTotals = [
            'elements' => $panAnalytics->count(),
            'hovers' => (int) $panAnalytics->sum('hovers'),
            'clicks' => (int) $panAnalytics->sum('clicks'),
        ];

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'users' => User::count(),
                'verifiedUsers' => User::whereNotNull('email_verified_at')->count(),
                'newUsers7Days' => User::where('created_at', '>=', now()->subDays(7))->count(),
                'links' => Hyperlink::count(),
                'visits' => (int) Hyperlink::sum('visits'),
            ],
            'panTotals' => $panTotals,
            'panAnalytics' => $panAnalytics,
            'redirectsDaily' => collect(range(0, 29))->map(function ($day) use ($since, $redirectsPerDay) {
                $date = $since->copy()->addDays($day)->toDateString();

                return ['date' => $date, 'total' => (int) ($redirectsPerDay[$date] ?? 0)];
            })->values(),
            'registrationsDaily' => collect(range(0, 29))->map(function ($day) use ($since, $registrationsPerDay) {
                $date = $since->copy()->addDays($day)->toDateString();
                $counts = $registrationsPerDay->get($date);

                return [
                    'date' => $date,
                    'verified' => (int) ($counts?->verified ?? 0),
                    'nonVerified' => (int) ($counts?->non_verified ?? 0),
                ];
            })->values(),
            'linkCreationsDaily' => collect(range(0, 29))->map(function ($day) use ($since, $linkCreationsPerDay) {
                $date = $since->copy()->addDays($day)->toDateString();

                return ['date' => $date, 'total' => (int) ($linkCreationsPerDay[$date] ?? 0)];
            })->values(),
        ]);
    }
}
