import { Link } from "@inertiajs/react"
import SeoHead from "@/Components/SeoHead"
import { useTranslation } from "@/i18n"

export default function ExpiredLink() {
    const { t } = useTranslation()

    return (
        <main className="min-h-screen bg-paper px-6 py-6 font-grotesk text-ink sm:px-10 sm:py-10">
            <SeoHead title={t("Link expired")} description={t("This shortened link has expired.")} noindex />
            <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-grid flex-col sm:min-h-[calc(100vh-5rem)]">
                <header className="flex items-center justify-between border-b border-line pb-5 sm:pb-6">
                    <Link
                        href={route("home")}
                        className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                        <img src="/301ping.svg" alt="301 Ping" className="h-8 w-auto sm:h-9" />
                    </Link>
                    <span className="font-mono text-[10px] tracking-[0.16em] text-muted sm:text-xs">
                        301 / STATUS
                    </span>
                </header>

                <div className="flex flex-1 items-center py-16 sm:py-24">
                    <div className="grid w-full gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,30rem)] lg:items-center lg:gap-24">
                        <div className="max-w-2xl">
                            <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-accent-dark">
                                <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                                {t("Link unavailable")}
                            </p>
                            <h1 className="max-w-xl font-editorial text-5xl font-normal leading-[0.98] tracking-tight text-ink sm:text-7xl">
                                {t("This link has run its course.")}
                            </h1>
                            <p className="mt-7 max-w-lg text-base leading-7 text-muted sm:text-lg">
                                {t("This shortened link has expired and is no longer available.")}
                            </p>
                            <Link
                                href={route("home")}
                                className="mt-9 inline-flex items-center gap-3 border-b-2 border-ink pb-2 font-grotesk text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
                            >
                                {t("Return to 301 Ping")}
                                <svg
                                    className="h-4 w-4"
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    aria-hidden="true"
                                >
                                    <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" />
                                </svg>
                            </Link>
                        </div>

                        <div className="relative min-h-64 border-y-2 border-ink py-8 sm:min-h-72 sm:py-10 lg:border-y-0 lg:border-l-2 lg:pl-10">
                            <div
                                className="absolute right-0 top-0 h-3 w-3 bg-accent lg:left-8 lg:right-auto"
                                aria-hidden="true"
                            />
                            <div className="flex h-full flex-col justify-between gap-12">
                                <div>
                                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                                        {t("Redirect status")}
                                    </p>
                                    <div className="mt-5 flex items-center gap-4">
                                        <span className="font-mono text-6xl leading-none text-ink sm:text-7xl">
                                            410
                                        </span>
                                        <span className="max-w-28 text-sm leading-5 text-muted">
                                            {t("Gone from the routing map")}
                                        </span>
                                    </div>
                                </div>
                                <div className="border-t border-line pt-4">
                                    <p className="font-mono text-xs leading-5 text-muted">
                                        {t(
                                            "Short links are made to move people forward. This one has reached its end."
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <footer className="border-t border-line pt-5 font-mono text-[10px] tracking-[0.14em] text-muted sm:pt-6">
                    301 PING / LINK MANAGEMENT
                </footer>
            </div>
        </main>
    )
}
