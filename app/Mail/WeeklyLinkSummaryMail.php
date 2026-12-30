<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class WeeklyLinkSummaryMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /**
     * @param  array<int, array{slug: string, short_url: string, visits: int, created_at: string, last_visit: string}>  $links
     */
    public function __construct(public array $links) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Your 301 Ping weekly link summary',
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.hyperlinks.weekly-summary',
        );
    }

    /**
     * @return array<int, Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
