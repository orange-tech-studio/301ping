import Reveal from "@/Components/Home/Reveal"

export default function Featured() {
    return (
        <section className="border-b border-line bg-paper" aria-labelledby="featured-heading" id="featured">
            <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-20 lg:px-16">
                <div className="grid gap-8 md:grid-cols-12 md:items-center">
                    <Reveal className="md:col-span-4">
                        <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                            Featured
                        </p>
                        <h2
                            id="featured-heading"
                            className="max-w-sm font-editorial text-4xl leading-[1.05] text-ink sm:text-5xl"
                        >
                            301 Ping in the spotlight.
                        </h2>
                    </Reveal>

                    <Reveal
                        delay={80}
                        className="flex flex-wrap items-center gap-4 md:col-span-8 md:border-l md:border-line md:pl-10"
                    >
                        <a
                            href="https://fazier.com/launches/301p.ing"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex max-w-full items-center bg-paper p-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                        >
                            <img
                                src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=light"
                                width="120"
                                alt="Fazier badge"
                                className="h-auto w-[120px]"
                                loading="lazy"
                            />
                        </a>
                        <a
                            href="https://www.producthunt.com/products/301-ping/reviews/new?utm_source=badge-product_review&utm_medium=badge&utm_source=badge-301-ping"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex max-w-full items-center bg-paper p-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                        >
                            <img
                                src="https://api.producthunt.com/widgets/embed-image/v1/product_review.svg?product_id=1359947&theme=light"
                                width="250"
                                height="54"
                                alt="301 Ping - URL Shortener & Link Management | Product Hunt"
                                className="h-auto w-[250px]"
                                loading="lazy"
                            />
                        </a>
                        <a
                            href="https://peerpush.com/p/301-ping"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex max-w-full items-center bg-paper p-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                        >
                            <img
                                src="https://peerpush.com/p/301-ping/badge.png"
                                width="230"
                                height="65"
                                alt="301 Ping on PeerPush"
                                className="h-auto w-[230px]"
                                loading="lazy"
                            />
                        </a>
                        <a
                            href="https://www.sideprojectors.com/project/132786/free-url-and-link-shortener-and-branded-qr-codes"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Check out Free URL and Link Shortener & Branded QR Codes at SideProjectors"
                            className="inline-flex max-w-full items-center bg-paper p-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                        >
                            <img
                                src="https://www.sideprojectors.com/img/badges/badge_show_black.png"
                                alt="Check out Free URL and Link Shortener & Branded QR Codes at SideProjectors"
                                className="h-[65px] w-auto max-w-full object-contain"
                                loading="lazy"
                            />
                        </a>
                    </Reveal>
                </div>
            </div>
        </section>
    )
}
