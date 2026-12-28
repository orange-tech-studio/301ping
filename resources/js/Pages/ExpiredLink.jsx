import SeoHead from "@/Components/SeoHead"
import { useTranslation } from "@/i18n"

export default function ExpiredLink() {
    const { t } = useTranslation()

    return (
        <main className="flex min-h-screen items-center justify-center bg-paper px-6 py-12">
            <SeoHead title={t("Link expired")} description={t("This shortened link has expired.")} noindex />
            <div className="w-full max-w-md border border-ink bg-white p-6 sm:p-8">
                <h1 className="font-serif text-2xl font-bold text-ink">{t("Link expired")}</h1>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                    {t("This shortened link has expired and is no longer available.")}
                </p>
            </div>
        </main>
    )
}
