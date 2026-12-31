import { useEffect, useMemo, useState } from "react"
import axios from "axios"
import { format, formatDistanceToNow, isThisMonth, isThisWeek, isToday, isYesterday, parseISO } from "date-fns"
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout"
import SeoHead from "@/Components/SeoHead"

const categoryLabels = {
    account_security: "Account & security",
    link_health: "Link health",
    links: "Links"
}

const severityStyles = {
    critical: "bg-red-100 text-red-700",
    warning: "bg-amber-100 text-amber-700",
    success: "bg-green-100 text-green-700",
    information: "bg-sky-100 text-sky-700"
}

const iconPaths = {
    critical: "M12 8v4m0 4h.01M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
    success: "m5 12 4 4L19 6",
    account_security: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0",
    links: "M4 19V5m0 14h16M7 15l4-4 3 2 5-6",
    default: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-14v5m0 4h.01"
}

function iconFor(notification) {
    return iconPaths[notification.category] || iconPaths[notification.severity] || iconPaths.default
}

function dateLabel(value) {
    const date = parseISO(value)

    if (isToday(date)) return "Today"
    if (isYesterday(date)) return "Yesterday"
    if (isThisWeek(date, { weekStartsOn: 1 })) return "Earlier this week"
    if (isThisMonth(date)) return "Earlier this month"
    return "Older"
}

function timestamp(value) {
    const date = parseISO(value)

    return {
        relative: formatDistanceToNow(date, { addSuffix: true }),
        exact: format(date, "PPpp")
    }
}

function metadataEntries(notification) {
    const metadata = notification.metadata ?? {}

    return Object.entries(metadata).filter(
        ([key, value]) =>
            value !== null &&
            value !== undefined &&
            value !== "" &&
            ![
                "login_details",
                "health",
                "short_url",
                "shot_slug",
                "visits",
                "next_milestone",
                "destination"
            ].includes(key)
    )
}

function loginDetailsEntries(notification) {
    const loginDetails = notification.metadata?.login_details ?? {}
    const fields = [
        ["logged_in_at", "Date"],
        ["ip", "IP address"],
        ["location", "Location"],
        ["browser", "Browser"],
        ["device", "Device"],
        ["operating_system", "Operating system"],
        ["authentication_method", "Sign-in method"]
    ]

    return fields
        .map(([key, label]) => [label, loginDetails[key]])
        .filter(([, value]) => value !== null && value !== undefined && value !== "")
}

function visitMilestoneEntries(notification) {
    const metadata = notification.metadata ?? {}
    const fields = [
        ["short_url", "Short link"],
        ["destination", "Destination"],
        ["visits", "Visits"],
        ["next_milestone", "Next milestone"]
    ]

    return fields
        .map(([key, label]) => [label, metadata[key]])
        .filter(([, value]) => value !== null && value !== undefined && value !== "")
}

function labelFor(key) {
    return key.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function NotificationItem({ notification, onRead, onUnread }) {
    const [menuOpen, setMenuOpen] = useState(false)
    const time = timestamp(notification.created_at)
    const isUnread = !notification.read_at
    const category = categoryLabels[notification.category] || "Account update"
    const metadata = metadataEntries(notification)
    const loginDetails = loginDetailsEntries(notification)
    const visitMilestoneDetails = visitMilestoneEntries(notification)

    return (
        <article
            className={`relative border transition-colors ${
                isUnread ? "border-accent/30 bg-accent/[0.035]" : "border-line bg-paper"
            }`}
            aria-label={notification.title}
        >
            {isUnread && <span className="absolute inset-y-0 left-0 w-1 bg-accent" aria-hidden="true" />}
            <div className="p-5 sm:p-6">
                <div className="flex items-start gap-4">
                    <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center ${
                            severityStyles[notification.severity] || severityStyles.information
                        }`}
                        aria-hidden="true"
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
                            <path
                                d={iconFor(notification)}
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </span>

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                {category}
                            </span>
                            {notification.requires_action && !notification.resolved_at && (
                                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent-dark">
                                    Action required
                                </span>
                            )}
                        </div>
                        <h2 className="mt-2 text-lg font-semibold leading-snug text-ink">
                            {notification.title}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-muted">{notification.description}</p>

                        {(loginDetails.length > 0 || visitMilestoneDetails.length > 0) && (
                            <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-2">
                                {[...loginDetails, ...visitMilestoneDetails].map(([label, value]) => (
                                    <div key={label} className="min-w-0">
                                        <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                                            {label}
                                        </dt>
                                        <dd className="mt-1 break-words text-sm text-ink">
                                            {typeof value === "string" && value.startsWith("http") ? (
                                                <a
                                                    href={value}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="underline decoration-accent underline-offset-4 hover:text-accent-dark"
                                                >
                                                    {value}
                                                </a>
                                            ) : (
                                                String(value)
                                            )}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        )}

                        {metadata.length > 0 && (
                            <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-2">
                                {metadata.slice(0, 4).map(([key, value]) => (
                                    <div key={key} className="min-w-0">
                                        <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                                            {labelFor(key)}
                                        </dt>
                                        <dd className="mt-1 break-words text-sm text-ink">
                                            {typeof value === "string" && value.startsWith("http") ? (
                                                <a
                                                    href={value}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="underline decoration-accent underline-offset-4 hover:text-accent-dark"
                                                >
                                                    {value}
                                                </a>
                                            ) : (
                                                String(value)
                                            )}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        )}

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            {notification.actions?.map((action) => (
                                <a
                                    key={`${notification.id}-${action.type}`}
                                    href={action.url || notification.url || "#"}
                                    onClick={() => onRead(notification)}
                                    className={
                                        action.variant === "primary"
                                            ? "inline-flex min-h-11 items-center bg-ink px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper transition-colors hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                                            : "inline-flex min-h-11 items-center border border-line px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                                    }
                                >
                                    {action.label}
                                </a>
                            ))}
                        </div>
                    </div>

                    <div className="relative shrink-0">
                        <button
                            type="button"
                            onClick={() => setMenuOpen((open) => !open)}
                            className="flex h-10 w-10 items-center justify-center text-muted transition-colors hover:text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                            aria-label={`Manage notification: ${notification.title}`}
                            aria-expanded={menuOpen}
                        >
                            <span aria-hidden="true">•••</span>
                        </button>
                        {menuOpen && (
                            <div className="absolute right-0 top-10 z-10 w-40 border border-line bg-paper py-1 shadow-lg shadow-ink/10">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMenuOpen(false)
                                        isUnread ? onRead(notification) : onUnread(notification)
                                    }}
                                    className="block min-h-11 w-full px-3 py-2 text-left text-sm text-ink hover:bg-ink/5"
                                >
                                    {isUnread ? "Mark as read" : "Mark as unread"}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <time
                    dateTime={notification.created_at}
                    title={time.exact}
                    className="mt-4 block pl-14 text-xs text-muted sm:pl-14"
                >
                    {time.relative}
                    {isUnread && (
                        <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />
                    )}
                </time>
            </div>
        </article>
    )
}

export default function Notifications({ auth }) {
    const [data, setData] = useState(null)
    const [filter, setFilter] = useState("all")
    const [category, setCategory] = useState("")
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const loadNotifications = (nextPage = page) => {
        setLoading(true)
        const params = { page: nextPage, per_page: 15 }

        if (filter === "unread") params.unread = true
        if (filter === "action_required") params.action_required = true
        if (category) params.category = category

        axios
            .get(route("service.notifications.index"), { params })
            .then(({ data: response }) => {
                setData(response)
                setPage(nextPage)
                setError("")
            })
            .catch(() => setError("Notifications could not be loaded."))
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        loadNotifications(1)
    }, [filter, category])

    const updateReadState = (notification, readAt) => {
        setData((current) => {
            if (!current) return current

            return {
                ...current,
                unread_count: Math.max(0, current.unread_count + (readAt ? -1 : 1)),
                notifications: {
                    ...current.notifications,
                    data: current.notifications.data.map((item) =>
                        item.id === notification.id ? { ...item, read_at: readAt } : item
                    )
                }
            }
        })
    }

    const markAsRead = (notification) => {
        if (notification.read_at) return
        updateReadState(notification, new Date().toISOString())
        axios.patch(route("service.notifications.read", notification.id)).catch(() => loadNotifications())
    }

    const markAsUnread = (notification) => {
        if (!notification.read_at) return
        updateReadState(notification, null)
        axios.patch(route("service.notifications.unread", notification.id)).catch(() => loadNotifications())
    }

    const markAllAsRead = () => {
        axios
            .post(route("service.notifications.read-all"))
            .then(() => setData((current) => current && { ...current, unread_count: 0 }))
            .then(() => loadNotifications(1))
            .catch(() => setError("Notifications could not be updated."))
    }

    const groups = useMemo(() => {
        const grouped = {}

        for (const notification of data?.notifications?.data ?? []) {
            const label = dateLabel(notification.created_at)
            grouped[label] ??= []
            grouped[label].push(notification)
        }

        return grouped
    }, [data])

    const categories = data?.categories ?? []
    const unreadCount = data?.unread_count ?? 0
    const emptyTitle =
        filter === "unread"
            ? "All notifications are read."
            : filter === "action_required"
              ? "Nothing needs your attention."
              : category
                ? "No matching notifications."
                : "You're all caught up."

    return (
        <AuthenticatedLayout user={auth.user}>
            <SeoHead
                title="Notifications"
                description="Stay informed about your links, account, and activity across 301 Ping."
                noindex
            />
            <main className="bg-paper font-grotesk text-ink">
                <section className="border-b border-line">
                    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10 md:py-14">
                        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                                    Account inbox
                                </p>
                                <h1 className="mt-3 font-editorial text-5xl leading-none">Notifications</h1>
                                <p className="mt-4 max-w-xl text-sm leading-6 text-muted">
                                    Stay informed about your links, account, and activity across 301 Ping.
                                </p>
                            </div>
                            {unreadCount > 0 && (
                                <button
                                    type="button"
                                    onClick={markAllAsRead}
                                    className="min-h-11 self-start border border-line px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 sm:self-auto"
                                >
                                    Mark all as read ({unreadCount})
                                </button>
                            )}
                        </div>
                    </div>
                </section>

                <section className="mx-auto max-w-5xl px-6 py-8 md:px-10">
                    <div className="flex flex-col gap-3 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Notification filters">
                            {[
                                ["all", "All"],
                                ["unread", "Unread"],
                                ["action_required", "Action required"]
                            ].map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    role="tab"
                                    aria-selected={filter === key}
                                    onClick={() => setFilter(key)}
                                    className={`min-h-11 px-3 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                                        filter === key ? "bg-ink text-paper" : "text-muted hover:text-ink"
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        {categories.length > 0 && (
                            <label className="flex items-center gap-2 text-sm text-muted">
                                <span className="sr-only">Filter by category</span>
                                <select
                                    value={category}
                                    onChange={(event) => setCategory(event.target.value)}
                                    className="min-h-11 border-line bg-paper text-sm text-ink focus:border-accent focus:ring-accent"
                                >
                                    <option value="">All categories</option>
                                    {categories.map((value) => (
                                        <option key={value} value={value}>
                                            {categoryLabels[value] || labelFor(value)}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        )}
                    </div>

                    {loading ? (
                        <div className="mt-6 space-y-4" aria-label="Loading notifications">
                            {[1, 2, 3].map((item) => (
                                <div key={item} className="animate-pulse border border-line p-6">
                                    <div className="flex gap-4">
                                        <div className="h-10 w-10 bg-ink/10" />
                                        <div className="flex-1 space-y-3">
                                            <div className="h-3 w-32 bg-ink/10" />
                                            <div className="h-5 w-2/3 bg-ink/10" />
                                            <div className="h-3 w-full bg-ink/10" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="mt-6 border border-accent/30 bg-accent/5 px-6 py-8 text-sm text-accent-dark">
                            <p>{error}</p>
                            <button
                                type="button"
                                onClick={() => loadNotifications(1)}
                                className="mt-4 underline underline-offset-4"
                            >
                                Try again
                            </button>
                        </div>
                    ) : Object.keys(groups).length === 0 ? (
                        <div className="mt-6 border border-line px-6 py-16 text-center">
                            <p className="font-editorial text-3xl">{emptyTitle}</p>
                            <p className="mt-3 text-sm text-muted">
                                {category
                                    ? "Reset the category filter to see more activity."
                                    : "Important updates about your links and account will appear here."}
                            </p>
                            {category && (
                                <button
                                    type="button"
                                    onClick={() => setCategory("")}
                                    className="mt-5 text-sm text-accent-dark underline underline-offset-4"
                                >
                                    Reset filters
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="mt-6 space-y-8">
                            {Object.entries(groups).map(([label, notifications]) => (
                                <section key={label} aria-labelledby={`notifications-${label}`}>
                                    <h2
                                        id={`notifications-${label}`}
                                        className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted"
                                    >
                                        {label}
                                    </h2>
                                    <div className="space-y-3">
                                        {notifications.map((notification) => (
                                            <NotificationItem
                                                key={notification.id}
                                                notification={notification}
                                                onRead={markAsRead}
                                                onUnread={markAsUnread}
                                            />
                                        ))}
                                    </div>
                                </section>
                            ))}
                        </div>
                    )}

                    {data?.notifications && data.notifications.last_page > 1 && (
                        <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
                            <button
                                type="button"
                                disabled={!data.notifications.prev_page_url}
                                onClick={() => loadNotifications(page - 1)}
                                className="min-h-11 font-mono text-[10px] uppercase tracking-[0.14em] text-ink disabled:text-muted"
                            >
                                Previous
                            </button>
                            <span className="text-xs text-muted">
                                Page {data.notifications.current_page} of {data.notifications.last_page}
                            </span>
                            <button
                                type="button"
                                disabled={!data.notifications.next_page_url}
                                onClick={() => loadNotifications(page + 1)}
                                className="min-h-11 font-mono text-[10px] uppercase tracking-[0.14em] text-ink disabled:text-muted"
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
