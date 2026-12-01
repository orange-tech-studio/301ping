<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;

test('password can be updated', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from('/profile')
        ->put('/password', [
            'current_password' => 'password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/profile');

    $this->assertTrue(Hash::check('new-password', $user->refresh()->password));
});

test('correct password must be provided to update password', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from('/profile')
        ->put('/password', [
            'current_password' => 'wrong-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ]);

    $response
        ->assertSessionHasErrors('current_password')
        ->assertRedirect('/profile');
});

test('a user without a password can create one and then must provide it to change it', function () {
    $user = User::factory()->create(['password' => null, 'google_id' => 'google-123']);

    $this->actingAs($user)
        ->from('/profile')
        ->put('/password', [
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/profile');

    expect(Hash::check('new-password', $user->refresh()->password))->toBeTrue();

    $this->from('/profile')
        ->put('/password', [
            'password' => 'another-password',
            'password_confirmation' => 'another-password',
        ])
        ->assertSessionHasErrors('current_password');

    expect(Hash::check('new-password', $user->refresh()->password))->toBeTrue();

    $this->post('/logout')->assertRedirect('/');
    $this->post('/login', [
        'email' => $user->email,
        'password' => 'new-password',
    ])->assertRedirect(route('dashboard', absolute: false));
    $this->assertAuthenticatedAs($user);
});

test('a google linked user with a password must provide the current password', function () {
    $user = User::factory()->create(['google_id' => 'google-123']);

    $this->actingAs($user)
        ->from('/profile')
        ->put('/password', [
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])
        ->assertSessionHasErrors('current_password');

    expect(Hash::check('password', $user->refresh()->password))->toBeTrue();
});

test('a new password must meet the password rules and be confirmed', function () {
    $user = User::factory()->create(['password' => null, 'google_id' => 'google-123']);

    $this->actingAs($user)
        ->from('/profile')
        ->put('/password', [
            'password' => 'short',
            'password_confirmation' => 'different',
        ])
        ->assertSessionHasErrors('password');

    expect($user->refresh()->password)->toBeNull();
});

test('guests cannot create a password', function () {
    $this->put('/password', [
        'password' => 'new-password',
        'password_confirmation' => 'new-password',
    ])->assertRedirect(route('login'));
});
