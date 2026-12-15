<?php

namespace App\Actions;

use App\Models\Hyperlink;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Throwable;

class BuildPremiumSlugSubscriptionDetails
{
    /**
     * @return array{date: ?string, canceled: bool, status: ?string}
     */
    public function handle(Hyperlink $hyperlink, ?User $owner): array
    {
        $subscription = $owner?->subscription($hyperlink->premiumSlugSubscriptionType());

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
        } catch (Throwable $exception) {
            Log::warning('Unable to retrieve premium slug renewal date.', [
                'hyperlink_id' => $hyperlink->id,
                'exception' => $exception::class,
            ]);
            $date = null;
        }

        return [
            'date' => $date?->format('F, d Y'),
            'canceled' => false,
            'status' => 'active',
        ];
    }
}
