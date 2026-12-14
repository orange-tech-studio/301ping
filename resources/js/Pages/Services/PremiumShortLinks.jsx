import { Link, usePage } from "@inertiajs/react"
import Footer from "@/Components/Footer"
import Header from "@/Components/Header"
import SeoHead from "@/Components/SeoHead"
import ConnectedTools from "@/Components/Services/ConnectedTools"

const benefits = [
    {
        title: "Remember it. Say it. Type it.",
        description:
            "A short, meaningful address is easier to recall from a conversation, read aloud on a podcast, or type from a slide."
    },
    {
        title: "Make the most of limited space.",
        description:
            "Keep a URL legible on a business card, product label, poster, or anywhere the link has to share the page."
    },
    {
        title: "Give important work a recognizable address.",
        description:
            "Choose a compact slug that fits a profile, campaign, or piece of work—and update the destination as that work changes."
    }
]

const useCases = [
    {
        title: "Creators & personal brands",
        description: "Share a portfolio, media kit, or featured work from a profile.",
        example: "301p.ing/art"
    },
    {
        title: "Freelancers & consultants",
        description: "Put a booking page or selection of case studies in a proposal.",
        example: "301p.ing/book"
    },
    {
        title: "Marketing teams & campaigns",
        description: "Give a launch or partner placement a recognizable campaign address.",
        example: "301p.ing/go4"
    },
    {
        title: "Small businesses & retailers",
        description: "Point customers to a menu, offer, product, or support page.",
        example: "301p.ing/menu"
    },
    {
        title: "Events & conferences",
        description: "Put event details or slides on signage and announce the address on stage.",
        example: "301p.ing/live"
    },
    {
        title: "Podcasts & speakers",
        description: "Give listeners a short address for an episode, resource, or talk.",
        example: "301p.ing/pod"
    },
    {
        title: "Print, packaging & QR",
        description: "Pair a visible address with a QR code on a flyer, label, or insert.",
        example: "301p.ing/info"
    },
    {
        title: "Teams & organizations",
        description: "Make a frequently shared form or resource easier to recognize.",
        example: "301p.ing/team"
    }
]

const steps = [
    {
        title: "Open a saved link",
        description: "Create a link, then open its details from your Links page."
    },
    {
        title: "Check your slug",
        description: "Edit the short link, enter three or four characters, and check availability."
    },
    {
        title: "Review and subscribe",
        description:
            "Review the premium subscription details and continue to checkout. Plan edit limits may apply."
    },
    {
        title: "Share the new address",
        description:
            "Once activated, use your premium link wherever it matters. Its address replaces the previous short URL."
    }
]

const faqs = [
    {
        question: "What is a premium short link?",
        answer: "It is a saved 301Ping link with a unique three- or four-character slug, available through a separate premium subscription."
    },
    {
        question: "How do I check whether a slug is available?",
        answer: "Open a saved link from your Links page, edit its short link, and enter the slug. The availability check runs before checkout."
    },
    {
        question: "Where can I see the price and plan requirements?",
        answer: "The link details page shows the premium subscription price when available, and checkout shows the purchase details. Your plan's link-edit limits can affect access to editing."
    },
    {
        question: "Can I change the destination later?",
        answer: "You can update the destination from the link editor without changing the short address. Editing access may depend on your plan's limits."
    },
    {
        question: "Which 301Ping tools work with a premium slug?",
        answer: "The saved link can still use analytics, tags, password protection, and QR codes. Feature availability depends on your plan."
    },
    {
        question: "What if the slug I want is unavailable?",
        answer: "Try another three- or four-character slug in the link editor and check it again. Availability can change before activation."
    }
]

const button =
    "inline-flex min-h-12 items-center justify-center px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-dark"
const sectionLabel = "font-mono text-[11px] uppercase tracking-[0.18em] text-muted"

function Actions({ actionHref, isAuthenticated, dark = false }) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row">
            <Link
                href={actionHref}
                className={`${button} ${dark ? "border border-paper bg-paper text-ink hover:border-accent hover:bg-accent" : "border border-ink bg-ink text-paper hover:border-accent-dark hover:bg-accent-dark"}`}
            >
                {isAuthenticated ? "Choose a link" : "Create your account"}
            </Link>
            <Link
                href={route("pricing")}
                className={`${button} ${dark ? "border border-paper/40 text-paper hover:border-paper hover:bg-paper/10" : "border border-line text-ink hover:border-ink"}`}
            >
                View plans
            </Link>
        </div>
    )
}

function PremiumSlugPreview() {
    return (
        <div className="border border-ink bg-ink p-6 text-paper sm:p-10">
            <p className="border-b border-paper/20 pb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-paper/70">
                One destination / two ways to share
            </p>
            <div className="border-b border-paper/20 py-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-paper/70">Long URL</p>
                <p className="mt-4 break-all font-mono text-sm leading-relaxed text-paper/80">
                    example.com/portfolio/featured-projects
                </p>
            </div>
            <div className="py-8 sm:py-10">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-paper/70">
                    Premium short link
                </p>
                <p className="mt-4 break-all font-editorial text-5xl leading-none sm:text-6xl">
                    301p.ing/<span className="text-accent">art</span>
                </p>
            </div>
            <p className="border-t border-paper/20 pt-5 text-xs leading-relaxed text-paper/70">
                Illustrative example, not an availability guarantee.
            </p>
        </div>
    )
}

function Applications() {
    return (
        <div className="grid gap-px border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
            <div className="flex min-h-64 flex-col justify-between bg-paper p-6 sm:p-8 lg:row-span-2">
                <p className={sectionLabel}>Portfolio / example</p>
                <div className="py-12">
                    <p className="font-editorial text-4xl leading-tight sm:text-5xl">
                        Selected work, all in one place.
                    </p>
                    <p className="mt-8 font-mono text-base text-accent-dark">301p.ing/art</p>
                </div>
                <p className="border-t border-line pt-4 text-sm text-muted">
                    A profile link worth remembering.
                </p>
            </div>
            <div className="flex min-h-56 flex-col justify-between bg-white p-6 sm:p-8">
                <p className={sectionLabel}>Campaign / example</p>
                <div className="py-6">
                    <p className="font-editorial text-3xl">The next launch starts here.</p>
                    <p className="mt-4 font-mono text-sm text-accent-dark">301p.ing/go4</p>
                </div>
            </div>
            <div className="flex min-h-56 flex-col justify-between bg-ink p-6 text-paper sm:p-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/70">
                    Event slide / example
                </p>
                <div className="py-6">
                    <p className="font-editorial text-3xl">Follow along.</p>
                    <p className="mt-4 font-mono text-sm text-paper">301p.ing/live</p>
                </div>
            </div>
            <div className="flex min-h-56 flex-col justify-between bg-paper p-6 sm:p-8">
                <p className={sectionLabel}>Packaging / example</p>
                <div className="py-6">
                    <p className="font-editorial text-3xl">A little more information.</p>
                    <p className="mt-4 font-mono text-sm text-accent-dark">301p.ing/info</p>
                </div>
            </div>
            <div className="flex min-h-56 flex-col justify-between bg-white p-6 sm:p-8">
                <p className={sectionLabel}>Podcast / example</p>
                <div className="py-6">
                    <p className="font-editorial text-3xl">Find the episode notes.</p>
                    <p className="mt-4 font-mono text-sm text-accent-dark">301p.ing/pod</p>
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
                    <div className="mx-auto grid max-w-grid gap-12 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-16 lg:py-28">
                        <div className="lg:col-span-6">
                            <p className={`mb-8 ${sectionLabel}`}>Services / Premium short links</p>
                            <h1 className="max-w-2xl font-editorial text-5xl font-normal leading-[1.05] sm:text-6xl lg:text-7xl">
                                A shorter address for the links that matter.
                            </h1>
                            <p className="mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                                Choose a distinctive three- or four-character slug for a 301Ping link. Give
                                people an address that is easier to remember, say, type, and share.
                            </p>
                            <div className="mt-9">
                                <Actions actionHref={actionHref} isAuthenticated={isAuthenticated} />
                            </div>
                            <p className="mt-5 text-sm leading-relaxed text-muted">
                                Check availability from the details of a saved link.
                            </p>
                        </div>
                        <div className="lg:col-span-6">
                            <PremiumSlugPreview />
                        </div>
                    </div>
                </section>

                <section className="border-b border-line">
                    <div className="mx-auto grid max-w-grid gap-10 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-12 lg:px-16">
                        <div className="lg:col-span-4">
                            <p className={sectionLabel}>Why premium?</p>
                            <h2 className="mt-5 max-w-sm font-editorial text-4xl font-normal leading-tight sm:text-5xl">
                                A little less link. A lot easier to share.
                            </h2>
                            <p className="mt-5 max-w-sm text-base leading-relaxed text-muted">
                                A premium slug is the memorable address, not the destination itself. It gives an
                                important link a compact name wherever it travels.
                            </p>
                        </div>
                        <div className="divide-y divide-line border-t border-line lg:col-span-8">
                            {benefits.map((benefit) => (
                                <article
                                    key={benefit.title}
                                    className="grid gap-3 py-6 sm:grid-cols-2 sm:gap-8"
                                >
                                    <h3 className="font-editorial text-2xl">{benefit.title}</h3>
                                    <p className="max-w-md text-base leading-relaxed text-muted">
                                        {benefit.description}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="border-b border-line bg-ink text-paper">
                    <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-24 lg:px-16">
                        <div className="grid gap-6 lg:grid-cols-12">
                            <div className="lg:col-span-5">
                                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/70">
                                    Made for sharing
                                </p>
                                <h2 className="mt-5 max-w-md font-editorial text-4xl font-normal leading-tight text-paper sm:text-5xl">
                                    A small address for all kinds of work.
                                </h2>
                            </div>
                            <p className="max-w-lg self-end text-base leading-relaxed text-paper/80 lg:col-span-7">
                                From a voice on stage to a label in someone&apos;s hands, a short link makes
                                room for the message around it. All addresses below are examples, not claims of
                                availability.
                            </p>
                        </div>
                        <div className="mt-12 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
                            {useCases.map((useCase) => (
                                <article key={useCase.title} className="border-t border-paper/25 py-6">
                                    <h3 className="text-base font-bold text-paper">{useCase.title}</h3>
                                    <p className="mt-3 text-sm leading-relaxed text-paper/80">
                                        {useCase.description}
                                    </p>
                                    <p className="mt-5 break-all font-mono text-xs text-paper/80">
                                        Example: {useCase.example}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="border-b border-line bg-white">
                    <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-24 lg:px-16">
                        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className={sectionLabel}>See it in use</p>
                                <h2 className="mt-5 font-editorial text-4xl font-normal leading-tight sm:text-5xl">
                                    One link, many places.
                                </h2>
                            </div>
                            <p className="max-w-sm text-sm leading-relaxed text-muted">
                                Illustrative applications and example addresses—not customer work or available
                                slug listings.
                            </p>
                        </div>
                        <Applications />
                    </div>
                </section>

                <ConnectedTools service="premium-short-links" />

                <section className="border-b border-line">
                    <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-24 lg:px-16">
                        <div className="grid gap-8 lg:grid-cols-12">
                            <div className="lg:col-span-4">
                                <p className={sectionLabel}>How it works</p>
                                <h2 className="mt-5 max-w-sm font-editorial text-4xl font-normal leading-tight sm:text-5xl">
                                    From saved link to short signature.
                                </h2>
                            </div>
                            <ol className="grid gap-x-8 sm:grid-cols-2 lg:col-span-8">
                                {steps.map((step, index) => (
                                    <li key={step.title} className="border-t border-line py-6">
                                        <span className="font-mono text-xs text-accent-dark">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                        <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
                                        <p className="mt-2 max-w-sm text-base leading-relaxed text-muted">
                                            {step.description}
                                        </p>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </div>
                </section>

                <section className="border-b border-line bg-white">
                    <div className="mx-auto grid max-w-grid gap-10 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-12 lg:px-16">
                        <div className="lg:col-span-4">
                            <p className={sectionLabel}>Good to know</p>
                            <h2 className="mt-5 font-editorial text-4xl font-normal leading-tight sm:text-5xl">
                                Before you choose.
                            </h2>
                        </div>
                        <div className="divide-y divide-line border-t border-line lg:col-span-8">
                            {faqs.map((faq) => (
                                <article key={faq.question} className="py-6">
                                    <h3 className="text-lg font-bold">{faq.question}</h3>
                                    <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
                                        {faq.answer}
                                    </p>
                                </article>
                            ))}
                            <p className="py-6 text-sm leading-relaxed text-muted">
                                Compare{" "}
                                <Link
                                    className="text-accent-dark underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-dark"
                                    href={route("pricing")}
                                >
                                    plans
                                </Link>
                                , and read the{" "}
                                <Link
                                    className="text-accent-dark underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-dark"
                                    href={route("terms")}
                                >
                                    terms
                                </Link>{" "}
                                and{" "}
                                <Link
                                    className="text-accent-dark underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-dark"
                                    href={route("refund-policy")}
                                >
                                    refund policy
                                </Link>{" "}
                                for policy details.
                            </p>
                        </div>
                    </div>
                </section>

                <section className="bg-ink text-paper">
                    <div className="mx-auto flex max-w-grid flex-col gap-8 px-6 py-16 md:px-10 md:py-20 lg:flex-row lg:items-end lg:justify-between lg:px-16">
                        <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/70">
                                Make it memorable
                            </p>
                            <h2 className="mt-4 max-w-2xl font-editorial text-4xl font-normal leading-tight text-paper sm:text-5xl">
                                Give an important link a shorter address.
                            </h2>
                            <p className="mt-4 max-w-xl text-base leading-relaxed text-paper/80">
                                Start with a saved link, then see if the slug you have in mind is available.
                            </p>
                        </div>
                        <Actions actionHref={actionHref} isAuthenticated={isAuthenticated} dark />
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    )
}
