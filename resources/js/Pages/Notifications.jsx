import { useEffect, useMemo, useState } from "react"
import axios from "axios"
import { format, formatDistanceToNow, parseISO } from "date-fns"
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout"
import SeoHead from "@/Components/SeoHead"

const hiddenDetails = new Set(["type", "title", "message", "url"])

function formatDetailKey(key) {
    return key.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function notificationMeta(type) {
    if (type === "login") {
        return {
            label: "Account security",
            icon: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0",
            tone: "bg-violet-100 text-violet-700"
        }
    }

    if (type === "unhealthy_hyperlink") {
        return {
            label: "Link health",
            icon: "M12 8v4m0 4h.01M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
            tone: "bg-accent/10 text-accent-dark"
        }
    }

    if (type === "visit_milestone") {
        return {
            label: "Link activity",
            icon: "M4 19V5m0 14h16M7 15l4-4 3 2 5-6",
            tone: "bg-emerald-100 text-emerald-700"
        }
    }

    return {
        label: "Account update",
        icon: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-14v5m0 4h.01",
        tone: "bg-sky-100 text-sky-700"
    }
}

function notificationDate(value) {
    if (!value) return ""

    try {
        return format(new Date(value), "MMM d, yyyy 'at' h:mm a")
    } catch {
        return ""
    }
}

function relativeTime(value) {
    if (!value) return ""

    try {
        return formatDistanceToNow(parseISO(value), { addSuffix: true })
    } catch {
        return ""
    }
}

function DetailValue({ value }) {
    if (value === null || value === undefined || value === "") {
        return <span className="text-muted">—</span>
    }

    if (typeof value === "object") {
        return (
            <div className="space-y-2">
                {Object.entries(value).map(([key, nestedValue]) => (
                    <div key={key} className="flex gap-3 text-sm">
                        <span className="shrink-0 text-muted">{formatDetailKey(key)}:</span>
                        <span className="min-w-0 break-words text-ink">{String(nestedValue || "—")}</span>
                    </div>
                ))}
            </div>
        )
    }

    const text = String(value)
    if (text.startsWith("http://") || text.startsWith("https://")) {
        return (
            <a
                href={text}
                target="_blank"
                rel="noreferrer"
                className="break-all text-ink underline decoration-accent underline-offset-4 hover:text-accent-dark"
            >
                {text}
            </a>
        )
    }

    return <span className="break-words text-ink">{text}</span>
}

function NotificationItem({ notification, onMarkAsRead }) {
    const meta = notificationMeta(notification.type)
    const details = Object.entries(notification.details ?? {}).filter(([key]) => !hiddenDetails.has(key))

    return (
        <article
            className={`relative overflow-hidden border transition-colors ${
                notification.read_at
                    ? "border-line bg-paper hover:border-ink/30"
                    : "border-accent/30 bg-accent/[0.035] shadow-sm shadow-accent/5"
            }`}
        >
            {!notification.read_at && (
                <span className="absolute inset-y-0 left-0 w-1 bg-accent" aria-hidden="true" />
            )}
            <div className="p-5 sm:p-6 md:p-7">
                <div className="flex items-start gap-4">
                    <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center ${meta.tone}`}
                        aria-hidden="true"
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
                            <path
                                d={meta.icon}
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </span>
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                                {meta.label}
                            </p>
                            {!notification.read_at && (
                                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent-dark">
                                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                                    New
                                </span>
                            )}
                        </div>
                        <h2 className="mt-2 font-editorial text-2xl leading-tight text-ink sm:text-3xl">
                            {notification.title}
                        </h2>
                        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                            {notificationDate(notification.created_at)} ·{" "}
                            {relativeTime(notification.created_at)}
                        </p>
                    </div>
                    {!notification.read_at && (
                        <button
                            type="button"
                            onClick={() => onMarkAsRead(notification)}
                            className="hidden shrink-0 border border-line px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted transition-colors hover:border-ink hover:text-ink sm:block"
                        >
                            Mark read
                        </button>
                    )}
                </div>

                <p className="mt-6 max-w-3xl text-sm leading-7 text-muted">{notification.message}</p>

                {details.length > 0 && (
                    <div className="mt-6 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2">
                        {details.map(([key, value]) => (
                            <div key={key} className="min-w-0 bg-paper px-4 py-3.5">
                                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                                    {formatDetailKey(key)}
                                </p>
                                <div className="mt-1.5 text-sm leading-6">
                                    <DetailValue value={value} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-3">
                    {notification.url && (
                        <a
                            href={notification.url}
                            onClick={() => onMarkAsRead(notification)}
                            className="inline-flex items-center gap-2 bg-ink px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-accent-dark"
                        >
                            Open related item
                            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                <path
                                    d="M4 10h11m-4-4 4 4-4 4"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </a>
                    )}
                    {!notification.read_at && (
                        <button
                            type="button"
                            onClick={() => onMarkAsRead(notification)}
                            className="border border-line px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition-colors hover:border-ink hover:text-ink sm:hidden"
                        >
                            Mark as read
                        </button>
                    )}
                </div>
            </div>
        </article>
    )
}

export default function Notifications({ auth }) {
    const [notificationData, setNotificationData] = useState(null)
    const [filter, setFilter] = useState("all")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const loadNotifications = (page = 1) => {
        setLoading(true)
        axios
            .get(route("service.notifications.index"), { params: { page, per_page: 15 } })
            .then(({ data }) => {
                setNotificationData(data)
                setError("")
            })
            .catch(() => setError("Notifications could not be loaded. Please refresh the page."))
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        loadNotifications()
    }, [])

    const markAsRead = (notification) => {
        if (notification.read_at) return

        setNotificationData((current) => ({
            ...current,
            unread_count: Math.max(0, (current?.unread_count ?? 1) - 1),
            notifications: {
                ...current.notifications,
                data: current.notifications.data.map((item) =>
                    item.id === notification.id ? { ...item, read_at: new Date().toISOString() } : item
                )
            }
        }))
        axios.patch(route("service.notifications.read", notification.id)).catch(() => loadNotifications())
    }

    const markAllAsRead = () => {
        setNotificationData((current) => ({
            ...current,
            unread_count: 0,
            notifications: {
                ...current.notifications,
                data: current.notifications.data.map((notification) => ({
                    ...notification,
                    read_at: notification.read_at || new Date().toISOString()
                }))
            }
        }))
        axios.post(route("service.notifications.read-all")).catch(() => loadNotifications())
    }

    const paginator = notificationData?.notifications
    const notifications = paginator?.data ?? []
    const visibleNotifications = useMemo(
        () =>
            filter === "unread" ? notifications.filter((notification) => !notification.read_at) : notifications,
        [filter, notifications]
    )
    const unreadCount = notificationData?.unread_count ?? 0

    return (
        <AuthenticatedLayout user={auth.user}>
            <SeoHead title="Notifications" description="Review your 301 Ping account notifications." noindex />
            <main className="bg-paper font-grotesk text-ink">
                <section className="border-b border-line bg-paper">
                    <div className="mx-auto max-w-grid px-6 py-12 md:px-10 lg:px-16 md:py-16">
                        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                            <div className="max-w-2xl">
                                <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                    Account inbox
                                </p>
                                <h1 className="font-editorial text-5xl leading-none sm:text-6xl">
                                    Stay in the loop.
                                </h1>
                                <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
                                    Security updates, link health alerts, and meaningful activity from your 301
                                    Ping workspace.
                                </p>
                            </div>
                            <div className="grid grid-cols-2 border border-line bg-paper sm:min-w-[19rem]">
                                <div className="border-r border-line px-5 py-4">
                                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                        Unread
                                    </p>
                                    <p className="mt-2 font-editorial text-4xl text-ink">{unreadCount}</p>
                                </div>
                                <div className="px-5 py-4">
                                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                        Total
                                    </p>
                                    <p className="mt-2 font-editorial text-4xl text-ink">
                                        {paginator?.total ?? "—"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="mx-auto max-w-5xl px-6 py-8 md:px-10 lg:px-16 md:py-12">
                    <div className="mb-6 flex flex-col gap-4 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
                        <div
                            className="flex items-center gap-1 border border-line p-1"
                            role="tablist"
                            aria-label="Notification filter"
                        >
                            {[
                                { key: "all", label: "All activity" },
                                { key: "unread", label: `Unread${unreadCount ? ` · ${unreadCount}` : ""}` }
                            ].map((item) => (
                                <button
                                    key={item.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={filter === item.key}
                                    onClick={() => setFilter(item.key)}
                                    className={`px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                                        filter === item.key ? "bg-ink text-paper" : "text-muted hover:text-ink"
                                    }`}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                        {unreadCount > 0 && (
                            <button
                                type="button"
                                onClick={markAllAsRead}
                                className="self-start font-mono text-[10px] uppercase tracking-[0.14em] text-accent-dark hover:text-ink sm:self-auto"
                            >
                                Mark all as read
                            </button>
                        )}
                    </div>

                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map((item) => (
                                <div key={item} className="animate-pulse border border-line p-7">
                                    <div className="flex gap-4">
                                        <div className="h-11 w-11 bg-ink/10" />
                                        <div className="flex-1 space-y-3">
                                            <div className="h-2 w-28 bg-ink/10" />
                                            <div className="h-6 w-2/3 bg-ink/10" />
                                            <div className="h-3 w-36 bg-ink/10" />
                                        </div>
                                    </div>
                                    <div className="mt-7 h-4 w-full bg-ink/10" />
                                    <div className="mt-3 h-4 w-4/5 bg-ink/10" />
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="border border-accent/30 bg-accent/5 px-6 py-8 text-sm text-accent-dark">
                            {error}
                        </div>
                    ) : visibleNotifications.length === 0 ? (
                        <div className="border border-line px-6 py-16 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center bg-emerald-100 text-emerald-700">
                                <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path
                                        d="m5 12 4 4L19 6"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </div>
                            <p className="mt-5 font-editorial text-3xl">
                                {filter === "unread" ? "No unread notifications." : "You’re all caught up."}
                            </p>
                            <p className="mt-3 text-sm text-muted">
                                {filter === "unread"
                                    ? "Everything important has been seen."
                                    : "New account and link activity will appear here."}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {visibleNotifications.map((notification) => (
                                <NotificationItem
                                    key={notification.id}
                                    notification={notification}
                                    onMarkAsRead={markAsRead}
                                />
                            ))}
                        </div>
                    )}

                    {paginator && paginator.last_page > 1 && (
                        <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
                            <button
                                type="button"
                                disabled={!paginator.prev_page_url}
                                onClick={() => loadNotifications(paginator.current_page - 1)}
                                className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink disabled:text-muted"
                            >
                                Previous
                            </button>
                            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                Page {paginator.current_page} / {paginator.last_page}
                            </span>
                            <button
                                type="button"
                                disabled={!paginator.next_page_url}
                                onClick={() => loadNotifications(paginator.current_page + 1)}
                                className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink disabled:text-muted"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </section>
            </main>
        </AuthenticatedLayout>
    )
}
