import { Link, usePage } from "@inertiajs/react"
import Footer from "@/Components/Footer"
import Header from "@/Components/Header"
import SeoHead from "@/Components/SeoHead"
import { categories, serviceCatalog, useCases } from "./data"

function RouteList({ services }) {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {services.map((key) => {
                const service = serviceCatalog[key]

                return (
                    <a
                        key={key}
                        href={route(service.route)}
                        className="border-t border-line py-3 text-sm text-ink transition-colors hover:border-accent hover:text-accent-dark"
                    >
                        {service.label} <span aria-hidden="true">↗</span>
                    </a>
                )
            })}
        </div>
    )
}

function UseCasePreview({ useCase }) {
    return (
        <div className="relative min-h-[330px] overflow-hidden border border-line bg-ink p-6 text-paper sm:min-h-[420px] sm:p-8">
            <div
                className="absolute inset-0 opacity-30"
                aria-hidden="true"
                style={{
                    backgroundImage:
                        "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)",
                    backgroundSize: "32px 32px"
                }}
            />
            <div className="relative flex h-full flex-col justify-between">
                <div className="flex items-center justify-between border-b border-paper/15 pb-4">
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/50">
                        301 Ping / use case
                    </span>
                    <span className="h-2 w-2 bg-accent" />
                </div>
                <div className="my-10 border border-paper/15 bg-paper p-5 text-ink sm:p-7">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        Managed route
                    </p>
                    <p className="mt-3 break-all font-mono text-lg sm:text-xl">
                        301p.ing/<span className="text-accent-dark">your-link</span>
                    </p>
                    <div className="my-5 flex items-center gap-3 text-accent-dark">
                        <span className="h-px flex-1 bg-accent-dark/40" />
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em]">301 redirect</span>
                        <span className="h-px flex-1 bg-accent-dark/40" />
                    </div>
                    <p className="truncate font-mono text-xs text-muted">
                        your-destination.example/{useCase.category}
                    </p>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/50">
                    One route / many moments
                </p>
            </div>
        </div>
    )
}

export default function UseCaseShow() {
    const { auth } = usePage().props
    const slug = window.location.pathname.split("/").filter(Boolean).pop()
    const useCase = useCases[slug] || useCases["temporary-link-sharing"]
    const related = (useCase.related || [])
        .map((relatedSlug) => [relatedSlug, useCases[relatedSlug]])
        .filter(([, item]) => item)

    return (
        <div className="min-h-screen bg-paper">
            <SeoHead />
            <Header isAuthenticated={!!auth?.user} user={auth?.user} />

            <main className="font-grotesk text-ink">
                <section className="border-b border-line">
                    <div className="mx-auto grid max-w-grid grid-cols-1 gap-12 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-16 lg:py-28">
                        <div className="lg:col-span-6">
                            <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                Use cases / {categories[useCase.category]}
                            </p>
                            <h1 className="max-w-2xl font-editorial text-5xl font-normal leading-[1.05] sm:text-6xl lg:text-7xl">
                                {useCase.title}: {useCase.headline}
                            </h1>
                            <p className="mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                                {useCase.intro}
                            </p>
                            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                                <Link
                                    href={auth?.user ? route("links") : route("register")}
                                    className="inline-flex items-center justify-center border border-ink bg-ink px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-paper transition-colors hover:border-accent-dark hover:bg-accent-dark"
                                >
                                    {auth?.user ? "Open your links" : useCase.cta}
                                </Link>
                                <a
                                    href={route("use-cases.index")}
                                    className="inline-flex items-center justify-center border border-line px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink"
                                >
                                    Browse use cases
                                </a>
                            </div>
                        </div>
                        <div className="lg:col-span-6">
                            <UseCasePreview useCase={useCase} />
                        </div>
                    </div>
                </section>

                <section className="border-b border-line">
                    <div className="mx-auto grid max-w-grid grid-cols-1 gap-10 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-12 lg:px-16">
                        <div className="lg:col-span-4">
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                The problem
                            </p>
                            <h2 className="mt-5 max-w-sm font-editorial text-4xl leading-tight sm:text-5xl">
                                The link is part of the workflow.
                            </h2>
                        </div>
                        <div className="lg:col-span-7 lg:col-start-6">
                            <p className="text-xl leading-relaxed text-ink sm:text-2xl">{useCase.problem}</p>
                        </div>
                    </div>
                </section>

                <section className="border-b border-line bg-white">
                    <div className="mx-auto grid max-w-grid grid-cols-1 gap-10 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-12 lg:px-16">
                        <div className="lg:col-span-4">
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                The solution
                            </p>
                            <h2 className="mt-5 max-w-sm font-editorial text-4xl leading-tight sm:text-5xl">
                                A shorter route with useful controls.
                            </h2>
                        </div>
                        <div className="lg:col-span-8">
                            <p className="max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
                                {useCase.solution}
                            </p>
                            <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2">
                                {useCase.benefits.map((benefit, index) => (
                                    <article key={benefit} className="border-t border-line pt-4">
                                        <span className="font-mono text-xs text-accent">0{index + 1}</span>
                                        <h3 className="mt-3 font-grotesk text-base font-bold">{benefit}</h3>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <section className="border-b border-line">
                    <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-24 lg:px-16">
                        <div className="mb-10 flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                    How it works
                                </p>
                                <h2 className="mt-4 font-editorial text-4xl sm:text-5xl">
                                    A practical three-step workflow.
                                </h2>
                            </div>
                            <p className="max-w-sm text-sm leading-relaxed text-muted">
                                Use the same account workflow you already use for every saved 301 Ping link.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3">
                            {useCase.steps.map((step, index) => (
                                <article
                                    key={step}
                                    className={`py-6 sm:pr-8 ${index > 0 ? "border-t border-line sm:border-l sm:border-t-0 sm:pl-8" : ""}`}
                                >
                                    <span className="font-mono text-xs text-accent">0{index + 1}</span>
                                    <p className="mt-5 text-base leading-relaxed text-ink">{step}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="border-b border-line bg-ink text-paper">
                    <div className="mx-auto grid max-w-grid grid-cols-1 gap-10 px-6 py-16 md:px-10 md:py-20 lg:grid-cols-12 lg:px-16">
                        <div className="lg:col-span-4">
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">
                                Real-world scenarios
                            </p>
                            <h2 className="mt-5 font-editorial text-4xl leading-tight text-white sm:text-5xl">
                                Built for the moment after “share.”
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-8">
                            {useCase.scenarios.map((scenario) => (
                                <p
                                    key={scenario}
                                    className="border-t border-paper/20 pt-5 text-sm leading-relaxed text-paper/75"
                                >
                                    {scenario}
                                </p>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="border-b border-line">
                    <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-24 lg:px-16">
                        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                            <div className="lg:col-span-4">
                                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                    Relevant services
                                </p>
                                <h2 className="mt-5 font-editorial text-4xl leading-tight sm:text-5xl">
                                    Use the parts that fit.
                                </h2>
                            </div>
                            <div className="lg:col-span-8">
                                <RouteList services={useCase.services} />
                            </div>
                        </div>
                    </div>
                </section>

                <section className="border-b border-line bg-white">
                    <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-24 lg:px-16">
                        <div className="max-w-3xl">
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                Questions
                            </p>
                            <h2 className="mt-5 font-editorial text-4xl sm:text-5xl">
                                Before you make the link.
                            </h2>
                        </div>
                        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
                            {useCase.faqs.map(([question, answer]) => (
                                <article key={question} className="border-t border-line pt-5">
                                    <h3 className="font-grotesk text-base font-bold">{question}</h3>
                                    <p className="mt-3 text-sm leading-relaxed text-muted">{answer}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {related.length > 0 && (
                    <section className="border-b border-line">
                        <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-20 lg:px-16">
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                Related use cases
                            </p>
                            <div className="mt-5 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                                {related.map(([relatedSlug, relatedUseCase]) => (
                                    <a
                                        key={relatedSlug}
                                        href={`/use-cases/${relatedSlug}`}
                                        className="border-t border-line py-5 text-xl font-editorial transition-colors hover:border-accent hover:text-accent-dark"
                                    >
                                        {relatedUseCase.title} <span aria-hidden="true">↗</span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                <section className="border-b border-line bg-accent">
                    <div className="mx-auto flex max-w-grid flex-col gap-8 px-6 py-14 md:flex-row md:items-center md:justify-between md:px-10 lg:px-16">
                        <h2 className="max-w-2xl font-editorial text-4xl leading-tight text-ink sm:text-5xl">
                            {useCase.cta}
                        </h2>
                        <Link
                            href={auth?.user ? route("links") : route("register")}
                            className="inline-flex w-fit items-center justify-center border border-ink bg-ink px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-transparent hover:text-ink"
                        >
                            {auth?.user ? "Open your links" : "Get started"}
                        </Link>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    )
}
