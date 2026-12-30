import AdminLayout from "@/Layouts/AdminLayout"
import AdminPageHeader from "@/Components/AdminPageHeader"
import SeoHead from "@/Components/SeoHead"
import { formatDate } from "@/Utils/date"
import { useEffect, useState } from "react"
import axios from "axios"

const th = "px-4 py-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-muted"

export default function Links({ auth }) {
    const [query, setQuery] = useState("")
    const [sort, setSort] = useState("created_at")
    const [direction, setDirection] = useState("desc")
    const [linksData, setLinksData] = useState(null)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const [refreshing, setRefreshing] = useState(false)

    const fetchLinks = (
        pageNumber = 1,
        searchQuery = query,
        sortField = sort,
        sortDirection = direction,
        isRefresh = false
    ) => {
        setLoading(true)
        if (isRefresh) setRefreshing(true)

        return axios
            .get(route("service.admin.links"), {
                params: {
                    page: pageNumber,
                    search: searchQuery.trim() || undefined,
                    sort: sortField,
                    direction: sortDirection
                }
            })
            .then(({ data }) => {
                setLinksData(data)
                setError("")
            })
            .catch(() => {
                setError("Links could not be loaded. Please refresh the page.")
            })
            .finally(() => {
                setLoading(false)
                if (isRefresh) setRefreshing(false)
            })
    }

    useEffect(() => {
        fetchLinks()
    }, [])

    const submit = (e) => {
        e.preventDefault()
        fetchLinks(1, query, sort, direction)
    }

    const links = linksData?.links ?? { data: [], total: 0, current_page: 1, last_page: 1 }
    const refresh = () => fetchLinks(links.current_page, query, sort, direction, true)

    const changeSort = (field) => {
        setSort(field)
    }

    const changeDirection = (value) => {
        setDirection(value)
    }

    return (
        <AdminLayout
            user={auth.user}
            header={
                <AdminPageHeader
                    title="Links"
                    total={links.total}
                    onRefresh={refresh}
                    refreshing={refreshing}
                />
            }
        >
            <SeoHead
                title="Admin Links"
                description="Review all 301 Ping short links in the administration area. Search the complete link catalog and monitor ownership, status, and engagement."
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

                <form onSubmit={submit} className="flex flex-col gap-3 md:flex-row md:items-end">
                    <label className="flex w-full max-w-md flex-col gap-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                            Search links
                        </span>
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search slug, destination, or owner"
                            className="h-10 w-full border border-line bg-white px-3 text-sm text-ink focus:border-ink focus:ring-0"
                        />
                    </label>
                    <label className="flex w-full max-w-[11rem] flex-col gap-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                            Sort by
                        </span>
                        <select
                            value={sort}
                            onChange={(e) => changeSort(e.target.value)}
                            className="h-10 w-full border border-line bg-white px-3 text-sm text-ink focus:border-ink focus:ring-0"
                        >
                            <option value="created_at">Created date</option>
                            <option value="visits">Visits</option>
                            <option value="slug">Slug</option>
                            <option value="destination">Destination</option>
                            <option value="premium">Premium status</option>
                        </select>
                    </label>
                    <label className="flex w-full max-w-[9rem] flex-col gap-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                            Order
                        </span>
                        <select
                            value={direction}
                            onChange={(e) => changeDirection(e.target.value)}
                            className="h-10 w-full border border-line bg-white px-3 text-sm text-ink focus:border-ink focus:ring-0"
                        >
                            <option value="desc">Highest / newest</option>
                            <option value="asc">Lowest / oldest</option>
                        </select>
                    </label>
                    <button
                        type="submit"
                        disabled={loading}
                        className="border border-ink bg-ink px-5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-paper hover:text-ink disabled:opacity-50"
                    >
                        {loading && !refreshing ? "Searching..." : "Search"}
                    </button>
                </form>

                {linksData === null ? (
                    <div className="mt-8 border border-line bg-white/40 px-6 py-12 text-center">
                        <p className="font-grotesk text-sm text-muted">Loading links...</p>
                    </div>
                ) : (
                    <>
                        <div className="mt-8 overflow-x-auto border border-line bg-white/40">
                            <table className="min-w-full text-sm">
                                <thead className="border-b border-line">
                                    <tr>
                                        <th className={th}>Slug</th>
                                        <th className={th}>Destination</th>
                                        <th className={th}>Owner</th>
                                        <th className={th}>Premium</th>
                                        <th className={th}>Visits</th>
                                        <th className={th}>Created</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {links.data.map((link) => (
                                        <tr key={link.id} className="border-b border-line last:border-b-0">
                                            <td className="px-4 py-3 font-mono text-xs text-muted">
                                                {link.shot_slug}
                                            </td>
                                            <td className="max-w-[28rem] px-4 py-3 align-top text-muted">
                                                <a
                                                    href={link.url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="break-all text-ink underline-offset-2 hover:underline"
                                                >
                                                    {link.url}
                                                </a>
                                            </td>
                                            <td className="px-4 py-3 text-muted">
                                                {link.user?.name || "Unknown"}
                                                {link.user?.email && (
                                                    <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-muted/80">
                                                        {link.user.email}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 font-mono text-xs">
                                                {link.is_premium_slug ? (
                                                    <>
                                                        <span className="text-ink">Premium</span>
                                                        <span className="mt-1 block text-muted">
                                                            {link.premium_slug_renews_at
                                                                ? `${link.premium_slug_canceled ? "Expires" : "Renews"} ${formatDate(link.premium_slug_renews_at)}`
                                                                : "Date unavailable"}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="text-muted">Standard</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 font-mono tabular-nums">{link.visits}</td>
                                            <td className="px-4 py-3 font-mono text-xs text-muted">
                                                {formatDate(link.created_at)}
                                            </td>
                                        </tr>
                                    ))}
                                    {links.data.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="px-4 py-8 text-center text-muted">
                                                No links found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {links.last_page > 1 && (
                            <div className="mt-6 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
                                {links.current_page > 1 ? (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            fetchLinks(links.current_page - 1, query, sort, direction)
                                        }
                                        className="text-ink hover:text-accent-dark"
                                    >
                                        ← Previous
                                    </button>
                                ) : (
                                    <span />
                                )}
                                <span className="text-muted">
                                    Page {links.current_page} / {links.last_page}
                                </span>
                                {links.current_page < links.last_page ? (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            fetchLinks(links.current_page + 1, query, sort, direction)
                                        }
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
