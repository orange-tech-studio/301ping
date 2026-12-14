<?php

namespace App\Listeners;

use App\Models\Hyperlink;
use Illuminate\Support\Facades\Log;
use Laravel\Paddle\Events\SubscriptionCreated;

class ActivatePremiumSlugSubscription
{
    /**
     * Handle the event.
     */
    public function handle(SubscriptionCreated $event): void
    {
        $customData = $event->payload['data']['custom_data'] ?? [];

        $hyperlinkId = $customData['hyperlink_id'] ?? null;
        $requestedSlug = $customData['requested_slug'] ?? null;

        if (! $hyperlinkId || ! $requestedSlug) {
            return;
        }

        $hyperlink = Hyperlink::find($hyperlinkId);

        if (! $hyperlink) {
            Log::warning("Premium slug subscription created for missing hyperlink [{$hyperlinkId}].");

            return;
        }

        if ($hyperlink->user_id !== $event->billable->getKey()) {
            Log::warning("Premium slug subscription billable mismatch for hyperlink [{$hyperlinkId}].");

            return;
        }

        if ($event->subscription->type !== $hyperlink->premiumSlugSubscriptionType()) {
            return;
        }

        $alreadyTaken = Hyperlink::query()
            ->where('shot_slug', $requestedSlug)
            ->where('id', '!=', $hyperlink->id)
            ->exists();

        if ($alreadyTaken) {
            Log::warning("Premium slug [{$requestedSlug}] requested for hyperlink [{$hyperlinkId}] was taken before activation.");

            return;
        }

        $hyperlink->shot_slug = $requestedSlug;
        $hyperlink->is_slug_edited = true;
        $hyperlink->is_premium_slug = true;
        $hyperlink->save();
    }
}
