<?php

use App\Models\Analytic;
use App\Models\Hyperlink;
use App\Models\User;
use Illuminate\Support\Facades\DB;

test('admin dashboard page renders without any data', function () {
    $admin = User::factory()->create();
    config(['admin.user_ids' => [$admin->id]]);

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Admin/Dashboard'));
});

test('admin dashboard data endpoint shows redirect counts for the last 30 days and pan analytics', function () {
    $admin = User::factory()->create();
    config(['admin.user_ids' => [$admin->id]]);
    $today = now()->startOfDay();
    $this->travelTo($today);
    $hyperlink = Hyperlink::factory()->for($admin)->create(['created_at' => $today->copy()->subDays(40)]);

    Analytic::factory()->for($hyperlink)->create(['created_at' => $today->copy()->subDays(29)]);
    Analytic::factory()->for($hyperlink)->create(['created_at' => $today->copy()]);
    Analytic::factory()->for($hyperlink)->create(['created_at' => $today->copy(), 'is_robot' => true]);
    Analytic::factory()->for($hyperlink)->create(['created_at' => $today->copy()->subDays(30)]);
    Hyperlink::factory()->for($admin)->create(['created_at' => $today->copy()->subDays(29)]);
    Hyperlink::factory()->for($admin)->create(['created_at' => $today->copy()]);
    Hyperlink::factory()->for($admin)->create(['created_at' => $today->copy()]);
    Hyperlink::factory()->for($admin)->create(['created_at' => $today->copy()->subDays(30)]);

    DB::table('pan_analytics')->insert([
        'name' => 'dashboard__btn-create-short-link',
        'impressions' => 10,
        'hovers' => 4,
        'clicks' => 2,
    ]);

    DB::table('pan_analytics')->insert([
        'name' => 'dashboard__link-zero-interactions',
        'impressions' => 15,
        'hovers' => 0,
        'clicks' => 0,
    ]);

    $this->actingAs($admin)
        ->getJson(route('service.admin.dashboard'))
        ->assertOk()
        ->assertJsonCount(30, 'redirectsDaily')
        ->assertJsonPath('redirectsDaily.0.date', $today->copy()->subDays(29)->toDateString())
        ->assertJsonPath('redirectsDaily.0.total', 1)
        ->assertJsonPath('redirectsDaily.29.date', $today->toDateString())
        ->assertJsonPath('redirectsDaily.29.total', 2)
        ->assertJsonCount(30, 'linkCreationsDaily')
        ->assertJsonPath('linkCreationsDaily.0.date', $today->copy()->subDays(29)->toDateString())
        ->assertJsonPath('linkCreationsDaily.0.total', 1)
        ->assertJsonPath('linkCreationsDaily.29.date', $today->toDateString())
        ->assertJsonPath('linkCreationsDaily.29.total', 2)
        ->assertJsonCount(1, 'panAnalytics')
        ->assertJsonPath('panAnalytics.0.name', 'dashboard__btn-create-short-link')
        ->assertJsonPath('panAnalytics.0.page', 'dashboard')
        ->assertJsonPath('panAnalytics.0.element', 'btn-create-short-link')
        ->assertJsonPath('panAnalytics.0.hovers', 4)
        ->assertJsonPath('panAnalytics.0.clicks', 2)
        ->assertJsonPath('panTotals.elements', 1)
        ->assertJsonPath('panTotals.hovers', 4)
        ->assertJsonPath('panTotals.clicks', 2);
});

test('pan events endpoint records impressions, hovers, and clicks', function () {
    $this->postJson('/pan/events', [
        'events' => [
            ['name' => 'dashboard__btn-toggle-menu', 'type' => 'impression'],
            ['name' => 'dashboard__btn-toggle-menu', 'type' => 'hover'],
            ['name' => 'dashboard__btn-toggle-menu', 'type' => 'click'],
        ],
    ])->assertNoContent();

    $this->assertDatabaseHas('pan_analytics', [
        'name' => 'dashboard__btn-toggle-menu',
        'impressions' => 1,
        'hovers' => 1,
        'clicks' => 1,
    ]);
});

test('admin dashboard data endpoint handles large sets of pan analytics for pagination', function () {
    $admin = User::factory()->create();
    config(['admin.user_ids' => [$admin->id]]);

    $items = [];
    for ($i = 1; $i <= 60; $i++) {
        $items[] = [
            'name' => "page{$i}__link-action-{$i}",
            'impressions' => $i * 10,
            'hovers' => $i * 3,
            'clicks' => $i,
        ];
    }
    DB::table('pan_analytics')->insert($items);

    $this->actingAs($admin)
        ->getJson(route('service.admin.dashboard'))
        ->assertOk()
        ->assertJsonCount(60, 'panAnalytics')
        ->assertJsonPath('panTotals.elements', 60)
        ->assertJsonPath('panAnalytics.0.clicks', 60);
});
