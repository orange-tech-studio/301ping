import { Link, usePage } from "@inertiajs/react"
import Footer from "@/Components/Footer"
import Header from "@/Components/Header"
import SeoHead from "@/Components/SeoHead"
import ConnectedTools from "@/Components/Services/ConnectedTools"

const benefits = [
    {
        title: "Only three or four characters",
        description:
            "Choose a compact address that is easy to read on a slide, say on a call, or type from a poster."
    },
    {
        title: "Reserved for your link",
        description:
            "Once activated, the premium slug stays attached to its link instead of competing with your normal edit limits."
    },
    {
        title: "Built on the same short link",
        description:
            "Keep the analytics, destination controls, tags, password protection, and QR codes you already use."
    },
    {
        title: "Made for the links that travel",
        description:
            "A small, recognizable address is easier to remember when it appears in campaigns, portfolios, profiles, and conversations."
    }
]

const useCases = [
    {
        title: "A launch worth naming",
        description:
            "Give a product release or campaign its own compact address instead of another disposable code."
    },
    {
        title: "Your name in the address bar",
        description:
            "Use a personal slug like /sam to give your portfolio, profile, or independent work a signature people remember."
    },
    {
        title: "A URL people can say",
        description:
            "Use a short slug for podcasts, presentations, and live events where every character counts."
    },
    {
        title: "A link that stays put",
        description: "Keep the address stable while the destination changes behind it as your plans evolve."
    },
    {
        title: "A cleaner printed piece",
        description: "Make a flyer, package, or business card easier to scan and easier to type."
    }
]

const steps = [
    {
        number: "01",
        title: "Create or open a saved link",
        description: "Start with the link you want to make more distinctive from your Links page."
    },
    {
        number: "02",
        title: "Choose your short address",
        description: "Enter a unique 3 or 4 character slug and check its availability before checkout."
    },
    {
        number: "03",
        title: "Keep sharing",
        description: "After activation, your compact address is live and ready for every place you share it."
    }
]

function PremiumSlugPreview() {
    return (
        <div
            className="relative overflow-hidden border border-ink bg-ink p-6 text-paper sm:p-10"
            aria-hidden="true"
        >
            <div
                className="absolute inset-0 opacity-30"
                style={{
                    backgroundImage:
                        "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)",
                    backgroundSize: "32px 32px"
                }}
            />
            <div className="relative">
                <div className="flex items-center justify-between border-b border-paper/20 pb-5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-paper/50">
                        Premium address
                    </span>
                    <span className="h-2 w-2 bg-accent" />
                </div>
                <div className="py-12 sm:py-16">
                    <p className="font-mono text-xs text-paper/50">301p.ing /</p>
                    <p className="mt-2 font-editorial text-7xl leading-none text-accent sm:text-8xl">love</p>
                    <p className="mt-6 max-w-xs font-grotesk text-sm leading-relaxed text-paper/70">
                        The shortest route to the link people need to remember.
                    </p>
                </div>
                <div className="flex items-center justify-between border-t border-paper/20 pt-5 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/50">
                    <span>3–4 characters</span>
                    <span>Reserved</span>
                </div>
            </div>
        </div>
    )
}

export default function PremiumShortLinks() {
    const { auth } = usePage().props
    const user = auth?.user
    const isAuthenticated = Boolean(user)
    const actionHref = isAuthenticated ? route("links") : route("register")

    return (
        <div className="min-h-screen bg-paper">
            <SeoHead
                title="Premium Short Links"
                description="Reserve a distinctive 3 or 4 character short link for campaigns, portfolios, personal brands and more with 301 Ping."
            />
            <Header isAuthenticated={isAuthenticated} user={user} />

            <main className="font-grotesk text-ink">
                <section className="border-b border-line">
                    <div className="mx-auto grid max-w-grid grid-cols-1 gap-12 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-16 lg:py-28">
                        <div className="lg:col-span-6">
                            <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                Services / Premium short links
                            </p>
                            <h1 className="max-w-2xl font-editorial text-5xl font-normal leading-[1.05] text-ink sm:text-6xl lg:text-7xl">
                                Give your best links a name{" "}
                                <span className="text-accent">worth remembering.</span>
                            </h1>
                            <p className="mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                                Reserve a distinctive 3 or 4 character short link for your campaigns, portfolio,
                                personal brand, and the moments that need a little more staying power.
                            </p>
                            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                                <Link
                                    href={actionHref}
                                    className="inline-flex items-center justify-center border border-ink bg-ink px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-paper transition-colors hover:border-accent-dark hover:bg-accent-dark"
                                >
                                    {isAuthenticated ? "Choose a link" : "Create your account"}
                                </Link>
                                <Link
                                    href={route("pricing")}
                                    className="inline-flex items-center justify-center border border-line px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink"
                                >
                                    See plans
                                </Link>
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <PremiumSlugPreview />
                        </div>
                    </div>
                </section>

                <section className="border-b border-line">
                    <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-24 lg:px-16">
                        <div className="grid gap-10 lg:grid-cols-12">
                            <div className="lg:col-span-4">
                                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                    Why premium
                                </p>
                                <h2 className="mt-5 font-editorial text-4xl font-normal leading-tight sm:text-5xl">
                                    Small address. Bigger recall.
                                </h2>
                            </div>
                            <div className="grid gap-8 sm:grid-cols-2 lg:col-span-8">
                                {benefits.map((benefit) => (
                                    <article key={benefit.title} className="border-t border-line pt-5">
                                        <h3 className="text-lg font-bold">{benefit.title}</h3>
                                        <p className="mt-3 text-sm leading-relaxed text-muted">
                                            {benefit.description}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <section className="border-b border-line bg-ink text-paper">
                    <div className="mx-auto grid max-w-grid gap-10 px-6 py-16 md:px-10 md:py-20 lg:grid-cols-12 lg:items-start lg:px-16">
                        <div className="lg:col-span-5">
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">
                                Made for your main event
                            </p>
                            <h2 className="mt-5 font-editorial text-4xl font-normal leading-tight text-paper sm:text-5xl">
                                When the link is part of your identity.
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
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

                <section className="border-b border-line">
                    <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-24 lg:px-16">
                        <div className="grid gap-10 lg:grid-cols-12">
                            <div className="lg:col-span-4">
                                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                    How it works
                                </p>
                                <h2 className="mt-5 font-editorial text-4xl font-normal leading-tight sm:text-5xl">
                                    Put a better address in circulation.
                                </h2>
                            </div>
                            <div className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
                                {steps.map((step) => (
                                    <article key={step.number} className="border-t border-line pt-5">
                                        <span className="font-mono text-xs text-accent">{step.number}</span>
                                        <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
                                        <p className="mt-3 text-sm leading-relaxed text-muted">
                                            {step.description}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <ConnectedTools service="premium-short-links" />

                <section className="bg-ink text-paper">
                    <div className="mx-auto flex max-w-grid flex-col gap-8 px-6 py-16 md:px-10 md:py-20 lg:flex-row lg:items-center lg:justify-between lg:px-16">
                        <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">
                                Ready for a shorter signature?
                            </p>
                            <h2 className="mt-4 max-w-2xl font-editorial text-4xl font-normal leading-tight text-paper sm:text-5xl">
                                Make your name, work, or next idea the one people remember.
                            </h2>
                        </div>
                        <Link
                            href={actionHref}
                            className="inline-flex items-center justify-center border border-paper/30 px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors hover:border-paper hover:bg-paper/10"
                        >
                            {isAuthenticated ? "Choose a link" : "Create your account"}
                        </Link>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    )
}
