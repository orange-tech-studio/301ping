<?php

namespace App\Console\Commands;

use App\Services\BlogService;
use App\Services\DevToService;
use Illuminate\Console\Command;
use Throwable;

class PublishBlogPostToDevToCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'blog:publish-devto
                            {slug : The slug of the blog post in content/blog to publish}
                            {--publish : Publish the article immediately instead of saving it as a draft on dev.to}
                            {--series= : Group the article under a dev.to series}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Publish a blog post from content/blog to dev.to via the Forem API';

    public function __construct(
        private readonly BlogService $blog,
        private readonly DevToService $devTo,
    ) {
        parent::__construct();
    }

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $slug = (string) $this->argument('slug');
        $post = $this->blog->find($slug);

        if ($post === null) {
            $this->error("Blog post [$slug] not found.");

            return self::FAILURE;
        }

        $markdown = $this->blog->markdown($slug);

        if ($markdown === null) {
            $this->error("Could not read the markdown content for [$slug].");

            return self::FAILURE;
        }

        $markdown = $this->blog->absoluteLinks($markdown);

        $this->info("Publishing \"{$post['title']}\" to dev.to...");

        try {
            $article = $this->devTo->publishArticle([
                'title' => (string) $post['title'],
                'body_markdown' => $markdown,
                'published' => (bool) $this->option('publish'),
                'series' => $this->option('series'),
                'main_image' => (string) $post['image'],
                'canonical_url' => url('/blog/' . $post['slug']),
                'description' => (string) $post['description'],
                'tags' => $this->tagsFor($post['tags']),
                'organization_id' => config('services.devto.organization_id'),
            ]);
        } catch (Throwable $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }

        $url = $article['url'] ?? null;

        $this->info('Published to dev.to successfully' . ($url ? ": $url" : '.'));

        return self::SUCCESS;
    }

    /**
     * Build a comma-separated list of up to 4 dev.to compatible tags (alphanumeric only) from the post tags.
     *
     * @param  array<int, string>  $tags
     */
    private function tagsFor(array $tags): ?string
    {
        $sanitized = collect($tags)
            ->map(fn (string $tag): string => preg_replace('/[^a-z0-9]/', '', strtolower($tag)) ?? '')
            ->filter()
            ->unique()
            ->take(4)
            ->values();

        return $sanitized->isEmpty() ? null : $sanitized->implode(',');
    }
}
