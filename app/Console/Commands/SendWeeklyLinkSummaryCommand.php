<?php

namespace App\Console\Commands;

use App\Actions\GetWeeklySummaryLinks;
use App\Mail\WeeklyLinkSummaryMail;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class SendWeeklyLinkSummaryCommand extends Command
{
    protected $signature = 'hyperlinks:send-weekly-summary';

    protected $description = 'Send weekly summaries of links created or visited during the past week';

    public function handle(GetWeeklySummaryLinks $getWeeklySummaryLinks): int
    {
        $since = now()->subWeek();
        $count = 0;

        User::query()->chunkById(100, function ($users) use ($getWeeklySummaryLinks, $since, &$count) {
            foreach ($users as $user) {
                $links = $getWeeklySummaryLinks->handle($user, $since);

                if ($links === []) {
                    continue;
                }

                Mail::to($user)->queue(new WeeklyLinkSummaryMail($links));
                $count++;
            }
        });

        $this->info("Sent weekly link summaries to {$count} users.");

        return self::SUCCESS;
    }
}
