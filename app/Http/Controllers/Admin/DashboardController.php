<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\AdminDashboardService;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __construct(
        protected AdminDashboardService $adminDashboardService,
    ) {}

    public function index(): JsonResponse
    {
        return response()->json($this->adminDashboardService->getDashboardData());
    }
}
