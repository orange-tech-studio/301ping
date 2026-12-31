import { useEffect, useState } from "react"
import { Link, usePage } from "@inertiajs/react"
import axios from "axios"
import Header from "@/Components/Header"
import Footer from "@/Components/Footer"
import SeoHead from "@/Components/SeoHead"
import { formatDate } from "@/Utils/date"

function mediaUrl(value) {
    if (!value) return null

    const url = typeof value === "string" ? value : value.url || value.src

    if (!url) return null

    return url
}

function linkDetails(value, fallbackLabel = "Read more") {
    if (typeof value === "string") {
        return { label: fallbackLabel, url: value }
    }

    return {
        label: value?.label || value?.title || fallbackLabel,
        url: value?.url || value?.href || "#"
    }
}

function isExternalUrl(url) {
    return /^https?:\/\//i.test(url)
}

function ActionLink({ action, variant = "primary" }) {
    if (!action?.url) return null

    const external = isExternalUrl(action.url)

    return (
        <a
            href={action.url}
            target={external ? "_blank" : undefined}
            rel={external ? "noreferrer" : undefined}
            className={
                variant === "primary"
                    ? "block border border-ink bg-ink px-5 py-4 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-paper hover:text-ink focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                    : "mt-3 block border border-line px-5 py-4 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
            }
        >
            {action.label || "Learn more"}
            {external ? " ↗" : ""}
        </a>
    )
}

export default function Show() {
    const [update, setUpdate] = useState(null)
    const [error, setError] = useState(false)
    const { props, url } = usePage()
    const slug = url.split("/").pop()

    useEffect(() => {
        axios
            .get(route("service.product-updates.show", slug))
            .then(({ data }) => {
                setUpdate(data.update)
                axios
                    .post(route("service.product-updates.track", slug), { event: "opened", channel: "public" })
                    .catch(() => {})
            })
            .catch(() => setError(true))
    }, [slug])

    if (error)
        return (
            <>
                <Header isAuthenticated={!!props.auth?.user} user={props.auth?.user} />
                <main className="mx-auto max-w-grid px-6 py-24 text-muted">
                    This update could not be found.
                </main>
            </>
        )
    if (!update)
        return (
            <>
                <Header isAuthenticated={!!props.auth?.user} user={props.auth?.user} />
                <main className="mx-auto max-w-grid px-6 py-24 text-muted">Loading update...</main>
            </>
        )

    const screenshots = (update.screenshots || []).map(mediaUrl).filter(Boolean)
    const heroImage = mediaUrl(update.image)
    const videoUrl = mediaUrl(update.video)
    const relatedLinks = (update.related_links || [])
        .map((link) => linkDetails(link))
        .filter((link) => link.url && link.url !== "#")
    const channels = (update.channels || []).map((channel) => channel.replaceAll("_", " "))
    const targeting = update.targeting || {}
    const plans = Array.isArray(targeting.plans) ? targeting.plans : []
    const audience = targeting.authenticated_only
        ? "Authenticated users"
        : plans.length
          ? plans.join(", ")
          : targeting.min_links
            ? `${targeting.min_links}+ links`
            : "Everyone"

    return (
        <>
            <SeoHead
                title={update.seo_title || update.title}
                description={update.meta_description || update.summary}
                image={update.image}
                imageAlt={update.image_alt}
                type="article"
                article={{ publishedTime: update.date, modifiedTime: update.date, author: update.author }}
            />
            <Header isAuthenticated={!!props.auth?.user} user={props.auth?.user} />
            <main className="bg-paper font-grotesk text-ink">
                <article className="mx-auto max-w-grid px-6 pb-20 pt-16 md:px-10 md:pt-20 lg:px-16">
                    <Link
                        href={route("whats-new.public")}
                        className="inline-flex min-h-11 items-center font-mono text-[10px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                    >
                        ← Back to What&apos;s new
                    </Link>
                    <header className="mt-10 border-b border-line pb-10">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-accent-dark">
                            <span>{update.category.replaceAll("_", " ")}</span>
                            {update.service && (
                                <>
                                    <span className="text-line" aria-hidden="true">
                                        /
                                    </span>
                                    <span>{update.service}</span>
                                </>
                            )}
                            {update.priority > 0 && (
                                <span className="border border-accent/40 px-2 py-1 text-accent-dark">
                                    Featured update
                                </span>
                            )}
                        </div>
                        <h1 className="mt-5 max-w-5xl font-editorial text-5xl leading-[1.04] sm:text-7xl">
                            {update.title}
                        </h1>
                        <p className="mt-6 max-w-3xl text-xl leading-relaxed text-muted">{update.summary}</p>
                        <div className="mt-7 flex flex-wrap gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                            <time dateTime={update.date}>{formatDate(update.date_formatted)}</time>
                            <span aria-hidden="true">·</span>
                            <span>By {update.author}</span>
                        </div>
                    </header>

                    {heroImage && (
                        <figure className="mt-10 overflow-hidden border border-line bg-ink/5">
                            <img
                                src={heroImage}
                                alt={update.image_alt}
                                className="max-h-[34rem] w-full object-cover"
                            />
                        </figure>
                    )}

                    <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:items-start">
                        <div className="min-w-0 lg:col-span-8">
                            <div
                                className="blog-content max-w-none"
                                dangerouslySetInnerHTML={{ __html: update.html }}
                            />

                            {videoUrl && (
                                <section
                                    className="mt-12 border-t border-line pt-8"
                                    aria-labelledby="update-video"
                                >
                                    <h2
                                        id="update-video"
                                        className="font-mono text-[10px] uppercase tracking-[0.16em]"
                                    >
                                        Watch the walkthrough
                                    </h2>
                                    <video
                                        className="mt-4 aspect-video w-full border border-line bg-ink"
                                        src={videoUrl}
                                        controls
                                        preload="metadata"
                                    >
                                        Your browser does not support embedded video.
                                    </video>
                                </section>
                            )}

                            {screenshots.length > 0 && (
                                <section
                                    className="mt-12 border-t border-line pt-8"
                                    aria-labelledby="update-screenshots"
                                >
                                    <h2
                                        id="update-screenshots"
                                        className="font-mono text-[10px] uppercase tracking-[0.16em]"
                                    >
                                        See it in action
                                    </h2>
                                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                        {screenshots.map((screenshot, index) => (
                                            <figure
                                                key={`${screenshot}-${index}`}
                                                className="overflow-hidden border border-line"
                                            >
                                                <img
                                                    src={screenshot}
                                                    alt={`${update.title} screenshot ${index + 1}`}
                                                    loading="lazy"
                                                    className="aspect-[4/3] w-full object-cover"
                                                />
                                            </figure>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {relatedLinks.length > 0 && (
                                <section
                                    className="mt-12 border-t border-line pt-8"
                                    aria-labelledby="related-updates"
                                >
                                    <h2
                                        id="related-updates"
                                        className="font-mono text-[10px] uppercase tracking-[0.16em]"
                                    >
                                        Related resources
                                    </h2>
                                    <div className="mt-4 divide-y divide-line border-y border-line">
                                        {relatedLinks.map((link, index) => {
                                            const external = isExternalUrl(link.url)

                                            return (
                                                <a
                                                    key={`${link.url}-${index}`}
                                                    href={link.url}
                                                    target={external ? "_blank" : undefined}
                                                    rel={external ? "noreferrer" : undefined}
                                                    className="flex min-h-14 items-center justify-between gap-4 py-3 font-grotesk text-sm transition-colors hover:text-accent-dark focus:outline-none focus:ring-2 focus:ring-accent focus:ring-inset"
                                                >
                                                    <span className="min-w-0 break-words">{link.label}</span>
                                                    <span aria-hidden="true">{external ? "↗" : "→"}</span>
                                                </a>
                                            )
                                        })}
                                    </div>
                                </section>
                            )}
                        </div>

                        <aside className="space-y-8 lg:col-span-4">
                            {(update.primary_cta || update.secondary_cta) && (
                                <div className="border border-ink p-5">
                                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                                        Take the next step
                                    </p>
                                    <div className="mt-4">
                                        <ActionLink action={update.primary_cta} />
                                        <ActionLink action={update.secondary_cta} variant="secondary" />
                                    </div>
                                </div>
                            )}

                            <section className="border-t border-line pt-6" aria-labelledby="update-details">
                                <h2
                                    id="update-details"
                                    className="font-mono text-[10px] uppercase tracking-[0.16em]"
                                >
                                    Update details
                                </h2>
                                <dl className="mt-4 divide-y divide-line border-y border-line">
                                    <div className="flex items-start justify-between gap-4 py-3">
                                        <dt className="text-sm text-muted">Audience</dt>
                                        <dd className="text-right text-sm font-medium">{audience}</dd>
                                    </div>
                                    <div className="flex items-start justify-between gap-4 py-3">
                                        <dt className="text-sm text-muted">Published</dt>
                                        <dd className="text-right text-sm font-medium">
                                            {formatDate(update.date_formatted)}
                                        </dd>
                                    </div>
                                    {channels.length > 0 && (
                                        <div className="flex items-start justify-between gap-4 py-3">
                                            <dt className="text-sm text-muted">Available in</dt>
                                            <dd className="max-w-[12rem] text-right text-sm font-medium">
                                                {channels.join(" · ")}
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                            </section>
                        </aside>
                    </div>
                </article>
            </main>
            <Footer />
        </>
    )
}
