import Reveal from "@/Components/Home/Reveal"
import { useTranslation } from "@/i18n"

export default function PremiumShortLinks() {
    const { t } = useTranslation()

    return (
        <section className="border-b border-line bg-paper" aria-labelledby="premium-short-links-heading">
            <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-24 lg:px-16">
                <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
                    <Reveal className="lg:col-span-6">
                        <p className="mb-6 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                            <span className="h-2 w-2 bg-accent" aria-hidden="true" />
                            {t("Premium short links")}
                        </p>
                        <h2
                            id="premium-short-links-heading"
                            className="max-w-xl font-editorial text-5xl font-normal leading-[1.05] text-ink sm:text-6xl"
                        >
                            {t("Make your best links easier to remember.")}
                        </h2>
                        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                            {t(
                                "Choose a distinctive 3- or 4-character address for the campaigns, profiles, and ideas you want people to remember."
                            )}
                        </p>
                        <a
                            href={route("services.premium-short-links")}
                            className="mt-8 inline-flex min-h-12 items-center justify-center gap-3 bg-ink px-6 py-4 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-paper transition-colors hover:bg-accent-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-dark"
                        >
                            {t("Explore premium short links")}
                            <span aria-hidden="true">↗</span>
                        </a>
                    </Reveal>

                    <Reveal as="figure" delay={100} className="lg:col-span-6">
                        <div className="border border-ink bg-ink p-6 text-paper sm:p-10">
                            <div className="flex items-center justify-between border-b border-paper/20 pb-5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/60">
                                <span>{t("Premium address")}</span>
                                <span className="flex items-center gap-2">
                                    <span className="h-2 w-2 bg-accent" aria-hidden="true" />
                                    {t("An example")}
                                </span>
                            </div>
                            <div className="py-10 sm:py-12">
                                <p className="font-mono text-sm text-paper/60">301p.ing /</p>
                                <p className="mt-2 font-editorial text-[clamp(5rem,15vw,8rem)] leading-none text-accent">
                                    mint
                                </p>
                                <p className="mt-6 max-w-sm text-sm leading-relaxed text-paper/70">
                                    {t("Give your brand, product, or idea a short address people remember.")}
                                </p>
                            </div>
                            <figcaption className="border-t border-paper/20 pt-5 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/60">
                                {t("3-4 characters")}
                            </figcaption>
                            <div className="mt-8 border-t border-paper/20 pt-6">
                                <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/60">
                                    {t("A few possibilities")}
                                </p>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    {[
                                        { slug: "sam", label: "Your name" },
                                        { slug: "mug", label: "Your product" },
                                        { slug: "brew", label: "Your brand" },
                                        { slug: "sale", label: "Your campaign" }
                                    ].map((example) => (
                                        <div key={example.slug} className="border border-paper/20 px-3 py-3">
                                            <p className="font-mono text-sm font-bold text-paper">
                                                /{example.slug}
                                            </p>
                                            <p className="mt-2 text-xs text-paper/60">{t(example.label)}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </div>
        </section>
    )
}
