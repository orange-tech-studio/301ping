<?php

namespace App\Http\Controllers;

use App\Http\Requests\PurchasePremiumSlugRequest;
use App\Models\Hyperlink;
use App\Rules\ShotSlugIsAvailable;
use App\Support\PremiumSlugProduct;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Throwable;

class PremiumSlugController extends Controller
{
    /**
     * Get the live premium slug product details.
     */
    public function details(): JsonResponse
    {
        return response()->json([
            'premium_slug' => PremiumSlugProduct::details(),
            'eligible_lengths' => PremiumSlugProduct::ELIGIBLE_LENGTHS,
        ]);
    }

    /**
     * Check whether a desired 3-4 character premium slug is currently available for a hyperlink.
     */
    public function availability(Request $request, Hyperlink $hyperlink): JsonResponse
    {
        abort_if($hyperlink->user_id !== $request->user()->id, 403);

        if ($hyperlink->is_premium_slug) {
            return response()->json([
                'available' => false,
                'message' => 'This link already has an active premium short link subscription.',
            ]);
        }

        $slug = (string) $request->query('shot_slug', '');

        $validator = Validator::make(
            ['shot_slug' => $slug],
            [
                'shot_slug' => [
                    'required',
                    'string',
                    'min:3',
                    'max:4',
                    'regex:/^(?=.*[A-Za-z0-9])[A-Za-z0-9\-_.~]+$/',
                    Rule::unique('hyperlinks', 'shot_slug')->ignore($hyperlink->id),
                    new ShotSlugIsAvailable,
                ],
            ],
            [
                'shot_slug.min' => 'A premium short link must be exactly 3 or 4 characters.',
                'shot_slug.max' => 'A premium short link must be exactly 3 or 4 characters.',
                'shot_slug.regex' => 'Use only letters, numbers, and - _ . ~ characters.',
                'shot_slug.unique' => 'This short link is already taken.',
            ],
        );

        if ($validator->fails()) {
            return response()->json([
                'available' => false,
                'message' => $validator->errors()->first('shot_slug'),
            ]);
        }

        return response()->json([
            'available' => true,
        ]);
    }

    /**
     * Generate checkout options for purchasing a premium slug subscription on a hyperlink.
     */
    public function checkout(PurchasePremiumSlugRequest $request, Hyperlink $hyperlink): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        try {
            $checkout = $user
                ->checkout(PremiumSlugProduct::priceId())
                ->customData([
                    'subscription_type' => $hyperlink->premiumSlugSubscriptionType(),
                    'hyperlink_id' => $hyperlink->id,
                    'requested_slug' => $validated['shot_slug'],
                ])
                ->returnTo(route('links.show', $validated['shot_slug']));

            return response()->json([
                'checkout' => $checkout->options(),
            ]);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Unable to initialize checkout: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get the current premium slug status for a hyperlink, for polling after checkout.
     */
    public function status(Request $request, Hyperlink $hyperlink): JsonResponse
    {
        abort_if($hyperlink->user_id !== $request->user()->id, 403);

        return response()->json([
            'is_premium_slug' => (bool) $hyperlink->is_premium_slug,
            'shot_slug' => $hyperlink->shot_slug,
        ]);
    }

    /**
     * Cancel a hyperlink's premium slug subscription.
     */
    public function cancel(Request $request, Hyperlink $hyperlink): JsonResponse
    {
        abort_if($hyperlink->user_id !== $request->user()->id, 403);

        if (! $hyperlink->is_premium_slug) {
            return response()->json([
                'message' => 'This link does not have an active premium short link subscription.',
            ], 404);
        }

        $subscription = $request->user()->subscription($hyperlink->premiumSlugSubscriptionType());

        if (! $subscription) {
            return response()->json([
                'message' => 'No active premium short link subscription found for this link.',
            ], 404);
        }

        if ($subscription->onGracePeriod()) {
            return response()->json([
                'message' => 'This subscription is already scheduled for cancellation.',
            ], 422);
        }

        try {
            $subscription->cancel();

            return response()->json([
                'message' => 'Premium short link subscription has been canceled and will expire at the end of the current billing cycle.',
            ]);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Unable to cancel subscription: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Resume a canceled hyperlink's premium slug subscription while it's on grace period.
     */
    public function resume(Request $request, Hyperlink $hyperlink): JsonResponse
    {
        abort_if($hyperlink->user_id !== $request->user()->id, 403);

        if (! $hyperlink->is_premium_slug) {
            return response()->json([
                'message' => 'This link does not have an active premium short link subscription.',
            ], 404);
        }

        $subscription = $request->user()->subscription($hyperlink->premiumSlugSubscriptionType());

        if (! $subscription || ! $subscription->onGracePeriod()) {
            return response()->json([
                'message' => 'Subscription cannot be resumed because it is not on grace period.',
            ], 422);
        }

        try {
            $subscription->stopCancelation();

            return response()->json([
                'message' => 'Premium short link subscription has been resumed.',
            ]);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Unable to resume subscription: ' . $e->getMessage(),
            ], 500);
        }
    }
}
