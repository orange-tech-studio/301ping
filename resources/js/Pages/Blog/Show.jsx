import { Link, usePage } from "@inertiajs/react"
import { useMemo, useState } from "react"
import Header from "@/Components/Header.jsx"
import Footer from "@/Components/Footer.jsx"
import SeoHead from "@/Components/SeoHead"
import Reveal from "@/Components/Home/Reveal"
import ArrowIcon from "@/Components/Home/ArrowIcon"
import CopyLinkButton from "@/Components/CopyLinkButton"
import { formatDate } from "@/Utils/date"

export default function Show({ post }) {
    const [fontSize, setFontSize] = useState("default")
    const [readingTheme, setReadingTheme] = useState("light")
    const [wideLayout, setWideLayout] = useState(false)
    const { props } = usePage()
    const user = props.auth?.user
    const siteUrl = (props.siteUrl || "").replace(/\/+$/, "")
    const url = `${siteUrl}/blog/${post.slug}`
    const image = post.image || `${siteUrl}/android-chrome-512x512.png`
    const { contentHtml, headings } = useMemo(() => {
        if (typeof window === "undefined") {
            return { contentHtml: post.html, headings: [] }
        }

        const document = new DOMParser().parseFromString(post.html, "text/html")
        const usedIds = new Set()
        const headings = Array.from(document.querySelectorAll("h2, h3, h4")).map((heading) => {
            const baseId =
                heading.textContent
                    ?.toLocaleLowerCase()
                    .trim()
                    .replace(/[^\p{L}\p{N}]+/gu, "-")
                    .replace(/^-+|-+$/g, "") || "section"
            let id = baseId
            let suffix = 2

            while (usedIds.has(id)) {
                id = `${baseId}-${suffix}`
                suffix += 1
            }

            usedIds.add(id)
            heading.id = id

            return { id, level: heading.tagName.toLocaleLowerCase(), title: (heading.textContent || "").trim() }
        })

        return { contentHtml: document.body.innerHTML, headings }
    }, [post.html])

    const readingThemeClass = {
        light: "",
        dark: "blog-reading-dark"
    }[readingTheme]
    const readingSurfaceClass = {
        light: "bg-paper/95",
        dark: "bg-[#171717]/95"
    }[readingTheme]
    const fontSizeClass = {
        small: "blog-reading-small",
        default: "",
        large: "blog-reading-large"
    }[fontSize]

    const structuredData = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BlogPosting",
                "@id": `${url}#article`,
                mainEntityOfPage: { "@type": "WebPage", "@id": url },
                headline: post.title,
                description: post.description,
                image: [image],
                datePublished: post.date,
                dateModified: post.updated,
                keywords: post.tags.join(", "),
                author: { "@type": "Person", name: post.author },
                publisher: {
                    "@type": "Organization",
                    name: "301 Ping",
                    logo: { "@type": "ImageObject", url: `${siteUrl}/android-chrome-512x512.png` }
                }
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
                    { "@type": "ListItem", position: 2, name: "Blog", item: `${siteUrl}/blog` },
                    { "@type": "ListItem", position: 3, name: post.title, item: url }
                ]
            }
        ]
    }

    return (
        <>
            <SeoHead
                title={post.title}
                description={post.description}
                image={image}
                imageAlt={post.image_alt}
                type="article"
                article={{
                    publishedTime: post.date,
                    modifiedTime: post.updated,
                    author: post.author,
                    tags: post.tags
                }}
                structuredData={structuredData}
            />
            <Header isAuthenticated={!!user} user={user} />

            <main
                className={`blog-reading-page ${readingTheme === "light" ? "bg-paper" : ""} font-grotesk text-ink ${readingThemeClass}`}
            >
                <article>
                    <header className="border-b border-line">
                        <div className="mx-auto max-w-grid px-6 pb-12 pt-16 md:px-10 md:pt-20 lg:px-16">
                            <Reveal className="mb-8 flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-muted md:mb-12">
                                <Link
                                    href={route("blog.index")}
                                    className="transition-colors hover:text-accent-dark"
                                >
                                    ← 01 / Blog
                                </Link>
                                <span className="hidden sm:inline">301 ping / Article</span>
                            </Reveal>
                            <Reveal
                                as="h1"
                                className="max-w-5xl font-editorial text-5xl leading-[1.05] sm:text-6xl lg:text-7xl"
                            >
                                {post.title}
                            </Reveal>
                            <Reveal delay={80} className="mt-6 max-w-2xl text-lg text-muted">
                                {post.description}
                            </Reveal>
                        </div>
                    </header>

                    <div className="mx-auto max-w-grid px-6 py-12 md:px-10 md:py-16 lg:px-16">
                        <div className="grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-12">
                            <aside className="lg:col-span-3">
                                <div className="lg:sticky lg:top-8">
                                    <dl className="border-t border-ink font-mono text-[11px] uppercase tracking-[0.16em]">
                                        {[
                                            ["Author", post.author],
                                            [
                                                "Published",
                                                <time key="d" dateTime={post.date}>
                                                    {formatDate(post.date_formatted)}
                                                </time>
                                            ],
                                            ["Reading time", `${post.reading_time} min`]
                                        ].map(([label, value]) => (
                                            <div key={label} className="border-b border-line py-4">
                                                <dt className="text-muted">{label}</dt>
                                                <dd className="mt-1 text-ink">{value}</dd>
                                            </div>
                                        ))}
                                        {post.tags.length > 0 && (
                                            <div className="border-b border-line py-4">
                                                <dt className="text-muted">Tags</dt>
                                                <dd className="mt-2 flex flex-wrap gap-2">
                                                    {post.tags.map((tag) => (
                                                        <span
                                                            key={tag}
                                                            className="border border-line px-2 py-1 normal-case tracking-normal"
                                                        >
                                                            #{tag}
                                                        </span>
                                                    ))}
                                                </dd>
                                            </div>
                                        )}
                                    </dl>
                                    {headings.length > 0 && (
                                        <nav
                                            aria-labelledby="table-of-contents-heading"
                                            className="mt-8 border-t border-ink pt-5"
                                        >
                                            <h2
                                                id="table-of-contents-heading"
                                                className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted"
                                            >
                                                On this page
                                            </h2>
                                            <ol className="mt-3 space-y-2 border-l border-line pl-3">
                                                {headings.map((heading) => (
                                                    <li key={heading.id}>
                                                        <a
                                                            href={`#${heading.id}`}
                                                            className={`block text-sm leading-snug text-muted transition-colors hover:text-accent-dark ${
                                                                heading.level === "h4" ? "pl-3 text-xs" : ""
                                                            }`}
                                                        >
                                                            {heading.title}
                                                        </a>
                                                    </li>
                                                ))}
                                            </ol>
                                        </nav>
                                    )}
                                </div>
                            </aside>

                            <div className="lg:col-span-8 lg:col-start-5">
                                <div
                                    className={`fixed bottom-4 left-1/2 z-30 flex w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 flex-wrap items-center justify-center gap-2 border border-line ${readingSurfaceClass} px-3 py-3 shadow-[0_8px_30px_rgb(17_17_17_/_12%)] backdrop-blur sm:bottom-6`}
                                    aria-label="Reading tools"
                                >
                                    <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                        Read
                                    </span>
                                    <div
                                        className="flex items-center border border-line"
                                        aria-label="Font size"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setFontSize("small")}
                                            aria-label="Use smaller text"
                                            aria-pressed={fontSize === "small"}
                                            className="h-10 min-w-10 px-2 font-mono text-sm transition-colors hover:bg-ink hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                        >
                                            A−
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFontSize("default")}
                                            aria-label="Use default text size"
                                            aria-pressed={fontSize === "default"}
                                            className="h-10 min-w-10 border-x border-line px-2 font-mono text-base transition-colors hover:bg-ink hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                        >
                                            A
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFontSize("large")}
                                            aria-label="Use larger text"
                                            aria-pressed={fontSize === "large"}
                                            className="h-10 min-w-10 px-2 font-mono text-lg transition-colors hover:bg-ink hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                        >
                                            A+
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setReadingTheme(readingTheme === "dark" ? "light" : "dark")
                                        }
                                        aria-label={`Switch to ${readingTheme === "dark" ? "light" : "dark"} mode`}
                                        className="inline-flex h-10 items-center gap-2 border border-line px-3 text-sm font-semibold transition-colors hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                    >
                                        <span aria-hidden="true">{readingTheme === "dark" ? "☼" : "◐"}</span>
                                        <span className="hidden sm:inline">
                                            {readingTheme === "dark" ? "Light mode" : "Dark mode"}
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setWideLayout(!wideLayout)}
                                        aria-label={`${wideLayout ? "Use comfortable" : "Use wider"} reading width`}
                                        aria-pressed={wideLayout}
                                        className="hidden h-10 items-center border border-line px-3 text-sm font-semibold transition-colors hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:inline-flex"
                                    >
                                        {wideLayout ? "Comfortable width" : "Wider width"}
                                    </button>
                                    <div className="ml-auto">
                                        <CopyLinkButton url={url} primary />
                                    </div>
                                </div>
                                {post.image && (
                                    <img
                                        src={post.image}
                                        alt={post.image_alt}
                                        width="1200"
                                        height="630"
                                        className="mb-10 aspect-[1200/630] w-full border border-line object-cover"
                                    />
                                )}
                                {post.video && (
                                    <video
                                        controls
                                        preload="metadata"
                                        className="mb-10 aspect-video w-full border border-line bg-ink"
                                        aria-label={`${post.title} video`}
                                    >
                                        <source src={post.video} type="video/mp4" />
                                        Your browser does not support the video tag.
                                    </video>
                                )}
                                <div
                                    className={`blog-content ${fontSizeClass} ${wideLayout ? "max-w-4xl" : "max-w-3xl"}`}
                                    dangerouslySetInnerHTML={{ __html: contentHtml }}
                                />
                                <div className="mt-14 border-t border-ink pt-6">
                                    <Link
                                        href={route("blog.index")}
                                        className="group inline-flex items-center gap-2 font-grotesk text-sm font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:text-accent-dark"
                                    >
                                        <ArrowIcon className="h-4 w-4 -scale-x-100" />
                                        All articles
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </article>
            </main>

            <Footer />
        </>
    )
}
