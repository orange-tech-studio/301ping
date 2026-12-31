import { useEffect, useRef, useState } from "react"
import { Link } from "@inertiajs/react"
import axios from "axios"
import { formatDistanceToNow, parseISO } from "date-fns"

function relativeTime(value) {
    if (!value) return ""

    try {
        return formatDistanceToNow(parseISO(value), { addSuffix: true })
    } catch {
        return ""
    }
}

export default function NotificationBell() {
    const [open, setOpen] = useState(false)
    const [notifications, setNotifications] = useState([])
    const [unreadCount, setUnreadCount] = useState(0)
    const [loading, setLoading] = useState(true)
    const containerRef = useRef(null)

    const loadNotifications = () => {
        setLoading(true)
        axios
            .get(route("service.notifications.index"), { params: { per_page: 5 } })
            .then(({ data }) => {
                setNotifications(data.notifications?.data ?? [])
                setUnreadCount(data.unread_count ?? 0)
            })
            .catch(() => {})
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        loadNotifications()

        const handleOutsideClick = (event) => {
            if (!containerRef.current?.contains(event.target)) setOpen(false)
        }

        document.addEventListener("mousedown", handleOutsideClick)
        return () => document.removeEventListener("mousedown", handleOutsideClick)
    }, [])

    const markAsRead = (notification) => {
        if (notification.read_at) return

        setNotifications((current) =>
            current.map((item) =>
                item.id === notification.id ? { ...item, read_at: new Date().toISOString() } : item
            )
        )
        setUnreadCount((count) => Math.max(0, count - 1))
        axios.patch(route("service.notifications.read", notification.id)).catch(() => loadNotifications())
    }

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                className="relative inline-flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-accent-dark"
                aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
                aria-expanded={open}
                aria-haspopup="true"
            >
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                        d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
                {unreadCount > 0 && (
                    <span className="absolute right-0.5 top-0.5 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-mono text-[9px] font-bold text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 top-full z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] border border-line bg-paper shadow-xl shadow-ink/10">
                    <div className="flex items-center justify-between border-b border-line px-4 py-3">
                        <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                                Inbox
                            </p>
                            <p className="mt-1 font-editorial text-xl text-ink">Notifications</p>
                        </div>
                        {unreadCount > 0 && (
                            <button
                                type="button"
                                onClick={() => {
                                    setUnreadCount(0)
                                    setNotifications((current) =>
                                        current.map((notification) => ({
                                            ...notification,
                                            read_at: notification.read_at || new Date().toISOString()
                                        }))
                                    )
                                    axios.post(route("service.notifications.read-all")).catch(loadNotifications)
                                }}
                                className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent-dark hover:text-ink"
                            >
                                Mark all read
                            </button>
                        )}
                    </div>

                    {loading ? (
                        <p className="px-4 py-8 text-center font-grotesk text-sm text-muted">
                            Loading notifications...
                        </p>
                    ) : notifications.length === 0 ? (
                        <p className="px-4 py-8 text-center font-grotesk text-sm text-muted">
                            You’re all caught up.
                        </p>
                    ) : (
                        <div>
                            {notifications.map((notification) => (
                                <a
                                    key={notification.id}
                                    href={notification.url || route("notifications.index")}
                                    onClick={() => markAsRead(notification)}
                                    className={`block border-b border-line px-4 py-3 transition-colors hover:bg-ink/5 ${notification.read_at ? "" : "bg-accent/5"}`}
                                >
                                    <div className="flex items-start gap-3">
                                        <span
                                            className={`mt-1 h-2 w-2 shrink-0 rounded-full ${notification.read_at ? "bg-line" : "bg-accent"}`}
                                            aria-hidden="true"
                                        />
                                        <div className="min-w-0">
                                            <p className="font-grotesk text-sm font-semibold text-ink">
                                                {notification.title}
                                            </p>
                                            <p className="mt-1 line-clamp-2 font-grotesk text-xs leading-relaxed text-muted">
                                                {notification.description || notification.message}
                                            </p>
                                            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                                                {relativeTime(notification.created_at)}
                                            </p>
                                        </div>
                                    </div>
                                </a>
                            ))}
                        </div>
                    )}

                    <Link
                        href={route("notifications.index")}
                        onClick={() => setOpen(false)}
                        className="block px-4 py-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-accent-dark hover:bg-ink/5"
                    >
                        View all notifications
                    </Link>
                </div>
            )}
        </div>
    )
}
