import AdminLayout from "@/Layouts/AdminLayout"
import AdminPageHeader from "@/Components/AdminPageHeader"
import SeoHead from "@/Components/SeoHead"
import { formatDate } from "@/Utils/date"
import { useEffect, useState } from "react"
import axios from "axios"

const th = "px-4 py-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-muted"

export default function Users({ auth }) {
    const [query, setQuery] = useState("")
    const [verificationStatus, setVerificationStatus] = useState("")
    const [sort, setSort] = useState("created_at")
    const [direction, setDirection] = useState("desc")
    const [usersData, setUsersData] = useState(null)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const [refreshing, setRefreshing] = useState(false)

    const fetchUsers = (
        pageNumber = 1,
        searchQuery = query,
        status = verificationStatus,
        sortField = sort,
        sortDirection = direction,
        isRefresh = false
    ) => {
        setLoading(true)
        if (isRefresh) setRefreshing(true)

        return axios
            .get(route("service.admin.users"), {
                params: {
                    page: pageNumber,
                    search: searchQuery.trim() || undefined,
                    verification_status: status || undefined,
                    sort: sortField,
                    direction: sortDirection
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
                if (isRefresh) setRefreshing(false)
            })
    }

    useEffect(() => {
        fetchUsers()
    }, [])

    const submit = (e) => {
        e.preventDefault()
        fetchUsers(1, query, verificationStatus, sort, direction)
    }

    const users = usersData?.users ?? { data: [], total: 0, current_page: 1, last_page: 1 }
    const adminIds = usersData?.adminIds ?? []
    const refresh = () => fetchUsers(users.current_page, query, verificationStatus, sort, direction, true)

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
                    title="Users"
                    total={users.total}
                    onRefresh={refresh}
                    refreshing={refreshing}
                />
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

                <form onSubmit={submit} className="flex flex-col gap-3 md:flex-row md:items-end">
                    <label className="flex w-full max-w-md flex-col gap-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                            Search users
                        </span>
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search name or email"
                            className="h-10 w-full border border-line bg-white px-3 text-sm text-ink focus:border-ink focus:ring-0"
                        />
                    </label>
                    <label className="flex w-full max-w-[10rem] flex-col gap-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                            Verification
                        </span>
                        <select
                            value={verificationStatus}
                            onChange={(e) => setVerificationStatus(e.target.value)}
                            className="h-10 w-full border border-line bg-white px-3 text-sm text-ink focus:border-ink focus:ring-0"
                        >
                            <option value="">All users</option>
                            <option value="verified">Verified</option>
                            <option value="unverified">Unverified</option>
                        </select>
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
                            <option value="created_at">Joined date</option>
                            <option value="name">Name</option>
                            <option value="links">Links created</option>
                            <option value="visits">Visits</option>
                            <option value="verification">Verification</option>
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
                        className="h-10 border border-ink bg-ink px-5 font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-paper hover:text-ink disabled:opacity-50 md:mb-0"
                    >
                        {loading && !refreshing ? "Searching..." : "Search"}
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
                                        <th className={th}>Visits</th>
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
                                                <td className="px-4 py-3 font-mono tabular-nums">
                                                    {u.hyperlinks_sum_visits}
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs text-muted">
                                                    {formatDate(u.created_at)}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                    {users.data.length === 0 && (
                                        <tr>
                                            <td colSpan={8} className="px-4 py-8 text-center text-muted">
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
                                        onClick={() =>
                                            fetchUsers(
                                                users.current_page - 1,
                                                query,
                                                verificationStatus,
                                                sort,
                                                direction
                                            )
                                        }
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
                                        onClick={() =>
                                            fetchUsers(
                                                users.current_page + 1,
                                                query,
                                                verificationStatus,
                                                sort,
                                                direction
                                            )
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
