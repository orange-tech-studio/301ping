<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Methods;
use App\Models\User;
use App\Rules\NotFakeEmail;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Random\RandomException;

class RegisteredUserController extends Controller
{
    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     * @throws RandomException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->merge([
            'name' => User::normalizeName((string) $request->input('name')),
            'email' => User::normalizeEmail((string) $request->input('email')),
        ]);

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                'unique:' . User::class,
                new NotFakeEmail,
            ],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'access_token' => Methods::generateAccessToken(),
        ]);

        event(new Registered($user));

        Auth::login($user);

        return redirect(route('links.claim', absolute: false));
    }

    /**
     * Display the registration view.
     */
    public function create(Request $request): Response
    {
        $email = $request->query('email');

        return Inertia::render('Auth/Register', [
            'email' => is_string($email) ? mb_substr($email, 0, 255) : '',
        ]);
    }
}
