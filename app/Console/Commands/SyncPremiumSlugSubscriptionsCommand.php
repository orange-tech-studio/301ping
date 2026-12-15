<?php

namespace App\Console\Commands;

use App\Models\Hyperlink;
use Illuminate\Console\Command;

class SyncPremiumSlugSubscriptionsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'premium-slug:sync';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Revert hyperlinks back to normal once their premium slug subscription is no longer valid';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $hyperlinks = Hyperlink::query()
            ->where('is_premium_slug', true)
            ->with('user')
            ->get();

        if ($hyperlinks->isEmpty()) {
            $this->info('No premium-slug hyperlinks to check.');

            return self::SUCCESS;
        }

        $downgraded = 0;

        foreach ($hyperlinks as $hyperlink) {
            $user = $hyperlink->user;

            $subscription = $user?->subscription($hyperlink->premiumSlugSubscriptionType());

            if (! $subscription || ! $subscription->valid()) {
                $hyperlink->update(['is_premium_slug' => false]);
                $downgraded++;

                $this->line("Downgraded hyperlink [{$hyperlink->shot_slug}] - premium slug subscription is no longer valid.");
            }
        }

        $this->info("Checked {$hyperlinks->count()} premium-slug hyperlink(s), downgraded {$downgraded}.");

        return self::SUCCESS;
    }
}
