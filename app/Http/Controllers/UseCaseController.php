<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class UseCaseController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('UseCases/Index');
    }

    public function show(string $slug): Response
    {
        abort_unless(array_key_exists($slug, config('use_cases.published', [])), 404);

        return Inertia::render('UseCases/Show');
    }
}
