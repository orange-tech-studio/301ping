<x-mail::message>
# Welcome to 301 Ping, {{ $user->name }}!

Your account is ready. 301 Ping helps you create cleaner links, understand how they perform, and keep every destination under control.

<x-mail::button :url="route('dashboard')">
Open your dashboard
</x-mail::button>

## Start with the essentials

- **Create short links:** Turn long URLs into links that are easy to share.
- **Track visits:** See how your links are being used and where visitors come from.
- **Stay organized:** Use tags, search, and a central link library to keep campaigns tidy.
- **Grow when you need to:** Explore custom short links, branded QR codes, destination monitoring, and more.

Your free account is a great place to begin. You can explore the available plans anytime from your dashboard as your needs grow.

@if ($user->email_verified_at)
Your email address is already verified, so you can get started right away.
@else
For your security, please verify your email address using the separate verification email we sent you. You will need to verify it before accessing your dashboard.
@endif

If you did not create this account, please let us know by replying to this email.

Thanks for choosing 301 Ping,<br>
The 301 Ping team
</x-mail::message>
