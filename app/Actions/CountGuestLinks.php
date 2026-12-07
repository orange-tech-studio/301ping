<?php

namespace App\Actions;

use App\Models\Hyperlink;

class CountGuestLinks
{
    public function handle(string $guestSessionId): int
    {
        return Hyperlink::query()->whereNull('user_id')->where('guest_session_id', $guestSessionId)->count();
    }
}
