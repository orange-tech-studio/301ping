import { useEffect, useState } from "react"
import { Link, usePage } from "@inertiajs/react"
import axios from "axios"
import Header from "@/Components/Header"
import Footer from "@/Components/Footer"
import SeoHead from "@/Components/SeoHead"
import { formatDate } from "@/Utils/date"

export default function WhatsNew() {
    const [updates, setUpdates] = useState([])
    const [filters, setFilters] = useState({ category: "", service: "" })
    const [loading, setLoading] = useState(true)
    const { props } = usePage()

    useEffect(() => {
        setLoading(true)
        axios
            .get(route("service.product-updates.index"), { params: filters })
            .then(({ data }) => setUpdates(data.updates || []))
            .catch(() => setUpdates([]))
            .finally(() => setLoading(false))
    }, [filters])

    const categories = [...new Set(updates.map((update) => update.category))]
    const services = [...new Set(updates.map((update) => update.service).filter(Boolean))]

    return (
        <>
            <SeoHead
                title="What's new"
                description="A clear record of new features, improvements, and product changes in 301 Ping."
            />
            <Header isAuthenticated={!!props.auth?.user} user={props.auth?.user} />
            <main className="bg-paper font-grotesk text-ink">
                <section className="border-b border-line">
                    <div className="mx-auto max-w-grid px-6 pb-14 pt-16 md:px-10 md:pt-20 lg:px-16">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent-dark">
                            301 Ping / Product journal
                        </p>
                        <h1 className="mt-5 max-w-4xl font-editorial text-6xl leading-[1.02] sm:text-7xl">
                            What&apos;s new.
                        </h1>
                        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
                            A living record of the tools, refinements, and decisions that make every short link
                            more useful.
                        </p>
                    </div>
                </section>
                <section className="mx-auto max-w-grid px-6 py-10 md:px-10 lg:px-16">
                    <div className="mb-10 flex flex-wrap gap-3">
                        <select
                            value={filters.category}
                            onChange={(event) => setFilters({ ...filters, category: event.target.value })}
                            className="border-line bg-paper font-mono text-[10px] uppercase tracking-[0.12em]"
                        >
                            <option value="">All categories</option>
                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category.replaceAll("_", " ")}
                                </option>
                            ))}
                        </select>
                        <select
                            value={filters.service}
                            onChange={(event) => setFilters({ ...filters, service: event.target.value })}
                            className="border-line bg-paper font-mono text-[10px] uppercase tracking-[0.12em]"
                        >
                            <option value="">All services</option>
                            {services.map((service) => (
                                <option key={service} value={service}>
                                    {service}
                                </option>
                            ))}
                        </select>
                    </div>
                    {loading ? (
                        <p className="py-12 text-muted">Loading the product journal...</p>
                    ) : updates.length === 0 ? (
                        <p className="border-t border-line py-12 text-muted">
                            No public updates match these filters.
                        </p>
                    ) : (
                        <div className="border-t border-ink">
                            {updates.map((update, index) => (
                                <article
                                    key={update.slug}
                                    className={`grid gap-6 border-b border-line py-9 md:grid-cols-12 md:gap-10 ${index === 0 ? "md:py-14" : ""}`}
                                >
                                    <div className="md:col-span-2">
                                        <p className="font-editorial text-5xl leading-none text-accent-dark">
                                            {String(index + 1).padStart(2, "0")}
                                        </p>
                                        <time
                                            dateTime={update.date}
                                            className="mt-3 block font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
                                        >
                                            {formatDate(update.date_formatted)}
                                        </time>
                                    </div>
                                    <div className="md:col-span-8">
                                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                                            {update.category.replaceAll("_", " ")}
                                            {update.service ? ` / ${update.service}` : ""}
                                        </p>
                                        <h2
                                            className={`${index === 0 ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"} mt-3 font-grotesk font-extrabold leading-tight`}
                                        >
                                            <Link
                                                href={route("whats-new.show", update.slug)}
                                                className="hover:text-accent-dark"
                                            >
                                                {update.title}
                                            </Link>
                                        </h2>
                                        <p className="mt-3 max-w-2xl text-muted">{update.summary}</p>
                                    </div>
                                    <div className="md:col-span-2 md:text-right">
                                        <Link
                                            href={route("whats-new.show", update.slug)}
                                            className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent-dark hover:text-ink"
                                        >
                                            Read update ↗
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
            <Footer />
        </>
    )
}
