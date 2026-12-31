# Use cases

Use cases are published from two registries:

- `config/use_cases.php` controls the published slug list, category, SEO title, description, sitemap inclusion, and 404 behavior.
- `resources/js/Pages/UseCases/data.js` contains the rendered page content and related links.

To publish a new use case, add the same slug to both registries, provide distinct problem-focused content, and link only to existing named routes or published use-case slugs. The detail route is flat at `/use-cases/{slug}` and automatically receives a canonical URL, Open Graph metadata, WebPage structured data, and sitemap inclusion. A slug that is absent from the PHP registry remains unpublished and returns 404.

Keep claims aligned with the linked service page and current plan limits. Use `services` entries in the page data to create contextual links rather than copying every available feature onto every page.
