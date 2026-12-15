<?php

use Illuminate\Support\Facades\Mail;
use Symfony\Component\Mailer\Transport\Smtp\EsmtpTransport;

test('marketing mail uses its own SMTP transport and requires TLS', function () {
    config([
        'mail.mailers.marketing.host' => 'marketing.example.com',
        'mail.mailers.marketing.port' => 587,
        'mail.mailers.marketing.username' => 'marketing-user',
        'mail.mailers.marketing.password' => 'marketing-password',
    ]);

    $transport = Mail::mailer('marketing')->getSymfonyTransport();

    expect(config('mail.default'))->toBe('array')
        ->and($transport)->toBeInstanceOf(EsmtpTransport::class)
        ->and($transport->getStream()->getHost())->toBe('marketing.example.com')
        ->and($transport->getStream()->getPort())->toBe(587)
        ->and($transport->getUsername())->toBe('marketing-user')
        ->and($transport->getPassword())->toBe('marketing-password')
        ->and($transport->isTlsRequired())->toBeTrue();
});
