<?php

namespace App\Actions;

use App\Models\Hyperlink;
use Illuminate\Support\Facades\Auth;
use Throwable;

class BuildPremiumSlugSubscriptionDetails
{
    /**
     * @return array{date: ?string, canceled: bool, status: ?string}
     */
    public function handle(Hyperlink $hyperlink): array
    {
        $subscription = Auth::user()->subscription($hyperlink->premiumSlugSubscriptionType());

        if (! $subscription) {
            return ['date' => null, 'canceled' => false, 'status' => null];
        }

        if ($subscription->onGracePeriod() && $subscription->ends_at) {
            return [
                'date' => $subscription->ends_at->format('F, d Y'),
                'canceled' => true,
                'status' => 'canceling',
            ];
        }

        try {
            $date = $subscription->nextPayment()?->date();
        } catch (Throwable) {
            $date = null;
        }

        return [
            'date' => $date?->format('F, d Y'),
            'canceled' => false,
            'status' => 'active',
        ];
    }
}
