<?php

namespace App\Services;

use App\Models\Analytic;
use App\Models\Hyperlink;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class AdminDashboardService
{
    /**
     * Get all data required for the admin dashboard.
     *
     * @return array<string, mixed>
     */
    public function getDashboardData(int $days = 30): array
    {
        $since = now()->subDays($days - 1)->startOfDay();
        $panData = $this->getPanData();

        return [
            'stats' => $this->getStats(),
            'panTotals' => $panData['totals'],
            'panAnalytics' => $panData['analytics'],
            'redirectsDaily' => $this->getRedirectsDaily($since, $days),
            'registrationsDaily' => $this->getRegistrationsDaily($since, $days),
            'linkCreationsDaily' => $this->getLinkCreationsDaily($since, $days),
        ];
    }

    /**
     * Get aggregate statistics.
     *
     * @return array<string, int>
     */
    public function getStats(): array
    {
        $today = now()->startOfDay();

        return [
            'users' => User::count(),
            'verifiedUsers' => User::whereNotNull('email_verified_at')->count(),
            'unverifiedUsers' => User::whereNull('email_verified_at')->count(),
            'newUsers7Days' => User::where('created_at', '>=', now()->subDays(7))->count(),
            'newUsersToday' => User::where('created_at', '>=', $today)->count(),
            'links' => Hyperlink::count(),
            'linksToday' => Hyperlink::where('created_at', '>=', $today)->count(),
            'visits' => (int) Hyperlink::sum('visits'),
            'redirectsToday' => Analytic::where('created_at', '>=', $today)->count(),
        ];
    }

    /**
     * Get Pan analytics rows and calculated totals.
     *
     * @return array{totals: array{elements: int, hovers: int, clicks: int}, analytics: Collection<int, array<string, mixed>>}
     */
    public function getPanData(): array
    {
        $panAnalytics = $this->getPanAnalytics();

        $panTotals = [
            'elements' => $panAnalytics->count(),
            'hovers' => (int) $panAnalytics->sum('hovers'),
            'clicks' => (int) $panAnalytics->sum('clicks'),
        ];

        return [
            'totals' => $panTotals,
            'analytics' => $panAnalytics,
        ];
    }

    /**
     * Fetch and parse pan analytics records.
     *
     * @return Collection<int, array<string, mixed>>
     */
    public function getPanAnalytics(): Collection
    {
        $panRows = DB::table('pan_analytics')
            ->where(function ($query) {
                $query->where('hovers', '>', 0)
                    ->orWhere('clicks', '>', 0);
            })
            ->orderByDesc('clicks')
            ->orderByDesc('hovers')
            ->get();

        return $panRows->map(function ($row) {
            [$page, $element] = $this->parsePanName((string) $row->name);

            return [
                'id' => (int) $row->id,
                'name' => (string) $row->name,
                'page' => $page,
                'element' => $element,
                'hovers' => (int) $row->hovers,
                'clicks' => (int) $row->clicks,
            ];
        })->values();
    }

    /**
     * Parse page and element labels from a raw Pan event name.
     *
     * @return array{0: string, 1: string}
     */
    public function parsePanName(string $rawName): array
    {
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

        return [$page, $element];
    }

    /**
     * Get daily redirect statistics for the specified time range.
     *
     * @return Collection<int, array{date: string, total: int}>
     */
    public function getRedirectsDaily(CarbonInterface $since, int $days = 30): Collection
    {
        $redirectsPerDay = Analytic::query()
            ->where('created_at', '>=', $since)
            ->selectRaw('date(created_at) as day, count(*) as total')
            ->groupBy('day')
            ->pluck('total', 'day');

        return $this->fillDailySeries($since, $days, function (string $date) use ($redirectsPerDay) {
            return [
                'date' => $date,
                'total' => (int) ($redirectsPerDay[$date] ?? 0),
            ];
        });
    }

    /**
     * Get daily user registrations statistics for the specified time range.
     *
     * @return Collection<int, array{date: string, verified: int, nonVerified: int}>
     */
    public function getRegistrationsDaily(CarbonInterface $since, int $days = 30): Collection
    {
        $registrationsPerDay = User::query()
            ->where('created_at', '>=', $since)
            ->selectRaw('date(created_at) as day')
            ->selectRaw('sum(case when email_verified_at is not null then 1 else 0 end) as verified')
            ->selectRaw('sum(case when email_verified_at is null then 1 else 0 end) as non_verified')
            ->groupBy('day')
            ->get()
            ->keyBy('day');

        return $this->fillDailySeries($since, $days, function (string $date) use ($registrationsPerDay) {
            $counts = $registrationsPerDay->get($date);

            return [
                'date' => $date,
                'verified' => (int) ($counts?->verified ?? 0),
                'nonVerified' => (int) ($counts?->non_verified ?? 0),
            ];
        });
    }

    /**
     * Get daily link creation statistics for the specified time range.
     *
     * @return Collection<int, array{date: string, total: int}>
     */
    public function getLinkCreationsDaily(CarbonInterface $since, int $days = 30): Collection
    {
        $linkCreationsPerDay = Hyperlink::query()
            ->where('created_at', '>=', $since)
            ->selectRaw('date(created_at) as day, count(*) as total')
            ->groupBy('day')
            ->pluck('total', 'day');

        return $this->fillDailySeries($since, $days, function (string $date) use ($linkCreationsPerDay) {
            return [
                'date' => $date,
                'total' => (int) ($linkCreationsPerDay[$date] ?? 0),
            ];
        });
    }

    /**
     * Helper to build a continuous daily series.
     *
     * @template T
     *
     * @param  callable(string): T  $mapper
     * @return Collection<int, T>
     */
    protected function fillDailySeries(CarbonInterface $since, int $days, callable $mapper): Collection
    {
        return collect(range(0, $days - 1))->map(function ($day) use ($since, $mapper) {
            $date = $since->copy()->addDays($day)->toDateString();

            return $mapper($date);
        })->values();
    }
}
