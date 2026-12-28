<?php

namespace App\Http\Controllers;

use App\Actions\BuildDestinationUrl;
use App\Actions\BuildHyperlinkLinksPayload;
use App\Actions\BuildPremiumSlugSubscriptionDetails;
use App\Actions\CountGuestLinks;
use App\Actions\GenerateQrCode;
use App\Actions\HasUnlockedLink;
use App\Actions\PasswordAccessSessionKey;
use App\Actions\ProtectCsvValue;
use App\Actions\RedirectToHyperlinkDestination;
use App\Enums\Plan;
use App\Http\Requests\StoreHyperlinkRequest;
use App\Http\Requests\UpdateHyperlinkDestinationRequest;
use App\Http\Requests\UpdateHyperlinkSlugRequest;
use App\Jobs\CheckHyperlinkHealthJob;
use App\Methods;
use App\Models\Hyperlink;
use App\Models\Logo;
use App\Models\Tag;
use App\Services\GuestSessionService;
use App\Shortener;
use App\Support\PremiumSlugProduct;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Random\RandomException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class HyperlinkController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    public function links(
        Request $request,
        BuildHyperlinkLinksPayload $buildHyperlinkLinksPayload,
        BuildPremiumSlugSubscriptionDetails $buildPremiumSlugSubscriptionDetails
    ): JsonResponse {
        return response()->json($buildHyperlinkLinksPayload->handle($request, $buildPremiumSlugSubscriptionDetails));
    }

    public function export(Request $request, ProtectCsvValue $protectCsvValue): StreamedResponse
    {
        $userId = $request->user()->getKey();

        return response()->streamDownload(function () use ($protectCsvValue, $userId): void {
            $stream = fopen('php://output', 'w');

            if ($stream === false) {
                throw new \RuntimeException('Unable to open CSV output stream.');
            }

            fputcsv($stream, ['Short URL', 'Destination URL', 'Tags', 'Visits', 'Created at'], ',', '"', '');

            Hyperlink::query()
                ->where('user_id', $userId)
                ->with('tags')
                ->orderBy('created_at')
                ->orderBy('id')
                ->chunk(500, function ($links) use ($stream, $protectCsvValue): void {
                    foreach ($links as $link) {
                        $values = [
                            url('/' . $link->shot_slug),
                            $link->url,
                            $link->tags->pluck('name')->implode(' | '),
                            (string) $link->visits,
                            $link->created_at?->toIso8601String() ?? '',
                        ];

                        fputcsv(
                            $stream,
                            array_map(fn (string $value): string => $protectCsvValue->handle($value), $values),
                            ',',
                            '"',
                            ''
                        );
                    }
                });

            fclose($stream);
        }, '301-ping-links.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function details(string $shot_slug, BuildPremiumSlugSubscriptionDetails $buildPremiumSlugSubscriptionDetails)
    {
        $hyperlink = Hyperlink::query()
            ->where('user_id', auth()->id())
            ->where('shot_slug', $shot_slug)
            ->with(['tags', 'logo'])
            ->firstOrFail();

        $canViewAnalytics = auth()->user()->currentPlan() !== Plan::Free;
        $premiumSlugDate = $hyperlink->is_premium_slug ? $buildPremiumSlugSubscriptionDetails->handle($hyperlink, auth()->user()) : null;

        return Inertia::render('LinkDetails', [
            'link' => [
                'id' => $hyperlink->id,
                'url' => $hyperlink->url,
                'shot_slug' => $hyperlink->shot_slug,
                'shortened_url' => url('/' . $hyperlink->shot_slug),
                'visits' => $hyperlink->visits,
                'health' => $hyperlink->health->value,
                'is_active' => $hyperlink->is_active,
                'is_slug_edited' => (bool) $hyperlink->is_slug_edited,
                'is_destination_edited' => (bool) $hyperlink->is_destination_edited,
                'is_premium_slug' => (bool) $hyperlink->is_premium_slug,
                'premium_slug_renews_at' => $premiumSlugDate['date'] ?? null,
                'premium_slug_canceled' => $premiumSlugDate['canceled'] ?? false,
                'is_password_protected' => $hyperlink->password_hash !== null,
                'expires_at' => $hyperlink->expires_at?->toDateString(),
                'logo_id' => $hyperlink->logo_id,
                'created_at' => $hyperlink->created_at?->format('F, d Y'),
                'last_visit' => $hyperlink->last_visit ? date('F, d Y', strtotime($hyperlink->last_visit)) : null,
                'tags' => $hyperlink->tags->map(fn ($tag) => [
                    'id' => $tag->id,
                    'name' => $tag->name,
                    'slug' => $tag->slug,
                ])->values(),
            ],
            'logos' => auth()->user()->logos()->latest()->get()->map->toFrontend()->values(),
            'slugEditsRemaining' => auth()->user()->slugEditsRemaining(),
            'destinationEditsRemaining' => auth()->user()->destinationEditsRemaining(),
            'canViewAnalytics' => $canViewAnalytics,
            'analytics' => $canViewAnalytics ? $this->analyticsFor($hyperlink) : null,
            'premium_slug' => [
                'details' => PremiumSlugProduct::details(),
                'eligible_lengths' => PremiumSlugProduct::ELIGIBLE_LENGTHS,
            ],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    protected function analyticsFor(Hyperlink $hyperlink): array
    {
        $base = fn () => $hyperlink->analytics()->where('is_robot', false);

        $breakdown = fn (string $column) => $base()
            ->whereNotNull($column)
            ->where($column, '!=', '')
            ->selectRaw("{$column} as label, count(*) as total")
            ->groupBy($column)
            ->orderByDesc('total')
            ->limit(5)
            ->get()
            ->map(fn ($row) => ['label' => $row->label, 'total' => (int) $row->total])
            ->values();

        $since = now()->subDays(29)->startOfDay();
        $perDay = $base()
            ->where('created_at', '>=', $since)
            ->selectRaw('date(created_at) as day, count(*) as total')
            ->groupBy('day')
            ->pluck('total', 'day');

        $daily = collect(range(0, 29))->map(function ($i) use ($since, $perDay) {
            $date = $since->copy()->addDays($i)->toDateString();

            return ['date' => $date, 'total' => (int) ($perDay[$date] ?? 0)];
        })->values();

        return [
            'total' => $base()->count(),
            'bots' => $hyperlink->analytics()->where('is_robot', true)->count(),
            'daily' => $daily,
            'countries' => $breakdown('country'),
            'devices' => $breakdown('device'),
            'browsers' => $breakdown('browser'),
            'os' => $breakdown('os'),
            'languages' => $breakdown('language'),
            'referrers' => $breakdown('referer_host'),
        ];
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreHyperlinkRequest $request, GenerateQrCode $generateQrCode, CountGuestLinks $countGuestLinks): JsonResponse
    {
        $guestSessionId = null;
        if (! auth()->check()) {
            [$guestSessionId, $cookie] = GuestSessionService::getOrCreateGuestSessionId($request);
            if ($cookie) {
                Cookie::queue($cookie);
            }
        }

        $hyperlinkExists = Hyperlink::query()->where('url', $request->string('url'));

        if (auth()->check()) {
            $hyperlinkExists->where('user_id', auth()->id());
        } else {
            $hyperlinkExists->whereNull('user_id')
                ->where(fn ($query) => $query->where('guest_session_id', $guestSessionId)->orWhereNull('guest_session_id'));
        }

        $hyperlinkExists = $hyperlinkExists->first();

        if ($hyperlinkExists) {
            if (auth()->check() && ! $hyperlinkExists->user_id) {
                $hyperlinkExists->update([
                    'user_id' => auth()->id(),
                    'guest_session_id' => null,
                ]);
            } elseif (! auth()->check() && ! $hyperlinkExists->guest_session_id && $guestSessionId) {
                $hyperlinkExists->update([
                    'guest_session_id' => $guestSessionId,
                ]);
            }

            return response()->json([
                'status' => true,
                'message' => 'Shortened Url Already Exists',
                'short_url' => url('/' . $hyperlinkExists->shot_slug),
                'link_id' => $hyperlinkExists->id,
                'is_password_protected' => $hyperlinkExists->password_hash !== null,
                'expires_at' => $hyperlinkExists->expires_at?->toDateString(),
                'qr_code' => $generateQrCode->handle($hyperlinkExists->shot_slug),
                'unclaimed_links_count' => $guestSessionId ? $countGuestLinks->handle($guestSessionId) : null,
            ]);
        }

        $shotSlug = Shortener::shorten();

        $hyperLinkData = [
            'url' => $request->string('url'),
            'shot_slug' => $shotSlug,
            'last_visit' => now(),
        ];

        if (auth()->check()) {
            $hyperLinkData['user_id'] = auth()->id();
        } else {
            $hyperLinkData['guest_session_id'] = $guestSessionId;
        }

        $hyperlink = Hyperlink::create($hyperLinkData);

        if (auth()->check()) {
            CheckHyperlinkHealthJob::dispatch($hyperlink);
        }

        return response()->json([
            'status' => true,
            'message' => 'Shortened Url created successfully',
            'short_url' => url('/' . $shotSlug),
            'link_id' => $hyperlink->id,
            'is_password_protected' => false,
            'expires_at' => null,
            'qr_code' => $generateQrCode->handle($shotSlug),
            'unclaimed_links_count' => $guestSessionId ? $countGuestLinks->handle($guestSessionId) : null,
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(
        Request $request,
        BuildDestinationUrl $buildDestinationUrl,
        HasUnlockedLink $hasUnlockedLink,
        PasswordAccessSessionKey $passwordAccessSessionKey,
        RedirectToHyperlinkDestination $redirectToHyperlinkDestination
    ) {
        $shortSlug = $request->shot_slug;

        $hyperlink = Hyperlink::query()->where('shot_slug', $shortSlug)->first();

        abort_unless($hyperlink, 404);

        if ($hyperlink->expires_at?->isPast()) {
            return Inertia::render('ExpiredLink')
                ->toResponse($request)
                ->header('Cache-Control', 'no-store, private');
        }

        if ($hyperlink->password_hash !== null) {
            if ($hasUnlockedLink->handle($request, $hyperlink, $passwordAccessSessionKey)) {
                return $redirectToHyperlinkDestination->handle($request, $hyperlink, $buildDestinationUrl);
            }

            return Inertia::render('ProtectedLink', [
                'slug' => $hyperlink->shot_slug,
            ])->toResponse($request)->header('Cache-Control', 'no-store, private');
        }

        return $redirectToHyperlinkDestination->handle($request, $hyperlink, $buildDestinationUrl);
    }

    public function unlock(
        Request $request,
        string $shot_slug,
        BuildDestinationUrl $buildDestinationUrl,
        PasswordAccessSessionKey $passwordAccessSessionKey,
        RedirectToHyperlinkDestination $redirectToHyperlinkDestination
    ): JsonResponse {
        $hyperlink = Hyperlink::query()->where('shot_slug', $shot_slug)->firstOrFail();

        if ($hyperlink->expires_at?->isPast()) {
            return response()->json([
                'message' => 'This link has expired.',
                'expired' => true,
            ], 410)->header('Cache-Control', 'no-store, private');
        }

        $validated = $request->validate(['password' => ['required', 'string', 'max:72']]);

        if ($hyperlink->password_hash === null || strlen($validated['password']) > 72 || ! Hash::check($validated['password'], $hyperlink->password_hash)) {
            return response()->json(['message' => 'Incorrect password.'], 422)
                ->header('Cache-Control', 'no-store, private');
        }

        $request->session()->put($passwordAccessSessionKey->handle($hyperlink), [
            'password_hash' => $hyperlink->password_hash,
            'expires_at' => now()->addMinutes(10)->timestamp,
        ]);

        $response = $redirectToHyperlinkDestination->handle($request, $hyperlink, $buildDestinationUrl);

        return response()->json(['url' => $response->getTargetUrl()])
            ->header('Cache-Control', 'no-store, private');
    }

    public function updatePassword(Request $request, Hyperlink $hyperlink): JsonResponse
    {
        abort_if($hyperlink->user_id !== $request->user()->id, 403);

        $validated = $request->validate([
            'password' => ['present', 'nullable', 'string', 'max:72', function ($attribute, $value, $fail) {
                if ($value !== null && strlen($value) > 72) {
                    $fail('The password must not exceed 72 bytes.');
                }
            }],
        ]);

        $hyperlink->password_hash = $validated['password'] === null ? null : Hash::make($validated['password']);
        $hyperlink->save();

        return response()->json(['is_password_protected' => $hyperlink->password_hash !== null]);
    }

    public function updateExpiration(Request $request, Hyperlink $hyperlink): JsonResponse
    {
        abort_if($hyperlink->user_id !== $request->user()->id, 403);

        $validated = $request->validate([
            'expires_at' => ['present', 'nullable', 'date_format:Y-m-d', 'after_or_equal:today'],
        ]);

        $hyperlink->expires_at = $validated['expires_at'] === null
            ? null
            : Carbon::createFromFormat('Y-m-d', $validated['expires_at'])->endOfDay();
        $hyperlink->save();

        return response()->json([
            'expires_at' => $hyperlink->expires_at?->toDateString(),
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Hyperlink $hyperlink): JsonResponse|RedirectResponse
    {
        if ($hyperlink->user_id !== auth()->id()) {
            abort(403);
        }

        if ($hyperlink->is_premium_slug) {
            if ($request->wantsJson()) {
                return response()->json([
                    'status' => false,
                    'message' => 'This link has a premium short link subscription and cannot be deleted.',
                ], 403);
            }

            abort(403, 'This link has a premium short link subscription and cannot be deleted.');
        }

        $hyperlink->delete();

        if ($request->wantsJson()) {
            return response()->json([
                'status' => true,
                'message' => 'Link deleted successfully',
            ]);
        }

        return redirect()->back();
    }

    public function updateSlug(UpdateHyperlinkSlugRequest $request, Hyperlink $hyperlink): JsonResponse
    {
        $user = $request->user();

        if ($hyperlink->is_premium_slug) {
            return response()->json([
                'message' => 'This link has a premium short link subscription and its short link cannot be edited.',
                'errors' => ['shot_slug' => ['This link has a premium short link subscription and its short link cannot be edited.']],
            ], 403);
        }

        if (! $hyperlink->is_slug_edited && $user->slugEditsRemaining() === 0) {
            return response()->json([
                'message' => 'Your plan allows only ' . $user->currentPlan()->slugEditLimit() . ' custom links. Upgrade to customize more.',
                'errors' => ['shot_slug' => ['You have used all your custom links. Upgrade to customize more.']],
                'slug_edits_remaining' => 0,
            ], 403);
        }

        $validated = $request->validated();

        if ($validated['shot_slug'] === $hyperlink->shot_slug) {
            return response()->json([
                'status' => true,
                'shot_slug' => $hyperlink->shot_slug,
                'shortened_url' => url('/' . $hyperlink->shot_slug),
                'slug_edits_remaining' => $user->slugEditsRemaining(),
            ]);
        }

        $hyperlink->shot_slug = $validated['shot_slug'];
        $hyperlink->is_slug_edited = true;
        $hyperlink->save();

        return response()->json([
            'status' => true,
            'shot_slug' => $hyperlink->shot_slug,
            'shortened_url' => url('/' . $hyperlink->shot_slug),
            'slug_edits_remaining' => $user->slugEditsRemaining(),
        ]);
    }

    public function updateDestination(UpdateHyperlinkDestinationRequest $request, Hyperlink $hyperlink): JsonResponse
    {
        $user = $request->user();

        if (! $hyperlink->is_premium_slug && ! $hyperlink->is_destination_edited && $user->destinationEditsRemaining() === 0) {
            return response()->json([
                'message' => 'Your plan allows up to ' . $user->currentPlan()->destinationEditLimit() . ' edited destinations. Upgrade to edit more.',
                'errors' => ['url' => ['You have used your edited destination. Upgrade to edit more.']],
                'destination_edits_remaining' => 0,
            ], 403);
        }

        $validated = $request->validated();

        if ($validated['url'] === $hyperlink->url) {
            return response()->json([
                'status' => true,
                'url' => $hyperlink->url,
                'destination_edits_remaining' => $user->destinationEditsRemaining(),
            ]);
        }

        $hyperlink->url = $validated['url'];
        $hyperlink->is_destination_edited = true;
        $hyperlink->save();

        return response()->json([
            'status' => true,
            'url' => $hyperlink->url,
            'destination_edits_remaining' => $user->destinationEditsRemaining(),
        ]);
    }

    public function updateLogo(Request $request, Hyperlink $hyperlink): JsonResponse
    {
        if ($hyperlink->user_id !== auth()->id()) {
            abort(403);
        }

        $validated = $request->validate([
            'logo_id' => [
                'nullable', 'integer',
                Rule::exists('logos', 'id')->where('user_id', auth()->id()),
            ],
        ]);

        $hyperlink->logo_id = $validated['logo_id'] ?? null;
        $hyperlink->save();

        if ($hyperlink->logo_id) {
            Logo::whereKey($hyperlink->logo_id)->update(['can_delete' => false]);
        }

        return response()->json([
            'status' => true,
            'logo_id' => $hyperlink->logo_id,
            'logo_url' => $hyperlink->logo?->url(),
        ]);
    }

    public function attachTag(Request $request, Hyperlink $hyperlink): JsonResponse
    {
        if ($hyperlink->user_id !== auth()->id()) {
            abort(403);
        }

        $name = trim((string) $request->validate(['name' => ['required', 'string', 'max:255']])['name']);

        $tag = Tag::query()->where('user_id', auth()->id())->where('name', $name)->first()
            ?? Tag::create(['user_id' => auth()->id(), 'name' => $name]);

        $hyperlink->tags()->syncWithoutDetaching([$tag->id]);

        return response()->json([
            'status' => true,
            'tag' => ['id' => $tag->id, 'name' => $tag->name, 'slug' => $tag->slug],
        ]);
    }

    public function detachTag(Hyperlink $hyperlink, Tag $tag): JsonResponse
    {
        if ($hyperlink->user_id !== auth()->id() || $tag->user_id !== auth()->id()) {
            abort(403);
        }

        $hyperlink->tags()->detach($tag->id);

        return response()->json(['status' => true]);
    }

    /**
     * @throws RandomException
     */
    public function regenerateToken(): JsonResponse
    {
        $user = auth()->user();
        $user->access_token = Methods::generateAccessToken();
        $user->save();

        return response()->json([
            'status' => true,
            'message' => 'Token regenerated successfully',
        ]);
    }
}
