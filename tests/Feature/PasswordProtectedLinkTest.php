<?php

use App\Jobs\RecordAnalyticsJob;
use App\Models\Hyperlink;
use App\Models\User;
use App\Services\GuestSessionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('only the owner can set change and remove a link password', function () {
    $owner = User::factory()->create();
    $other = User::factory()->create();
    $link = Hyperlink::factory()->create(['user_id' => $owner->id]);
    $endpoint = "/service/links/{$link->id}/password";

    $this->patchJson($endpoint, ['password' => 'secret'])->assertUnauthorized();
    $this->actingAs($other)->patchJson($endpoint, ['password' => 'secret'])->assertForbidden();
    $this->actingAs($owner)->patchJson($endpoint, ['password' => 'secret'])
        ->assertOk()->assertJson(['is_password_protected' => true]);
    expect(Hash::check('secret', $link->fresh()->password_hash))->toBeTrue()
        ->and($link->fresh()->toArray())->not->toHaveKey('password_hash');

    $this->patchJson($endpoint, ['password' => str_repeat('é', 37)])->assertUnprocessable();
    expect(Hash::check('secret', $link->fresh()->password_hash))->toBeTrue();

    $this->patchJson($endpoint, ['password' => 'new secret'])->assertOk();
    expect(Hash::check('new secret', $link->fresh()->password_hash))->toBeTrue();
    $this->patchJson($endpoint, ['password' => null])->assertOk()->assertJson(['is_password_protected' => false]);
    expect($link->fresh()->password_hash)->toBeNull();
});

test('protected links require the correct password before revealing or visiting the destination', function () {
    Queue::fake();
    $link = Hyperlink::factory()->create([
        'url' => 'https://example.com/path?existing=1#fragment',
        'shot_slug' => 'secure',
        'password_hash' => Hash::make('secret'),
        'visits' => 0,
    ]);

    $this->get('/secure?utm_source=test')
        ->assertOk()
        ->assertHeader('Cache-Control', 'no-store, private')
        ->assertInertia(fn (Assert $page) => $page->component('ProtectedLink')->where('slug', 'secure')->missing('url'));
    $this->postJson('/s/secure/unlock?utm_source=test', ['password' => 'wrong'])
        ->assertUnprocessable()->assertJsonMissing(['url' => $link->url]);
    expect($link->fresh()->visits)->toBe(0);
    Queue::assertNotPushed(RecordAnalyticsJob::class);

    $this->postJson('/s/secure/unlock?utm_source=test', ['password' => 'secret'])
        ->assertOk()
        ->assertHeader('Cache-Control', 'no-store, private')
        ->assertJson(['url' => 'https://example.com/path?existing=1&utm_source=test#fragment']);
    expect($link->fresh()->visits)->toBe(1);
    Queue::assertPushed(RecordAnalyticsJob::class, 1);
});

test('a successfully unlocked link stays unlocked for ten minutes in the same session', function () {
    $link = Hyperlink::factory()->create([
        'url' => 'https://example.com/path',
        'shot_slug' => 'secure',
        'password_hash' => Hash::make('secret'),
    ]);

    $this->postJson('/s/secure/unlock', ['password' => 'secret'])
        ->assertOk()
        ->assertJson(['url' => $link->url]);

    $this->get('/secure')->assertRedirect($link->url);

    $this->travel(10)->minutes();

    $this->get('/secure')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('ProtectedLink')->where('slug', 'secure'));
});

test('password attempts are rate limited and unprotected links cannot be unlocked', function () {
    Hyperlink::factory()->create(['shot_slug' => 'secure', 'password_hash' => Hash::make('secret')]);
    Hyperlink::factory()->create(['shot_slug' => 'open']);

    $this->postJson('/s/open/unlock', ['password' => 'secret'])->assertUnprocessable();
    for ($i = 0; $i < 9; $i++) {
        $this->postJson('/s/secure/unlock', ['password' => 'wrong'])->assertUnprocessable();
    }
    $this->postJson('/s/secure/unlock', ['password' => 'secret'])->assertTooManyRequests();
});

test('only the owner can set and remove a link expiry', function () {
    $owner = User::factory()->create();
    $other = User::factory()->create();
    $link = Hyperlink::factory()->create(['user_id' => $owner->id]);
    $endpoint = "/service/links/{$link->id}/expiration";
    $expiresAt = now()->addDay()->toDateString();

    $this->patchJson($endpoint, ['expires_at' => $expiresAt])->assertUnauthorized();
    $this->actingAs($other)->patchJson($endpoint, ['expires_at' => $expiresAt])->assertForbidden();
    $this->actingAs($owner)->patchJson($endpoint, ['expires_at' => $expiresAt])
        ->assertOk()
        ->assertJsonPath('expires_at', fn ($value) => $value !== null);

    expect($link->fresh()->expires_at)->not->toBeNull();

    $this->patchJson($endpoint, ['expires_at' => now()->subDay()->toDateString()])
        ->assertUnprocessable();
    $this->patchJson($endpoint, ['expires_at' => null])->assertOk()->assertJson(['expires_at' => null]);
    expect($link->fresh()->expires_at)->toBeNull();
});

test('expired links show an expired page without visiting the destination', function () {
    Queue::fake();
    $link = Hyperlink::factory()->create([
        'url' => 'https://example.com/expired',
        'shot_slug' => 'expired',
        'expires_at' => now()->subMinute(),
    ]);

    $this->get('/expired')
        ->assertOk()
        ->assertHeader('Cache-Control', 'no-store, private')
        ->assertInertia(fn (Assert $page) => $page->component('ExpiredLink'));

    expect($link->fresh()->visits)->toBe(0);
    Queue::assertNotPushed(RecordAnalyticsJob::class);
});

test('expired protected links cannot be unlocked', function () {
    $link = Hyperlink::factory()->create([
        'shot_slug' => 'expired-secure',
        'password_hash' => Hash::make('secret'),
        'expires_at' => now()->subMinute(),
    ]);

    $this->postJson('/s/expired-secure/unlock', ['password' => 'secret'])
        ->assertStatus(410)
        ->assertJson(['expired' => true]);

    expect($link->fresh()->visits)->toBe(0);
});

test('a guest can claim a generated link and then protect it', function () {
    $token = Str::random(64);
    $response = $this->withCredentials()->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $token)
        ->postJson('/service/shorten', ['url' => 'https://example.com/claim-protected']);
    $id = $response->json('link_id');
    $response->assertOk()->assertJson(['is_password_protected' => false]);
    $this->patchJson("/service/links/{$id}/password", ['password' => 'secret'])->assertUnauthorized();

    $user = User::factory()->create();
    $this->actingAs($user)->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $token)
        ->postJson("/service/links/{$id}/claim")->assertOk();
    $this->patchJson("/service/links/{$id}/password", ['password' => 'secret'])->assertOk();
    $link = Hyperlink::findOrFail($id);
    $this->get("/links/{$link->shot_slug}")->assertInertia(
        fn (Assert $page) => $page->component('LinkDetails')->where('link.is_password_protected', true)->missing('link.password_hash')
    );
    $this->postJson('/service/shorten', ['url' => $link->url])
        ->assertJson(['link_id' => $id, 'is_password_protected' => true]);
});
