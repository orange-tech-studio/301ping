import { useState } from "react"
import ArrowIcon from "@/Components/Home/ArrowIcon"
import GuestClaimModal from "@/Components/GuestClaimModal"
import { useTranslation } from "@/i18n"
import { usePage } from "@inertiajs/react"
import PasswordProtection from "@/Components/PasswordProtection"
import LinkExpiration from "@/Components/LinkExpiration"
import axios from "axios"

const getCharacterCount = (value) => [...value].length

/**
 * The core product interaction. Same request/response contract as before
 * (POST service.shorten -> { short_url, qr_code }), redesigned as a single
 * typographic instrument instead of a rounded "SaaS card".
 */
export default function UrlShortener({ onSuccess, home = false } = {}) {
    const { t } = useTranslation()
    const user = usePage().props.auth?.user
    const [url, setUrl] = useState("")
    const [error, setError] = useState(null)
    const [shortUrl, setShortUrl] = useState(null)
    const [originalUrlCharacterCount, setOriginalUrlCharacterCount] = useState(null)
    const [qrCode, setQrCode] = useState(null)
    const [copied, setCopied] = useState(false)
    const [shareCopied, setShareCopied] = useState(false)
    const [downloading, setDownloading] = useState(false)
    const [sharing, setSharing] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [unclaimedLinksCount, setUnclaimedLinksCount] = useState(null)
    const [showClaimModal, setShowClaimModal] = useState(false)
    const [linkId, setLinkId] = useState(null)
    const [isPasswordProtected, setIsPasswordProtected] = useState(false)

    const handleReset = () => {
        setUrl("")
        setError(null)
        setShortUrl(null)
        setOriginalUrlCharacterCount(null)
        setQrCode(null)
        setCopied(false)
        setShareCopied(false)
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        setError(null)
        setShortUrl(null)
        setOriginalUrlCharacterCount(null)
        setQrCode(null)
        setCopied(false)
        setShareCopied(false)

        if (!url) {
            setError(t("A URL is required."))
            setTimeout(() => setError(null), 3000)
            return
        }

        try {
            const parsed = new URL(url)
            const submittedUrlCharacterCount = getCharacterCount(url)
            setSubmitting(true)
            axios
                .post(route("service.shorten"), { url: parsed.href })
                .then((response) => {
                    setShortUrl(response.data.short_url)
                    setOriginalUrlCharacterCount(submittedUrlCharacterCount)
                    setQrCode(response.data.qr_code)
                    setLinkId(response.data.link_id)
                    setIsPasswordProtected(response.data.is_password_protected)
                    setUnclaimedLinksCount(response.data.unclaimed_links_count)
                    if (onSuccess) {
                        onSuccess(response.data)
                    }
                })
                .catch(() => {
                    setError(t("Something went wrong. Please try again."))
                    setTimeout(() => setError(null), 3000)
                })
                .finally(() => setSubmitting(false))
        } catch (e) {
            setError(t("That doesn't look like a valid URL."))
            setTimeout(() => setError(null), 3000)
        }
    }

    const handleCopy = () => {
        navigator.clipboard
            .writeText(shortUrl)
            .then(() => {
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
            })
            .catch(() => {
                setError(t("Could not copy the link. Please try again."))
            })
        if (unclaimedLinksCount > 0) setShowClaimModal(true)
    }

    const handleShare = async () => {
        if (!shortUrl || sharing) return
        if (unclaimedLinksCount > 0) setShowClaimModal(true)

        if (!navigator.share) {
            navigator.clipboard
                .writeText(shortUrl)
                .then(() => {
                    setShareCopied(true)
                    setTimeout(() => setShareCopied(false), 2000)
                })
                .catch(() => {
                    setError(t("Could not copy the link. Please try again."))
                })
            return
        }

        setSharing(true)
        try {
            await navigator.share({ url: shortUrl })
        } catch (err) {
            if (err?.name !== "AbortError") {
                setError(t("Could not share the link. Please try again."))
            }
        } finally {
            setSharing(false)
        }
    }

    const handleDownloadQr = async () => {
        if (!qrCode && !shortUrl) return
        if (unclaimedLinksCount > 0) setShowClaimModal(true)
        setDownloading(true)
        try {
            if (qrCode) {
                const { data: blob } = await axios.get(qrCode, { responseType: "blob" })
                const blobUrl = window.URL.createObjectURL(blob)
                const link = document.createElement("a")
                link.href = blobUrl
                const slug = shortUrl ? shortUrl.split("/").pop() : "qrcode"
                link.download = `${slug}-qrcode.png`
                document.body.appendChild(link)
                link.click()
                document.body.removeChild(link)
                window.URL.revokeObjectURL(blobUrl)
            } else if (shortUrl) {
                const slug = shortUrl.split("/").pop()
                const { downloadQrCodeWithLogo } = await import("@/Utils/qrCode")
                await downloadQrCodeWithLogo(shortUrl, `${slug}-qrcode.png`)
            }
        } catch (err) {
            console.error("Failed to download QR code", err)
            if (shortUrl) {
                const slug = shortUrl.split("/").pop()
                const { downloadQrCodeWithLogo } = await import("@/Utils/qrCode")
                await downloadQrCodeWithLogo(shortUrl, `${slug}-qrcode.png`)
            }
        } finally {
            setDownloading(false)
        }
    }

    return (
        <div className="w-full">
            <GuestClaimModal
                show={showClaimModal}
                count={unclaimedLinksCount}
                onClose={() => setShowClaimModal(false)}
            />
            <form onSubmit={handleSubmit} noValidate>
                <label
                    htmlFor="url"
                    className="mb-3 block font-mono text-[11px] uppercase tracking-[0.18em] text-ink"
                >
                    {t("Paste URL")}
                </label>

                <div className="border-t-2 border-ink" />
                <div
                    className={`flex gap-4 py-4 border-b border-line focus-within:border-b-2 focus-within:border-accent focus-within:pb-[15px] transition-[padding,border] duration-200 ${home ? "flex-col items-stretch sm:flex-row sm:items-end" : "items-end"}`}
                >
                    <input
                        type="text"
                        name="url"
                        id="url"
                        inputMode="url"
                        autoComplete="off"
                        placeholder="https://your-long-url.com/..."
                        aria-describedby={error ? "url-error url-character-count" : "url-character-count"}
                        aria-invalid={!!error}
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="peer w-full min-w-0 border-0 bg-transparent p-0 font-mono text-base sm:text-lg text-ink placeholder:text-muted focus:ring-0 focus:outline-none"
                        autoFocus={true}
                    />
                    <button
                        type="submit"
                        disabled={submitting}
                        className={`group shrink-0 inline-flex items-center gap-2 font-grotesk text-sm font-semibold uppercase tracking-[0.08em] text-ink hover:text-accent-dark disabled:opacity-50 disabled:cursor-wait transition-colors py-1 ${home ? "self-end" : ""}`}
                    >
                        {submitting ? t("Generating") : t("Generate")}
                        <ArrowIcon />
                    </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                    <p id="url-character-count" className="font-mono text-xs text-muted" aria-live="polite">
                        {t("Pasted URL: {count} characters", { count: getCharacterCount(url) })}
                    </p>
                    {url && (
                        <>
                            <span className="font-mono text-xs text-muted" aria-hidden="true">
                                |
                            </span>
                            <button
                                type="button"
                                onClick={handleReset}
                                disabled={submitting || downloading}
                                className="font-mono text-xs text-muted hover:text-ink disabled:opacity-50 transition-colors"
                            >
                                {t("Reset")}
                            </button>
                        </>
                    )}
                </div>
            </form>

            <div
                role="alert"
                className={`grid transition-all duration-300 ease-out ${
                    error ? "grid-rows-[1fr] opacity-100 mt-4" : "grid-rows-[0fr] opacity-0"
                }`}
            >
                <div className="overflow-hidden">
                    <p id="url-error" className="font-mono text-sm text-accent-dark">
                        {"// error: " + error}
                    </p>
                </div>
            </div>

            <div
                className={`grid transition-all duration-500 ease-out ${
                    shortUrl ? "grid-rows-[1fr] opacity-100 mt-8" : "grid-rows-[0fr] opacity-0"
                }`}
            >
                <div className="overflow-hidden">
                    <div className="border-t-2 border-ink pt-4">
                        <span className="block font-mono text-[11px] uppercase tracking-[0.18em] text-muted mb-2">
                            {t("Short URL")}
                        </span>
                        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
                            <a
                                href={shortUrl ?? "#"}
                                target="_blank"
                                rel="noreferrer"
                                aria-hidden={!shortUrl}
                                tabIndex={shortUrl ? undefined : -1}
                                className="font-mono text-lg sm:text-xl text-ink hover:text-accent-dark break-all underline decoration-line decoration-1 underline-offset-4 hover:decoration-accent transition-colors"
                            >
                                {shortUrl}
                            </a>
                            <div className="flex flex-wrap items-center gap-6">
                                <button
                                    type="button"
                                    onClick={handleCopy}
                                    className="group shrink-0 inline-flex items-center gap-2 font-grotesk text-sm font-semibold uppercase tracking-[0.08em] text-ink hover:text-accent-dark transition-colors"
                                >
                                    {copied ? t("Copied") : t("Copy")}
                                    <ArrowIcon />
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDownloadQr}
                                    disabled={downloading}
                                    className="group shrink-0 inline-flex items-center gap-2 font-grotesk text-sm font-semibold uppercase tracking-[0.08em] text-ink hover:text-accent-dark disabled:opacity-50 transition-colors"
                                >
                                    {downloading ? t("Downloading...") : t("Download QR Code")}
                                    <ArrowIcon />
                                </button>
                                <button
                                    type="button"
                                    onClick={handleShare}
                                    disabled={sharing}
                                    className="group shrink-0 inline-flex items-center gap-2 font-grotesk text-sm font-semibold uppercase tracking-[0.08em] text-ink hover:text-accent-dark disabled:opacity-50 transition-colors"
                                >
                                    {sharing ? t("Sharing...") : shareCopied ? t("Copied") : t("Share")}
                                    <ArrowIcon />
                                </button>
                            </div>
                        </div>
                        <div
                            id="social-share-options"
                            className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-4"
                        >
                            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                                {t("Share on")}
                            </span>
                            {[
                                {
                                    name: "Facebook",
                                    href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shortUrl)}`
                                },
                                {
                                    name: "X",
                                    href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shortUrl)}`
                                },
                                {
                                    name: "WhatsApp",
                                    href: `https://wa.me/?text=${encodeURIComponent(shortUrl)}`
                                },
                                {
                                    name: "LinkedIn",
                                    href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shortUrl)}`
                                }
                            ].map(({ name, href }) => (
                                <a
                                    key={name}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-mono text-xs text-ink underline underline-offset-4 hover:text-accent-dark"
                                >
                                    {name}
                                </a>
                            ))}
                        </div>
                        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
                            <p className="font-mono text-xs leading-5 text-muted" aria-live="polite">
                                {t("Original URL: {original} characters · Short URL: {short} characters", {
                                    original: originalUrlCharacterCount,
                                    short: getCharacterCount(shortUrl ?? "")
                                })}
                            </p>
                            {originalUrlCharacterCount > getCharacterCount(shortUrl ?? "") && (
                                <p
                                    className="inline-flex items-center gap-2 border border-ink bg-ink px-3 py-1.5 font-mono text-xs font-semibold text-paper"
                                    aria-live="polite"
                                >
                                    <span className="text-[10px] uppercase tracking-[0.12em] text-paper/70">
                                        {t("You saved")}
                                    </span>
                                    <span>
                                        {originalUrlCharacterCount - getCharacterCount(shortUrl ?? "")}{" "}
                                        {t("characters")}
                                    </span>
                                </p>
                            )}
                        </div>
                        {shortUrl && linkId && (
                            <>
                                <PasswordProtection
                                    key={`password-${linkId}`}
                                    linkId={linkId}
                                    initiallyProtected={isPasswordProtected}
                                    user={user}
                                />
                                <LinkExpiration key={`expiration-${linkId}`} linkId={linkId} user={user} />
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
