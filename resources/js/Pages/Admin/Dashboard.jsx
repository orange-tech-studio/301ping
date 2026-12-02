import { useState, useMemo } from "react"
import AdminLayout from "@/Layouts/AdminLayout"
import SeoHead from "@/Components/SeoHead"

const fmt = (v) => Number(v).toLocaleString()
const dateLabel = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })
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

const DATE_RANGE_OPTIONS = [
    { value: "7d", label: "Last 7 days (1 week)" },
    { value: "24h", label: "Last 24 hours" },
    { value: "14d", label: "Last 14 days (2 weeks)" },
    { value: "30d", label: "Last 30 days" },
    { value: "90d", label: "Last 90 days" },
    { value: "all", label: "All time" },
    { value: "custom", label: "Custom range..." }
]

const CHART_BOX = {
    width: 1000,
    height: 230,
    left: 56,
    right: 20,
    top: 18,
    bottom: 42
}

function buildSeriesPoints(daily, field, maxValue) {
    const { width, height, left, right, top, bottom } = CHART_BOX
    const chartWidth = width - left - right
    const chartHeight = height - top - bottom
    const denominator = Math.max(daily.length - 1, 1)

    return daily.map((day, index) => {
        const x = left + (index * chartWidth) / denominator
        const ratio = Number(day[field] ?? 0) / Math.max(maxValue, 1)
        const y = top + chartHeight - ratio * chartHeight

        return { ...day, x, y }
    })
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
            <div className="mt-5 overflow-x-auto">{children}</div>
        </section>
    )
}

function TrendChart({ daily, ariaLabel, series }) {
    const maxValue = Math.max(...daily.flatMap((day) => series.map((item) => Number(day[item.field] ?? 0))), 1)
    const xAxisPoints = buildSeriesPoints(daily, series[0].field, maxValue)
    const xLabels = daily.filter((_, index) => index % 7 === 0 || index === daily.length - 1)

    return (
        <svg
            viewBox={`0 0 ${CHART_BOX.width} ${CHART_BOX.height}`}
            role="img"
            aria-label={ariaLabel}
            className="min-w-[640px] w-full"
        >
            {[0, 0.5, 1].map((fraction) => {
                const { width, left, right, top, bottom, height } = CHART_BOX
                const chartHeight = height - top - bottom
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

            {series.map((item) => {
                const points = buildSeriesPoints(daily, item.field, maxValue)

                return (
                    <g key={item.field} className={item.colorClass}>
                        <polyline
                            points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            strokeDasharray={item.strokeDasharray}
                        />
                        {points.map((day) => (
                            <circle
                                key={`${item.field}-${day.date}`}
                                cx={day.x}
                                cy={day.y}
                                r="3.5"
                                className={item.dotClass}
                            >
                                <title>{`${dateLabel(day.date)}: ${fmt(day[item.field])} ${item.titleSuffix}`}</title>
                            </circle>
                        ))}
                    </g>
                )
            })}

            {xLabels.map((day) => {
                const point = xAxisPoints.find((entry) => entry.date === day.date)
                const isLast = day.date === xLabels[xLabels.length - 1].date

                return (
                    <text
                        key={`x-${day.date}`}
                        x={point?.x}
                        y={CHART_BOX.height - 10}
                        textAnchor={isLast ? "end" : "middle"}
                        className="fill-muted font-mono text-[10px]"
                    >
                        {dateLabel(day.date)}
                    </text>
                )
            })}
        </svg>
    )
}

export default function Dashboard({
    auth,
    stats,
    redirectsDaily,
    registrationsDaily,
    linkCreationsDaily,
    panTotals = { elements: 0, hovers: 0, clicks: 0 },
    panAnalytics = []
}) {
    const [panSearch, setPanSearch] = useState("")
    const [panFilter, setPanFilter] = useState("all") // 'all', 'link', 'button'
    const [panPageFilter, setPanPageFilter] = useState("all")
    const [panDateRange, setPanDateRange] = useState("7d") // '7d' (default 1 week), '24h', '14d', '30d', '90d', 'all', 'custom'
    const [customStartDate, setCustomStartDate] = useState("")
    const [customEndDate, setCustomEndDate] = useState("")
    const [panCurrentPage, setPanCurrentPage] = useState(1)

    const activeDateRangeLabel = useMemo(() => {
        const selected = DATE_RANGE_OPTIONS.find((opt) => opt.value === panDateRange)
        if (panDateRange === "custom") {
            if (customStartDate && customEndDate) {
                return `${dateLabel(customStartDate)} – ${dateLabel(customEndDate)}`
            }
            if (customStartDate) return `From ${dateLabel(customStartDate)}`
            if (customEndDate) return `Until ${dateLabel(customEndDate)}`
            return "Custom Range"
        }
        return selected ? selected.label : "Last 7 days (1 week)"
    }, [panDateRange, customStartDate, customEndDate])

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
        return panAnalytics.filter((item) => {
            if (Number(item.hovers) === 0 && Number(item.clicks) === 0) return false

            const query = panSearch.toLowerCase().trim()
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
        { label: "New · 7 days", value: stats.newUsers7Days },
        { label: "Short links", value: stats.links },
        { label: "Total visits", value: stats.visits }
    ]

    return (
        <AdminLayout
            user={auth.user}
            header={
                <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                        Administration
                    </p>
                    <h2 className="mt-1 font-editorial text-3xl text-ink">Dashboard</h2>
                </div>
            }
        >
            <SeoHead
                title="Admin Dashboard"
                description="Review 301 Ping platform activity and administration summaries from the admin dashboard. Use these operational insights to monitor service usage and manage the platform."
                noindex
            />

            <div className="px-6 py-10 md:px-10">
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

                <section className="mt-8 grid grid-cols-2 border-l border-t border-line lg:grid-cols-5">
                    {cards.map((card) => (
                        <article
                            key={card.label}
                            className="border-b border-r border-line bg-white/45 p-4 sm:p-5"
                        >
                            <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted sm:text-[10px]">
                                {card.label}
                            </p>
                            <p className="mt-3 font-mono text-3xl tabular-nums text-ink">{fmt(card.value)}</p>
                        </article>
                    ))}
                </section>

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
                                Range: {activeDateRangeLabel}
                            </span>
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
                            <select
                                value={panDateRange}
                                onChange={(e) => {
                                    setPanDateRange(e.target.value)
                                    setPanCurrentPage(1)
                                }}
                                aria-label="Filter by date range"
                                className="border border-line bg-paper px-2.5 py-1.5 font-mono text-xs text-ink focus:border-accent focus:outline-none"
                            >
                                {DATE_RANGE_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            {panDateRange === "custom" && (
                                <div className="flex items-center gap-1.5 font-mono text-xs text-muted">
                                    <input
                                        type="date"
                                        value={customStartDate}
                                        onChange={(e) => {
                                            setCustomStartDate(e.target.value)
                                            setPanCurrentPage(1)
                                        }}
                                        aria-label="Start date"
                                        className="border border-line bg-paper px-2 py-1 font-mono text-xs text-ink focus:border-accent focus:outline-none"
                                    />
                                    <span>–</span>
                                    <input
                                        type="date"
                                        value={customEndDate}
                                        onChange={(e) => {
                                            setCustomEndDate(e.target.value)
                                            setPanCurrentPage(1)
                                        }}
                                        aria-label="End date"
                                        className="border border-line bg-paper px-2 py-1 font-mono text-xs text-ink focus:border-accent focus:outline-none"
                                    />
                                </div>
                            )}
                            {(panSearch ||
                                panPageFilter !== "all" ||
                                panFilter !== "all" ||
                                panDateRange !== "7d" ||
                                customStartDate ||
                                customEndDate) && (
                                <button
                                    onClick={() => {
                                        setPanSearch("")
                                        setPanPageFilter("all")
                                        setPanFilter("all")
                                        setPanDateRange("7d")
                                        setCustomStartDate("")
                                        setCustomEndDate("")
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

                <div className="mt-8 grid gap-8 xl:grid-cols-2">
                    <TrendPanel
                        eyebrow="Traffic"
                        title="Redirect trend"
                        totalLabel={`${fmt(redirectsDaily.reduce((sum, day) => sum + day.total, 0))} total`}
                    >
                        <TrendChart
                            daily={redirectsDaily}
                            ariaLabel="Daily redirect counts over the last 30 days"
                            series={[
                                {
                                    field: "total",
                                    colorClass: "text-ink",
                                    dotClass: "fill-ink",
                                    titleSuffix: "redirects"
                                }
                            ]}
                        />
                    </TrendPanel>

                    <TrendPanel
                        eyebrow="Creation"
                        title="Link creation trend"
                        totalLabel={`${fmt(linkCreationsDaily.reduce((sum, day) => sum + day.total, 0))} total`}
                    >
                        <TrendChart
                            daily={linkCreationsDaily}
                            ariaLabel="Daily short-link creation counts over the last 30 days"
                            series={[
                                {
                                    field: "total",
                                    colorClass: "text-accent",
                                    dotClass: "fill-accent",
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
                                    colorClass: "text-ink",
                                    dotClass: "fill-ink",
                                    titleSuffix: "verified registrations"
                                },
                                {
                                    field: "nonVerified",
                                    colorClass: "text-accent-dark",
                                    dotClass: "fill-accent-dark",
                                    strokeDasharray: "8 6",
                                    titleSuffix: "non-verified registrations"
                                }
                            ]}
                        />
                    </TrendPanel>
                </div>
            </div>
        </AdminLayout>
    )
}
