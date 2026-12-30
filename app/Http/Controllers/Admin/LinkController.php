<?php

namespace App\Http\Controllers\Admin;

use App\Actions\BuildPremiumSlugSubscriptionDetails;
use App\Http\Controllers\Controller;
use App\Models\Hyperlink;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LinkController extends Controller
{
    public function index(Request $request, BuildPremiumSlugSubscriptionDetails $buildPremiumSlugSubscriptionDetails): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $sort = (string) $request->query('sort', 'created_at');
        $direction = (string) $request->query('direction', 'desc');
        $sortColumns = [
            'created_at' => 'created_at',
            'slug' => 'shot_slug',
            'destination' => 'url',
            'visits' => 'visits',
            'premium' => 'is_premium_slug',
        ];

        if (! array_key_exists($sort, $sortColumns)) {
            $sort = 'created_at';
        }

        if (! in_array($direction, ['asc', 'desc'], true)) {
            $direction = 'desc';
        }

        $links = Hyperlink::query()
            ->with(['user:id,name,email', 'user.subscriptions'])
            ->when($search !== '', function ($query) use ($search) {
                $like = '%' . addcslashes($search, '%_\\') . '%';
                $query->where(function ($q) use ($like) {
                    $q->where('url', 'like', $like)
                        ->orWhere('shot_slug', 'like', $like)
                        ->orWhereHas('user', fn ($userQuery) => $userQuery->where('name', 'like', $like)->orWhere('email', 'like', $like));
                });
            })
            ->orderBy($sortColumns[$sort], $direction)
            ->orderByDesc('id')
            ->paginate(50)
            ->withQueryString()
            ->through(function (Hyperlink $link) use ($buildPremiumSlugSubscriptionDetails) {
                $details = $link->is_premium_slug
                    ? $buildPremiumSlugSubscriptionDetails->handle($link, $link->user)
                    : null;

                $link->setAttribute('premium_slug_renews_at', $details['date'] ?? null);
                $link->setAttribute('premium_slug_canceled', $details['canceled'] ?? false);
                $link->user?->makeHidden('subscriptions');

                return $link;
            });

        return response()->json([
            'links' => $links,
            'search' => $search,
            'sort' => $sort,
            'direction' => $direction,
        ]);
    }
}
