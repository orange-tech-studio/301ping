<?php

use App\Mail\LoginNotificationMail;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

test('login screen can be rendered', function () {
    $response = $this->get('/login');

    $response->assertStatus(200);
});

test('users can authenticate using the login screen', function () {
    Mail::fake();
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
    Mail::assertQueuedTimes(LoginNotificationMail::class, 1);
    Mail::assertQueued(LoginNotificationMail::class, function (LoginNotificationMail $mail) use ($user) {
        return $mail->hasTo($user->email)
            && $mail->loginDetails['ip'] === '203.0.113.42'
            && $mail->loginDetails['location'] === 'New York, US'
            && $mail->loginDetails['browser'] === 'Google Chrome'
            && $mail->loginDetails['device'] === 'Desktop'
            && $mail->loginDetails['operating_system'] === 'Windows'
            && $mail->loginDetails['authentication_method'] === 'Email and password'
            && $mail->loginDetails['guard'] === 'web'
            && $mail->loginDetails['remember_me'] === 'No';
    });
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
