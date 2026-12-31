import { useEffect, useMemo, useRef, useState } from "react"
import axios from "axios"
import { format, formatDistanceToNow, isThisMonth, isThisWeek, isToday, isYesterday, parseISO } from "date-fns"
import { Link } from "@inertiajs/react"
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

const actionIconPaths = {
    review_account: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4m-5-4 4-4-4-4m4 4H3",
    update_destination: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z",
    view_link: "M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
    view_details: "M4 5h16M4 12h16M4 19h16",
    mark_read: "m5 12 4 4L19 6",
    mark_unread: "M4 6h16v12H4z M4 7l8 6 8-6"
}

function iconFor(notification) {
    return iconPaths[notification.category] || iconPaths[notification.severity] || iconPaths.default
}

function actionIconFor(action) {
    return actionIconPaths[action.type] || actionIconPaths.view_details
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

function labelFor(key) {
    return key.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function NotificationIcon({ notification, className = "h-5 w-5" }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d={iconFor(notification)}
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

function ActionIcon({ action, className = "h-4 w-4" }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d={actionIconFor(action)}
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

function DetailValue({ value }) {
    if (typeof value === "string" && value.startsWith("http")) {
        return (
            <a
                href={value}
                target="_blank"
                rel="noreferrer"
                className="break-all underline decoration-accent underline-offset-4 hover:text-accent-dark"
            >
                {value}
            </a>
        )
    }

    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
        return (
            <dl className="space-y-3">
                {Object.entries(value)
                    .filter(
                        ([, nestedValue]) =>
                            nestedValue !== null && nestedValue !== undefined && nestedValue !== ""
                    )
                    .map(([key, nestedValue]) => (
                        <div key={key} className="grid gap-1 sm:grid-cols-[minmax(8rem,0.35fr)_1fr] sm:gap-2">
                            <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                                {labelFor(key)}
                            </dt>
                            <dd className="min-w-0 break-words text-sm text-ink">
                                <DetailValue value={nestedValue} />
                            </dd>
                        </div>
                    ))}
            </dl>
        )
    }

    if (Array.isArray(value)) {
        return (
            <ul className="space-y-1">
                {value.map((item, index) => (
                    <li key={index} className="flex gap-2">
                        <span className="text-muted" aria-hidden="true">
                            •
                        </span>
                        <span className="min-w-0">
                            <DetailValue value={item} />
                        </span>
                    </li>
                ))}
            </ul>
        )
    }

    if (typeof value === "boolean") return value ? "Yes" : "No"

    return String(value)
}

function NotificationDrawer({ notification, onClose, onRead, onUnread }) {
    const closeButtonRef = useRef(null)
    const time = timestamp(notification.created_at)
    const isUnread = !notification.read_at
    const category = categoryLabels[notification.category] || "Account update"
    const metadata = Object.entries(notification.metadata ?? {}).filter(
        ([, value]) => value !== null && value !== undefined && value !== ""
    )

    useEffect(() => {
        closeButtonRef.current?.focus()

        const handleKeyDown = (event) => {
            if (event.key === "Escape") onClose()
        }

        document.addEventListener("keydown", handleKeyDown)
        return () => document.removeEventListener("keydown", handleKeyDown)
    }, [onClose])

    return (
        <div className="fixed inset-0 z-50" role="presentation">
            <button
                type="button"
                className="absolute inset-0 h-full w-full cursor-default bg-ink/35"
                onClick={onClose}
                aria-label="Close notification details"
            />
            <aside
                className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col border-l border-line bg-paper shadow-2xl shadow-ink/20"
                role="dialog"
                aria-modal="true"
                aria-labelledby="notification-drawer-title"
            >
                <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
                    <div className="flex min-w-0 items-start gap-3">
                        <span
                            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center ${
                                severityStyles[notification.severity] || severityStyles.information
                            }`}
                            aria-hidden="true"
                        >
                            <NotificationIcon notification={notification} />
                        </span>
                        <div className="min-w-0">
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                {category}
                            </p>
                            <h2
                                id="notification-drawer-title"
                                className="mt-1 text-xl font-semibold leading-snug text-ink"
                            >
                                {notification.title}
                            </h2>
                        </div>
                    </div>
                    <button
                        ref={closeButtonRef}
                        type="button"
                        onClick={onClose}
                        className="flex h-11 w-11 shrink-0 items-center justify-center text-muted transition-colors hover:text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                        aria-label="Close notification details"
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path
                                d="m6 6 12 12M18 6 6 18"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                            />
                        </svg>
                    </button>
                </header>

                <div className="flex-1 overflow-y-auto px-6 py-6">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        <time dateTime={notification.created_at} title={time.exact}>
                            {time.relative}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span>{notification.severity}</span>
                        {notification.requires_action && !notification.resolved_at && (
                            <>
                                <span aria-hidden="true">·</span>
                                <span className="text-accent-dark">Action required</span>
                            </>
                        )}
                    </div>
                    <p className="mt-5 text-sm leading-6 text-muted">{notification.description}</p>

                    {notification.actions?.length > 0 && (
                        <section className="mt-6 border-y border-line py-5">
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                Actions
                            </p>
                            <div className="mt-3 flex flex-wrap gap-3">
                                {notification.actions.map((action) => (
                                    <Link
                                        key={`${notification.id}-drawer-${action.type}`}
                                        href={action.url || notification.url || "#"}
                                        onClick={() => onRead(notification)}
                                        className={
                                            action.variant === "primary"
                                                ? "inline-flex min-h-11 items-center gap-2 bg-ink px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper transition-colors hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                                                : "inline-flex min-h-11 items-center gap-2 border border-line px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                                        }
                                    >
                                        <ActionIcon action={action} />
                                        {action.label}
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    {metadata.length > 0 && (
                        <section className="mt-6">
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                Information
                            </p>
                            <dl className="mt-3 divide-y divide-line border-y border-line">
                                {metadata.map(([key, value]) => (
                                    <div
                                        key={key}
                                        className="grid gap-2 py-3 sm:grid-cols-[minmax(8rem,0.35fr)_1fr]"
                                    >
                                        <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                                            {labelFor(key)}
                                        </dt>
                                        <dd className="min-w-0 break-words text-sm text-ink">
                                            <DetailValue value={value} />
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </section>
                    )}
                </div>

                <footer className="border-t border-line px-6 py-4">
                    <button
                        type="button"
                        onClick={() => (isUnread ? onRead(notification) : onUnread(notification))}
                        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted underline underline-offset-4 hover:text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                        <ActionIcon action={{ type: isUnread ? "mark_read" : "mark_unread" }} />
                        {isUnread ? "Mark as read" : "Mark as unread"}
                    </button>
                </footer>
            </aside>
        </div>
    )
}

function NotificationItem({ notification, onRead, onUnread, onDetails }) {
    const [menuOpen, setMenuOpen] = useState(false)
    const time = timestamp(notification.created_at)
    const isUnread = !notification.read_at
    const category = categoryLabels[notification.category] || "Account update"

    return (
        <article
            className={`relative border transition-colors ${
                isUnread ? "border-accent/30 bg-accent/[0.035]" : "border-line bg-paper"
            }`}
            aria-label={notification.title}
        >
            {isUnread && <span className="absolute inset-y-0 left-0 w-1 bg-accent" aria-hidden="true" />}
            <div className="flex min-h-[88px] items-center gap-3 p-3 pl-5 sm:gap-4 sm:pr-4">
                <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center ${
                        severityStyles[notification.severity] || severityStyles.information
                    }`}
                    aria-hidden="true"
                >
                    <NotificationIcon notification={notification} className="h-[18px] w-[18px]" />
                </span>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                            {category}
                        </span>
                        {notification.requires_action && !notification.resolved_at && (
                            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent-dark">
                                Action required
                            </span>
                        )}
                    </div>
                    <h2 className="mt-1 truncate text-sm font-semibold leading-snug text-ink sm:text-base">
                        {notification.title}
                    </h2>
                    <p className="mt-1 truncate text-xs text-muted">{notification.description}</p>
                </div>

                <time
                    dateTime={notification.created_at}
                    title={time.exact}
                    className="hidden shrink-0 text-xs text-muted lg:block"
                >
                    {time.relative}
                </time>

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
                        <div className="absolute right-0 top-10 z-10 w-52 border border-line bg-paper py-1 shadow-lg shadow-ink/10">
                            <button
                                type="button"
                                onClick={() => {
                                    setMenuOpen(false)
                                    onRead(notification)
                                    onDetails(notification)
                                }}
                                className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left text-sm text-ink hover:bg-ink/5"
                            >
                                <ActionIcon action={{ type: "view_details" }} />
                                View details
                            </button>
                            {notification.actions?.map((action) => (
                                <Link
                                    key={`${notification.id}-menu-${action.type}`}
                                    href={action.url || notification.url || "#"}
                                    onClick={() => {
                                        setMenuOpen(false)
                                        onRead(notification)
                                    }}
                                    className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left text-sm text-ink hover:bg-ink/5"
                                >
                                    <ActionIcon action={action} />
                                    {action.label}
                                </Link>
                            ))}
                            <button
                                type="button"
                                onClick={() => {
                                    setMenuOpen(false)
                                    isUnread ? onRead(notification) : onUnread(notification)
                                }}
                                className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left text-sm text-ink hover:bg-ink/5"
                            >
                                <ActionIcon action={{ type: isUnread ? "mark_read" : "mark_unread" }} />
                                {isUnread ? "Mark as read" : "Mark as unread"}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </article>
    )
}

export default function Notifications({ auth }) {
    const [data, setData] = useState(null)
    const [selectedNotification, setSelectedNotification] = useState(null)
    const [filter, setFilter] = useState("all")
    const [category, setCategory] = useState("")
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const loadNotifications = (nextPage = page) => {
        setLoading(true)
        const params = { page: nextPage, per_page: 50 }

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
                                                onDetails={setSelectedNotification}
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
            {selectedNotification && (
                <NotificationDrawer
                    notification={selectedNotification}
                    onClose={() => setSelectedNotification(null)}
                    onRead={markAsRead}
                    onUnread={markAsUnread}
                />
            )}
        </AuthenticatedLayout>
    )
}
