<?php

namespace App\Http\Controllers;

use App\Services\BlogService;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Inertia\Inertia;
use Inertia\Response;

class BlogController extends Controller
{
    public function __construct(private readonly BlogService $blog) {}

    public function index(Request $request): Response
    {
        $tag = trim((string) $request->query('tag', ''));
        $posts = $this->blog->all();

        if ($tag !== '') {
            $posts = $posts->filter(
                fn (array $post) => collect($post['tags'])
                    ->contains(fn (string $postTag) => strcasecmp($postTag, $tag) === 0)
            )->values();
        }

        return Inertia::render('Blog/Index', [
            'posts' => $posts
                ->map(fn (array $post) => Arr::except($post, ['file', 'timestamp', 'draft']))
                ->all(),
        ]);
    }

    public function show(string $slug): Response
    {
        $post = $this->blog->find($slug);

        abort_if($post === null, 404);

        return Inertia::render('Blog/Show', [
            'post' => Arr::except($post, ['file', 'timestamp', 'draft']),
        ]);
    }
}
