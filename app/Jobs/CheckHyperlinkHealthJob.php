<?php

namespace App\Jobs;

use App\Console\Commands\PingHyperlinksCommand;
use App\Enums\Health;
use App\Models\Hyperlink;
use App\Notifications\UnhealthyHyperlinkNotification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class CheckHyperlinkHealthJob implements ShouldQueue
{
    use Queueable;

    public function __construct(public Hyperlink $hyperlink) {}

    public function handle(): void
    {
        $result = (new PingHyperlinksCommand)->checkDestinationHealth($this->hyperlink->url);
        $previousHealth = $this->hyperlink->health;

        $health = match ($result['health']) {
            'Healthy' => Health::Healthy,
            'Unreachable' => Health::Unreachable,
            default => Health::Unhealthy,
        };

        $this->hyperlink->update(['health' => $health]);

        if ($health === Health::Unhealthy
            && $previousHealth !== Health::Unhealthy
            && $this->hyperlink->user) {
            $this->hyperlink->user->notify(new UnhealthyHyperlinkNotification($this->hyperlink));
        }
    }
}
