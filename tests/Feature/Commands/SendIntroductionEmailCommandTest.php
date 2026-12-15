<?php

use App\Mail\IntroductionMail;
use Illuminate\Support\Facades\Mail;

test('mail fire command sends a named introduction mail through marketing mail', function () {
    Mail::fake();

    $this->artisan('email:fire', [
        'mail' => 'introduction',
        'email' => 'person@example.com',
    ])
        ->expectsOutput('Fired introduction mail to person@example.com.')
        ->assertSuccessful();

    Mail::assertSent(IntroductionMail::class, function (IntroductionMail $mail) {
        return $mail->hasTo('person@example.com');
    });
});

test('mail fire command rejects an invalid recipient', function () {
    Mail::fake();

    $this->artisan('email:fire', [
        'mail' => 'introduction',
        'email' => 'not-an-email',
    ])
        ->expectsOutput('Please provide a valid recipient email address.')
        ->assertFailed();

    Mail::assertNothingSent();
});

test('mail fire command requires a recipient until database recipients are enabled', function () {
    Mail::fake();

    $this->artisan('email:fire', [
        'mail' => 'introduction',
    ])
        ->expectsOutput('Provide a recipient email address until database recipient loading is enabled.')
        ->assertFailed();

    Mail::assertNothingSent();
});

test('mail fire command rejects an unknown mail name', function () {
    Mail::fake();

    $this->artisan('email:fire', [
        'mail' => 'unknown',
        'email' => 'person@example.com',
    ])
        ->expectsOutput('Unknown mail: unknown')
        ->assertFailed();

    Mail::assertNothingSent();
});
