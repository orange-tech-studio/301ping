import Reveal from "@/Components/Home/Reveal"
import { useTranslation } from "@/i18n"

const FEATURES = [
    {
        title: "Shorten a URL for free",
        body: "Paste a long web address into the link shortener and copy your short URL. No account is needed.",
        route: "services.custom-links"
    },
    {
        title: "Create short links from your app",
        body: "Use the authenticated URL shortener API to create links from your own application. Plan limits apply.",
        route: "documentation.api"
    },
    {
        title: "Track short link visits",
        body: "A free account shows visit counts for saved links. Paid plans add detailed link analytics.",
        route: "services.link-analytics"
    },
    {
        title: "Find links by campaign or client",
        body: "Tag links by launch, channel, or client instead of digging through one long list.",
        route: "services.link-tags"
    },
    {
        title: "Keep the same short URL when a page moves",
        body: "Change a saved link's destination without changing its short URL. Edit limits depend on your plan.",
        route: "services.edit-destination"
    },
    {
        title: "Keep tracking with your link",
        body: "Tracking parameters pass through to the destination, so your campaign links keep their data.",
        route: "services.link-analytics"
    },
    {
        title: "Password-protected links",
        body: "Add a password to a saved link and ask visitors to enter it before opening the destination.",
        route: "services.password-protected-links"
    }
]

export default function Features() {
    const { t } = useTranslation()

    return (
        <section className="border-b border-line bg-paper" aria-labelledby="features-heading" id={"features"}>
            <div className="mx-auto max-w-grid px-6 md:px-10 lg:px-16 py-20 md:py-28">
                <div className="grid gap-10 border-b border-line pb-12 md:pb-16 lg:grid-cols-12 lg:items-end lg:gap-12">
                    <div className="lg:col-span-5">
                        <Reveal className="mb-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                            <span>03 / {t("Capabilities")}</span>
                        </Reveal>
                        <Reveal
                            as="h2"
                            id="features-heading"
                            className="font-grotesk font-extrabold text-ink text-4xl sm:text-5xl leading-[1.05]"
                        >
                            {t("A link shortening service built for sharing.")}
                        </Reveal>
                    </div>
                    <Reveal as="figure" className="lg:col-span-7">
                        <img
                            src="/images/analytics-dashboard.webp"
                            alt={t(
                                "301ping analytics dashboard showing visit totals, daily visits, devices, countries, browsers, operating systems, languages, and referrers."
                            )}
                            className="block h-auto w-full border border-line"
                            loading="lazy"
                            decoding="async"
                        />
                    </Reveal>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2">
                    {FEATURES.map((feature, index) => (
                        <Reveal
                            key={feature.title}
                            delay={index * 60}
                            className={`border-b border-line py-8 md:py-9 ${
                                index % 2 === 0 ? "md:border-r md:border-line md:pr-8" : "md:pl-8"
                            }`}
                        >
                            <span className="block font-mono text-xs text-muted mb-4">
                                {String(index + 1).padStart(2, "0")}
                            </span>
                            <h3 className="font-grotesk font-bold text-ink text-lg mb-3">{t(feature.title)}</h3>
                            <p className="font-grotesk text-sm text-muted leading-relaxed max-w-md">
                                {t(feature.body)}
                            </p>
                            <a
                                href={route(feature.route)}
                                className="mt-5 inline-block font-mono text-xs uppercase tracking-[0.12em] text-accent-dark underline underline-offset-4 hover:text-ink"
                            >
                                {t("Learn more")} →
                            </a>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    )
}
