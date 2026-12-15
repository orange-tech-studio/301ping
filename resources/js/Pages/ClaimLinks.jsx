import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout"
import SeoHead from "@/Components/SeoHead"
import { formatDate } from "@/Utils/date"
import { useToast } from "@/Components/ToastProvider"
import { Link } from "@inertiajs/react"
import { useEffect, useState } from "react"
import axios from "axios"

export default function ClaimLinks({ auth }) {
    const showToast = useToast()
    const [claimableLinks, setClaimableLinks] = useState([])
    const [unclaimedLinksCount, setUnclaimedLinksCount] = useState(0)
    const [loading, setLoading] = useState(true)
    const [claimingId, setClaimingId] = useState(null)
    const [claimingAll, setClaimingAll] = useState(false)
    const [copiedSlug, setCopiedSlug] = useState(null)

    useEffect(() => {
        setLoading(true)
        axios
            .get(route("service.links.claimable"))
            .then(({ data }) => {
                setClaimableLinks(data.links || [])
                setUnclaimedLinksCount((data.links || []).length)
            })
            .catch(() => {
                showToast("Failed to load claimable links. Please refresh the page.", "error")
            })
            .finally(() => {
                setLoading(false)
            })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const copyToClipboard = async (url, slug) => {
        try {
            await navigator.clipboard.writeText(url)
            setCopiedSlug(slug)
            showToast("Short link copied to clipboard", "info")
            setTimeout(() => setCopiedSlug(null), 2000)
        } catch {
            showToast("Failed to copy link", "error")
        }
    }

    const handleClaimSingle = async (link) => {
        if (claimingId || claimingAll) return

        setClaimingId(link.id)
        try {
            const response = await axios.post(route("service.links.claim", link.id))
            if (response.data.status) {
                showToast(response.data.message || "Link claimed successfully.", "success")
                setClaimableLinks((prev) => prev.filter((item) => item.id !== link.id))
                setUnclaimedLinksCount(response.data.remaining_count)
            } else {
                showToast(response.data.message || "Failed to claim link.", "error")
            }
        } catch (error) {
            const message = error.response?.data?.message || "Failed to claim link. Please try again."
            showToast(message, "error")
        } finally {
            setClaimingId(null)
        }
    }

    const handleClaimAll = async () => {
        if (claimingId || claimingAll || claimableLinks.length === 0) return

        setClaimingAll(true)
        try {
            const response = await axios.post(route("service.links.claim-all"))
            if (response.data.status) {
                showToast(response.data.message || "All links claimed successfully.", "success")
                setClaimableLinks([])
                setUnclaimedLinksCount(0)
            } else {
                showToast(response.data.message || "Failed to claim links.", "error")
            }
        } catch (error) {
            const message = error.response?.data?.message || "Failed to claim links. Please try again."
            showToast(message, "error")
        } finally {
            setClaimingAll(false)
        }
    }

    return (
        <AuthenticatedLayout
            user={auth.user}
            unclaimedLinksCount={unclaimedLinksCount}
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                                Welcome to 301
                            </span>
                        </div>
                        <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-ink md:text-3xl">
                            Claim your links
                        </h1>
                        <p className="mt-1 font-grotesk text-sm text-muted">
                            {loading
                                ? "Checking for links you created before registering..."
                                : claimableLinks.length > 0
                                  ? "We found links you created before registering. Claim them to manage them in your account."
                                  : "No unclaimed links remaining for this browser session."}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link
                            href={route("dashboard")}
                            className="inline-flex items-center justify-center border border-line bg-paper px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-ink transition hover:border-ink hover:bg-sand focus:outline-none"
                        >
                            Continue to dashboard &rarr;
                        </Link>
                    </div>
                </div>
            }
        >
            <SeoHead title="Claim your links" />

            <div className="mx-auto max-w-grid px-6 py-8 md:px-10 lg:px-16">
                {loading ? (
                    <div className="border border-line bg-paper p-8 md:p-12 text-center max-w-xl mx-auto">
                        <svg className="mx-auto h-6 w-6 animate-spin text-ink" fill="none" viewBox="0 0 24 24">
                            <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                            />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        <p className="mt-3 font-grotesk text-sm text-muted">Loading your claimable links...</p>
                    </div>
                ) : claimableLinks.length > 0 ? (
                    <div className="space-y-6">
                        <div className="flex flex-col gap-4 border border-line bg-sand/30 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                            <div>
                                <h2 className="font-serif text-base font-semibold text-ink">
                                    {claimableLinks.length} {claimableLinks.length === 1 ? "Link" : "Links"}{" "}
                                    ready to claim
                                </h2>
                                <p className="mt-0.5 text-xs text-muted font-grotesk">
                                    Claim individual links or add all of them to your account with a single
                                    click.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleClaimAll}
                                disabled={claimingAll || claimingId !== null}
                                className="inline-flex items-center justify-center gap-2 border border-ink bg-ink px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-paper transition hover:bg-ink/90 disabled:opacity-50"
                            >
                                {claimingAll ? (
                                    <>
                                        <svg
                                            className="h-4 w-4 animate-spin text-paper"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                        >
                                            <circle
                                                className="opacity-25"
                                                cx="12"
                                                cy="12"
                                                r="10"
                                                stroke="currentColor"
                                                strokeWidth="4"
                                            />
                                            <path
                                                className="opacity-75"
                                                fill="currentColor"
                                                d="M4 12a8 8 0 018-8v8H4z"
                                            />
                                        </svg>
                                        Claiming all...
                                    </>
                                ) : (
                                    `Claim all (${claimableLinks.length})`
                                )}
                            </button>
                        </div>

                        <div className="border border-line bg-paper overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm font-grotesk">
                                    <thead>
                                        <tr className="border-b border-line bg-sand/20 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                            <th className="py-3 px-4 md:px-6">Short Link</th>
                                            <th className="py-3 px-4 md:px-6">Destination</th>
                                            <th className="py-3 px-4 text-center">Visits</th>
                                            <th className="py-3 px-4 hidden sm:table-cell">Created</th>
                                            <th className="py-3 px-4 md:px-6 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-line">
                                        {claimableLinks.map((link) => {
                                            const isClaiming = claimingId === link.id
                                            return (
                                                <tr
                                                    key={link.id}
                                                    className="transition-colors hover:bg-sand/10"
                                                >
                                                    <td className="py-4 px-4 md:px-6 align-middle font-mono">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-medium text-ink">
                                                                {link.shot_slug}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    copyToClipboard(
                                                                        link.shortened_url,
                                                                        link.shot_slug
                                                                    )
                                                                }
                                                                title="Copy short link"
                                                                className="text-muted hover:text-ink transition"
                                                            >
                                                                {copiedSlug === link.shot_slug ? (
                                                                    <span className="text-[10px] text-emerald-600 font-mono">
                                                                        Copied
                                                                    </span>
                                                                ) : (
                                                                    <svg
                                                                        className="h-3.5 w-3.5"
                                                                        fill="none"
                                                                        viewBox="0 0 24 24"
                                                                        stroke="currentColor"
                                                                    >
                                                                        <path
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                            strokeWidth="2"
                                                                            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                                                                        />
                                                                    </svg>
                                                                )}
                                                            </button>
                                                        </div>
                                                    </td>
                                                    <td className="py-4 px-4 md:px-6 align-middle max-w-xs md:max-w-md truncate">
                                                        <a
                                                            href={link.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-muted hover:text-ink underline decoration-line/60 hover:decoration-ink transition truncate block"
                                                            title={link.url}
                                                        >
                                                            {link.url}
                                                        </a>
                                                    </td>
                                                    <td className="py-4 px-4 align-middle text-center font-mono text-xs text-muted">
                                                        {link.visits ?? 0}
                                                    </td>
                                                    <td className="py-4 px-4 align-middle font-mono text-xs text-muted hidden sm:table-cell">
                                                        {formatDate(link.formatted_created_at, "Just now")}
                                                    </td>
                                                    <td className="py-4 px-4 md:px-6 align-middle text-right">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleClaimSingle(link)}
                                                            disabled={isClaiming || claimingAll}
                                                            className="inline-flex items-center justify-center gap-1.5 border border-line bg-paper px-3 py-1.5 font-mono text-xs uppercase tracking-[0.12em] text-ink transition hover:border-ink hover:bg-sand disabled:opacity-50"
                                                        >
                                                            {isClaiming ? (
                                                                <>
                                                                    <svg
                                                                        className="h-3.5 w-3.5 animate-spin"
                                                                        fill="none"
                                                                        viewBox="0 0 24 24"
                                                                    >
                                                                        <circle
                                                                            className="opacity-25"
                                                                            cx="12"
                                                                            cy="12"
                                                                            r="10"
                                                                            stroke="currentColor"
                                                                            strokeWidth="4"
                                                                        />
                                                                        <path
                                                                            className="opacity-75"
                                                                            fill="currentColor"
                                                                            d="M4 12a8 8 0 018-8v8H4z"
                                                                        />
                                                                    </svg>
                                                                    Claiming...
                                                                </>
                                                            ) : (
                                                                "Claim"
                                                            )}
                                                        </button>
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="border border-line bg-paper p-8 md:p-12 text-center max-w-xl mx-auto space-y-4">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-line bg-sand/30">
                            <svg
                                className="h-6 w-6 text-ink"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="1.5"
                                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                        </div>
                        <h2 className="font-serif text-xl font-bold text-ink">No claimable links</h2>
                        <p className="font-grotesk text-sm text-muted leading-relaxed">
                            There are no guest links to claim in this session. All links created in this browser
                            profile are already associated with your account, or none were created prior to
                            signing up.
                        </p>
                        <div className="pt-2">
                            <Link
                                href={route("dashboard")}
                                className="inline-flex items-center justify-center border border-ink bg-ink px-6 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-paper transition hover:bg-ink/90"
                            >
                                Go to Dashboard &rarr;
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    )
}
