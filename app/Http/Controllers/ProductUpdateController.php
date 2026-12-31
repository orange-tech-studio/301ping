<?php

namespace App\Http\Controllers;

use App\Services\ProductUpdateFileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductUpdateController extends Controller
{
    public function __construct(private readonly ProductUpdateFileService $updates) {}

    public function index(Request $request): JsonResponse
    {
        $updates = $this->updates->all()
            ->filter(fn (array $update) => in_array(
                $request->string('channel', 'public')->toString(),
                $update['channels'],
                true
            ))
            ->when($request->filled('category'), fn ($items) => $items->where('category', $request->string('category')->toString()))
            ->when($request->filled('service'), fn ($items) => $items->where('service', $request->string('service')->toString()))
            ->filter(fn (array $update) => $this->eligible($update, $request))
            ->map(fn (array $update) => $this->summary($update))
            ->values();

        return response()->json(['updates' => $updates]);
    }

    public function show(string $slug): JsonResponse
    {
        $update = $this->updates->find($slug);
        abort_if($update === null, 404);

        return response()->json(['update' => $update]);
    }

    public function track(Request $request, string $slug): JsonResponse
    {
        $update = $this->updates->find($slug);
        abort_if($update === null, 404);

        $validated = $request->validate([
            'event' => ['required', 'string', 'in:impression,opened,read,dismissed,primary_clicked,secondary_clicked,feature_adopted'],
            'channel' => ['required', 'string', 'in:public,in_app,contextual,spotlight,email'],
        ]);

        logger()->info('product_update_interaction', [
            'slug' => $slug,
            'event' => $validated['event'],
            'channel' => $validated['channel'],
            'user_id' => $request->user()?->id,
            'context' => $request->input('context', []),
        ]);

        return response()->json(['recorded' => true]);
    }

    private function summary(array $update): array
    {
        return collect($update)->except(['file', 'timestamp', 'markdown', 'html'])->all();
    }

    private function eligible(array $update, Request $request): bool
    {
        $targeting = $update['targeting'];
        $user = $request->user();

        if (! $user && ($targeting['authenticated_only'] ?? false)) {
            return false;
        }

        if ($user && isset($targeting['plans']) && ! in_array($user->currentPlan()->value, (array) $targeting['plans'], true)) {
            return false;
        }

        if ($user && isset($targeting['min_links']) && $user->hyperlinks()->count() < (int) $targeting['min_links']) {
            return false;
        }

        return true;
    }
}
