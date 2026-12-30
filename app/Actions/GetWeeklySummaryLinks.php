<?php

namespace App\Actions;

use App\Models\Hyperlink;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;

class GetWeeklySummaryLinks
{
    /**
     * @return array<int, array{slug: string, short_url: string, visits: int, created_at: string, last_visit: string}>
     */
    public function handle(User $user, Carbon|CarbonInterface|null $since = null): array
    {
        $since ??= now()->subWeek();

        return Hyperlink::query()
            ->where('user_id', $user->getKey())
            ->where(function ($query) use ($since) {
                $query->where('created_at', '>=', $since)
                    ->orWhere(function ($query) use ($since) {
                        $query->where('visits', '>', 0)
                            ->where('last_visit', '>=', $since);
                    });
            })
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Hyperlink $hyperlink): array => [
                'slug' => $hyperlink->shot_slug,
                'short_url' => url($hyperlink->shot_slug),
                'visits' => (int) $hyperlink->visits,
                'created_at' => $hyperlink->created_at->format('F j, Y'),
                'last_visit' => $hyperlink->visits > 0 && $hyperlink->last_visit
                    ? Carbon::parse($hyperlink->last_visit)->format('F j, Y')
                    : 'Never',
            ])
            ->all();
    }
}
