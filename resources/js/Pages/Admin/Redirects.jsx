import AdminLayout from "@/Layouts/AdminLayout"
import { Link, router } from "@inertiajs/react"
import SeoHead from "@/Components/SeoHead"
import { useState } from "react"

const th = "px-4 py-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-muted"

export default function Redirects({ auth, redirects, search }) {
    const [query, setQuery] = useState(search || "")

    const submit = (e) => {
        e.preventDefault()
        router.get(route("admin.redirects"), { search: query }, { preserveState: true, replace: true })
    }

    return (
        <AdminLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                            Administration
                        </p>
                        <h2 className="mt-1 font-editorial text-3xl text-ink">Redirects</h2>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                        {Number(redirects.total).toLocaleString()} total
                    </span>
                </div>
            }
        >
            <SeoHead
                title="Admin Redirects"
                description="Review all redirected URLs in the administration area in latest order, monitor incoming traffic, referrers, and destination addresses."
                noindex
            />

            <div className="px-6 py-10 md:px-10">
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
                        className="border border-ink bg-ink px-5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-paper hover:text-ink"
                    >
                        Search
                    </button>
                </form>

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
                                            {location && <span className="block text-ink">{location}</span>}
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
                                            {new Date(item.visited_at || item.created_at).toLocaleString()}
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
                        {redirects.prev_page_url ? (
                            <Link href={redirects.prev_page_url} className="text-ink hover:text-accent-dark">
                                ← Previous
                            </Link>
                        ) : (
                            <span />
                        )}
                        <span className="text-muted">
                            Page {redirects.current_page} / {redirects.last_page}
                        </span>
                        {redirects.next_page_url ? (
                            <Link href={redirects.next_page_url} className="text-ink hover:text-accent-dark">
                                Next →
                            </Link>
                        ) : (
                            <span />
                        )}
                    </div>
                )}
            </div>
        </AdminLayout>
    )
}
