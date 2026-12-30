<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class LoginNotificationMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public User|Authenticatable $user,
        /** @var array{ip: string, location: string, browser: string, device: string, operating_system: string, authentication_method: string, guard: string, remember_me: string, logged_in_at: string} */
        public array $loginDetails,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'New login to your 301 Ping account',
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.login-notification',
        );
    }
}
