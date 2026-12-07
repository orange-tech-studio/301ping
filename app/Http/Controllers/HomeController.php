<?php

namespace App\Http\Controllers;

use App\Models\Hyperlink;
use Illuminate\Http\JsonResponse;

class HomeController extends Controller
{
    public function activeLinkCount(): JsonResponse
    {
        return response()->json([
            'activeLinkCount' => Hyperlink::query()->count() + 10000,
        ]);
    }
}
