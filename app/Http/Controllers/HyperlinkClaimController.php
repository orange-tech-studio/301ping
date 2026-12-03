<?php

namespace App\Http\Controllers;

use App\Enums\Health;
use App\Jobs\CheckHyperlinkHealthJob;
use App\Models\Hyperlink;
use App\Services\GuestSessionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class HyperlinkClaimController extends Controller
{
    /**
     * Display the dedicated "Claim your links" page.
     */
    public function index(Request $request): Response
    {
        $guestSessionId = GuestSessionService::getSessionIdFromRequest($request);

        $links = collect();
        if ($guestSessionId) {
            $links = Hyperlink::query()
                ->whereNull('user_id')
                ->where('guest_session_id', $guestSessionId)
                ->latest()
                ->get();
        }

        $claimableLinks = $links->map(function (Hyperlink $link) {
            return [
                'id' => $link->id,
                'url' => $link->url,
                'shot_slug' => $link->shot_slug,
                'shortened_url' => url('/' . $link->shot_slug),
                'visits' => (int) $link->visits,
                'health' => $link->health instanceof Health ? $link->health->value : (string) $link->health,
                'created_at' => $link->created_at?->toIso8601String(),
                'formatted_created_at' => $link->created_at ? $link->created_at->format('M j, Y') : null,
            ];
        })->values();

        return Inertia::render('ClaimLinks', [
            'links' => $claimableLinks,
        ]);
    }

    /**
     * Claim a single link associated with the current guest session.
     */
    public function claim(Request $request, Hyperlink $hyperlink): JsonResponse
    {
        $guestSessionId = GuestSessionService::getSessionIdFromRequest($request);

        if (! $guestSessionId) {
            return response()->json([
                'status' => false,
                'message' => 'No active guest session found.',
            ], 403);
        }

        // Idempotency: if already claimed by this user, return success
        if ($hyperlink->user_id === $request->user()->id) {
            return response()->json([
                'status' => true,
                'message' => 'Link already claimed.',
                'remaining_count' => Hyperlink::whereNull('user_id')->where('guest_session_id', $guestSessionId)->count(),
            ]);
        }

        // Reject if not owned by this guest session or already owned by another user
        if ($hyperlink->user_id !== null || $hyperlink->guest_session_id !== $guestSessionId) {
            return response()->json([
                'status' => false,
                'message' => 'You are not authorized to claim this link.',
            ], 403);
        }

        DB::transaction(function () use ($hyperlink, $request) {
            $hyperlink->update([
                'user_id' => $request->user()->id,
                'guest_session_id' => null,
            ]);
        });

        CheckHyperlinkHealthJob::dispatch($hyperlink);

        $remainingCount = Hyperlink::query()
            ->whereNull('user_id')
            ->where('guest_session_id', $guestSessionId)
            ->count();

        $response = response()->json([
            'status' => true,
            'message' => 'Link claimed successfully.',
            'remaining_count' => $remainingCount,
        ]);

        if ($remainingCount === 0) {
            $forgetCookie = GuestSessionService::forgetCookie();
            Cookie::queue($forgetCookie);
            $response->withCookie($forgetCookie);
        }

        return $response;
    }

    /**
     * Claim all links associated with the current guest session.
     */
    public function claimAll(Request $request): JsonResponse
    {
        $guestSessionId = GuestSessionService::getSessionIdFromRequest($request);

        if (! $guestSessionId) {
            return response()->json([
                'status' => true,
                'message' => 'No claimable links found.',
                'claimed_count' => 0,
            ]);
        }

        $claimedCount = 0;

        DB::transaction(function () use ($guestSessionId, $request, &$claimedCount) {
            $links = Hyperlink::query()
                ->whereNull('user_id')
                ->where('guest_session_id', $guestSessionId)
                ->get();

            $claimedCount = $links->count();

            if ($claimedCount > 0) {
                Hyperlink::query()
                    ->whereNull('user_id')
                    ->where('guest_session_id', $guestSessionId)
                    ->update([
                        'user_id' => $request->user()->id,
                        'guest_session_id' => null,
                    ]);

                foreach ($links as $link) {
                    CheckHyperlinkHealthJob::dispatch($link);
                }
            }
        });

        $forgetCookie = GuestSessionService::forgetCookie();
        Cookie::queue($forgetCookie);

        return response()->json([
            'status' => true,
            'message' => $claimedCount > 0
                ? "Successfully claimed {$claimedCount} " . Str::plural('link', $claimedCount) . '.'
                : 'No claimable links found.',
            'claimed_count' => $claimedCount,
        ])->withCookie($forgetCookie);
    }
}
