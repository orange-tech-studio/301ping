<?php

use App\Mail\LoginNotificationMail;
use App\Mail\WelcomeMail;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Laravel\Socialite\Contracts\Provider;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;

test('google redirect route redirects to provider', function () {
    $provider = Mockery::mock(Provider::class);
    $provider->shouldReceive('redirect')->once()->andReturn(redirect('https://accounts.google.com/o/oauth2/v2/auth'));

    Socialite::shouldReceive('driver')->with('google')->once()->andReturn($provider);

    $response = $this->get(route('auth.google'));

    $response->assertRedirect('https://accounts.google.com/o/oauth2/v2/auth');
});

test('google sign in from the claim prompt returns an existing user to their links', function () {
    $user = User::factory()->create(['email' => 'claim@example.com']);
    $googleUser = Mockery::mock(SocialiteUser::class);
    $googleUser->shouldReceive('getId')->andReturn('google-claim');
    $googleUser->shouldReceive('getEmail')->andReturn($user->email);
    $googleUser->shouldReceive('getAvatar')->andReturn(null);

    $provider = Mockery::mock(Provider::class);
    $provider->shouldReceive('redirect')->once()->andReturn(redirect('https://accounts.google.com'));
    $provider->shouldReceive('user')->once()->andReturn($googleUser);
    Socialite::shouldReceive('driver')->with('google')->twice()->andReturn($provider);

    $this->get(route('auth.google', ['claim' => 1]))->assertRedirect('https://accounts.google.com');
    $this->get(route('auth.google.callback'))->assertRedirect(route('links.claim', absolute: false));
    $this->assertAuthenticatedAs($user);
});

test('google callback registers and logs in a new user', function () {
    Mail::fake();

    $abstractUser = Mockery::mock(SocialiteUser::class);
    $abstractUser->shouldReceive('getId')->andReturn('google-123456');
    $abstractUser->shouldReceive('getName')->andReturn('Google User');
    $abstractUser->shouldReceive('getEmail')->andReturn('newuser@example.com');
    $abstractUser->shouldReceive('getAvatar')->andReturn('https://lh3.googleusercontent.com/avatar.jpg');

    $provider = Mockery::mock(Provider::class);
    $provider->shouldReceive('user')->once()->andReturn($abstractUser);

    Socialite::shouldReceive('driver')->with('google')->once()->andReturn($provider);

    $response = $this->get(route('auth.google.callback'));

    $this->assertAuthenticated();
    $response->assertRedirect(route('links.claim', absolute: false));

    $this->assertDatabaseHas('users', [
        'email' => 'newuser@example.com',
        'name' => 'Google User',
        'google_id' => 'google-123456',
        'avatar' => 'https://lh3.googleusercontent.com/avatar.jpg',
    ]);

    $user = User::where('email', 'newuser@example.com')->first();
    expect($user->email_verified_at)->not->toBeNull()
        ->and($user->access_token)->not->toBeNull()
        ->and($user->password)->toBeNull();

    Mail::assertQueuedTimes(WelcomeMail::class, 1);
    Mail::assertQueued(WelcomeMail::class, fn (WelcomeMail $mail) => $mail->hasTo('newuser@example.com'));
    Mail::assertQueuedTimes(LoginNotificationMail::class, 1);
    Mail::assertQueued(LoginNotificationMail::class, fn (LoginNotificationMail $mail) => $mail->hasTo('newuser@example.com'));
});

test('google callback logs in an existing user with email and links google_id', function () {
    $user = User::factory()->create([
        'email' => 'existing@example.com',
        'google_id' => null,
    ]);

    $abstractUser = Mockery::mock(SocialiteUser::class);
    $abstractUser->shouldReceive('getId')->andReturn('google-789012');
    $abstractUser->shouldReceive('getName')->andReturn('Existing Name');
    $abstractUser->shouldReceive('getEmail')->andReturn('existing@example.com');
    $abstractUser->shouldReceive('getAvatar')->andReturn('https://lh3.googleusercontent.com/existing.jpg');

    $provider = Mockery::mock(Provider::class);
    $provider->shouldReceive('user')->once()->andReturn($abstractUser);

    Socialite::shouldReceive('driver')->with('google')->once()->andReturn($provider);

    $response = $this->get(route('auth.google.callback'));

    $this->assertAuthenticatedAs($user);
    $response->assertRedirect(route('dashboard', absolute: false));

    $user->refresh();
    expect($user->google_id)->toBe('google-789012')
        ->and($user->avatar)->toBe('https://lh3.googleusercontent.com/existing.jpg');
});

test('google callback logs in an existing user matching google_id', function () {
    $user = User::factory()->create([
        'email' => 'matched@example.com',
        'google_id' => 'google-already-linked',
    ]);

    $abstractUser = Mockery::mock(SocialiteUser::class);
    $abstractUser->shouldReceive('getId')->andReturn('google-already-linked');
    $abstractUser->shouldReceive('getName')->andReturn('Matched User');
    $abstractUser->shouldReceive('getEmail')->andReturn('matched@example.com');
    $abstractUser->shouldReceive('getAvatar')->andReturn('https://lh3.googleusercontent.com/matched.jpg');

    $provider = Mockery::mock(Provider::class);
    $provider->shouldReceive('user')->once()->andReturn($abstractUser);

    Socialite::shouldReceive('driver')->with('google')->once()->andReturn($provider);

    $response = $this->get(route('auth.google.callback'));

    $this->assertAuthenticatedAs($user);
    $response->assertRedirect(route('dashboard', absolute: false));
});

test('google callback handles exceptions and redirects to login with error', function () {
    $provider = Mockery::mock(Provider::class);
    $provider->shouldReceive('user')->once()->andThrow(new Exception('OAuth failed'));

    Socialite::shouldReceive('driver')->with('google')->once()->andReturn($provider);

    $response = $this->get(route('auth.google.callback'));

    $this->assertGuest();
    $response->assertRedirect(route('login'));
    $response->assertSessionHasErrors(['email']);
});
