import AdminLayout from "@/Layouts/AdminLayout"
import SeoHead from "@/Components/SeoHead"

const fmt = (v) => Number(v).toLocaleString()
const dateLabel = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })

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

export default function Dashboard({ auth, stats, redirectsDaily, registrationsDaily, linkCreationsDaily }) {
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
