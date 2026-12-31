<?php

namespace App\Notifications;

use App\Enums\NotificationAction;
use App\Enums\NotificationActionVariant;
use App\Enums\NotificationCategory;
use App\Enums\NotificationResourceType;
use App\Enums\NotificationSeverity;
use App\Enums\NotificationType;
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
        $url = route('links.show', $this->hyperlink->shot_slug);

        return [
            'version' => 1,
            'type' => NotificationType::VisitMilestone->value,
            'category' => NotificationCategory::Links->value,
            'severity' => NotificationSeverity::Success->value,
            'title' => 'Visit milestone reached',
            'description' => "Your short link reached {$this->visits} visits.",
            'message' => "Your short link reached {$this->visits} visits.",
            'resource' => [
                'type' => NotificationResourceType::ShortLink->value,
                'id' => $this->hyperlink->getKey(),
            ],
            'metadata' => [
                'short_url' => $url,
                'shot_slug' => $this->hyperlink->shot_slug,
                'destination' => $this->hyperlink->url,
                'visits' => $this->visits,
                'next_milestone' => $this->nextMilestone,
            ],
            'requires_action' => false,
            'actions' => [
                [
                    'type' => NotificationAction::ViewLink->value,
                    'label' => 'View link',
                    'variant' => NotificationActionVariant::Secondary->value,
                    'url' => $url,
                ],
            ],
            'resolved_at' => null,
            'hyperlink_id' => $this->hyperlink->getKey(),
            'shot_slug' => $this->hyperlink->shot_slug,
            'visits' => $this->visits,
            'next_milestone' => $this->nextMilestone,
            'url' => $url,
        ];
    }
}
