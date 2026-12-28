<?php

namespace App\Actions;

use App\Models\Hyperlink;
use Illuminate\Http\Request;

class BuildHyperlinkLinksPayload
{
    public function handle(Request $request, BuildPremiumSlugSubscriptionDetails $buildPremiumSlugSubscriptionDetails): array
    {
        $query = Hyperlink::query()->where('user_id', auth()->id());
        $search = trim((string) $request->input('search', ''));

        $tag = trim((string) $request->input('tag', ''));

        $listing = (clone $query)->when($tag !== '', function ($q) use ($tag) {
            $q->whereHas('tags', fn ($t) => $t->where('tags.slug', $tag)->where('tags.user_id', auth()->id()));
        })->when($search !== '', function ($q) use ($search) {
            $term = '%' . addcslashes($search, '%_\\') . '%';
            $q->where(fn ($w) => $w->where('url', 'like', $term)->orWhere('shot_slug', 'like', $term));
        });

        return [
            'filters' => ['search' => $search, 'tag' => $tag],
            'stats' => [
                'total' => (clone $query)->count(),
                'visits' => (int) (clone $query)->sum('visits'),
            ],
            'links' => $listing->with(['tags', 'logo'])->orderBy('created_at', 'desc')->orderBy('id', 'desc')->paginate(20)->withQueryString()->through(function (Hyperlink $link) use ($buildPremiumSlugSubscriptionDetails, $request) {
                $premiumSlugSubscription = $link->is_premium_slug
                    ? $buildPremiumSlugSubscriptionDetails->handle($link, $request->user())
                    : null;

                return [
                    'id' => $link->id,
                    'url' => $link->url,
                    'shot_slug' => $link->shot_slug,
                    'visits' => $link->visits,
                    'health' => $link->health->value,
                    'last_visit' => date('F, d Y', strtotime($link->last_visit)),
                    'shortened_url' => url('/' . $link->shot_slug),
                    'expires_at' => $link->expires_at?->toDateString(),
                    'status' => 'Active',
                    'is_premium_slug' => (bool) $link->is_premium_slug,
                    'premium_slug_renews_at' => $premiumSlugSubscription['date'] ?? null,
                    'premium_slug_canceled' => $premiumSlugSubscription['canceled'] ?? false,
                    'premium_slug_subscription_status' => $premiumSlugSubscription['status'] ?? null,
                    'logo_url' => $link->logo?->url(),
                    'tags' => $link->tags->map(fn ($tag) => [
                        'id' => $tag->id,
                        'name' => $tag->name,
                        'slug' => $tag->slug,
                    ])->values(),
                ];
            }),
        ];
    }
}
