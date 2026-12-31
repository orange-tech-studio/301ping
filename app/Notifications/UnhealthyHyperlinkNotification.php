<?php

namespace App\Notifications;

use App\Enums\Health;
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
        return [
            'type' => 'unhealthy_hyperlink',
            'title' => 'Hyperlink health alert',
            'message' => 'Your hyperlink destination URL has been detected as unhealthy.',
            'hyperlink_id' => $this->hyperlink->getKey(),
            'shot_slug' => $this->hyperlink->shot_slug,
            'destination_url' => $this->hyperlink->url,
            'health' => $this->hyperlink->health instanceof Health
                ? $this->hyperlink->health->value
                : (string) $this->hyperlink->health,
            'url' => route('links.show', $this->hyperlink->shot_slug),
        ];
    }
}
