import { useMemo, useState } from "react"
import { Link, usePage } from "@inertiajs/react"
import Footer from "@/Components/Footer"
import Header from "@/Components/Header"
import SeoHead from "@/Components/SeoHead"
import { categories, useCases } from "./data"

function UseCaseLink({ slug, useCase, featured = false }) {
    return (
        <a
            href={`/use-cases/${slug}`}
            className={`group block border-t border-line py-5 transition-colors hover:border-accent ${
                featured ? "bg-white px-5 sm:px-7" : ""
            }`}
        >
            <div className="flex items-start justify-between gap-5">
                <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        {categories[useCase.category]}
                    </p>
                    <h3 className="mt-3 font-editorial text-2xl leading-tight text-ink group-hover:text-accent-dark sm:text-3xl">
                        {useCase.title}
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{useCase.intro}</p>
                </div>
                <span
                    className="mt-1 font-mono text-lg text-accent transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                >
                    ↗
                </span>
            </div>
        </a>
    )
}

export default function UseCasesIndex() {
    const { auth } = usePage().props
    const [query, setQuery] = useState("")
    const [category, setCategory] = useState("all")
    const allUseCases = Object.entries(useCases)
    const filtered = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase()

        return allUseCases.filter(([, useCase]) => {
            const matchesCategory = category === "all" || useCase.category === category
            const searchable = `${useCase.title} ${useCase.intro} ${categories[useCase.category]}`.toLowerCase()

            return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery))
        })
    }, [category, query])

    const featured = ["restaurant-menu-qr-codes", "temporary-link-sharing", "marketing-agencies"]
        .map((slug) => [slug, useCases[slug]])
        .filter(([, useCase]) => useCase)

    return (
        <div className="min-h-screen bg-paper">
            <SeoHead />
            <Header isAuthenticated={!!auth?.user} user={auth?.user} />

            <main className="font-grotesk text-ink">
                <section className="border-b border-line">
                    <div className="mx-auto grid max-w-grid grid-cols-1 gap-12 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-12 lg:items-end lg:gap-10 lg:px-16 lg:py-28">
                        <div className="lg:col-span-8">
                            <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                301 Ping / Use cases
                            </p>
                            <h1 className="max-w-4xl font-editorial text-5xl font-normal leading-[1.02] text-ink sm:text-6xl lg:text-8xl">
                                Good links solve real problems.
                            </h1>
                        </div>
                        <p className="max-w-md text-base leading-relaxed text-muted lg:col-span-4 lg:pb-2 lg:text-lg">
                            Find practical ways to share, control, organize, monitor, and measure links across
                            work, campaigns, print, events, and everyday life.
                        </p>
                    </div>
                </section>

                <section className="border-b border-line bg-ink text-paper">
                    <div className="mx-auto max-w-grid px-6 py-14 md:px-10 md:py-20 lg:px-16">
                        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">
                                    Start here
                                </p>
                                <h2 className="mt-4 font-editorial text-4xl font-normal text-white sm:text-5xl">
                                    Featured ways to use 301 Ping.
                                </h2>
                            </div>
                            <p className="max-w-sm text-sm leading-relaxed text-paper/60">
                                Specific workflows, not feature lists. Each page explains what to do and where
                                to start.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                            {featured.map(([slug, useCase]) => (
                                <a
                                    key={slug}
                                    href={`/use-cases/${slug}`}
                                    className="group border border-paper/20 p-5 transition-colors hover:border-accent sm:p-7"
                                >
                                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                                        {categories[useCase.category]}
                                    </p>
                                    <h3 className="mt-16 font-editorial text-3xl leading-tight text-paper group-hover:text-accent">
                                        {useCase.title}
                                    </h3>
                                    <span className="mt-8 block font-mono text-xs text-paper/60">
                                        Read the use case ↗
                                    </span>
                                </a>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="border-b border-line">
                    <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-24 lg:px-16">
                        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                            <div className="lg:col-span-3">
                                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                    Browse by category
                                </p>
                                <h2 className="mt-5 font-editorial text-4xl leading-tight sm:text-5xl">
                                    Find the job your link needs to do.
                                </h2>
                            </div>
                            <div className="lg:col-span-9">
                                <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row">
                                    <label className="flex-1">
                                        <span className="sr-only">Search use cases</span>
                                        <input
                                            type="search"
                                            value={query}
                                            onChange={(event) => setQuery(event.target.value)}
                                            placeholder="Search use cases"
                                            className="w-full border border-line bg-paper px-4 py-3 font-grotesk text-sm text-ink placeholder:text-muted focus:border-ink focus:ring-0"
                                        />
                                    </label>
                                    <label>
                                        <span className="sr-only">Filter by category</span>
                                        <select
                                            value={category}
                                            onChange={(event) => setCategory(event.target.value)}
                                            className="w-full border border-line bg-paper px-4 py-3 font-grotesk text-sm text-ink focus:border-ink focus:ring-0 sm:w-64"
                                        >
                                            <option value="all">All categories</option>
                                            {Object.entries(categories).map(([key, label]) => (
                                                <option key={key} value={key}>
                                                    {label}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                </div>
                                <div className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
                                    {filtered.map(([slug, useCase]) => (
                                        <UseCaseLink key={slug} slug={slug} useCase={useCase} />
                                    ))}
                                </div>
                                {filtered.length === 0 && (
                                    <p className="border-t border-line py-8 text-sm text-muted">
                                        No published use cases match that search.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                <section className="border-b border-line bg-white">
                    <div className="mx-auto grid max-w-grid grid-cols-1 gap-10 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-12 lg:px-16">
                        <div className="lg:col-span-4">
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                Browse by industry
                            </p>
                            <h2 className="mt-5 font-editorial text-4xl leading-tight sm:text-5xl">
                                A useful link looks different in every workplace.
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:col-span-8">
                            {allUseCases
                                .filter(([, useCase]) => useCase.category === "industry")
                                .map(([slug, useCase]) => (
                                    <UseCaseLink key={slug} slug={slug} useCase={useCase} />
                                ))}
                        </div>
                    </div>
                </section>

                <section className="border-b border-line bg-accent">
                    <div className="mx-auto flex max-w-grid flex-col gap-8 px-6 py-14 md:flex-row md:items-center md:justify-between md:px-10 lg:px-16">
                        <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/60">
                                Ready when you are
                            </p>
                            <h2 className="mt-4 max-w-2xl font-editorial text-4xl leading-tight text-ink sm:text-5xl">
                                Start with one link that does more.
                            </h2>
                        </div>
                        <Link
                            href={auth?.user ? route("links") : route("register")}
                            className="inline-flex w-fit items-center justify-center border border-ink bg-ink px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-transparent hover:text-ink"
                        >
                            {auth?.user ? "Open your links" : "Create your account"}
                        </Link>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    )
}
