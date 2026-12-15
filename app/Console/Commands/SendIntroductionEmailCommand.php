<?php

namespace App\Console\Commands;

use App\Mail\IntroductionMail;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class SendIntroductionEmailCommand extends Command
{
    protected $signature = 'email:fire
                            {mail : Mail name to send}
                            {email? : Recipient email address placeholder}';

    protected $description = 'Fire a named email template to a recipient';

    public function handle(): int
    {
        $mailName = mb_strtolower(trim((string) $this->argument('mail')));
        $recipient = trim((string) ($this->argument('email') ?? ''));

        $mailClasses = [
            'introduction' => IntroductionMail::class,
            // Future: 'offer' => OfferMail::class,
        ];

        if (! isset($mailClasses[$mailName])) {
            $this->error("Unknown mail: {$mailName}");

            return self::FAILURE;
        }

        // TODO: Load recipients from the database when recipient targeting is enabled.
        // For now, pass an email address explicitly as the placeholder.
        if ($recipient === '') {
            $this->error('Provide a recipient email address until database recipient loading is enabled.');

            return self::FAILURE;
        }

        if (! filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
            $this->error('Please provide a valid recipient email address.');

            return self::FAILURE;
        }

        $mailClass = $mailClasses[$mailName];

        Mail::mailer('marketing')
            ->to($recipient)
            ->send(app($mailClass));

        $this->info("Fired {$mailName} mail to {$recipient}.");

        return self::SUCCESS;
    }
}
