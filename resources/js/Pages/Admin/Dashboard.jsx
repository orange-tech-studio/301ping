import { useState, useMemo, useEffect, useRef } from "react"
import AdminLayout from "@/Layouts/AdminLayout"
import AdminPageHeader from "@/Components/AdminPageHeader"
import SeoHead from "@/Components/SeoHead"
import { formatDate } from "@/Utils/date"
import axios from "axios"

const fmt = (v) => Number(v).toLocaleString()
const dateLabel = (date) => formatDate(date)
const pageLabel = (page) =>
    page && page !== "—" ? page.replace(/[-_/]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()) : "—"
const elementLabel = (item) => (item.element || item.name).replace(/^(?:link|btn)-/i, "")
const elementType = (item) => {
    const element = item.element || item.name
    if (/^(?:link|ext)-/i.test(element)) return "link"
    if (/^btn-/i.test(element)) return "button"
    return "element"
}

const PAGE_SIZE = 50

const CHART_BOX = {
    width: 1000,
    height: 280,
    left: 56,
    right: 20,
    top: 18,
    bottom: 48
}

function TrendPanel({ eyebrow, title, totalLabel, legend, children }) {
    return (
        <section className="border border-line bg-white/55 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">{eyebrow}</p>
                    <h3 className="mt-2 font-grotesk text-xl font-semibold text-ink">{title}</h3>
                    {legend && <div className="mt-3">{legend}</div>}
                </div>
                <p className="font-mono text-xs tabular-nums text-muted">{totalLabel}</p>
            </div>
            <div className="mt-5">{children}</div>
        </section>
    )
}

function TrendChart({ daily, ariaLabel, series }) {
    const maxValue = Math.max(...daily.flatMap((day) => series.map((item) => Number(day[item.field] ?? 0))), 1)
    const [hoveredDay, setHoveredDay] = useState(null)
    const { width, height, left, right, top, bottom } = CHART_BOX
    const chartWidth = width - left - right
    const chartHeight = height - top - bottom
    const groupWidth = chartWidth / Math.max(daily.length, 1)
    const barWidth = Math.max(5, Math.min(12, (groupWidth * 0.72) / series.length))
    const xLabels = daily.filter((_, index) => index % 5 === 0 || index === daily.length - 1)
    const formatAxisDate = (date) =>
        new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(
            new Date(`${date}T00:00:00`)
        )

    return (
        <div className="relative">
            {hoveredDay && (
                <div
                    className="pointer-events-none absolute right-2 top-0 z-10 min-w-44 border border-line bg-ink px-3 py-2 text-paper shadow-sm"
                    role="status"
                >
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-paper/60">
                        {dateLabel(hoveredDay.date)}
                    </p>
                    <div className="mt-1 space-y-0.5">
                        {series.map((item) => (
                            <p key={item.field} className="flex justify-between gap-4 font-mono text-xs">
                                <span>{item.label}</span>
                                <span className="tabular-nums">{fmt(hoveredDay[item.field])}</span>
                            </p>
                        ))}
                    </div>
                </div>
            )}
            <svg
                viewBox={`0 0 ${CHART_BOX.width} ${CHART_BOX.height}`}
                role="img"
                aria-label={ariaLabel}
                className="w-full"
            >
                {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
                    const y = top + chartHeight - fraction * chartHeight
                    const value = Math.round(maxValue * fraction)

                    return (
                        <g key={fraction} className="text-line">
                            <line
                                x1={left}
                                x2={width - right}
                                y1={y}
                                y2={y}
                                stroke="currentColor"
                                strokeWidth="1"
                            />
                            <text
                                x={left - 12}
                                y={y + 4}
                                textAnchor="end"
                                className="fill-muted font-mono text-[10px]"
                            >
                                {value}
                            </text>
                        </g>
                    )
                })}

                {daily.map((day, dayIndex) =>
                    series.map((item, seriesIndex) => {
                        const value = Number(day[item.field] ?? 0)
                        const barHeight = (value / maxValue) * chartHeight
                        const x =
                            left +
                            dayIndex * groupWidth +
                            (groupWidth - barWidth * series.length) / 2 +
                            seriesIndex * barWidth
                        const y = top + chartHeight - barHeight
                        const isHovered = hoveredDay?.date === day.date

                        return (
                            <rect
                                key={`${item.field}-${day.date}`}
                                x={x}
                                y={barHeight > 0 ? y : top + chartHeight - 1}
                                width={barWidth}
                                height={Math.max(barHeight, 1)}
                                rx="1"
                                className={`${item.barClass} cursor-pointer transition-opacity ${
                                    hoveredDay && !isHovered ? "opacity-45" : ""
                                }`}
                                tabIndex="0"
                                role="img"
                                aria-label={`${dateLabel(day.date)}: ${fmt(value)} ${item.titleSuffix}`}
                                onMouseEnter={() => setHoveredDay(day)}
                                onMouseLeave={() => setHoveredDay(null)}
                                onFocus={() => setHoveredDay(day)}
                                onBlur={() => setHoveredDay(null)}
                            />
                        )
                    })
                )}

                {xLabels.map((day) => {
                    const dayIndex = daily.findIndex((entry) => entry.date === day.date)
                    const x = left + dayIndex * groupWidth + groupWidth / 2
                    const isLast = day.date === xLabels[xLabels.length - 1].date

                    return (
                        <text
                            key={`x-${day.date}`}
                            x={x}
                            y={height - 12}
                            textAnchor={isLast ? "end" : "middle"}
                            className="fill-muted font-mono text-[10px]"
                        >
                            {formatAxisDate(day.date)}
                        </text>
                    )
                })}
            </svg>
        </div>
    )
}

export default function Dashboard({ auth }) {
    const [dashboardData, setDashboardData] = useState(null)
    const [dashboardError, setDashboardError] = useState("")
    const [refreshing, setRefreshing] = useState(false)
    const [panSearch, setPanSearch] = useState("")
    const [panFilter, setPanFilter] = useState("all") // 'all', 'link', 'button'
    const [panPageFilter, setPanPageFilter] = useState("all")
    const [panCurrentPage, setPanCurrentPage] = useState(1)
    const isMounted = useRef(false)

    const fetchDashboard = (isRefresh = false) => {
        if (isRefresh) setRefreshing(true)

        return axios
            .get(route("service.admin.dashboard"))
            .then(({ data }) => {
                if (isMounted.current) {
                    setDashboardData(data)
                    setDashboardError("")
                }
            })
            .catch(() => {
                if (isMounted.current) {
                    setDashboardError("Dashboard data could not be loaded. Please refresh the page.")
                }
            })
            .finally(() => {
                if (isMounted.current && isRefresh) setRefreshing(false)
            })
    }

    useEffect(() => {
        isMounted.current = true
        fetchDashboard()

        return () => {
            isMounted.current = false
        }
    }, [])

    const stats = dashboardData?.stats ?? {
        users: 0,
        verifiedUsers: 0,
        unverifiedUsers: 0,
        newUsers7Days: 0,
        newUsersToday: 0,
        links: 0,
        linksToday: 0,
        visits: 0,
        redirectsToday: 0
    }
    const redirectsDaily = dashboardData?.redirectsDaily ?? []
    const registrationsDaily = dashboardData?.registrationsDaily ?? []
    const linkCreationsDaily = dashboardData?.linkCreationsDaily ?? []
    const activityDaily = useMemo(() => {
        const days = new Map()

        redirectsDaily.forEach((day) => {
            days.set(day.date, { date: day.date, redirects: Number(day.total ?? 0), links: 0 })
        })

        linkCreationsDaily.forEach((day) => {
            const current = days.get(day.date) ?? { date: day.date, redirects: 0, links: 0 }
            days.set(day.date, { ...current, links: Number(day.total ?? 0) })
        })

        return Array.from(days.values()).sort((a, b) => a.date.localeCompare(b.date))
    }, [linkCreationsDaily, redirectsDaily])
    const panTotals = dashboardData?.panTotals ?? { elements: 0, hovers: 0, clicks: 0 }
    const panAnalytics = dashboardData?.panAnalytics ?? []

    const availablePages = useMemo(() => {
        const pages = new Set()
        panAnalytics.forEach((item) => {
            if ((Number(item.hovers) > 0 || Number(item.clicks) > 0) && item.page && item.page !== "—") {
                pages.add(item.page)
            }
        })
        return Array.from(pages).sort()
    }, [panAnalytics])

    const filteredPanAnalytics = useMemo(() => {
        const query = panSearch.toLowerCase().trim()

        return panAnalytics.filter((item) => {
            if (Number(item.hovers) === 0 && Number(item.clicks) === 0) return false

            const matchesSearch =
                !query ||
                item.name.toLowerCase().includes(query) ||
                (item.page && item.page.toLowerCase().includes(query)) ||
                (item.element && item.element.toLowerCase().includes(query)) ||
                pageLabel(item.page).toLowerCase().includes(query) ||
                elementLabel(item).toLowerCase().includes(query)

            if (panFilter !== "all" && elementType(item) !== panFilter) return false
            if (panPageFilter !== "all" && item.page !== panPageFilter) return false

            return matchesSearch
        })
    }, [panAnalytics, panSearch, panFilter, panPageFilter])

    const totalPages = Math.max(1, Math.ceil(filteredPanAnalytics.length / PAGE_SIZE))
    const validCurrentPage = Math.min(Math.max(1, panCurrentPage), totalPages)
    const paginatedPanAnalytics = useMemo(() => {
        const start = (validCurrentPage - 1) * PAGE_SIZE
        return filteredPanAnalytics.slice(start, start + PAGE_SIZE)
    }, [filteredPanAnalytics, validCurrentPage])

    const startItem = filteredPanAnalytics.length > 0 ? (validCurrentPage - 1) * PAGE_SIZE + 1 : 0
    const endItem = Math.min(validCurrentPage * PAGE_SIZE, filteredPanAnalytics.length)

    const cards = [
        { label: "Users", value: stats.users },
        { label: "Verified users", value: stats.verifiedUsers },
        { label: "Unverified users", value: stats.unverifiedUsers },
        { label: "New · 7 days", value: stats.newUsers7Days },
        { label: "Registered · today", value: stats.newUsersToday },
        { label: "Short links", value: stats.links },
        { label: "Links created · today", value: stats.linksToday },
        { label: "Redirects · today", value: stats.redirectsToday },
        { label: "Total visits", value: stats.visits }
    ]

    return (
        <AdminLayout
            user={auth.user}
            header={
                <AdminPageHeader
                    title="Dashboard"
                    onRefresh={() => fetchDashboard(true)}
                    refreshing={refreshing}
                />
            }
        >
            <SeoHead
                title="Admin Dashboard"
                description="Review 301 Ping platform activity and administration summaries from the admin dashboard. Use these operational insights to monitor service usage and manage the platform."
                noindex
            />

            <div className="px-6 py-10 md:px-10">
                {dashboardError && (
                    <p
                        className="mb-8 border border-line bg-paper p-4 font-mono text-sm text-accent-dark"
                        role="alert"
                    >
                        {dashboardError}
                    </p>
                )}

                {dashboardData === null && !dashboardError && (
                    <div className="mb-8 border border-line bg-white/40 px-6 py-12 text-center">
                        <p className="font-grotesk text-sm text-muted">Loading dashboard...</p>
                    </div>
                )}

                <section className="border border-line bg-white/45 p-6 md:p-8">
                    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
                        <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                                Operational pulse
                            </p>
                            <h3 className="mt-3 font-editorial text-4xl leading-tight text-ink">
                                Activity, growth, and link performance in one place
                            </h3>
                            <p className="mt-4 max-w-2xl font-grotesk text-sm text-muted">
                                A single, consistent view of platform health over the last 30 days. Trendlines
                                below track redirects, link creation velocity, and registration quality signals.
                            </p>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                            <article className="border border-line bg-paper/70 p-4">
                                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                    Redirects · 30 days
                                </p>
                                <p className="mt-2 font-mono text-3xl tabular-nums text-ink">
                                    {fmt(redirectsDaily.reduce((sum, day) => sum + day.total, 0))}
                                </p>
                            </article>
                            <article className="border border-line bg-paper/70 p-4">
                                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                    Links created · 30 days
                                </p>
                                <p className="mt-2 font-mono text-3xl tabular-nums text-ink">
                                    {fmt(linkCreationsDaily.reduce((sum, day) => sum + day.total, 0))}
                                </p>
                            </article>
                        </div>
                    </div>
                </section>

                <section className="mt-8 grid grid-cols-2 border-l border-t border-line lg:grid-cols-9">
                    {cards.map((card) => (
                        <article
                            key={card.label}
                            className="flex min-h-28 flex-col border-b border-r border-line bg-white/45 p-4 sm:p-5"
                        >
                            <p className="min-h-8 font-mono text-[8px] uppercase leading-tight tracking-[0.08em] text-muted sm:text-[9px]">
                                {card.label}
                            </p>
                            <p className="mt-auto pt-3 font-mono text-3xl tabular-nums text-ink">
                                {fmt(card.value)}
                            </p>
                        </article>
                    ))}
                </section>

                <div className="mt-8">
                    <TrendPanel
                        eyebrow="Activity"
                        title="Redirect & link creation trend"
                        totalLabel={`${fmt(
                            redirectsDaily.reduce((sum, day) => sum + day.total, 0) +
                                linkCreationsDaily.reduce((sum, day) => sum + day.total, 0)
                        )} total events`}
                        legend={
                            <p className="flex flex-wrap gap-4 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                                <span className="inline-flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-ink" />
                                    Redirects
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-accent" />
                                    Links created
                                </span>
                            </p>
                        }
                    >
                        <TrendChart
                            daily={activityDaily}
                            ariaLabel="Daily redirect and short-link creation counts over the last 30 days"
                            series={[
                                {
                                    field: "redirects",
                                    label: "Redirects",
                                    barClass: "fill-ink",
                                    titleSuffix: "redirects"
                                },
                                {
                                    field: "links",
                                    label: "Links created",
                                    barClass: "fill-accent",
                                    titleSuffix: "links created"
                                }
                            ]}
                        />
                    </TrendPanel>
                </div>

                <div className="mt-8">
                    <TrendPanel
                        eyebrow="Acquisition quality"
                        title="Registration trend"
                        totalLabel={`${fmt(registrationsDaily.reduce((sum, day) => sum + day.verified + day.nonVerified, 0))} total`}
                        legend={
                            <p className="flex flex-wrap gap-4 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                                <span className="inline-flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-ink" />
                                    Verified
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-accent" />
                                    Non-verified
                                </span>
                            </p>
                        }
                    >
                        <TrendChart
                            daily={registrationsDaily}
                            ariaLabel="Daily verified and non-verified user registrations over the last 30 days"
                            series={[
                                {
                                    field: "verified",
                                    label: "Verified",
                                    barClass: "fill-ink",
                                    titleSuffix: "verified registrations"
                                },
                                {
                                    field: "nonVerified",
                                    label: "Non-verified",
                                    barClass: "fill-accent-dark",
                                    titleSuffix: "non-verified registrations"
                                }
                            ]}
                        />
                    </TrendPanel>
                </div>

                {/* Pan Product Analytics Section */}
                <section className="mt-12 border border-line bg-white/55 p-6 md:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div className="inline-flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-accent" />
                                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                                    Pan Product Analytics
                                </p>
                            </div>
                            <h3 className="mt-2 font-grotesk text-2xl font-semibold text-ink">
                                Links & Buttons Interaction Tracking
                            </h3>
                            <p className="mt-1 max-w-2xl font-grotesk text-sm text-muted">
                                Privacy-friendly hover and click tracking powered by Pan for all interface
                                elements across pages.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center rounded border border-line bg-paper px-2.5 py-1 font-mono text-xs text-muted">
                                {panTotals.elements} tracked elements
                            </span>
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <article className="border border-line bg-paper/60 p-4">
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                Tracked Elements
                            </p>
                            <p className="mt-1 font-mono text-2xl tabular-nums text-ink">
                                {fmt(panTotals.elements)}
                            </p>
                        </article>
                        <article className="border border-line bg-paper/60 p-4">
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                Total Hovers
                            </p>
                            <p className="mt-1 font-mono text-2xl tabular-nums text-ink">
                                {fmt(panTotals.hovers)}
                            </p>
                        </article>
                        <article className="border border-line bg-paper/60 p-4">
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                Total Clicks
                            </p>
                            <p className="mt-1 font-mono text-2xl tabular-nums font-semibold text-accent-dark">
                                {fmt(panTotals.clicks)}
                            </p>
                        </article>
                    </div>

                    <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                            <input
                                type="text"
                                placeholder="Filter by page or element..."
                                value={panSearch}
                                onChange={(e) => {
                                    setPanSearch(e.target.value)
                                    setPanCurrentPage(1)
                                }}
                                className="w-full sm:w-56 border border-line bg-paper px-3 py-1.5 font-mono text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                            />
                            {availablePages.length > 0 && (
                                <select
                                    value={panPageFilter}
                                    onChange={(e) => {
                                        setPanPageFilter(e.target.value)
                                        setPanCurrentPage(1)
                                    }}
                                    aria-label="Filter by page"
                                    className="border border-line bg-paper px-2.5 py-1.5 font-mono text-xs text-ink focus:border-accent focus:outline-none"
                                >
                                    <option value="all">All Pages</option>
                                    {availablePages.map((p) => (
                                        <option key={p} value={p}>
                                            {pageLabel(p)}
                                        </option>
                                    ))}
                                </select>
                            )}
                            {(panSearch || panPageFilter !== "all" || panFilter !== "all") && (
                                <button
                                    onClick={() => {
                                        setPanSearch("")
                                        setPanPageFilter("all")
                                        setPanFilter("all")
                                        setPanCurrentPage(1)
                                    }}
                                    className="font-mono text-xs text-muted hover:text-ink underline"
                                >
                                    Reset filters
                                </button>
                            )}
                        </div>
                        <div className="flex items-center gap-1">
                            {["all", "link", "button"].map((f) => (
                                <button
                                    key={f}
                                    onClick={() => {
                                        setPanFilter(f)
                                        setPanCurrentPage(1)
                                    }}
                                    className={`px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] border transition-colors ${
                                        panFilter === f
                                            ? "border-accent bg-accent text-white"
                                            : "border-line bg-paper text-muted hover:text-ink"
                                    }`}
                                >
                                    {f === "all" ? "All Elements" : f === "link" ? "Links" : "Buttons"}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-4 overflow-x-auto border border-line">
                        {paginatedPanAnalytics.length > 0 ? (
                            <table className="w-full text-left font-grotesk text-sm">
                                <thead className="border-b border-line bg-paper/90 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                    <tr>
                                        <th className="px-4 py-3">Page</th>
                                        <th className="px-4 py-3">Element / Name</th>
                                        <th className="px-4 py-3">Type</th>
                                        <th className="px-4 py-3 text-right">Hovers</th>
                                        <th className="px-4 py-3 text-right">Clicks</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line bg-white/70">
                                    {paginatedPanAnalytics.map((item) => {
                                        const type = elementType(item)
                                        const isLink = type === "link"
                                        const isButton = type === "button"
                                        const typeLabel = isLink ? "Link" : isButton ? "Button" : "Element"

                                        return (
                                            <tr key={item.id} className="hover:bg-paper/40 transition-colors">
                                                <td className="px-4 py-3 font-mono text-xs text-ink">
                                                    {pageLabel(item.page)}
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs font-semibold text-ink">
                                                    {elementLabel(item)}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span
                                                        className={`inline-flex rounded px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] ${
                                                            isLink
                                                                ? "bg-sky-100 text-sky-800"
                                                                : isButton
                                                                  ? "bg-indigo-100 text-indigo-800"
                                                                  : "bg-gray-100 text-gray-800"
                                                        }`}
                                                    >
                                                        {typeLabel}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-muted">
                                                    {fmt(item.hovers)}
                                                </td>
                                                <td className="px-4 py-3 text-right font-mono text-xs tabular-nums font-semibold text-ink">
                                                    {fmt(item.clicks)}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        ) : (
                            <div className="p-8 text-center bg-white/70">
                                <p className="font-grotesk text-sm text-muted">
                                    {panSearch || panPageFilter !== "all" || panFilter !== "all"
                                        ? "No tracked elements matched your search filter."
                                        : "No Pan interactions recorded yet. As users interact with links and buttons across the site, their hover and click analytics will populate here automatically."}
                                </p>
                            </div>
                        )}
                    </div>

                    {filteredPanAnalytics.length > 0 && (
                        <div className="mt-4 flex flex-col items-center justify-between gap-4 border-t border-line/60 pt-4 sm:flex-row font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                            <div>
                                Showing <span className="font-semibold text-ink">{startItem}</span>–
                                <span className="font-semibold text-ink">{endItem}</span> of{" "}
                                <span className="font-semibold text-ink">
                                    {fmt(filteredPanAnalytics.length)}
                                </span>{" "}
                                elements
                                {filteredPanAnalytics.length !== panAnalytics.length && (
                                    <span className="ml-1 text-muted/70">
                                        (filtered from {fmt(panAnalytics.length)})
                                    </span>
                                )}
                            </div>

                            {totalPages > 1 && (
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setPanCurrentPage((p) => Math.max(1, p - 1))}
                                        disabled={validCurrentPage <= 1}
                                        className="border border-line bg-paper px-3 py-1 text-ink transition-colors hover:bg-white hover:text-accent-dark disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        ← Previous
                                    </button>
                                    <span className="px-2 text-ink">
                                        Page {validCurrentPage} / {totalPages}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setPanCurrentPage((p) => Math.min(totalPages, p + 1))}
                                        disabled={validCurrentPage >= totalPages}
                                        className="border border-line bg-paper px-3 py-1 text-ink transition-colors hover:bg-white hover:text-accent-dark disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        Next →
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </section>
            </div>
        </AdminLayout>
    )
}
