import AdminLayout from "@/Layouts/AdminLayout"
import SeoHead from "@/Components/SeoHead"

const fmt = (v) => Number(v).toLocaleString()

function RedirectTrend({ daily }) {
    const maxTotal = Math.max(...daily.map((day) => day.total), 1)
    const points = daily.map((day, index) => {
        const x = 56 + (index * 924) / (daily.length - 1)
        const y = 166 - (day.total / maxTotal) * 148

        return { ...day, x, y }
    })
    const dateLabel = (date) =>
        new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })

    return (
        <section className="mt-12 border border-line bg-white/40 p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                    Redirects · last 30 days
                </p>
                <p className="font-mono text-xs tabular-nums text-muted">
                    {fmt(daily.reduce((sum, day) => sum + day.total, 0))} total
                </p>
            </div>
            <div className="mt-5 overflow-x-auto">
                <svg
                    viewBox="0 0 1000 220"
                    role="img"
                    aria-label="Daily redirect counts over the last 30 days"
                    className="min-w-[640px] w-full"
                >
                    {[0, 0.5, 1].map((fraction) => {
                        const y = 166 - fraction * 148
                        const value = Math.round(maxTotal * fraction)

                        return (
                            <g key={fraction}>
                                <line x1="56" x2="980" y1={y} y2={y} stroke="#e5e2dc" strokeWidth="1" />
                                <text
                                    x="44"
                                    y={y + 4}
                                    textAnchor="end"
                                    className="fill-muted font-mono text-[10px]"
                                >
                                    {value}
                                </text>
                            </g>
                        )
                    })}
                    <polyline
                        points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
                        fill="none"
                        stroke="#111111"
                        strokeWidth="3"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                    />
                    {points.map((day) => (
                        <circle key={day.date} cx={day.x} cy={day.y} r="4" fill="#111111">
                            <title>{`${dateLabel(day.date)}: ${fmt(day.total)} redirects`}</title>
                        </circle>
                    ))}
                    {points
                        .filter((_, index) => index % 7 === 0 || index === points.length - 1)
                        .map((day) => (
                            <text
                                key={day.date}
                                x={day.x}
                                y="198"
                                textAnchor={day === points[points.length - 1] ? "end" : "middle"}
                                className="fill-muted font-mono text-[10px]"
                            >
                                {dateLabel(day.date)}
                            </text>
                        ))}
                </svg>
            </div>
        </section>
    )
}

function RegistrationTrend({ daily }) {
    const maxTotal = Math.max(
        ...daily.map((day) => Math.max(day.verified, day.nonVerified)),
        1
    )
    const verifiedPoints = daily.map((day, index) => {
        const x = 56 + (index * 924) / (daily.length - 1)
        const y = 166 - (day.verified / maxTotal) * 148

        return { ...day, x, y }
    })
    const nonVerifiedPoints = daily.map((day, index) => {
        const x = 56 + (index * 924) / (daily.length - 1)
        const y = 166 - (day.nonVerified / maxTotal) * 148

        return { ...day, x, y }
    })
    const dateLabel = (date) =>
        new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })

    return (
        <section className="mt-12 border border-line bg-white/40 p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-4">
                <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                        User registrations · last 30 days
                    </p>
                    <p className="mt-2 flex flex-wrap gap-4 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                        <span className="inline-flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-ink" />
                            Verified
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-muted" />
                            Non-verified
                        </span>
                    </p>
                </div>
                <p className="font-mono text-xs tabular-nums text-muted">
                    {fmt(daily.reduce((sum, day) => sum + day.verified + day.nonVerified, 0))} total
                </p>
            </div>
            <div className="mt-5 overflow-x-auto">
                <svg
                    viewBox="0 0 1000 220"
                    role="img"
                    aria-label="Daily verified and non-verified user registrations over the last 30 days"
                    className="min-w-[640px] w-full"
                >
                    {[0, 0.5, 1].map((fraction) => {
                        const y = 166 - fraction * 148
                        const value = Math.round(maxTotal * fraction)

                        return (
                            <g key={fraction}>
                                <line x1="56" x2="980" y1={y} y2={y} stroke="#e5e2dc" strokeWidth="1" />
                                <text
                                    x="44"
                                    y={y + 4}
                                    textAnchor="end"
                                    className="fill-muted font-mono text-[10px]"
                                >
                                    {value}
                                </text>
                            </g>
                        )
                    })}
                    <polyline
                        points={verifiedPoints.map(({ x, y }) => `${x},${y}`).join(" ")}
                        fill="none"
                        stroke="#111111"
                        strokeWidth="3"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                    />
                    <polyline
                        points={nonVerifiedPoints.map(({ x, y }) => `${x},${y}`).join(" ")}
                        fill="none"
                        stroke="#8a8379"
                        strokeWidth="3"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        strokeDasharray="8 6"
                    />
                    {verifiedPoints.map((day) => (
                        <circle key={`verified-${day.date}`} cx={day.x} cy={day.y} r="4" fill="#111111">
                            <title>{`${dateLabel(day.date)}: ${fmt(day.verified)} verified registrations`}</title>
                        </circle>
                    ))}
                    {nonVerifiedPoints.map((day) => (
                        <circle key={`non-verified-${day.date}`} cx={day.x} cy={day.y} r="4" fill="#8a8379">
                            <title>{`${dateLabel(day.date)}: ${fmt(day.nonVerified)} non-verified registrations`}</title>
                        </circle>
                    ))}
                    {verifiedPoints
                        .filter((_, index) => index % 7 === 0 || index === verifiedPoints.length - 1)
                        .map((day) => (
                            <text
                                key={day.date}
                                x={day.x}
                                y="198"
                                textAnchor={day === verifiedPoints[verifiedPoints.length - 1] ? "end" : "middle"}
                                className="fill-muted font-mono text-[10px]"
                            >
                                {dateLabel(day.date)}
                            </text>
                        ))}
                </svg>
            </div>
        </section>
    )
}

export default function Dashboard({ auth, stats, redirectsDaily, registrationsDaily }) {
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
                <div className="grid grid-cols-2 border-l border-t border-line lg:grid-cols-5">
                    {cards.map((card) => (
                        <article
                            key={card.label}
                            className="border-b border-r border-line bg-white/40 p-4 sm:p-5"
                        >
                            <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted sm:text-[10px]">
                                {card.label}
                            </p>
                            <p className="mt-3 font-mono text-3xl tabular-nums text-ink">{fmt(card.value)}</p>
                        </article>
                    ))}
                </div>

                <RedirectTrend daily={redirectsDaily} />
                <RegistrationTrend daily={registrationsDaily} />
            </div>
        </AdminLayout>
    )
}
