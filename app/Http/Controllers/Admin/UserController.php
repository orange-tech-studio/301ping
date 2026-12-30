<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $verificationStatus = $request->query('verification_status');
        $sort = (string) $request->query('sort', 'created_at');
        $direction = (string) $request->query('direction', 'desc');
        $sortColumns = [
            'created_at' => 'created_at',
            'name' => 'name',
            'links' => 'hyperlinks_count',
            'visits' => 'hyperlinks_sum_visits',
            'verification' => 'email_verified_at',
        ];

        if (! array_key_exists($sort, $sortColumns)) {
            $sort = 'created_at';
        }

        if (! in_array($direction, ['asc', 'desc'], true)) {
            $direction = 'desc';
        }

        $users = User::query()
            ->with(['subscriptions.items'])
            ->withCount('hyperlinks')
            ->withSum('hyperlinks', 'visits')
            ->when($search !== '', function ($query) use ($search) {
                $like = '%' . addcslashes($search, '%_\\') . '%';
                $query->where(fn ($q) => $q->where('name', 'like', $like)->orWhere('email', 'like', $like));
            })
            ->when($verificationStatus === 'verified', fn ($query) => $query->whereNotNull('email_verified_at'))
            ->when($verificationStatus === 'unverified', fn ($query) => $query->whereNull('email_verified_at'))
            ->orderBy($sortColumns[$sort], $direction)
            ->orderByDesc('id')
            ->paginate(50, ['id', 'name', 'email', 'email_verified_at', 'created_at'])
            ->withQueryString()
            ->through(function (User $user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'email_verified_at' => $user->email_verified_at,
                    'created_at' => $user->created_at,
                    'hyperlinks_count' => $user->hyperlinks_count,
                    'hyperlinks_sum_visits' => (int) $user->hyperlinks_sum_visits,
                    'subscription' => $user->subscriptionSummary(),
                ];
            });

        return response()->json([
            'users' => $users,
            'search' => $search,
            'verificationStatus' => in_array($verificationStatus, ['verified', 'unverified'], true)
                ? $verificationStatus
                : '',
            'sort' => $sort,
            'direction' => $direction,
            'adminIds' => config('admin.user_ids'),
        ]);
    }
}
