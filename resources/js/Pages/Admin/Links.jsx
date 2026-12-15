import AdminLayout from "@/Layouts/AdminLayout"
import SeoHead from "@/Components/SeoHead"
import { formatDate } from "@/Utils/date"
import { useEffect, useState } from "react"
import axios from "axios"

const th = "px-4 py-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-muted"

export default function Links({ auth }) {
    const [query, setQuery] = useState("")
    const [linksData, setLinksData] = useState(null)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const fetchLinks = (pageNumber = 1, searchQuery = query) => {
        setLoading(true)
        axios
            .get(route("service.admin.links"), {
                params: {
                    page: pageNumber,
                    search: searchQuery.trim() || undefined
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
            })
    }

    useEffect(() => {
        fetchLinks()
    }, [])

    const submit = (e) => {
        e.preventDefault()
        fetchLinks(1, query)
    }

    const links = linksData?.links ?? { data: [], total: 0, current_page: 1, last_page: 1 }

    return (
        <AdminLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                            Administration
                        </p>
                        <h2 className="mt-1 font-editorial text-3xl text-ink">Links</h2>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                        {Number(links.total).toLocaleString()} total
                    </span>
                </div>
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

                <form onSubmit={submit} className="flex max-w-md gap-2">
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search slug, destination, or owner"
                        className="w-full border border-line bg-white px-3 py-2 text-sm text-ink focus:border-ink focus:ring-0"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="border border-ink bg-ink px-5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-paper hover:text-ink disabled:opacity-50"
                    >
                        {loading ? "Searching..." : "Search"}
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
                                        onClick={() => fetchLinks(links.current_page - 1, query)}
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
                                        onClick={() => fetchLinks(links.current_page + 1, query)}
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
