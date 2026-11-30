import AdminLayout from "@/Layouts/AdminLayout"
import { Link, router } from "@inertiajs/react"
import SeoHead from "@/Components/SeoHead"
import { useState } from "react"

const th = "px-4 py-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-muted"

export default function Links({ auth, links, search }) {
    const [query, setQuery] = useState(search || "")

    const submit = (e) => {
        e.preventDefault()
        router.get(route("admin.links"), { search: query }, { preserveState: true, replace: true })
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
                        className="border border-ink bg-ink px-5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-paper hover:text-ink"
                    >
                        Search
                    </button>
                </form>

                <div className="mt-8 overflow-x-auto border border-line bg-white/40">
                    <table className="min-w-full text-sm">
                        <thead className="border-b border-line">
                            <tr>
                                <th className={th}>Slug</th>
                                <th className={th}>Destination</th>
                                <th className={th}>Owner</th>
                                <th className={th}>Visits</th>
                                <th className={th}>Created</th>
                            </tr>
                        </thead>
                        <tbody>
                            {links.data.map((link) => (
                                <tr key={link.id} className="border-b border-line last:border-b-0">
                                    <td className="px-4 py-3 font-mono text-xs text-muted">{link.shot_slug}</td>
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
                                    <td className="px-4 py-3 font-mono tabular-nums">{link.visits}</td>
                                    <td className="px-4 py-3 font-mono text-xs text-muted">
                                        {new Date(link.created_at).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                            {links.data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-4 py-8 text-center text-muted">
                                        No links found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {links.last_page > 1 && (
                    <div className="mt-6 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
                        {links.prev_page_url ? (
                            <Link href={links.prev_page_url} className="text-ink hover:text-accent-dark">
                                ← Previous
                            </Link>
                        ) : (
                            <span />
                        )}
                        <span className="text-muted">
                            Page {links.current_page} / {links.last_page}
                        </span>
                        {links.next_page_url ? (
                            <Link href={links.next_page_url} className="text-ink hover:text-accent-dark">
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
