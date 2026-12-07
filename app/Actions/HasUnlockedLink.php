<?php

namespace App\Actions;

use App\Models\Hyperlink;
use Illuminate\Http\Request;

class HasUnlockedLink
{
    public function handle(Request $request, Hyperlink $hyperlink, PasswordAccessSessionKey $passwordAccessSessionKey): bool
    {
        $key = $passwordAccessSessionKey->handle($hyperlink);
        $access = $request->session()->get($key);

        if (
            ! is_array($access)
            || ($access['expires_at'] ?? 0) <= now()->timestamp
            || ! hash_equals((string) ($access['password_hash'] ?? ''), (string) $hyperlink->password_hash)
        ) {
            $request->session()->forget($key);

            return false;
        }

        return true;
    }
}
