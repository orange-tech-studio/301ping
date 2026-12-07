<?php

namespace App\Actions;

use App\Models\Hyperlink;

class PasswordAccessSessionKey
{
    public function handle(Hyperlink $hyperlink): string
    {
        return 'password_protected_links.' . $hyperlink->getKey();
    }
}
