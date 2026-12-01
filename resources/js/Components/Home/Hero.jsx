import UrlShortenerPanel from "@/Components/Home/UrlShortenerPanel"
import ArrowIcon from "@/Components/Home/ArrowIcon"

const CAPABILITIES = [
    {
        title: "Click analytics",
        href: route("services.link-analytics")
    },
    {
        title: "Branded QR codes",
        href: route("services.qr-code-logo")
    },
    {
        title: "Custom links",
        href: route("services.custom-links")
    },
    {
        title: "Link monitoring",
        href: route("services.broken-destinations")
    }
]

export default function Hero({ activeLinkCount }) {
    return (
        <section
            className="flex min-h-[calc(100svh-65px)] overflow-hidden border-b border-line bg-paper sm:min-h-[calc(100svh-73px)]"
            aria-labelledby="hero-heading"
        >
            <div className="mx-auto flex w-full max-w-[1280px] flex-col px-6 pb-6 pt-6 md:px-10 lg:px-12">
                <div className="flex items-center justify-between gap-4 border-b border-line pb-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted sm:text-[11px]">
                    <span className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                        The link toolkit
                    </span>
                    <span className="hidden sm:inline">Make more of every click / 301 Ping</span>
                </div>

                <div className="relative mb-10 grid flex-1 content-center gap-x-8 lg:grid-cols-12">
                    <div className="relative pt-10 sm:pt-12 lg:col-span-8 lg:pb-10 lg:[container-type:inline-size]">
                        <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                            For creators, marketers &amp; developers
                        </p>
                        <h1
                            id="hero-heading"
                            className="font-editorial text-[clamp(1.5rem,10vw,3.25rem)] leading-[0.92] tracking-[-0.04em] text-ink sm:text-[clamp(3.25rem,6vw,6.5rem)] lg:text-[min(11cqw,5.25rem)]"
                        >
                            <span className="whitespace-nowrap">Free URL shortener, Yes</span>
                            <br />
                            <span className="relative inline-block whitespace-nowrap text-accent-dark">
                                Just URL shortener, No.
                                <span
                                    className="absolute -bottom-2 left-0 h-1 w-2/3 -rotate-1 bg-accent sm:h-1.5"
                                    aria-hidden="true"
                                />
                            </span>
                        </h1>
                        <p className="mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                            Create a short link for any URL in seconds. Save links to a free account, track
                            visits, and make QR codes for your campaigns, clients, or everyday sharing.
                        </p>
                    </div>

                    <div className="relative hidden lg:col-span-4 lg:flex lg:flex-col lg:pt-12 lg:scale-[0.8] lg:origin-top-right">
                        <div
                            className="absolute right-8 top-8 h-44 w-44 rounded-full bg-accent"
                            aria-hidden="true"
                        />
                        <div className="relative w-full">
                            <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-ink">
                                <span>Not just a shortener</span>
                                <span>01 → ∞</span>
                            </div>
                            <div className="mt-14 border-y border-ink bg-paper px-4 py-3 font-mono text-sm font-bold uppercase tracking-[0.1em] text-ink">
                                301p.ing/something ↗
                            </div>
                            <p className="relative mt-4 ml-auto w-fit bg-paper px-2 py-1 font-editorial text-3xl leading-none text-ink">
                                One link.
                                <br />
                                <span className="whitespace-nowrap">Many directions.</span>
                            </p>
                            <p className="relative mt-3 bg-paper py-1 text-right font-mono text-[10px] uppercase tracking-[0.12em] text-ink">
                                Go further then you think you can go.
                            </p>
                        </div>
                        <div
                            className="relative mr-12 ml-auto min-h-10 flex-1 border-r-2 border-ink"
                            aria-hidden="true"
                        >
                            <span className="absolute -right-[5px] top-0 h-2 w-2 rounded-full bg-ink" />
                        </div>
                    </div>

                    <div className="relative mt-8 lg:col-span-7 lg:col-start-6 lg:row-start-2 lg:mt-0">
                        <div
                            className="pointer-events-none absolute right-full top-10 hidden w-16 border-t-2 border-ink lg:block"
                            aria-hidden="true"
                        >
                            <span className="absolute -left-1 -top-[5px] h-2 w-2 rounded-full bg-accent" />
                        </div>
                        <UrlShortenerPanel home />
                        <p className="mt-3 font-mono text-xs uppercase tracking-[0.12em] text-muted">
                            {activeLinkCount.toLocaleString("en-US")} active short links
                        </p>
                    </div>

                    <div className="relative mt-10 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:mt-0 lg:pr-8">
                        <div className="mb-6 border-l-2 border-accent pl-4 lg:hidden">
                            <div className="flex justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.16em] text-ink">
                                <span>Not just a shortener</span>
                                <span>01 → ∞</span>
                            </div>
                            <p className="mt-4 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-ink">
                                301p.ing/something ↗
                            </p>
                            <p className="mt-3 font-editorial text-[clamp(1.25rem,7vw,1.875rem)] leading-none text-ink">
                                One link.
                                <br />
                                <span className="whitespace-nowrap">Many directions.</span>
                            </p>
                            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ink">
                                Go further then you think you can go.
                            </p>
                        </div>
                        <div className="bg-ink px-5 py-5 text-paper sm:px-6">
                            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/70">
                                A whole toolkit behind every link
                            </p>
                            <div className="grid grid-cols-2 gap-x-5">
                                {CAPABILITIES.map((capability) => (
                                    <a
                                        key={capability.title}
                                        href={capability.href}
                                        className="group flex min-w-0 items-center justify-between gap-2 border-t border-paper/20 py-3 text-paper transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                                    >
                                        <span className="min-w-0 text-xs font-bold sm:text-sm">
                                            {capability.title}
                                        </span>
                                        <ArrowIcon className="h-3.5 w-3.5 shrink-0" />
                                    </a>
                                ))}
                            </div>
                            <p className="border-t border-paper/20 pt-4 font-mono text-[10px] uppercase leading-relaxed tracking-[0.1em] text-paper/70">
                                Plus{" "}
                                <a
                                    className="underline underline-offset-2 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                                    href={route("services.link-tags")}
                                >
                                    tags
                                </a>
                                ,
                                <a
                                    className="ml-1 underline underline-offset-2 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                                    href={route("services.edit-destination")}
                                >
                                    editable destinations
                                </a>
                                ,
                                <a
                                    className="ml-1 mr-1 underline underline-offset-2 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                                    href={route("documentation.api")}
                                >
                                    API &amp;
                                </a>
                                browser extensions & more.{" "}
                                <a
                                    className="underline underline-offset-2 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                                    href={route("pricing")}
                                >
                                    See all features
                                </a>
                                .
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line pt-5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    <span>For everyday links—not custom domains or deep campaign analytics.</span>
                    <a
                        href="#features"
                        className="text-ink underline underline-offset-4 hover:text-accent-dark"
                    >
                        Explore the capabilities ↓
                    </a>
                </div>
            </div>
        </section>
    )
}
