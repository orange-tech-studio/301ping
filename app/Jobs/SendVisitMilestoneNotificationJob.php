<?php

namespace App\Jobs;

use App\Actions\ResolveVisitMilestone;
use App\Models\Hyperlink;
use App\Notifications\VisitMilestoneNotification;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Throwable;

class SendVisitMilestoneNotificationJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public Hyperlink $hyperlink,
        public int $visits,
    ) {}

    /**
     * Execute the job.
     */
    public function handle(ResolveVisitMilestone $resolveVisitMilestone): void
    {
        try {
            $milestone = $resolveVisitMilestone->handle($this->visits);
            $user = $this->hyperlink->user;

            if ($milestone === null || ! $user) {
                return;
            }

            $user->notify(new VisitMilestoneNotification(
                $this->hyperlink,
                $this->visits,
                $resolveVisitMilestone->threshold($milestone + 1),
            ));
        } catch (Throwable $e) {
            report($e);
        }
    }
}
