import AdminLayout from "@/Layouts/AdminLayout"
import SeoHead from "@/Components/SeoHead"
import { formatDate } from "@/Utils/date"
import { useEffect, useState } from "react"
import axios from "axios"

const th = "px-4 py-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-muted"

export default function Users({ auth }) {
    const [query, setQuery] = useState("")
    const [usersData, setUsersData] = useState(null)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const fetchUsers = (pageNumber = 1, searchQuery = query) => {
        setLoading(true)
        axios
            .get(route("service.admin.users"), {
                params: {
                    page: pageNumber,
                    search: searchQuery.trim() || undefined
                }
            })
            .then(({ data }) => {
                setUsersData(data)
                setError("")
            })
            .catch(() => {
                setError("Users could not be loaded. Please refresh the page.")
            })
            .finally(() => {
                setLoading(false)
            })
    }

    useEffect(() => {
        fetchUsers()
    }, [])

    const submit = (e) => {
        e.preventDefault()
        fetchUsers(1, query)
    }

    const users = usersData?.users ?? { data: [], total: 0, current_page: 1, last_page: 1 }
    const adminIds = usersData?.adminIds ?? []

    return (
        <AdminLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                            Administration
                        </p>
                        <h2 className="mt-1 font-editorial text-3xl text-ink">Users</h2>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                        {Number(users.total).toLocaleString()} total
                    </span>
                </div>
            }
        >
            <SeoHead
                title="Admin Users"
                description="Find and review 301 Ping user accounts from the administration area. Search the user list and access account information needed to manage platform support and operations."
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
                        placeholder="Search name or email"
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

                {usersData === null ? (
                    <div className="mt-8 border border-line bg-white/40 px-6 py-12 text-center">
                        <p className="font-grotesk text-sm text-muted">Loading users...</p>
                    </div>
                ) : (
                    <>
                        <div className="mt-8 overflow-x-auto border border-line bg-white/40">
                            <table className="min-w-full text-sm">
                                <thead className="border-b border-line">
                                    <tr>
                                        <th className={th}>ID</th>
                                        <th className={th}>Name</th>
                                        <th className={th}>Email</th>
                                        <th className={th}>Subscription</th>
                                        <th className={th}>Verified</th>
                                        <th className={th}>Links</th>
                                        <th className={th}>Joined</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.data.map((u) => {
                                        const tier = u.subscription?.tier || "Free"
                                        const isSubscribed = Boolean(u.subscription?.is_subscribed)

                                        return (
                                            <tr key={u.id} className="border-b border-line last:border-b-0">
                                                <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted">
                                                    {u.id}
                                                </td>
                                                <td className="px-4 py-3 text-ink">
                                                    {u.name}
                                                    {adminIds.includes(u.id) && (
                                                        <span className="ml-2 border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-accent-dark">
                                                            Admin
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-muted">{u.email}</td>
                                                <td className="px-4 py-3 font-mono text-xs">
                                                    {isSubscribed ? (
                                                        <span className="border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-accent-dark">
                                                            {tier}
                                                        </span>
                                                    ) : (
                                                        <span className="text-muted">Free</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                                                    {u.email_verified_at ? "Yes" : "No"}
                                                </td>
                                                <td className="px-4 py-3 font-mono tabular-nums">
                                                    {u.hyperlinks_count}
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs text-muted">
                                                    {formatDate(u.created_at)}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                    {users.data.length === 0 && (
                                        <tr>
                                            <td colSpan={7} className="px-4 py-8 text-center text-muted">
                                                No users found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {users.last_page > 1 && (
                            <div className="mt-6 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
                                {users.current_page > 1 ? (
                                    <button
                                        type="button"
                                        onClick={() => fetchUsers(users.current_page - 1, query)}
                                        className="text-ink hover:text-accent-dark"
                                    >
                                        ← Previous
                                    </button>
                                ) : (
                                    <span />
                                )}
                                <span className="text-muted">
                                    Page {users.current_page} / {users.last_page}
                                </span>
                                {users.current_page < users.last_page ? (
                                    <button
                                        type="button"
                                        onClick={() => fetchUsers(users.current_page + 1, query)}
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
