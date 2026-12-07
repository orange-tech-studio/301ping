<?php

use App\Models\Hyperlink;
use App\Models\User;
use App\Services\GuestSessionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('it issues a guest session token cookie when a guest shortens a URL', function () {
    $url = 'https://example.com/test-guest';

    $response = $this->post('/service/shorten', [
        'url' => $url,
    ]);

    $response->assertStatus(200)
        ->assertJsonPath('unclaimed_links_count', 1)
        ->assertPlainCookie(GuestSessionService::COOKIE_NAME);

    $rawCookie = $response->getCookie(GuestSessionService::COOKIE_NAME, false)->getValue();
    $expectedGuestId = hash('sha256', $rawCookie);

    $this->assertDatabaseHas('hyperlinks', [
        'url' => $url,
        'user_id' => null,
        'guest_session_id' => $expectedGuestId,
    ]);
});

test('it associates multiple guest links with the same guest session token', function () {
    $rawToken = Str::random(64);
    $guestSessionId = hash('sha256', $rawToken);

    $response1 = $this->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $rawToken)
        ->post('/service/shorten', [
            'url' => 'https://example.com/link-1',
        ]);
    $response1->assertStatus(200)->assertJsonPath('unclaimed_links_count', 1);

    $response2 = $this->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $rawToken)
        ->post('/service/shorten', [
            'url' => 'https://example.com/link-2',
        ]);
    $response2->assertStatus(200)->assertJsonPath('unclaimed_links_count', 2);

    $this->assertDatabaseHas('hyperlinks', [
        'url' => 'https://example.com/link-1',
        'user_id' => null,
        'guest_session_id' => $guestSessionId,
    ]);

    $this->assertDatabaseHas('hyperlinks', [
        'url' => 'https://example.com/link-2',
        'user_id' => null,
        'guest_session_id' => $guestSessionId,
    ]);
});

test('guest shortening only reuses links claimable by the current session', function () {
    $rawToken = Str::random(64);
    $other = Hyperlink::factory()->create([
        'url' => 'https://example.com/shared-destination',
        'user_id' => null,
        'guest_session_id' => GuestSessionService::hashToken(Str::random(64)),
    ]);

    $response = $this->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $rawToken)
        ->post('/service/shorten', ['url' => $other->url])
        ->assertOk()
        ->assertJsonPath('unclaimed_links_count', 1);

    expect($response->json('short_url'))->not->toBe(url('/' . $other->shot_slug));
    $this->assertDatabaseHas('hyperlinks', [
        'url' => $other->url,
        'user_id' => null,
        'guest_session_id' => GuestSessionService::hashToken($rawToken),
    ]);

    $this->post('/service/shorten', ['url' => $other->url])
        ->assertOk()
        ->assertJsonPath('short_url', $response->json('short_url'))
        ->assertJsonPath('unclaimed_links_count', 1);
});

test('authenticated shortening does not report guest links for the prompt', function () {
    $this->actingAs(User::factory()->create())
        ->post('/service/shorten', ['url' => 'https://example.com/authenticated-link'])
        ->assertOk()
        ->assertJsonPath('unclaimed_links_count', null);
});

test('the claim page renders without passing link data through inertia props', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get('/links/claim');

    $response->assertStatus(200);
    $response->assertInertia(fn (Assert $page) => $page
        ->component('ClaimLinks')
        ->missing('links')
    );
});

test('guest links can be fetched from the claimable links endpoint after registration', function () {
    $rawToken = Str::random(64);
    $guestSessionId = hash('sha256', $rawToken);

    $link1 = Hyperlink::factory()->create([
        'url' => 'https://example.com/claim-1',
        'user_id' => null,
        'guest_session_id' => $guestSessionId,
        'created_at' => now()->subMinute(),
    ]);

    $link2 = Hyperlink::factory()->create([
        'url' => 'https://example.com/claim-2',
        'user_id' => null,
        'guest_session_id' => $guestSessionId,
        'created_at' => now(),
    ]);

    // Another user's link or another guest link
    $otherLink = Hyperlink::factory()->create([
        'url' => 'https://example.com/other-guest',
        'user_id' => null,
        'guest_session_id' => hash('sha256', Str::random(64)),
    ]);

    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $rawToken)
        ->get(route('service.links.claimable'));

    $response->assertStatus(200)
        ->assertJsonCount(2, 'links')
        ->assertJsonPath('links.0.id', $link2->id)
        ->assertJsonPath('links.1.id', $link1->id);
});

test('claimable links endpoint returns empty list when no guest links exist for session', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('service.links.claimable'));

    $response->assertStatus(200)
        ->assertJsonCount(0, 'links');
});

test('the shared unclaimed links count only includes unowned links in the current guest session', function () {
    $rawToken = Str::random(64);
    $guestSessionId = GuestSessionService::hashToken($rawToken);
    $user = User::factory()->create();

    $links = Hyperlink::factory()->count(2)->create([
        'user_id' => null,
        'guest_session_id' => $guestSessionId,
    ]);
    Hyperlink::factory()->create([
        'user_id' => null,
        'guest_session_id' => GuestSessionService::hashToken(Str::random(64)),
    ]);
    Hyperlink::factory()->create([
        'user_id' => $user->id,
        'guest_session_id' => $guestSessionId,
    ]);

    $this->actingAs($user)
        ->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $rawToken)
        ->get('/dashboard')
        ->assertInertia(fn (Assert $page) => $page->where('unclaimedLinksCount', 2));

    $this->post(route('service.links.claim', $links->first()))
        ->assertJsonPath('remaining_count', 1);

    $this->get('/dashboard')
        ->assertInertia(fn (Assert $page) => $page->where('unclaimedLinksCount', 1));
});

test('the shared unclaimed links count is zero for invalid guest session cookies and guests', function () {
    $rawToken = Str::random(64);
    Hyperlink::factory()->create([
        'user_id' => null,
        'guest_session_id' => GuestSessionService::hashToken($rawToken),
    ]);

    $this->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $rawToken)
        ->get('/')
        ->assertInertia(fn (Assert $page) => $page->where('unclaimedLinksCount', 0));

    $this->actingAs(User::factory()->create())
        ->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, 'invalid')
        ->get('/dashboard')
        ->assertInertia(fn (Assert $page) => $page->where('unclaimedLinksCount', 0));
});

test('authenticated user can claim a single guest link from their session', function () {
    $rawToken = Str::random(64);
    $guestSessionId = hash('sha256', $rawToken);

    $link = Hyperlink::factory()->create([
        'url' => 'https://example.com/single-claim',
        'user_id' => null,
        'guest_session_id' => $guestSessionId,
    ]);

    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $rawToken)
        ->post(route('service.links.claim', $link->id));

    $response->assertStatus(200)
        ->assertJson([
            'status' => true,
            'message' => 'Link claimed successfully.',
            'remaining_count' => 0,
        ]);

    $link->refresh();
    expect($link->user_id)->toBe($user->id)
        ->and($link->guest_session_id)->toBeNull();
});

test('claiming an already claimed link by the same user is idempotent', function () {
    $user = User::factory()->create();
    $rawToken = Str::random(64);

    $link = Hyperlink::factory()->create([
        'url' => 'https://example.com/already-claimed',
        'user_id' => $user->id,
        'guest_session_id' => null,
    ]);

    $response = $this->actingAs($user)
        ->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $rawToken)
        ->post(route('service.links.claim', $link->id));

    $response->assertStatus(200)
        ->assertJson([
            'status' => true,
            'message' => 'Link already claimed.',
        ]);
});

test('user cannot claim a link belonging to a different guest session', function () {
    $userToken = Str::random(64);
    $otherToken = Str::random(64);
    $otherSessionId = hash('sha256', $otherToken);

    $link = Hyperlink::factory()->create([
        'url' => 'https://example.com/other-session',
        'user_id' => null,
        'guest_session_id' => $otherSessionId,
    ]);

    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $userToken)
        ->post(route('service.links.claim', $link->id));

    $response->assertStatus(403);

    $link->refresh();
    expect($link->user_id)->toBeNull()
        ->and($link->guest_session_id)->toBe($otherSessionId);
});

test('user cannot claim a link already belonging to another registered user', function () {
    $otherUser = User::factory()->create();
    $user = User::factory()->create();
    $rawToken = Str::random(64);

    $link = Hyperlink::factory()->create([
        'url' => 'https://example.com/other-user-link',
        'user_id' => $otherUser->id,
        'guest_session_id' => null,
    ]);

    $response = $this->actingAs($user)
        ->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $rawToken)
        ->post(route('service.links.claim', $link->id));

    $response->assertStatus(403);

    $link->refresh();
    expect($link->user_id)->toBe($otherUser->id);
});

test('authenticated user can claim all links associated with their guest session', function () {
    $rawToken = Str::random(64);
    $guestSessionId = hash('sha256', $rawToken);
    $otherSessionId = hash('sha256', Str::random(64));

    $myLink1 = Hyperlink::factory()->create([
        'url' => 'https://example.com/batch-1',
        'user_id' => null,
        'guest_session_id' => $guestSessionId,
    ]);

    $myLink2 = Hyperlink::factory()->create([
        'url' => 'https://example.com/batch-2',
        'user_id' => null,
        'guest_session_id' => $guestSessionId,
    ]);

    $otherLink = Hyperlink::factory()->create([
        'url' => 'https://example.com/other-batch',
        'user_id' => null,
        'guest_session_id' => $otherSessionId,
    ]);

    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $rawToken)
        ->post(route('service.links.claim-all'));

    $response->assertStatus(200)
        ->assertJson([
            'status' => true,
            'claimed_count' => 2,
        ]);

    $myLink1->refresh();
    $myLink2->refresh();
    $otherLink->refresh();

    expect($myLink1->user_id)->toBe($user->id)
        ->and($myLink1->guest_session_id)->toBeNull()
        ->and($myLink2->user_id)->toBe($user->id)
        ->and($myLink2->guest_session_id)->toBeNull()
        ->and($otherLink->user_id)->toBeNull()
        ->and($otherLink->guest_session_id)->toBe($otherSessionId);
});

test('claimed links preserve slug, visits, and redirect behavior', function () {
    $rawToken = Str::random(64);
    $guestSessionId = hash('sha256', $rawToken);

    $link = Hyperlink::factory()->create([
        'url' => 'https://example.com/destination-target',
        'shot_slug' => 'testslug123',
        'visits' => 5,
        'user_id' => null,
        'guest_session_id' => $guestSessionId,
    ]);

    $user = User::factory()->create();

    $this->actingAs($user)
        ->withUnencryptedCookie(GuestSessionService::COOKIE_NAME, $rawToken)
        ->post(route('service.links.claim', $link->id))
        ->assertStatus(200);

    $link->refresh();
    expect($link->user_id)->toBe($user->id)
        ->and($link->shot_slug)->toBe('testslug123')
        ->and($link->url)->toBe('https://example.com/destination-target')
        ->and($link->visits)->toBe(5);

    // Test redirect still works as expected
    $redirectResponse = $this->get('/testslug123');
    $redirectResponse->assertRedirect('https://example.com/destination-target');

    $link->refresh();
    expect($link->visits)->toBe(6);
});
