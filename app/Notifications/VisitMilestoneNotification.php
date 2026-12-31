<?php

namespace App\Notifications;

use App\Models\Hyperlink;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class VisitMilestoneNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Hyperlink $hyperlink,
        public int $visits,
        public int $nextMilestone,
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("Your short link reached {$this->visits} visits")
            ->markdown('emails.hyperlinks.visit-milestone', [
                'hyperlink' => $this->hyperlink,
                'visits' => $this->visits,
                'nextMilestone' => $this->nextMilestone,
            ]);
    }

    /**
     * @return array<string, int|string>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'visit_milestone',
            'title' => 'Visit milestone reached',
            'message' => "Your short link reached {$this->visits} visits.",
            'hyperlink_id' => $this->hyperlink->getKey(),
            'shot_slug' => $this->hyperlink->shot_slug,
            'visits' => $this->visits,
            'next_milestone' => $this->nextMilestone,
            'url' => route('links.show', $this->hyperlink->shot_slug),
        ];
    }
}
