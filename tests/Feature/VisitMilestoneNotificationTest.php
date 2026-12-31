<?php

use App\Jobs\SendVisitMilestoneNotificationJob;
use App\Models\Hyperlink;
use App\Models\User;
use App\Notifications\VisitMilestoneNotification;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Queue;

test('it sends a visit milestone notification to the link owner at the fifth visit', function () {
    Notification::fake();

    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => 'five-visits',
        'visits' => 4,
    ]);

    $this->get('/five-visits')->assertRedirect($hyperlink->url);

    Notification::assertSentTo($user, VisitMilestoneNotification::class, fn (VisitMilestoneNotification $notification) => $notification->hyperlink->is($hyperlink)
        && $notification->visits === 5
        && $notification->nextMilestone === 10
    );
});

test('it sends a visit milestone notification at the tenth visit', function () {
    Notification::fake();

    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => 'ten-visits',
        'visits' => 9,
    ]);

    $this->get('/ten-visits')->assertRedirect($hyperlink->url);

    Notification::assertSentTo($user, VisitMilestoneNotification::class, fn (VisitMilestoneNotification $notification) => $notification->visits === 10
        && $notification->nextMilestone === 20
    );
});

test('it does not send a visit milestone notification for non-milestone visits', function (int $visits) {
    Notification::fake();

    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => "visits-{$visits}",
        'visits' => $visits - 1,
    ]);

    $this->get("/visits-{$visits}")->assertRedirect($hyperlink->url);

    Notification::assertNothingSent();
})->with([6, 15]);

test('it does not send a visit milestone notification for guest links', function () {
    Notification::fake();

    $hyperlink = Hyperlink::factory()->create([
        'shot_slug' => 'guest-five-visits',
        'visits' => 4,
    ]);

    $this->get('/guest-five-visits')->assertRedirect($hyperlink->url);

    Notification::assertNothingSent();
});

test('the redirect only dispatches a job when a milestone is reached', function () {
    Queue::fake();
    Notification::fake();

    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => 'job-visits',
        'visits' => 3,
    ]);

    $this->get('/job-visits')->assertRedirect($hyperlink->url);

    Queue::assertNotPushed(SendVisitMilestoneNotificationJob::class);

    $this->get('/job-visits')->assertRedirect($hyperlink->url);

    Queue::assertPushed(SendVisitMilestoneNotificationJob::class, fn (SendVisitMilestoneNotificationJob $job) => $job->hyperlink->is($hyperlink)
        && $job->visits === 5
    );
    Queue::assertPushed(SendVisitMilestoneNotificationJob::class, 1);
    Notification::assertNothingSent();
});

test('a failing milestone notification does not break the redirect', function () {
    Notification::shouldReceive('sendTo')->andThrow(new RuntimeException('Notification transport is down'));

    $user = User::factory()->create();
    $hyperlink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => 'failing-notification',
        'visits' => 4,
    ]);

    $this->get('/failing-notification')->assertRedirect($hyperlink->url);

    expect($hyperlink->refresh()->visits)->toBe(5);
});

test('the notification supports mail and in-app delivery', function () {
    $hyperlink = Hyperlink::factory()->create([
        'shot_slug' => 'render-five-visits',
        'visits' => 5,
    ]);
    $notification = new VisitMilestoneNotification($hyperlink, 5, 10);

    expect($notification->via(new User))->toBe(['mail', 'database'])
        ->and((string) $notification->toMail(new User)->render())->toContain('5 visits')
        ->and((string) $notification->toMail(new User)->render())->toContain('10 visits')
        ->and($notification->toArray(new User))->toMatchArray([
            'type' => 'visit_milestone',
            'hyperlink_id' => $hyperlink->id,
            'shot_slug' => 'render-five-visits',
            'visits' => 5,
            'next_milestone' => 10,
        ]);

    expect($notification->toArray(new User)['metadata']['destination'])->toBe($hyperlink->url);
});
