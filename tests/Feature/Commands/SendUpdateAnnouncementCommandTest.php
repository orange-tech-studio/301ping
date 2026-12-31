<?php

use App\Mail\UpdateAnnouncementMail;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

test('it queues an update announcement for every user', function () {
    Mail::fake();

    $users = User::factory()->count(2)->create();
    $updateUrl = 'https://example.com/updates/faster-links';

    $this->artisan("updates:announce {$updateUrl}")
        ->expectsOutput('Queued update announcements for 2 users.')
        ->assertSuccessful();

    foreach ($users as $user) {
        Mail::assertQueued(UpdateAnnouncementMail::class, fn (UpdateAnnouncementMail $mail) => $mail->hasTo($user->email)
            && $mail->updateUrl === $updateUrl);
    }
    Mail::assertQueued(UpdateAnnouncementMail::class, 2);
});

test('it rejects a non-http update URL', function () {
    Mail::fake();

    $this->artisan('updates:announce ftp://example.com/update')
        ->expectsOutput('The update URL must be a valid HTTP or HTTPS URL.')
        ->assertFailed();

    Mail::assertNothingQueued();
});

test('the update announcement renders the supplied link', function () {
    $updateUrl = 'https://example.com/updates/faster-links';

    $html = (new UpdateAnnouncementMail($updateUrl))->render();

    expect($html)->toContain('301 Ping has news')
        ->and($html)->toContain($updateUrl)
        ->and($html)->toContain('See what’s new');
});
