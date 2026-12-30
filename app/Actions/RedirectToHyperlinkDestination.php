<?php

namespace App\Actions;

use App\Jobs\RecordAnalyticsJob;
use App\Jobs\SendVisitMilestoneMailJob;
use App\Models\Hyperlink;
use App\Services\AnalyticsService;
use Exception;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class RedirectToHyperlinkDestination
{
    protected ResolveVisitMilestone $resolveVisitMilestone;

    public function __construct(ResolveVisitMilestone $resolveVisitMilestone)
    {
        $this->resolveVisitMilestone = $resolveVisitMilestone;
    }

    /**
     * @throws Exception
     */
    public function handle(Request $request, Hyperlink $hyperlink, BuildDestinationUrl $buildDestinationUrl): RedirectResponse
    {
        $hyperlink->visits = $hyperlink->visits + 1;
        $hyperlink->last_visit = now();
        $hyperlink->save();

        RecordAnalyticsJob::dispatch($hyperlink, AnalyticsService::snapshotRequest($request));

        if ($this->resolveVisitMilestone->handle($hyperlink->visits) !== null) {
            SendVisitMilestoneMailJob::dispatch($hyperlink, $hyperlink->visits);
        }

        return redirect($buildDestinationUrl($hyperlink->url, $request));
    }
}
