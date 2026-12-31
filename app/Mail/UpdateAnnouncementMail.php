<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class UpdateAnnouncementMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public string $updateUrl) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: '301 Ping just got a fresh upgrade',
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.updates.announcement',
        );
    }
}
