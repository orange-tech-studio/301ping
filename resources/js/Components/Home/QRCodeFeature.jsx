import Reveal from "@/Components/Home/Reveal"
import QrCodeIllustration from "@/Components/QrCodeIllustration"
import { useTranslation } from "@/i18n"

export default function QRCodeFeature() {
    const { t } = useTranslation()

    return (
        <section className="border-b border-line bg-ink text-paper" aria-labelledby="qr-code-heading">
            <div className="mx-auto max-w-grid px-6 md:px-10 lg:px-16 py-20 md:py-28">
                <Reveal className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/60 mb-8">
                    04 / {t("Branded QR codes")}
                </Reveal>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-12 items-center">
                    <Reveal className="lg:col-span-6">
                        <h2
                            id="qr-code-heading"
                            className="font-editorial text-paper text-5xl sm:text-6xl leading-[1.05] mb-6"
                        >
                            {t("A URL shortener with QR codes.")}
                        </h2>
                        <p className="font-grotesk text-base sm:text-lg text-paper/70 max-w-2xl leading-relaxed">
                            {t(
                                "Turn a saved short link into a QR code you can download for print or digital sharing. Paid plans let you add your own logo to the code."
                            )}
                        </p>
                    </Reveal>

                    <Reveal delay={80} className="lg:col-span-6">
                        <div className="relative mx-auto flex min-h-[320px] w-full max-w-lg items-center justify-center overflow-hidden border border-paper/15 bg-paper/[0.04] p-8 sm:min-h-[380px]">
                            <div
                                aria-hidden="true"
                                className="absolute inset-0 opacity-30"
                                style={{
                                    backgroundImage:
                                        "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)",
                                    backgroundSize: "32px 32px"
                                }}
                            />
                            <div className="absolute left-5 top-5 font-mono text-[9px] uppercase tracking-[0.16em] text-paper/50 sm:left-7 sm:top-7">
                                Link / 001
                            </div>

                            <div className="relative w-52 rotate-[-4deg] border border-ink/10 bg-white p-4 text-ink shadow-2xl sm:w-64 sm:p-5">
                                <div className="mb-3 flex items-center justify-between">
                                    <span className="font-grotesk text-[10px] font-bold uppercase tracking-[0.12em]">
                                        {t("Scan to visit")}
                                    </span>
                                    <span className="h-2 w-2 rounded-full bg-accent" />
                                </div>
                                <div className="aspect-square p-2 text-ink">
                                    <QrCodeIllustration
                                        ariaLabel="Illustration of a branded QR code"
                                        logoMarkFill="#111111"
                                    />
                                </div>
                                <div className="mt-3 border-t border-line pt-3 font-mono text-[9px] text-muted">
                                    301P.ING / YOUR LINK
                                </div>
                            </div>

                            <div className="absolute bottom-7 right-5 flex items-center gap-3 border border-paper/20 bg-ink px-3 py-2.5 sm:bottom-10 sm:right-8">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent font-grotesk text-xs font-extrabold text-ink">
                                    M
                                </span>
                                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-paper/70">
                                    {t("Your logo")}
                                    <span className="block text-paper">{t("Center stage")}</span>
                                </span>
                            </div>
                        </div>
                    </Reveal>
                </div>

                <div className="mt-12 grid grid-cols-1 gap-8 border-t border-paper/20 pt-8 sm:grid-cols-2 sm:gap-12">
                    <Reveal>
                        <span className="font-mono text-xs text-paper/50">01</span>
                        <h3 className="font-grotesk font-bold text-paper text-base mt-3 mb-2">
                            {t("Ready to download")}
                        </h3>
                        <p className="font-grotesk text-sm text-paper/70 leading-relaxed max-w-md">
                            {t("Create a crisp QR code for a short link and take it anywhere you share.")}
                        </p>
                    </Reveal>
                    <Reveal delay={80}>
                        <span className="font-mono text-xs text-paper/50">02</span>
                        <h3 className="font-grotesk font-bold text-paper text-base mt-3 mb-2">
                            {t("Branded by you")}
                        </h3>
                        <p className="font-grotesk text-sm text-paper/70 leading-relaxed max-w-md">
                            {t("Add your own logo on a paid plan for a more recognizable code.")}
                        </p>
                    </Reveal>
                </div>
            </div>
        </section>
    )
}
