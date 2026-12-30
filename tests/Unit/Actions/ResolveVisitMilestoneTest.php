<?php

use App\Actions\ResolveVisitMilestone;

test('it resolves the sequential visit milestones', function () {
    $action = new ResolveVisitMilestone;

    foreach ([5 => 1, 10 => 2, 20 => 3, 40 => 4, 80 => 5] as $visits => $milestone) {
        expect($action->handle($visits))->toBe($milestone);
    }
});

test('it ignores visit counts that are not milestones', function () {
    $action = new ResolveVisitMilestone;

    foreach ([0, 1, 4, 6, 15, 30] as $visits) {
        expect($action->handle($visits))->toBeNull();
    }
});

test('it returns the visit count for a milestone number', function () {
    $action = new ResolveVisitMilestone;

    expect($action->threshold(1))->toBe(5)
        ->and($action->threshold(2))->toBe(10)
        ->and($action->threshold(3))->toBe(20);
});
