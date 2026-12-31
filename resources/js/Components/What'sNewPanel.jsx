import { useEffect, useRef, useState } from "react"
import { Link } from "@inertiajs/react"
import axios from "axios"
import { formatDistanceToNow, parseISO } from "date-fns"

const storageKey = "301ping.product-updates.read"

function dateLabel(value) {
    try {
        return formatDistanceToNow(parseISO(value), { addSuffix: true })
    } catch {
        return ""
    }
}

export default function WhatsNewPanel() {
    const [open, setOpen] = useState(false)
    const [updates, setUpdates] = useState([])
    const [loading, setLoading] = useState(false)
    const [read, setRead] = useState(() => JSON.parse(localStorage.getItem(storageKey) || "[]"))
    const ref = useRef(null)

    const load = () => {
        setLoading(true)
        axios
            .get(route("service.product-updates.index"), { params: { channel: "in_app" } })
            .then(({ data }) => setUpdates(data.updates || []))
            .catch(() => setUpdates([]))
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        load()
        const outside = (event) => {
            if (!ref.current?.contains(event.target)) setOpen(false)
        }
        document.addEventListener("mousedown", outside)
        return () => document.removeEventListener("mousedown", outside)
    }, [])

    const markRead = (slug) => {
        const next = [...new Set([...read, slug])]
        setRead(next)
        localStorage.setItem(storageKey, JSON.stringify(next))
        axios
            .post(route("service.product-updates.track", slug), { event: "read", channel: "in_app" })
            .catch(() => {})
    }
    const unread = updates.filter((update) => !read.includes(update.slug)).length

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                className="relative inline-flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-accent-dark"
                onClick={() => {
                    setOpen((value) => !value)
                    if (!updates.length) load()
                }}
                aria-label={unread ? `What's new, ${unread} unread` : "What's new"}
                aria-expanded={open}
            >
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M12 3v18M3 12h18M5 5l14 14M19 5 5 19" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                {unread > 0 && <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-accent" />}
            </button>
            {open && (
                <aside className="absolute right-0 top-full z-50 mt-2 w-[min(25rem,calc(100vw-2rem))] border border-line bg-paper shadow-xl shadow-ink/10">
                    <div className="flex items-center justify-between border-b border-line px-4 py-4">
                        <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent-dark">
                                Product journal
                            </p>
                            <h2 className="mt-1 font-editorial text-2xl text-ink">What&apos;s new</h2>
                        </div>
                        <Link
                            href={route("whats-new.public")}
                            onClick={() => setOpen(false)}
                            className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted hover:text-ink"
                        >
                            View all
                        </Link>
                    </div>
                    {loading ? (
                        <p className="px-4 py-10 text-center text-sm text-muted">Loading updates...</p>
                    ) : updates.length === 0 ? (
                        <p className="px-4 py-10 text-center text-sm text-muted">
                            No updates are available yet.
                        </p>
                    ) : (
                        <div>
                            {updates.slice(0, 5).map((update) => (
                                <Link
                                    key={update.slug}
                                    href={route("whats-new.show", update.slug)}
                                    onClick={() => markRead(update.slug)}
                                    className={`block border-b border-line px-4 py-4 hover:bg-ink/5 ${read.includes(update.slug) ? "" : "bg-accent/5"}`}
                                >
                                    <div className="flex gap-3">
                                        <span
                                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${read.includes(update.slug) ? "bg-line" : "bg-accent"}`}
                                        />
                                        <div>
                                            <p className="font-grotesk text-sm font-semibold text-ink">
                                                {update.title}
                                            </p>
                                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                                                {update.summary}
                                            </p>
                                            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                                                {dateLabel(update.date)}
                                            </p>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </aside>
            )}
        </div>
    )
}
