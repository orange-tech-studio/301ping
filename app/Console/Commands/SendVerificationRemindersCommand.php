<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class SendVerificationRemindersCommand extends Command
{
    protected $signature = 'users:send-verification-reminders';

    protected $description = 'Send email verification reminders to unverified users';

    public function handle(): int
    {
        $count = 0;

        User::whereNull('email_verified_at')->chunkById(100, function ($users) use (&$count) {
            foreach ($users as $user) {
                $user->sendEmailVerificationNotification();
                $count++;
            }
        });

        $this->info("Sent verification reminders to {$count} users.");

        return self::SUCCESS;
    }
}
