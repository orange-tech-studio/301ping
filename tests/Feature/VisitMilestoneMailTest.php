<?php

use App\Jobs\SendVisitMilestoneMailJob;
use App\Mail\VisitMilestoneMail;
use App\Models\Hyperlink;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;

test('it queues a visit milestone email for the link owner at the fifth visit', function () {
    Mail::fake();

    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => 'five-visits',
        'visits' => 4,
    ]);

    $this->get('/five-visits')->assertRedirect($hyperlink->url);

    Mail::assertQueued(VisitMilestoneMail::class, fn (VisitMilestoneMail $mail) => $mail->hasTo($user->email)
            && $mail->hyperlink->is($hyperlink)
            && $mail->visits === 5
            && $mail->nextMilestone === 10
    );
});

test('it queues a visit milestone email at the tenth visit', function () {
    Mail::fake();

    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => 'ten-visits',
        'visits' => 9,
    ]);

    $this->get('/ten-visits')->assertRedirect($hyperlink->url);

    Mail::assertQueued(VisitMilestoneMail::class, fn (VisitMilestoneMail $mail) => $mail->hasTo($user->email)
            && $mail->visits === 10
            && $mail->nextMilestone === 20
    );
});

test('it does not queue a visit milestone email for non-milestone visits', function (int $visits) {
    Mail::fake();

    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => "visits-{$visits}",
        'visits' => $visits - 1,
    ]);

    $this->get("/visits-{$visits}")->assertRedirect($hyperlink->url);

    Mail::assertNothingQueued();
})->with([6, 15]);

test('it does not queue a visit milestone email for guest links', function () {
    Mail::fake();

    $hyperlink = Hyperlink::factory()->create([
        'shot_slug' => 'guest-five-visits',
        'visits' => 4,
    ]);

    $this->get('/guest-five-visits')->assertRedirect($hyperlink->url);

    Mail::assertNothingQueued();
});

test('the redirect only dispatches a job when a milestone is reached', function () {
    Queue::fake();
    Mail::fake();

    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => 'job-visits',
        'visits' => 3,
    ]);

    $this->get('/job-visits')->assertRedirect($hyperlink->url);

    Queue::assertNotPushed(SendVisitMilestoneMailJob::class);

    $this->get('/job-visits')->assertRedirect($hyperlink->url);

    Queue::assertPushed(SendVisitMilestoneMailJob::class, fn (SendVisitMilestoneMailJob $job) => $job->hyperlink->is($hyperlink)
        && $job->visits === 5
    );
    Queue::assertPushed(SendVisitMilestoneMailJob::class, 1);
    Mail::assertNothingQueued();
});

test('a failing milestone mail does not break the redirect', function () {
    Mail::shouldReceive('to')->andThrow(new RuntimeException('Mail transport is down'));

    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => 'failing-mail',
        'visits' => 4,
    ]);

    $this->get('/failing-mail')->assertRedirect($hyperlink->url);

    expect($hyperlink->refresh()->visits)->toBe(5);
});

test('the visit milestone email renders the visit count', function () {
    $hyperlink = Hyperlink::factory()->create([
        'shot_slug' => 'render-five-visits',
        'visits' => 5,
    ]);

    $html = (new VisitMilestoneMail($hyperlink, 5, 10))->render();

    expect($html)->toContain('5 visits')
        ->and($html)->toContain('10 visits');
});
