<?php

namespace App\Notifications;

use App\Enums\NotificationAction;
use App\Enums\NotificationActionVariant;
use App\Enums\NotificationCategory;
use App\Enums\NotificationResourceType;
use App\Enums\NotificationSeverity;
use App\Enums\NotificationType;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LoginNotification extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * @param  array{ip: string, location: string, browser: string, device: string, operating_system: string, authentication_method: string, guard: string, remember_me: string, logged_in_at: string}  $loginDetails
     */
    public function __construct(
        public Authenticatable $user,
        public array $loginDetails,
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
            ->subject('New login to your 301 Ping account')
            ->markdown('emails.login-notification', [
                'user' => $this->user,
                'loginDetails' => $this->loginDetails,
            ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $url = route('profile.edit');

        return [
            'version' => 1,
            'type' => NotificationType::Login->value,
            'category' => NotificationCategory::AccountSecurity->value,
            'severity' => NotificationSeverity::Information->value,
            'title' => 'New login to your 301 Ping account',
            'description' => 'Your 301 Ping account was just used to sign in.',
            'message' => 'Your 301 Ping account was just used to sign in.',
            'resource' => [
                'type' => NotificationResourceType::Account->value,
                'id' => $notifiable->getAuthIdentifier(),
            ],
            'metadata' => [
                'login_details' => $this->loginDetails,
            ],
            'requires_action' => false,
            'actions' => [
                [
                    'type' => NotificationAction::ReviewAccount->value,
                    'label' => 'Review account',
                    'variant' => NotificationActionVariant::Secondary->value,
                    'url' => $url,
                ],
            ],
            'resolved_at' => null,
            'login_details' => $this->loginDetails,
            'url' => $url,
        ];
    }
}
