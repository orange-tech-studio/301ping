import axios from "axios"
import { useState } from "react"
import ArrowIcon from "@/Components/Home/ArrowIcon"
import SeoHead from "@/Components/SeoHead"
import { useTranslation } from "@/i18n"

export default function ProtectedLink({ slug }) {
    const { t } = useTranslation()
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const unlock = async (event) => {
        event.preventDefault()
        setError("")
        setSubmitting(true)
        try {
            const { data } = await axios.post(route("links.unlock", slug) + window.location.search, {
                password
            })
            setPassword("")
            window.location.assign(data.url)
        } catch (err) {
            setPassword("")
            if (err.response?.status === 410) {
                window.location.reload()
                return
            }
            setError(
                err.response?.status === 429
                    ? t("Too many attempts. Please try again later.")
                    : err.response?.status === 422
                      ? t("Incorrect password.")
                      : t("Could not open this link. Please try again.")
            )
            setSubmitting(false)
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-paper px-6 py-12">
            <SeoHead
                title={t("Password protected link")}
                description={t("Enter the password to open this link.")}
                noindex
            />
            <div className="w-full max-w-md border border-ink bg-white p-6 sm:p-8">
                <h1 className="font-serif text-2xl font-bold text-ink">{t("Password protected link")}</h1>
                <p className="mt-4 text-sm text-muted">{t("Enter the password to open this link.")}</p>
                <form onSubmit={unlock} className="mt-6">
                    <label
                        htmlFor="link-password"
                        className="mb-3 block font-mono text-[11px] uppercase tracking-[0.18em] text-ink"
                    >
                        {t("Password")}
                    </label>
                    <div className="border-t-2 border-ink" />
                    <div className="flex items-end gap-4 border-b border-line py-4 transition-[padding,border] duration-200 focus-within:border-b-2 focus-within:border-accent focus-within:pb-[15px]">
                        <input
                            id="link-password"
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            autoComplete="off"
                            autoFocus
                            required
                            maxLength={72}
                            className="w-full min-w-0 border-0 bg-transparent p-0 font-mono text-base text-ink placeholder:text-muted focus:outline-none focus:ring-0 sm:text-lg"
                        />
                        <button
                            type="submit"
                            disabled={submitting}
                            className="group inline-flex shrink-0 items-center gap-2 py-1 font-grotesk text-sm font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:text-accent-dark disabled:cursor-wait disabled:opacity-50"
                        >
                            {submitting ? t("Opening...") : t("Open link")}
                            <ArrowIcon />
                        </button>
                    </div>
                    {error && (
                        <p role="alert" className="mt-2 text-xs text-red-600">
                            {error}
                        </p>
                    )}
                </form>
            </div>
        </main>
    )
}
