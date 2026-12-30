<?php

namespace App\Jobs;

use App\Actions\ResolveVisitMilestone;
use App\Mail\VisitMilestoneMail;
use App\Models\Hyperlink;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;
use Throwable;

class SendVisitMilestoneMailJob implements ShouldQueue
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

            Mail::to($user)->queue(new VisitMilestoneMail(
                $this->hyperlink,
                $this->visits,
                $resolveVisitMilestone->threshold($milestone + 1),
            ));
        } catch (Throwable $e) {
            report($e);
        }
    }
}
