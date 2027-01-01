<?php

use App\Mail\WelcomeMail;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;

test('registration screen can be rendered', function () {
    $response = $this->get('/register');

    $response->assertStatus(200);
});

test('registration accepts an email to prefill the form', function () {
    $this->get(route('register', ['email' => 'guest+links@example.com']))
        ->assertInertia(fn (Assert $page) => $page
            ->component('Auth/Register')
            ->where('email', 'guest+links@example.com'));

    $this->get('/register?email[]=invalid')
        ->assertInertia(fn (Assert $page) => $page->where('email', ''));
});

test('new users can register', function () {
    Mail::fake();

    $response = $this->post('/register', [
        'name' => 'tEST uSER',
        'email' => 'TEST@EXAMPLE.COM',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $this->assertDatabaseHas('users', [
        'name' => 'Test User',
        'email' => 'test@example.com',
    ]);
    $response->assertRedirect(route('links.claim', absolute: false));
    Mail::assertQueuedTimes(WelcomeMail::class, 1);
    Mail::assertQueued(WelcomeMail::class, fn (WelcomeMail $mail) => $mail->hasTo('test@example.com'));
});

test('registration blocks disposable emails when safety rule is enforced', function () {
    config(['email_safety.enabled' => true]);

    $response = $this->post('/register', [
        'name' => 'Disposable User',
        'email' => 'user@mailinator.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $response->assertSessionHasErrors(['email']);
    $this->assertGuest();
});

test('registration blocks fake test domains when safety rule is enforced', function () {
    config(['email_safety.enabled' => true]);

    $response = $this->post('/register', [
        'name' => 'Fake User',
        'email' => 'user@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $response->assertSessionHasErrors(['email']);
    $this->assertGuest();
});

test('registration allows valid real email domains when safety rule is enforced', function () {
    config([
        'email_safety.enabled' => true,
        'email_safety.check_dns_records' => false,
    ]);

    $response = $this->post('/register', [
        'name' => 'Valid User',
        'email' => 'validuser@gmail.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('links.claim', absolute: false));
});
