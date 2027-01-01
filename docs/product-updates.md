# Product updates

Product updates are Markdown files in `content/updates`, matching the existing blog content workflow.

## Creating an update

Create one Markdown file per update. The file supports drafts, scheduled dates, published and archived states, summaries, Markdown descriptions, categories, services, CTAs, channels, targeting, and SEO metadata.

The file format is standard front matter followed by Markdown:

```md
---
title: "A clear update title"
slug: clear-update-title
summary: "A concise explanation of what changed."
category: new_feature
service: QR codes
status: published
date: 2027-01-15
channels:
    - public
    - in_app
primary_cta:
    label: Try it
    url: https://301p.ing/services/qr-code-logo
targeting:
    plans:
        - Redirect
---

Explain the benefit and how to use the feature.
```

Supported channels are `public`, `in_app`, `contextual`, `spotlight`, and `email`. Targeting currently supports `authenticated_only`, `plans`, and `min_links`. Dates control scheduled publication; unpublished and archived files are excluded from public responses and the sitemap.

## Tracking and persistence

The system uses the existing application logger for interaction events and browser storage for read and dismissal state. No product-update tables or migrations are required. This keeps content deployable with the repository, but read state is device-local and durable cross-device analytics, email campaigns, and adoption attribution require a later persistence layer.
