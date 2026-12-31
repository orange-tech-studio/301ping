<?php

namespace App\Console\Commands;

use App\Mail\UpdateAnnouncementMail;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class SendUpdateAnnouncementCommand extends Command
{
    protected $signature = 'updates:announce
                            {url : The full URL describing the update}';

    protected $description = 'Email all users about the latest 301 Ping update';

    public function handle(): int
    {
        $updateUrl = (string) $this->argument('url');

        if (! filter_var($updateUrl, FILTER_VALIDATE_URL)
            || ! in_array(parse_url($updateUrl, PHP_URL_SCHEME), ['http', 'https'], true)) {
            $this->error('The update URL must be a valid HTTP or HTTPS URL.');

            return self::FAILURE;
        }

        $count = 0;
        $scheduledAt = now();

        User::query()->chunkById(100, function ($users) use ($scheduledAt, $updateUrl, &$count) {
            foreach ($users as $user) {
                Mail::to($user)->queue(
                    new UpdateAnnouncementMail($updateUrl)->delay($scheduledAt->copy()->addSeconds($count * 2)),
                );
                $count++;
            }
        });

        $this->info("Queued update announcements for {$count} users.");

        return self::SUCCESS;
    }
}
