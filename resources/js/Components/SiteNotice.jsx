import { useState, useEffect, useCallback } from "react"
import { Link } from "@inertiajs/react"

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
            aria-label="Cookie consent and privacy preferences"
            className="pointer-events-none fixed inset-x-0 bottom-0 z-50 p-4 sm:p-6 md:p-8"
        >
            <div className="pointer-events-auto mx-auto max-w-4xl border-2 border-ink bg-paper p-5 sm:p-6 shadow-2xl shadow-ink/20">
                {!showPreferences ? (
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                                    Cookie &amp; Privacy Notice
                                </span>
                            </div>
                            <h2 className="font-serif text-lg font-bold tracking-tight text-ink sm:text-xl">
                                We value transparency and your data autonomy
                            </h2>
                            <p className="max-w-2xl font-grotesk text-xs sm:text-sm leading-relaxed text-muted">
                                We use essential cookies to maintain your login session, prevent fraud, and preserve short links you create before signing up so you can claim them. With your consent, we also collect privacy-respecting analytics to optimize site performance and redirection speeds.
                            </p>
                            <div className="flex items-center gap-4 text-xs font-grotesk">
                                <Link
                                    href={route("privacy")}
                                    className="font-semibold text-ink underline decoration-line underline-offset-4 hover:text-accent-dark"
                                >
                                    Privacy Policy
                                </Link>
                                <span className="text-line" aria-hidden="true">|</span>
                                <Link
                                    href={route("terms")}
                                    className="font-semibold text-ink underline decoration-line underline-offset-4 hover:text-accent-dark"
                                >
                                    Terms of Service
                                </Link>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center lg:flex-col lg:items-stretch xl:flex-row">
                            <button
                                type="button"
                                onClick={() => setShowPreferences(true)}
                                className="inline-flex items-center justify-center border border-line bg-paper px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-ink transition hover:border-ink hover:bg-sand focus:outline-none"
                            >
                                Customize
                            </button>
                            <button
                                type="button"
                                onClick={handleEssentialOnly}
                                className="inline-flex items-center justify-center border border-line bg-sand/60 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-ink transition hover:border-ink hover:bg-sand focus:outline-none"
                            >
                                Essential only
                            </button>
                            <button
                                type="button"
                                onClick={handleAcceptAll}
                                className="inline-flex items-center justify-center border border-accent bg-accent px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] font-semibold text-ink transition hover:bg-accent-dark focus:outline-none"
                            >
                                Accept all
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="flex items-start justify-between border-b border-line pb-4">
                            <div>
                                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                                    Cookie Preferences
                                </span>
                                <h2 className="mt-1 font-serif text-lg font-bold tracking-tight text-ink sm:text-xl">
                                    Manage your cookie settings
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowPreferences(false)}
                                className="text-muted hover:text-ink font-mono text-xs"
                                aria-label="Close preferences"
                            >
                                &larr; Back
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="flex flex-col gap-2 border border-line bg-sand/30 p-4 sm:flex-row sm:items-start sm:justify-between">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-serif text-sm font-semibold text-ink">
                                            Strictly Necessary Cookies
                                        </h3>
                                        <span className="bg-ink px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-paper">
                                            Always Active
                                        </span>
                                    </div>
                                    <p className="text-xs text-muted font-grotesk max-w-xl">
                                        Required for authentication (<code className="font-mono text-[11px] bg-paper px-1 py-0.5 border border-line">laravel_session</code>), security (<code className="font-mono text-[11px] bg-paper px-1 py-0.5 border border-line">XSRF-TOKEN</code>), and preserving links created while browsing as a guest (<code className="font-mono text-[11px] bg-paper px-1 py-0.5 border border-line">guest_session_token</code>) until you register or claim them.
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2 border border-line bg-paper p-4 sm:flex-row sm:items-start sm:justify-between">
                                <div className="space-y-1">
                                    <h3 className="font-serif text-sm font-semibold text-ink">
                                        Analytics &amp; Performance Cookies
                                    </h3>
                                    <p className="text-xs text-muted font-grotesk max-w-xl">
                                        Helps us understand visitor traffic patterns, popular destination routes, and general system performance (via HeyCatch and Pan telemetry) to make 301 Ping faster and more reliable.
                                    </p>
                                </div>
                                <div className="flex items-center sm:self-center">
                                    <label className="relative inline-flex cursor-pointer items-center">
                                        <input
                                            type="checkbox"
                                            checked={analyticsEnabled}
                                            onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                                            className="peer sr-only"
                                        />
                                        <div className="h-6 w-11 rounded-full border border-line bg-sand peer-checked:bg-accent peer-checked:after:translate-x-full peer-checked:after:border-ink after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-focus:outline-none"></div>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end border-t border-line">
                            <button
                                type="button"
                                onClick={handleEssentialOnly}
                                className="inline-flex items-center justify-center border border-line bg-sand/60 px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-ink transition hover:border-ink hover:bg-sand focus:outline-none"
                            >
                                Reject optional
                            </button>
                            <button
                                type="button"
                                onClick={handleSavePreferences}
                                className="inline-flex items-center justify-center border border-line bg-paper px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-ink transition hover:border-ink hover:bg-sand focus:outline-none"
                            >
                                Save preferences
                            </button>
                            <button
                                type="button"
                                onClick={handleAcceptAll}
                                className="inline-flex items-center justify-center border border-accent bg-accent px-5 py-2 font-mono text-xs uppercase tracking-[0.14em] font-semibold text-ink transition hover:bg-accent-dark focus:outline-none"
                            >
                                Accept all
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </aside>
    )
}
