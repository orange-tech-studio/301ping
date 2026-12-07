<?php

namespace App\Actions;

class ProtectCsvValue
{
    public function handle(string $value): string
    {
        return preg_match('/^[\x00-\x20]*[=+\-@]/', $value) === 1 ? "'" . $value : $value;
    }
}
