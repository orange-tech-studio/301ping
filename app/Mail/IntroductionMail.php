<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class IntroductionMail extends Mailable
{
    public function __construct() {}

    public function envelope(): Envelope
    {
        return new Envelope(
            from: new Address('hello@301p.ing', '301 Ping'),
            subject: 'Meet 301 Ping — a better way to share links',
        );
    }

    public function content(): Content
    {
        return new Content(
            html: 'emails.introduction',
            text: 'emails.introduction-text',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
