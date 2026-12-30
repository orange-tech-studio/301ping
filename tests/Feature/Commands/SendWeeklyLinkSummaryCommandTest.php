<?php

use App\Mail\WeeklyLinkSummaryMail;
use App\Models\Hyperlink;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Mail;

test('it emails owned links created or visited during the past week', function () {
    $this->travelTo(Carbon::parse('2026-12-30 12:00:00'));
    Mail::fake();

    $user = User::factory()->create();
    $newLink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => 'new-this-week',
        'visits' => 0,
        'created_at' => now()->subDays(2),
        'last_visit' => now(),
    ]);
    $recentlyVisitedLink = Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => 'visited-this-week',
        'visits' => 7,
        'created_at' => now()->subDays(30),
        'last_visit' => now()->subDays(1),
    ]);
    Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => 'old-unvisited',
        'visits' => 0,
        'created_at' => now()->subDays(8),
        'last_visit' => now(),
    ]);
    Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => 'old-and-stale',
        'visits' => 3,
        'created_at' => now()->subDays(30),
        'last_visit' => now()->subDays(8),
    ]);
    Hyperlink::factory()->create([
        'shot_slug' => 'guest-this-week',
        'created_at' => now()->subDays(1),
    ]);

    $this->artisan('hyperlinks:send-weekly-summary')
        ->expectsOutput('Sent weekly link summaries to 1 users.')
        ->assertSuccessful();

    Mail::assertQueued(WeeklyLinkSummaryMail::class, fn (WeeklyLinkSummaryMail $mail) => $mail->hasTo($user->email)
        && collect($mail->links)->pluck('slug')->all() === [$newLink->shot_slug, $recentlyVisitedLink->shot_slug]
    );
    Mail::assertQueued(WeeklyLinkSummaryMail::class, 1);
});

test('it does not email users without qualifying links', function () {
    $this->travelTo(Carbon::parse('2026-12-30 12:00:00'));
    Mail::fake();

    $user = User::factory()->create();
    Hyperlink::factory()->create([
        'user_id' => $user->id,
        'shot_slug' => 'not-in-summary',
        'visits' => 1,
        'created_at' => now()->subDays(30),
        'last_visit' => now()->subDays(8),
    ]);
    Hyperlink::factory()->create([
        'shot_slug' => 'guest-only',
        'created_at' => now()->subDays(1),
    ]);

    $this->artisan('hyperlinks:send-weekly-summary')
        ->expectsOutput('Sent weekly link summaries to 0 users.')
        ->assertSuccessful();

    Mail::assertNothingQueued();
});

test('the weekly summary email renders link counts and dates', function () {
    $this->travelTo(Carbon::parse('2026-12-30 12:00:00'));
    $hyperlink = Hyperlink::factory()->create([
        'shot_slug' => 'summary-link',
        'visits' => 12,
        'created_at' => now()->subDays(30),
        'last_visit' => now()->subDay(),
    ]);
    $neverVisitedLink = Hyperlink::factory()->create([
        'shot_slug' => 'never-visited',
        'visits' => 0,
        'created_at' => now()->subDays(2),
        'last_visit' => now(),
    ]);

    $mail = new WeeklyLinkSummaryMail([
        [
            'slug' => $hyperlink->shot_slug,
            'short_url' => url($hyperlink->shot_slug),
            'visits' => $hyperlink->visits,
            'created_at' => $hyperlink->created_at->format('F j, Y'),
            'last_visit' => $hyperlink->last_visit->format('F j, Y'),
        ],
        [
            'slug' => $neverVisitedLink->shot_slug,
            'short_url' => url($neverVisitedLink->shot_slug),
            'visits' => $neverVisitedLink->visits,
            'created_at' => $neverVisitedLink->created_at->format('F j, Y'),
            'last_visit' => 'Never',
        ],
    ]);

    $html = $mail->render();

    expect($html)->toContain('summary-link')
        ->and($html)->toContain('12')
        ->and($html)->toContain('November 30, 2026')
        ->and($html)->toContain('December 29, 2026')
        ->and($html)->toContain('never-visited')
        ->and($html)->toContain('Never');
});
