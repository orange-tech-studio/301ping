<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Facades\Route;

class ShotSlugIsAvailable implements ValidationRule
{
    /**
     * Validate that the given value is not a reserved route segment.
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value)) {
            return;
        }

        $reserved = collect(Route::getRoutes()->getRoutes())
            ->map(fn ($route) => strtolower(explode('/', trim($route->uri(), '/'))[0]))
            ->reject(fn ($segment) => $segment === '' || str_starts_with($segment, '{'))
            ->unique()
            ->all();

        if (in_array(strtolower($value), $reserved, true)) {
            $fail('This short link is reserved.');
        }
    }
}
