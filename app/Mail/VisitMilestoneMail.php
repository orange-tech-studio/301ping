<?php

namespace App\Mail;

use App\Models\Hyperlink;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class VisitMilestoneMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Hyperlink $hyperlink,
        public int $visits,
        public int $nextMilestone,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Your short link reached {$this->visits} visits",
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.hyperlinks.visit-milestone',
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
