import { Link, usePage } from "@inertiajs/react"
import Footer from "@/Components/Footer"
import Header from "@/Components/Header"
import SeoHead from "@/Components/SeoHead"
import ConnectedTools from "@/Components/Services/ConnectedTools"

const benefits = [
    {
        number: "01",
        title: "Keep time-sensitive links tidy",
        description:
            "Set an end date for promotions, event pages, application windows, and anything else that should not stay live forever."
    },
    {
        number: "02",
        title: "Let the link close itself",
        description:
            "Once the expiry date passes, visitors see a clear expired-link page instead of reaching an old or misleading destination."
    },
    {
        number: "03",
        title: "Change the date when plans change",
        description:
            "Open the link details to move the expiry date, remove it, or keep the same short URL for a new campaign."
    },
    {
        number: "04",
        title: "Stay in control of shared links",
        description:
            "Expiry works on the short link you shared, so your posts, QR codes, and printed materials can all use one controlled address."
    }
]

const useCases = [
    {
        title: "Event registration",
        description:
            "Close an RSVP or ticket link when the event begins without hunting down every place it was shared."
    },
    {
        title: "Limited-time offers",
        description:
            "Give a promotion a defined end date and avoid sending visitors to an offer that is no longer available."
    },
    {
        title: "Temporary resources",
        description:
            "Share a draft, download, or application form for a set period, then let the link expire automatically."
    }
]

const steps = [
    {
        number: "01",
        title: "Open a saved link",
        description: "Choose a link from your Links page and open its details."
    },
    {
        number: "02",
        title: "Set the expiry date",
        description: "Turn on expiry, choose a date, and save the setting."
    },
    {
        number: "03",
        title: "Share with confidence",
        description: "The short link works until the date you choose, then shows an expired-link page."
    }
]

function ExpiryPreview() {
    return (
        <div className="relative mx-auto w-full max-w-xl overflow-hidden border border-line bg-ink p-6 text-paper sm:p-8">
            <div
                className="absolute inset-0 opacity-30"
                aria-hidden="true"
                style={{
                    backgroundImage:
                        "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)",
                    backgroundSize: "32px 32px"
                }}
            />
            <div className="relative">
                <div className="flex items-center justify-between gap-4 border-b border-paper/15 pb-4">
                    <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/50">
                        301 Ping / Link details
                    </p>
                    <span className="border border-accent/60 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-accent">
                        Active
                    </span>
                </div>
                <p className="mt-5 font-mono text-lg text-paper">
                    301p.ing/<span className="text-accent">spring</span>
                </p>
                <div className="mt-8 border border-paper/15 bg-paper p-5 text-ink">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                                Link expiry
                            </p>
                            <p className="mt-2 font-editorial text-2xl">April 30, 2027</p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center border border-line text-accent-dark">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                className="h-5 w-5"
                                aria-hidden="true"
                            >
                                <rect width="18" height="18" x="3" y="4" rx="2" />
                                <path d="M16 2v4M8 2v4M3 10h18" />
                            </svg>
                        </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                            Expires automatically
                        </span>
                        <span className="h-5 w-9 rounded-full bg-accent p-0.5">
                            <span className="ml-4 block h-4 w-4 rounded-full bg-paper" />
                        </span>
                    </div>
                </div>
                <p className="mt-4 font-mono text-[9px] text-paper/40">Set it once. Adjust it anytime.</p>
            </div>
        </div>
    )
}

export default function LinkExpiration() {
    const { auth } = usePage().props
    const user = auth?.user
    const isAuthenticated = Boolean(user)
    const primaryHref = isAuthenticated ? route("links") : route("register")

    return (
        <div className="min-h-screen bg-paper">
            <SeoHead />
            <Header isAuthenticated={isAuthenticated} user={user} />

            <main className="font-grotesk text-ink">
                <section className="border-b border-line">
                    <div className="mx-auto grid max-w-grid grid-cols-1 gap-12 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-16 lg:py-28">
                        <div className="lg:col-span-6">
                            <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                Services / Link expiry
                            </p>
                            <h1 className="max-w-2xl font-editorial text-5xl font-normal leading-[1.05] text-ink sm:text-6xl lg:text-7xl">
                                Give every short link an <span className="text-accent">end date.</span>
                            </h1>
                            <p className="mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                                Set an expiry date for a saved short link and let it close automatically when
                                the moment has passed. Useful for events, offers, forms, and temporary
                                resources.
                            </p>
                            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                                <Link
                                    href={primaryHref}
                                    className="inline-flex items-center justify-center border border-ink bg-ink px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-paper transition-colors hover:border-accent-dark hover:bg-accent-dark"
                                >
                                    {isAuthenticated ? "Manage your links" : "Create your account"}
                                </Link>
                                <Link
                                    href={route("pricing")}
                                    className="inline-flex items-center justify-center border border-line px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink"
                                >
                                    Explore plans
                                </Link>
                            </div>
                            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                                Set a date / Change it anytime / Clear expired links
                            </p>
                        </div>

                        <div className="lg:col-span-6">
                            <ExpiryPreview />
                        </div>
                    </div>
                </section>

                <section className="border-b border-line">
                    <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-24 lg:px-16">
                        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                            <div className="lg:col-span-4">
                                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                    Why set an expiry?
                                </p>
                                <h2 className="mt-5 max-w-sm font-editorial text-4xl font-normal leading-tight text-ink sm:text-5xl">
                                    Put a boundary around a shared link.
                                </h2>
                                <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
                                    Some links are meant to work forever. Others should stop at a clear point.
                                    Expiry gives you that distinction without creating a second URL.
                                </p>
                            </div>
                            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-8 lg:gap-x-7 lg:gap-y-10">
                                {benefits.map((benefit) => (
                                    <article key={benefit.number} className="border-t border-line pt-5">
                                        <span className="font-mono text-xs text-accent">{benefit.number}</span>
                                        <h3 className="mt-4 font-grotesk text-base font-bold text-ink">
                                            {benefit.title}
                                        </h3>
                                        <p className="mt-3 text-sm leading-relaxed text-muted">
                                            {benefit.description}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <section className="border-b border-line bg-white">
                    <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-24 lg:px-16">
                        <div className="mb-10 flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                    Simple by design
                                </p>
                                <h2 className="mt-4 font-editorial text-4xl font-normal text-ink sm:text-5xl">
                                    Three steps to a timed link.
                                </h2>
                            </div>
                            <p className="max-w-sm text-sm leading-relaxed text-muted">
                                No replacement URL and no manual cleanup when the date arrives.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3">
                            {steps.map((step, index) => (
                                <article
                                    key={step.number}
                                    className={`py-6 sm:pr-8 ${index > 0 ? "border-t border-line sm:border-l sm:border-t-0 sm:pl-8" : ""}`}
                                >
                                    <span className="font-mono text-xs text-accent">{step.number}</span>
                                    <h3 className="mt-5 font-grotesk text-lg font-bold text-ink">
                                        {step.title}
                                    </h3>
                                    <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
                                        {step.description}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="border-b border-line bg-ink text-paper">
                    <div className="mx-auto grid max-w-grid grid-cols-1 gap-10 px-6 py-16 md:px-10 md:py-20 lg:grid-cols-12 lg:items-start lg:px-16">
                        <div className="lg:col-span-5">
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">
                                Built for temporary sharing
                            </p>
                            <h2 className="mt-5 font-editorial text-4xl font-normal leading-tight text-paper sm:text-5xl">
                                Let the calendar do the cleanup.
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-7">
                            {useCases.map((useCase) => (
                                <div key={useCase.title} className="border-t border-paper/20 pt-5">
                                    <h3 className="font-grotesk text-base font-bold text-paper">
                                        {useCase.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-paper/65">
                                        {useCase.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <ConnectedTools service="link-expiration" />

                <section className="bg-ink text-paper">
                    <div className="mx-auto flex max-w-grid flex-col gap-8 px-6 py-16 md:px-10 md:py-20 lg:flex-row lg:items-center lg:justify-between lg:px-16">
                        <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">
                                Ready to set a boundary?
                            </p>
                            <h2 className="mt-4 max-w-2xl font-editorial text-4xl font-normal leading-tight text-paper sm:text-5xl">
                                Share links that know when to stop.
                            </h2>
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                            <Link
                                href={primaryHref}
                                className="inline-flex items-center justify-center border border-ink bg-ink px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-paper transition-colors hover:border-accent-dark hover:bg-accent-dark"
                            >
                                {isAuthenticated ? "Manage your links" : "Create your account"}
                            </Link>
                            <Link
                                href={route("pricing")}
                                className="inline-flex items-center justify-center border border-paper/30 px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-paper transition-colors hover:border-paper hover:bg-paper/10"
                            >
                                See pricing
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    )
}
