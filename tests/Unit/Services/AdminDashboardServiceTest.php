<?php

use App\Models\Analytic;
use App\Models\Hyperlink;
use App\Models\User;
use App\Services\AdminDashboardService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('it correctly parses pan names in various formats', function (string $input, string $expectedPage, string $expectedElement) {
    $service = new AdminDashboardService;
    [$page, $element] = $service->parsePanName($input);

    expect($page)->toBe($expectedPage)
        ->and($element)->toBe($expectedElement);
})->with([
    ['dashboard__btn-create', 'dashboard', 'btn-create'],
    ['[settings] save-button', 'settings', 'save-button'],
    ['header > nav-link', 'header', 'nav-link'],
    ['profile : avatar-upload', 'profile', 'avatar-upload'],
    ['unformatted-action', '—', 'unformatted-action'],
]);

test('it computes stats correctly', function () {
    $today = now()->startOfDay();
    $verifiedUser = User::factory()->create(['email_verified_at' => now(), 'created_at' => $today]);
    $unverifiedUser = User::factory()->create(['email_verified_at' => null, 'created_at' => now()->subDays(10)]);
    $todayLink = Hyperlink::factory()->for($verifiedUser)->create([
        'visits' => 10,
        'created_at' => $today,
    ]);
    Hyperlink::factory()->for($unverifiedUser)->create([
        'visits' => 5,
        'created_at' => now()->subDays(10),
    ]);
    Analytic::factory()->for($todayLink)->create(['created_at' => $today]);

    $service = new AdminDashboardService;
    $stats = $service->getStats();

    expect($stats['users'])->toBe(2)
        ->and($stats['verifiedUsers'])->toBe(1)
        ->and($stats['unverifiedUsers'])->toBe(1)
        ->and($stats['newUsers7Days'])->toBe(1)
        ->and($stats['newUsersToday'])->toBe(1)
        ->and($stats['links'])->toBe(2)
        ->and($stats['linksToday'])->toBe(1)
        ->and($stats['visits'])->toBe(15)
        ->and($stats['redirectsToday'])->toBe(1);
});

test('it aggregates pan data and calculates totals', function () {
    DB::table('pan_analytics')->insert([
        ['name' => 'home__hero-cta', 'impressions' => 10, 'hovers' => 5, 'clicks' => 3],
        ['name' => 'docs__sidebar-link', 'impressions' => 20, 'hovers' => 2, 'clicks' => 1],
        ['name' => 'unused__zero-events', 'impressions' => 5, 'hovers' => 0, 'clicks' => 0],
    ]);

    $service = new AdminDashboardService;
    $panData = $service->getPanData();

    expect($panData['totals']['elements'])->toBe(2)
        ->and($panData['totals']['hovers'])->toBe(7)
        ->and($panData['totals']['clicks'])->toBe(4)
        ->and($panData['analytics'])->toHaveCount(2)
        ->and($panData['analytics'][0]['name'])->toBe('home__hero-cta')
        ->and($panData['analytics'][0]['page'])->toBe('home')
        ->and($panData['analytics'][0]['element'])->toBe('hero-cta')
        ->and($panData['analytics'][0]['hovers'])->toBe(5)
        ->and($panData['analytics'][0]['clicks'])->toBe(3);
});

test('it returns complete daily series for redirects, registrations, and links', function () {
    $today = now()->startOfDay();
    $this->travelTo($today);

    $user = User::factory()->create(['created_at' => $today->copy()->subDays(2), 'email_verified_at' => now()]);
    $link = Hyperlink::factory()->for($user)->create(['created_at' => $today->copy()->subDays(1)]);
    Analytic::factory()->for($link)->create(['created_at' => $today->copy()]);

    $service = new AdminDashboardService;
    $dashboardData = $service->getDashboardData(7);

    expect($dashboardData['redirectsDaily'])->toHaveCount(7)
        ->and($dashboardData['registrationsDaily'])->toHaveCount(7)
        ->and($dashboardData['linkCreationsDaily'])->toHaveCount(7)
        ->and($dashboardData['redirectsDaily']->last()['total'])->toBe(1)
        ->and($dashboardData['linkCreationsDaily'][5]['total'])->toBe(1)
        ->and($dashboardData['registrationsDaily'][4]['verified'])->toBe(1);
});
