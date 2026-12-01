<?php

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class);

test('it sends verification reminders only to unverified users', function () {
    Notification::fake();

    $unverified = User::factory()->unverified()->count(2)->create();
    $verified = User::factory()->create();

    $this->artisan('users:send-verification-reminders')
        ->expectsOutput('Sent verification reminders to 2 users.')
        ->assertSuccessful();

    foreach ($unverified as $user) {
        Notification::assertSentTo($user, VerifyEmail::class);
    }
    Notification::assertNotSentTo($verified, VerifyEmail::class);
    Notification::assertCount(2);
});

test('it succeeds when there are no unverified users', function () {
    Notification::fake();
    User::factory()->create();

    $this->artisan('users:send-verification-reminders')
        ->expectsOutput('Sent verification reminders to 0 users.')
        ->assertSuccessful();

    Notification::assertNothingSent();
});
