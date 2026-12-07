<?php

namespace App\Actions;

use App\Jobs\RecordAnalyticsJob;
use App\Models\Hyperlink;
use App\Services\AnalyticsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class RedirectToHyperlinkDestination
{
    public function handle(Request $request, Hyperlink $hyperlink, BuildDestinationUrl $buildDestinationUrl): RedirectResponse
    {
        $hyperlink->visits = $hyperlink->visits + 1;
        $hyperlink->last_visit = now();
        $hyperlink->save();

        RecordAnalyticsJob::dispatch($hyperlink, AnalyticsService::snapshotRequest($request));

        return redirect($buildDestinationUrl($hyperlink->url, $request));
    }
}
