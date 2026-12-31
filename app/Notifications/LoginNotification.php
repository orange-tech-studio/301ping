<?php

namespace App\Notifications;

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
        return [
            'type' => 'login',
            'title' => 'New login to your 301 Ping account',
            'message' => 'Your 301 Ping account was just used to sign in.',
            'login_details' => $this->loginDetails,
            'url' => route('dashboard'),
        ];
    }
}
