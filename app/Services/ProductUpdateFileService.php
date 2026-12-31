<?php

namespace App\Services;

use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use League\CommonMark\Environment\Environment;
use League\CommonMark\Extension\CommonMark\CommonMarkCoreExtension;
use League\CommonMark\Extension\GithubFlavoredMarkdownExtension;
use League\CommonMark\MarkdownConverter;
use Symfony\Component\Yaml\Yaml;
use Throwable;

class ProductUpdateFileService
{
    public function path(): string
    {
        return base_path('content/updates');
    }

    public function all(bool $includePrivate = false): Collection
    {
        if (! File::isDirectory($this->path())) {
            return collect();
        }

        return collect(File::files($this->path()))
            ->filter(fn ($file) => $file->getExtension() === 'md')
            ->map(fn ($file) => $this->parse($file->getPathname(), false))
            ->filter()
            ->filter(fn (array $update) => $includePrivate || $this->isPublic($update))
            ->sortByDesc('timestamp')
            ->values();
    }

    public function find(string $slug, bool $includePrivate = false): ?array
    {
        $update = $this->all($includePrivate)->firstWhere('slug', $slug);

        return $update ? $this->parse($update['file'], true) : null;
    }

    public function render(string $markdown): string
    {
        $environment = new Environment(['html_input' => 'strip', 'allow_unsafe_links' => false]);
        $environment->addExtension(new CommonMarkCoreExtension);
        $environment->addExtension(new GithubFlavoredMarkdownExtension);

        return (new MarkdownConverter($environment))->convert($markdown)->getContent();
    }

    private function parse(string $path, bool $withBody): ?array
    {
        try {
            $raw = File::get($path);
            [$frontMatter, $markdown] = $this->split($raw);
            $date = CarbonImmutable::parse($frontMatter['date'] ?? File::lastModified($path));
        } catch (Throwable) {
            return null;
        }

        $slug = (string) ($frontMatter['slug'] ?? Str::slug(pathinfo($path, PATHINFO_FILENAME)));
        $update = [
            'file' => $path,
            'slug' => $slug,
            'title' => (string) ($frontMatter['title'] ?? Str::headline($slug)),
            'summary' => (string) ($frontMatter['summary'] ?? Str::limit(trim(strip_tags($markdown)), 180)),
            'category' => (string) ($frontMatter['category'] ?? 'announcement'),
            'service' => $frontMatter['service'] ?? null,
            'status' => (string) ($frontMatter['status'] ?? 'draft'),
            'author' => (string) ($frontMatter['author'] ?? config('app.name')),
            'image' => $this->absoluteUrl($frontMatter['image'] ?? null),
            'image_alt' => (string) ($frontMatter['image_alt'] ?? $frontMatter['title'] ?? $slug),
            'screenshots' => array_values((array) ($frontMatter['screenshots'] ?? [])),
            'video' => $frontMatter['video'] ?? null,
            'primary_cta' => $frontMatter['primary_cta'] ?? null,
            'secondary_cta' => $frontMatter['secondary_cta'] ?? null,
            'related_links' => array_values((array) ($frontMatter['related_links'] ?? [])),
            'channels' => array_values((array) ($frontMatter['channels'] ?? ['public'])),
            'targeting' => (array) ($frontMatter['targeting'] ?? []),
            'priority' => (int) ($frontMatter['priority'] ?? 0),
            'seo_title' => $frontMatter['seo_title'] ?? null,
            'meta_description' => $frontMatter['meta_description'] ?? null,
            'date' => $date->toIso8601String(),
            'date_formatted' => $date->format('F, d Y'),
            'timestamp' => $date->getTimestamp(),
        ];

        if ($withBody) {
            $update['markdown'] = $markdown;
            $update['html'] = $this->render($markdown);
        }

        return $update;
    }

    private function split(string $raw): array
    {
        if (! Str::startsWith($raw, '---')) {
            return [[], $raw];
        }

        $parts = preg_split('/^---\s*$/m', $raw, 3);

        return count($parts) === 3 ? [(array) Yaml::parse($parts[1]), $parts[2]] : [[], $raw];
    }

    private function isPublic(array $update): bool
    {
        return $update['status'] === 'published'
            && in_array('public', $update['channels'], true)
            && CarbonImmutable::parse($update['date'])->isPast();
    }

    private function absoluteUrl(mixed $value): ?string
    {
        if (! $value) {
            return null;
        }

        $value = (string) $value;

        return Str::startsWith($value, ['http://', 'https://'])
            ? $value
            : rtrim(config('app.url'), '/') . '/' . ltrim($value, '/');
    }

}
