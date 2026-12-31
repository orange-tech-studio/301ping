<?php

use App\Models\User;
use App\Notifications\LoginNotification;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Notification;

test('login screen can be rendered', function () {
    $response = $this->get('/login');

    $response->assertStatus(200);
});

test('users can authenticate using the login screen', function () {
    Notification::fake();
    $user = User::factory()->create();

    $response = $this->withServerVariables([
        'REMOTE_ADDR' => '203.0.113.42',
    ])->withHeaders([
        'CF-IPCity' => 'New York',
        'CF-IPCountry' => 'US',
        'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0 Safari/537.36',
    ])->post('/login', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard', absolute: false));
    Notification::assertSentTo($user, LoginNotification::class, function (LoginNotification $notification) {
        return $notification->loginDetails['ip'] === '203.0.113.42'
            && $notification->loginDetails['location'] === 'New York, US'
            && $notification->loginDetails['browser'] === 'Google Chrome'
            && $notification->loginDetails['device'] === 'Desktop'
            && $notification->loginDetails['operating_system'] === 'Windows'
            && $notification->loginDetails['authentication_method'] === 'Email and password'
            && $notification->loginDetails['guard'] === 'web'
            && $notification->loginDetails['remember_me'] === 'No';
    });
});

test('remember me auto-login does not send another login notification', function () {
    Notification::fake();
    $user = User::factory()->create();

    $loginResponse = $this->post('/login', [
        'email' => $user->email,
        'password' => 'password',
        'remember' => true,
    ]);

    Notification::assertSentTo($user, LoginNotification::class);
    $rememberCookie = $loginResponse->getCookie(Auth::guard('web')->getRecallerName());

    $this->post('/logout');
    $this->withCookie($rememberCookie->getName(), $rememberCookie->getValue())
        ->get(route('dashboard'));

    Notification::assertSentToTimes($user, LoginNotification::class, 1);
});

test('the login notification supports mail and in-app delivery', function () {
    $user = User::factory()->create(['name' => 'Taylor']);
    $loginDetails = [
        'ip' => '203.0.113.42',
        'location' => 'New York, US',
        'browser' => 'Google Chrome',
        'device' => 'Desktop',
        'operating_system' => 'Windows',
        'authentication_method' => 'Email and password',
        'guard' => 'web',
        'remember_me' => 'No',
        'logged_in_at' => 'December 31, 2026 at 9:30 AM EST',
    ];
    $notification = new LoginNotification($user, $loginDetails);

    expect($notification->via($user))->toBe(['mail', 'database'])
        ->and((string) $notification->toMail($user)->render())->toContain('New login to your 301 Ping account')
        ->and($notification->toArray($user))->toMatchArray([
            'type' => 'login',
            'login_details' => $loginDetails,
            'url' => route('dashboard'),
        ]);
});

test('login from the claim prompt returns to the claim page', function () {
    $user = User::factory()->create();

    $this->get(route('links.claim'))->assertRedirect(route('login'));
    $this->post('/login', ['email' => $user->email, 'password' => 'password'])
        ->assertRedirect(route('links.claim'));
});

test('users can not authenticate with invalid password', function () {
    $user = User::factory()->create();

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
});

test('users can logout', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post('/logout');

    $this->assertGuest();
    $response->assertRedirect('/');
});
