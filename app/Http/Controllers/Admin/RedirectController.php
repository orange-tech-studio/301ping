<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Analytic;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RedirectController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $redirects = Analytic::query()
            ->with('hyperlink.user:id,name,email')
            ->when($search !== '', function ($query) use ($search) {
                $like = '%' . addcslashes($search, '%_\\') . '%';
                $query->where(function ($q) use ($like) {
                    $q->where('url', 'like', $like)
                        ->orWhere('ip', 'like', $like)
                        ->orWhere('country', 'like', $like)
                        ->orWhere('city', 'like', $like)
                        ->orWhere('referer', 'like', $like)
                        ->orWhere('referer_host', 'like', $like)
                        ->orWhere('browser', 'like', $like)
                        ->orWhere('os', 'like', $like)
                        ->orWhere('device', 'like', $like)
                        ->orWhereHas('hyperlink', function ($hyperlinkQuery) use ($like) {
                            $hyperlinkQuery->where('url', 'like', $like)
                                ->orWhere('shot_slug', 'like', $like)
                                ->orWhereHas('user', fn ($userQuery) => $userQuery->where('name', 'like', $like)->orWhere('email', 'like', $like));
                        });
                });
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Admin/Redirects', [
            'redirects' => $redirects,
            'search' => $search,
        ]);
    }
}
