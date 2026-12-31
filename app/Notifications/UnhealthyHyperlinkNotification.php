<?php

namespace App\Notifications;

use App\Enums\Health;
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

class UnhealthyHyperlinkNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Hyperlink $hyperlink,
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
            ->subject('Unhealthy Hyperlink Alert: ' . $this->hyperlink->shot_slug)
            ->markdown('emails.hyperlinks.unhealthy', [
                'hyperlink' => $this->hyperlink,
            ]);
    }

    /**
     * @return array<string, int|string>
     */
    public function toArray(object $notifiable): array
    {
        $destination = route('links.show', $this->hyperlink->shot_slug);

        return [
            'version' => 1,
            'type' => NotificationType::UnhealthyHyperlink->value,
            'category' => NotificationCategory::LinkHealth->value,
            'severity' => NotificationSeverity::Critical->value,
            'title' => 'Your short link has a broken destination',
            'description' => 'The destination associated with your short link is no longer responding successfully.',
            'message' => 'The destination associated with your short link is no longer responding successfully.',
            'resource' => [
                'type' => NotificationResourceType::ShortLink->value,
                'id' => $this->hyperlink->getKey(),
            ],
            'metadata' => [
                'short_url' => $destination,
                'destination_url' => $this->hyperlink->url,
                'health' => $this->hyperlink->health instanceof Health
                    ? $this->hyperlink->health->value
                    : (string) $this->hyperlink->health,
                'shot_slug' => $this->hyperlink->shot_slug,
                'checked_at' => now()->toIso8601String(),
            ],
            'requires_action' => true,
            'actions' => [
                [
                    'type' => NotificationAction::UpdateDestination->value,
                    'label' => 'Update destination',
                    'variant' => NotificationActionVariant::Primary->value,
                    'url' => $destination,
                ],
                [
                    'type' => NotificationAction::ViewLink->value,
                    'label' => 'View link',
                    'variant' => NotificationActionVariant::Secondary->value,
                    'url' => $destination,
                ],
            ],
            'resolved_at' => null,
            'hyperlink_id' => $this->hyperlink->getKey(),
            'shot_slug' => $this->hyperlink->shot_slug,
            'destination_url' => $this->hyperlink->url,
            'health' => $this->hyperlink->health instanceof Health
                ? $this->hyperlink->health->value
                : (string) $this->hyperlink->health,
            'url' => $destination,
        ];
    }
}
