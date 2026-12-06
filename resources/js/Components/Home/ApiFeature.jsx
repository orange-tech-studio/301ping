import Reveal from "@/Components/Home/Reveal"
import CodeBlock from "@/Components/CodeBlock"
import { useTranslation } from "@/i18n"

const apiResponseExample = `{
  "status": true,
  "message": "Shortened Url created successfully",
  "short_url": "https://301p.ing/HDq",
  "qr_code": "https://301p.ing/storage/qrcodes/HDq.png"
}`

export default function ApiFeature() {
    const { t } = useTranslation()

    return (
        <section className="border-b border-line bg-paper" aria-labelledby="api-feature-heading">
            <div className="mx-auto max-w-grid px-6 py-20 md:px-10 md:py-28 lg:px-16">
                <Reveal className="mb-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                    05 / API
                </Reveal>

                <div className="grid grid-cols-1 items-start gap-x-12 gap-y-10 lg:grid-cols-12">
                    <Reveal className="lg:col-span-6">
                        <h2
                            id="api-feature-heading"
                            className="font-grotesk text-4xl font-extrabold leading-[1.05] text-ink sm:text-5xl"
                        >
                            {t("API available for automated shortening.")}
                        </h2>
                        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                            {t("Use the authenticated")}
                            <span className="mx-1 font-mono text-ink">POST /api/shorten</span>
                            {t(
                                "endpoint from your app, script, or workflow. Each successful response gives you both the short URL and a QR code URL."
                            )}
                        </p>
                        <a
                            href={route("documentation.api")}
                            className="mt-8 inline-flex items-center gap-2 font-semibold text-accent-dark transition-colors hover:text-ink"
                        >
                            {t("View API documentation")} <span aria-hidden="true">↗</span>
                        </a>
                    </Reveal>

                    <Reveal delay={80} className="lg:col-span-6">
                        <div className="border border-line">
                            <CodeBlock label="Example response (200)">{apiResponseExample}</CodeBlock>
                        </div>
                    </Reveal>
                </div>
            </div>
        </section>
    )
}
