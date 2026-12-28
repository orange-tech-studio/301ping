import { Link, usePage } from "@inertiajs/react"
import { useEffect, useMemo, useState } from "react"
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
    const [activeHeading, setActiveHeading] = useState()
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

    useEffect(() => {
        setActiveHeading(headings[0]?.id)

        if (headings.length === 0) return undefined

        const observer = new IntersectionObserver(
            (entries) => {
                const visibleHeading = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]

                if (visibleHeading) setActiveHeading(visibleHeading.target.id)
            },
            { rootMargin: "-12% 0px -72% 0px", threshold: 0 }
        )

        headings.forEach(({ id }) => {
            const heading = document.getElementById(id)
            if (heading) observer.observe(heading)
        })

        return () => observer.disconnect()
    }, [headings])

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
                        <div className="mx-auto max-w-[1560px] px-6 pb-12 pt-16 md:px-10 md:pt-20 lg:px-16">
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

                    <div className="mx-auto max-w-[1560px] px-6 py-12 md:px-10 md:py-16 lg:px-16">
                        <div className="grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-12">
                            <aside className="lg:col-span-4">
                                <div className="lg:sticky lg:top-8">
                                    <section className="blog-sidebar-panel border border-line p-4">
                                        <div className="border-b border-line pb-3">
                                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent-dark">
                                                Details
                                            </p>
                                            <h2 className="mt-1 font-editorial text-2xl leading-none text-ink">
                                                Article info
                                            </h2>
                                        </div>
                                        <dl className="font-mono text-[11px] uppercase tracking-[0.16em]">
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
                                                <div
                                                    key={label}
                                                    className="border-b border-line py-4 last:border-b-0 last:pb-0"
                                                >
                                                    <dt className="text-muted">{label}</dt>
                                                    <dd className="mt-1 text-ink">{value}</dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </section>
                                    {headings.length > 0 && (
                                        <nav
                                            aria-labelledby="table-of-contents-heading"
                                            className="blog-sidebar-panel mt-8 border border-line p-4"
                                        >
                                            <div className="flex items-end justify-between gap-4 border-b border-line pb-3">
                                                <div>
                                                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent-dark">
                                                        Guide
                                                    </p>
                                                    <h2
                                                        id="table-of-contents-heading"
                                                        className="mt-1 font-editorial text-2xl leading-none text-ink"
                                                    >
                                                        On this page
                                                    </h2>
                                                </div>
                                                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                                                    {String(headings.length).padStart(2, "0")} sections
                                                </span>
                                            </div>
                                            <ol className="mt-4 space-y-1">
                                                {headings.map((heading) => (
                                                    <li key={heading.id} className="relative">
                                                        <a
                                                            href={`#${heading.id}`}
                                                            aria-current={
                                                                activeHeading === heading.id
                                                                    ? "location"
                                                                    : undefined
                                                            }
                                                            className={`group flex items-start gap-3 py-2 text-sm leading-snug transition-colors hover:text-accent-dark ${
                                                                heading.level === "h3"
                                                                    ? "pl-4"
                                                                    : heading.level === "h4"
                                                                      ? "pl-8 text-xs"
                                                                      : ""
                                                            } ${
                                                                activeHeading === heading.id
                                                                    ? "text-ink"
                                                                    : "text-muted"
                                                            }`}
                                                        >
                                                            <span
                                                                className={`mt-0.5 font-mono text-[10px] ${
                                                                    activeHeading === heading.id
                                                                        ? "text-accent-dark"
                                                                        : "text-muted"
                                                                }`}
                                                                aria-hidden="true"
                                                            >
                                                                {String(headings.indexOf(heading) + 1).padStart(
                                                                    2,
                                                                    "0"
                                                                )}
                                                            </span>
                                                            <span className="relative">
                                                                {heading.title}
                                                                <span
                                                                    className={`absolute -bottom-0.5 left-0 h-px bg-accent transition-all ${
                                                                        activeHeading === heading.id
                                                                            ? "w-full"
                                                                            : "w-0 group-hover:w-full"
                                                                    }`}
                                                                />
                                                            </span>
                                                        </a>
                                                    </li>
                                                ))}
                                            </ol>
                                        </nav>
                                    )}
                                    {post.tags.length > 0 && (
                                        <section className="blog-sidebar-panel mt-8 border border-line p-4">
                                            <div className="border-b border-line pb-3">
                                                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent-dark">
                                                    Explore
                                                </p>
                                                <h2 className="mt-1 font-editorial text-2xl leading-none text-ink">
                                                    Tags
                                                </h2>
                                            </div>
                                            <div className="mt-4 flex flex-wrap gap-2">
                                                {post.tags.map((tag) => (
                                                    <Link
                                                        key={tag}
                                                        href={`${route("blog.index")}?tag=${encodeURIComponent(tag)}`}
                                                        className="border border-line px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted transition-colors hover:border-ink hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                                    >
                                                        #{tag}
                                                    </Link>
                                                ))}
                                            </div>
                                        </section>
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
