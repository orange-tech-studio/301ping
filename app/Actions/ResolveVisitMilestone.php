<?php

namespace App\Actions;

use InvalidArgumentException;

class ResolveVisitMilestone
{
    public function handle(int $visits): ?int
    {
        if ($visits < 5 || $visits % 5 !== 0) {
            return null;
        }

        $sequence = intdiv($visits, 5);

        if (($sequence & ($sequence - 1)) !== 0) {
            return null;
        }

        return strlen(decbin($sequence));
    }

    public function threshold(int $milestone): int
    {
        if ($milestone < 1) {
            throw new InvalidArgumentException('Milestone number must be at least 1.');
        }

        return 5 * (2 ** ($milestone - 1));
    }
}
