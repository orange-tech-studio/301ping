<?php

namespace App\Http\Controllers;

use App\Models\Hyperlink;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Welcome');
    }

    public function activeLinkCount(): JsonResponse
    {
        return response()->json([
            'activeLinkCount' => Hyperlink::query()->count() + 10000,
        ]);
    }
}
