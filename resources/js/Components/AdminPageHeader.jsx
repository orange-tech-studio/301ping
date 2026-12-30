export default function AdminPageHeader({ title, total, onRefresh, refreshing }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Administration</p>
                <h2 className="mt-1 font-editorial text-3xl text-ink">{title}</h2>
            </div>
            <div className="flex items-center gap-4">
                {total !== undefined && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                        {Number(total).toLocaleString()} total
                    </span>
                )}
                <button
                    type="button"
                    onClick={onRefresh}
                    disabled={refreshing}
                    aria-busy={refreshing}
                    className="inline-flex min-h-11 items-center gap-2 border border-line bg-paper px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <span
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 ${refreshing ? "animate-spin motion-reduce:animate-none" : ""}`}
                    >
                        <svg viewBox="0 0 16 16" fill="none" className="h-full w-full">
                            <path
                                d="M13.5 8a5.5 5.5 0 0 1-9.39 3.89L2.5 10.25M2.5 10.25H5m-2.5 0v2.5M2.5 8a5.5 5.5 0 0 1 9.39-3.89L13.5 5.75M13.5 5.75H11m2.5 0v-2.5"
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.25"
                            />
                        </svg>
                    </span>
                    {refreshing ? "Refreshing..." : "Refresh"}
                </button>
            </div>
        </div>
    )
}
