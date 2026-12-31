<?php

namespace App\Http\Controllers;

use App\Enums\NotificationCategory;
use App\Enums\NotificationSeverity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $perPage = min(max($request->integer('per_page', 15), 1), 50);
        $query = $request->user()
            ->notifications()
            ->when($request->filled('category'), function ($query) use ($request) {
                $query->where('data->category', $request->string('category')->toString());
            })
            ->when($request->boolean('unread'), fn ($query) => $query->whereNull('read_at'))
            ->when($request->boolean('action_required'), function ($query) {
                $query->where('data->requires_action', true)->whereNull('data->resolved_at');
            })
            ->latest();

        $notifications = $query->paginate($perPage)
            ->through(fn (DatabaseNotification $notification): array => $this->notificationPayload($notification));

        $categories = $request->user()->notifications()
            ->get()
            ->map(fn (DatabaseNotification $notification): ?string => data_get($notification->data, 'category'))
            ->filter()
            ->unique()
            ->values();

        return response()->json([
            'notifications' => $notifications,
            'unread_count' => $request->user()->unreadNotifications()->count(),
            'categories' => $categories,
        ]);
    }

    public function markAsUnread(Request $request, string $notification): JsonResponse
    {
        $databaseNotification = $this->notificationForUser($request, $notification);
        $databaseNotification->update(['read_at' => null]);

        return response()->json([
            'unread_count' => $request->user()->unreadNotifications()->count(),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function notificationPayload(DatabaseNotification $notification): array
    {
        $data = is_array($notification->data) ? $notification->data : [];
        $metadata = is_array($data['metadata'] ?? null) ? $data['metadata'] : [];
        $actions = is_array($data['actions'] ?? null) ? $data['actions'] : [];

        return [
            'id' => $notification->id,
            'type' => $data['type'] ?? class_basename($notification->type),
            'version' => $data['version'] ?? 0,
            'category' => $data['category'] ?? NotificationCategory::General->value,
            'severity' => $data['severity'] ?? NotificationSeverity::Information->value,
            'title' => $data['title'] ?? 'Notification',
            'description' => $data['description'] ?? $data['message'] ?? '',
            'message' => $data['message'] ?? $data['description'] ?? '',
            'details' => $data,
            'resource' => $data['resource'] ?? null,
            'metadata' => $metadata,
            'requires_action' => (bool) ($data['requires_action'] ?? false),
            'actions' => $actions,
            'resolved_at' => $data['resolved_at'] ?? null,
            'url' => $data['url'] ?? null,
            'read_at' => $notification->read_at?->toIso8601String(),
            'created_at' => $notification->created_at?->toIso8601String(),
        ];
    }

    public function markAsRead(Request $request, string $notification): JsonResponse
    {
        $databaseNotification = $this->notificationForUser($request, $notification);
        $databaseNotification->markAsRead();

        return response()->json([
            'unread_count' => $request->user()->unreadNotifications()->count(),
        ]);
    }

    public function markAllAsRead(Request $request): JsonResponse
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return response()->json(['unread_count' => 0]);
    }

    private function notificationForUser(Request $request, string $notification): DatabaseNotification
    {
        return $request->user()->notifications()->whereKey($notification)->firstOrFail();
    }
}
