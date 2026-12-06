import { useState, useEffect, useCallback } from "react"
import { Link } from "@inertiajs/react"
import { useTranslation } from "@/i18n"

const STORAGE_KEY = "cookie_consent_preferences"

export const getStoredCookieConsent = () => {
    if (typeof window === "undefined") return null
    try {
        const item = localStorage.getItem(STORAGE_KEY)
        return item ? JSON.parse(item) : null
    } catch {
        return null
    }
}

export const setStoredCookieConsent = (preferences) => {
    if (typeof window === "undefined") return
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                ...preferences,
                necessary: true,
                timestamp: new Date().toISOString()
            })
        )
        window.dispatchEvent(new CustomEvent("cookie-consent-updated", { detail: preferences }))
    } catch {
        // Local storage unavailable or blocked
    }
}

export const openCookieSettings = () => {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("open-cookie-settings"))
    }
}

export default function SiteNotice() {
    const { t } = useTranslation()
    const [hasMounted, setHasMounted] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const [showPreferences, setShowPreferences] = useState(false)
    const [analyticsEnabled, setAnalyticsEnabled] = useState(true)

    useEffect(() => {
        setHasMounted(true)
        const stored = getStoredCookieConsent()
        if (!stored) {
            setIsOpen(true)
        } else {
            setAnalyticsEnabled(Boolean(stored.analytics))
        }

        const handleOpenSettings = () => {
            const current = getStoredCookieConsent()
            if (current) {
                setAnalyticsEnabled(Boolean(current.analytics))
            }
            setShowPreferences(true)
            setIsOpen(true)
        }

        window.addEventListener("open-cookie-settings", handleOpenSettings)
        return () => window.removeEventListener("open-cookie-settings", handleOpenSettings)
    }, [])

    const handleAcceptAll = useCallback(() => {
        const prefs = { necessary: true, analytics: true }
        setStoredCookieConsent(prefs)
        setAnalyticsEnabled(true)
        setIsOpen(false)
        setShowPreferences(false)
    }, [])

    const handleEssentialOnly = useCallback(() => {
        const prefs = { necessary: true, analytics: false }
        setStoredCookieConsent(prefs)
        setAnalyticsEnabled(false)
        setIsOpen(false)
        setShowPreferences(false)
    }, [])

    const handleSavePreferences = useCallback(() => {
        const prefs = { necessary: true, analytics: analyticsEnabled }
        setStoredCookieConsent(prefs)
        setIsOpen(false)
        setShowPreferences(false)
    }, [analyticsEnabled])

    if (!hasMounted || !isOpen) {
        return null
    }

    return (
        <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-consent-title"
            className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-3 backdrop-blur-[2px] sm:items-center sm:p-6"
        >
            <div className="max-h-[calc(100dvh-1.5rem)] w-full max-w-4xl overflow-y-auto border border-line bg-paper shadow-2xl shadow-ink/25 sm:max-h-[calc(100dvh-3rem)]">
                <div className="h-1.5 bg-accent" aria-hidden="true" />
                <div className="p-5 sm:p-7">
                    {!showPreferences ? (
                        <div className="space-y-6">
                            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                                <div className="flex items-center gap-3">
                                    <span
                                        className="flex h-10 w-10 shrink-0 items-center justify-center border border-accent/40 bg-accent/15 text-accent-dark"
                                        aria-hidden="true"
                                    >
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            className="h-5 w-5"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                        >
                                            <path d="M8 5a2 2 0 0 1 4 0v14a2 2 0 0 1-4 0V5Z" />
                                            <path d="M12 8a2 2 0 0 1 4 0v11a2 2 0 0 1-4 0" />
                                            <path d="M16 11a2 2 0 0 1 4 0v7a2 2 0 0 1-4 0" />
                                            <path d="M8 9H6a2 2 0 0 0-2 2v6a4 4 0 0 0 4 4" />
                                        </svg>
                                    </span>
                                    <div>
                                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent-dark">
                                            301 Ping <span className="px-1 text-line">/</span> {t("Privacy")}
                                        </span>
                                        <h2
                                            id="cookie-consent-title"
                                            className="mt-1 font-serif text-xl font-bold tracking-tight text-ink sm:text-2xl"
                                        >
                                            {t("Your privacy, your choice.")}
                                        </h2>
                                    </div>
                                </div>
                                <span className="inline-flex w-fit items-center gap-2 border border-line bg-sand/50 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                                    {t("Cookie preferences")}
                                </span>
                            </div>

                            <div className="grid gap-6 border-y border-line py-5 sm:grid-cols-[1fr_auto] sm:items-end">
                                <div>
                                    <p className="max-w-2xl font-grotesk text-sm leading-relaxed text-muted">
                                        {t(
                                            "Essential cookies keep sign-in, security, and guest links working. If you agree, we also use privacy-respecting analytics to improve site performance and redirection speeds."
                                        )}
                                    </p>
                                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-grotesk text-xs">
                                        <Link
                                            href={route("privacy")}
                                            className="font-semibold text-ink underline decoration-line underline-offset-4 transition-colors hover:text-accent-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                                        >
                                            {t("Privacy Policy")}
                                        </Link>
                                        <Link
                                            href={route("terms")}
                                            className="font-semibold text-ink underline decoration-line underline-offset-4 transition-colors hover:text-accent-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                                        >
                                            {t("Terms of Service")}
                                        </Link>
                                    </div>
                                </div>

                                <div className="grid gap-2 sm:grid-cols-3 sm:gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => setShowPreferences(true)}
                                        className="inline-flex items-center justify-center border border-line bg-paper px-4 py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                    >
                                        {t("Customize")}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleEssentialOnly}
                                        className="inline-flex items-center justify-center border border-line bg-sand/60 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                    >
                                        {t("Essential only")}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleAcceptAll}
                                        className="inline-flex items-center justify-center gap-2 border border-accent bg-accent px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-accent-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                    >
                                        {t("Accept all")}
                                        <span aria-hidden="true">↗</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="flex items-start justify-between border-b border-line pb-4">
                                <div>
                                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent-dark">
                                        301 Ping <span className="px-1 text-line">/</span>{" "}
                                        {t("Cookie Preferences")}
                                    </span>
                                    <h2
                                        id="cookie-consent-title"
                                        className="mt-1 font-serif text-xl font-bold tracking-tight text-ink sm:text-2xl"
                                    >
                                        {t("Manage your cookie settings")}
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowPreferences(false)}
                                    className="inline-flex items-center gap-2 border border-line px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted transition-colors hover:border-ink hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                >
                                    <span aria-hidden="true">&larr;</span> {t("Back")}
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="flex flex-col gap-3 border border-line bg-sand/40 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-serif text-base font-semibold text-ink">
                                                {t("Strictly Necessary Cookies")}
                                            </h3>
                                            <span className="bg-ink px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-paper">
                                                {t("Always Active")}
                                            </span>
                                        </div>
                                        <p className="max-w-xl font-grotesk text-xs leading-relaxed text-muted">
                                            {t("Required for authentication")} (
                                            <code className="border border-line bg-paper px-1 py-0.5 font-mono text-[11px]">
                                                laravel_session
                                            </code>
                                            ), {t("security")} (
                                            <code className="border border-line bg-paper px-1 py-0.5 font-mono text-[11px]">
                                                XSRF-TOKEN
                                            </code>
                                            ), {t("and preserving links created while browsing as a guest")} (
                                            <code className="border border-line bg-paper px-1 py-0.5 font-mono text-[11px]">
                                                guest_session_token
                                            </code>
                                            ) {t("until you register or claim them.")}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-4 border border-line bg-paper p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                                    <div className="space-y-1 sm:max-w-xl">
                                        <h3 className="font-serif text-base font-semibold text-ink">
                                            {t("Analytics & Performance Cookies")}
                                        </h3>
                                        <p className="font-grotesk text-xs leading-relaxed text-muted">
                                            {t(
                                                "Helps us understand visitor traffic patterns, popular destination routes, and general system performance (via HeyCatch and Pan telemetry) to make 301 Ping faster and more reliable."
                                            )}
                                        </p>
                                    </div>
                                    <label className="inline-flex cursor-pointer items-center gap-3 self-start sm:self-center">
                                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                                            {analyticsEnabled ? t("On") : t("Off")}
                                        </span>
                                        <span className="relative inline-flex">
                                            <input
                                                type="checkbox"
                                                checked={analyticsEnabled}
                                                onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                                                className="peer sr-only"
                                                aria-label={t("Allow analytics and performance cookies")}
                                            />
                                            <span
                                                aria-hidden="true"
                                                className="h-6 w-11 rounded-full border border-line bg-sand transition-colors peer-checked:bg-accent after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-line after:bg-paper after:transition-transform after:content-[''] peer-checked:after:translate-x-full peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
                                            />
                                        </span>
                                    </label>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-end">
                                <button
                                    type="button"
                                    onClick={handleEssentialOnly}
                                    className="inline-flex items-center justify-center border border-line bg-sand/60 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                >
                                    {t("Reject optional")}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSavePreferences}
                                    className="inline-flex items-center justify-center border border-line bg-paper px-4 py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                >
                                    {t("Save preferences")}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleAcceptAll}
                                    className="inline-flex items-center justify-center gap-2 border border-accent bg-accent px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-accent-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                >
                                    {t("Accept all")}
                                    <span aria-hidden="true">↗</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </aside>
    )
}
