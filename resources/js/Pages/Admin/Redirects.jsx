import AdminLayout from "@/Layouts/AdminLayout"
import AdminPageHeader from "@/Components/AdminPageHeader"
import SeoHead from "@/Components/SeoHead"
import { formatDate } from "@/Utils/date"
import { useEffect, useState } from "react"
import axios from "axios"

const th = "px-4 py-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-muted"

export default function Redirects({ auth }) {
    const [query, setQuery] = useState("")
    const [redirectsData, setRedirectsData] = useState(null)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const [refreshing, setRefreshing] = useState(false)

    const fetchRedirects = (pageNumber = 1, searchQuery = query, isRefresh = false) => {
        setLoading(true)
        if (isRefresh) setRefreshing(true)

        return axios
            .get(route("service.admin.redirects"), {
                params: {
                    page: pageNumber,
                    search: searchQuery.trim() || undefined
                }
            })
            .then(({ data }) => {
                setRedirectsData(data)
                setError("")
            })
            .catch(() => {
                setError("Redirects could not be loaded. Please refresh the page.")
            })
            .finally(() => {
                setLoading(false)
                if (isRefresh) setRefreshing(false)
            })
    }

    useEffect(() => {
        fetchRedirects()
    }, [])

    const submit = (e) => {
        e.preventDefault()
        fetchRedirects(1, query)
    }

    const redirects = redirectsData?.redirects ?? { data: [], total: 0, current_page: 1, last_page: 1 }
    const refresh = () => fetchRedirects(redirects.current_page, query, true)

    return (
        <AdminLayout
            user={auth.user}
            header={
                <AdminPageHeader
                    title="Redirects"
                    total={redirects.total}
                    onRefresh={refresh}
                    refreshing={refreshing}
                />
            }
        >
            <SeoHead
                title="Admin Redirects"
                description="Review all redirected URLs in the administration area in latest order, monitor incoming traffic, referrers, and destination addresses."
                noindex
            />

            <div className="px-6 py-10 md:px-10">
                {error && (
                    <p
                        className="mb-6 border border-line bg-paper p-4 font-mono text-sm text-accent-dark"
                        role="alert"
                    >
                        {error}
                    </p>
                )}

                <form onSubmit={submit} className="flex max-w-md gap-2">
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search destination, slug, referer, or IP"
                        className="w-full border border-line bg-white px-3 py-2 text-sm text-ink focus:border-ink focus:ring-0"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="border border-ink bg-ink px-5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-paper hover:text-ink disabled:opacity-50"
                    >
                        {loading && !refreshing ? "Searching..." : "Search"}
                    </button>
                </form>

                {redirectsData === null ? (
                    <div className="mt-8 border border-line bg-white/40 px-6 py-12 text-center">
                        <p className="font-grotesk text-sm text-muted">Loading redirects...</p>
                    </div>
                ) : (
                    <>
                        <div className="mt-8 overflow-x-auto border border-line bg-white/40">
                            <table className="min-w-full text-sm">
                                <thead className="border-b border-line">
                                    <tr>
                                        <th className={th}>Destination</th>
                                        <th className={th}>Slug</th>
                                        <th className={th}>Owner</th>
                                        <th className={th}>Referer</th>
                                        <th className={th}>Client</th>
                                        <th className={th}>Redirected At</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {redirects.data.map((item) => {
                                        const destinationUrl = item.hyperlink?.url || item.url
                                        const location = [item.city, item.country_code || item.country]
                                            .filter(Boolean)
                                            .join(", ")
                                        const clientInfo = [item.browser, item.os].filter(Boolean).join(" / ")

                                        return (
                                            <tr key={item.id} className="border-b border-line last:border-b-0">
                                                <td className="max-w-[24rem] px-4 py-3 align-top text-muted">
                                                    {destinationUrl ? (
                                                        <a
                                                            href={destinationUrl}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="break-all text-ink underline-offset-2 hover:underline"
                                                        >
                                                            {destinationUrl}
                                                        </a>
                                                    ) : (
                                                        <span className="text-muted">—</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs text-muted">
                                                    {item.hyperlink?.shot_slug || "—"}
                                                </td>
                                                <td className="px-4 py-3 text-muted">
                                                    {item.hyperlink?.user?.name || "Anonymous"}
                                                    {item.hyperlink?.user?.email && (
                                                        <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-muted/80">
                                                            {item.hyperlink.user.email}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="max-w-[14rem] px-4 py-3 text-xs text-muted">
                                                    <span
                                                        className="truncate block"
                                                        title={item.referer || item.referer_host || "Direct"}
                                                    >
                                                        {item.referer_host || item.referer || "Direct"}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted">
                                                    {location && (
                                                        <span className="block text-ink">{location}</span>
                                                    )}
                                                    {clientInfo && (
                                                        <span className="block font-mono text-[10px] text-muted/80">
                                                            {clientInfo}
                                                        </span>
                                                    )}
                                                    {item.ip && !location && (
                                                        <span className="font-mono text-[10px] text-muted/80">
                                                            {item.ip}
                                                        </span>
                                                    )}
                                                    {!location && !clientInfo && !item.ip && "—"}
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs text-muted whitespace-nowrap">
                                                    {formatDate(item.visited_at || item.created_at)}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                    {redirects.data.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="px-4 py-8 text-center text-muted">
                                                No redirects found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {redirects.last_page > 1 && (
                            <div className="mt-6 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
                                {redirects.current_page > 1 ? (
                                    <button
                                        type="button"
                                        onClick={() => fetchRedirects(redirects.current_page - 1, query)}
                                        className="text-ink hover:text-accent-dark"
                                    >
                                        ← Previous
                                    </button>
                                ) : (
                                    <span />
                                )}
                                <span className="text-muted">
                                    Page {redirects.current_page} / {redirects.last_page}
                                </span>
                                {redirects.current_page < redirects.last_page ? (
                                    <button
                                        type="button"
                                        onClick={() => fetchRedirects(redirects.current_page + 1, query)}
                                        className="text-ink hover:text-accent-dark"
                                    >
                                        Next →
                                    </button>
                                ) : (
                                    <span />
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        </AdminLayout>
    )
}
