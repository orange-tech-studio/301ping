import axios from "axios"
import { useId, useState } from "react"
import GuestClaimModal from "@/Components/GuestClaimModal"
import ArrowIcon from "@/Components/Home/ArrowIcon"
import { useTranslation } from "@/i18n"

export default function PasswordProtection({ linkId, initiallyProtected = false, user }) {
    const { t } = useTranslation()
    const id = useId()
    const [protectedLink, setProtectedLink] = useState(initiallyProtected)
    const [enabled, setEnabled] = useState(initiallyProtected)
    const [password, setPassword] = useState("")
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")
    const [showRegistration, setShowRegistration] = useState(false)

    const save = async (event) => {
        event.preventDefault()
        setError("")
        setMessage("")
        if (!user) {
            setPassword("")
            setShowRegistration(true)
            return
        }
        if (enabled && !password) {
            setError(t("Enter a password."))
            return
        }
        setSaving(true)
        try {
            const { data } = await axios.patch(route("links.password.update", linkId), {
                password: enabled ? password : null
            })
            setProtectedLink(data.is_password_protected)
            setPassword("")
            setMessage(t("Password settings saved."))
        } catch (err) {
            setError(
                err.response?.data?.errors?.password?.[0] ||
                    t("Could not save password settings. Please try again.")
            )
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="mt-8 border-t border-line pt-6">
            <form onSubmit={save}>
                <label className="inline-flex cursor-pointer items-center gap-3 font-grotesk text-sm font-semibold text-ink">
                    <span className="relative inline-flex shrink-0" dir="ltr">
                        <input
                            type="checkbox"
                            role="switch"
                            checked={enabled}
                            disabled={saving}
                            onChange={(event) => {
                                setEnabled(event.target.checked)
                                setPassword("")
                                setError("")
                                setMessage("")
                            }}
                            className="peer sr-only"
                        />
                        <span
                            aria-hidden="true"
                            className="h-6 w-11 rounded-full border border-line bg-sand transition-colors peer-checked:bg-accent peer-disabled:opacity-50 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-line after:bg-paper after:transition-transform after:content-[''] peer-checked:after:translate-x-full peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
                        />
                    </span>
                    <span>{t("Password protect this link")}</span>
                </label>
                {protectedLink && (
                    <p className="mt-2 text-xs text-muted">{t("This link is password protected.")}</p>
                )}
                {(enabled || protectedLink) && (
                    <div className="mt-4">
                        {enabled && (
                            <>
                                <label
                                    htmlFor={id}
                                    className="mb-3 block font-mono text-[11px] uppercase tracking-[0.18em] text-ink"
                                >
                                    {protectedLink ? t("New password") : t("Password")}
                                </label>
                                <div className="border-t-2 border-ink" />
                            </>
                        )}
                        <div className="flex items-end gap-4 border-b border-line py-4 transition-[padding,border] duration-200 focus-within:border-b-2 focus-within:border-accent focus-within:pb-[15px]">
                            {enabled && (
                                <input
                                    id={id}
                                    type="password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    autoComplete="new-password"
                                    maxLength={72}
                                    className="w-full min-w-0 border-0 bg-transparent p-0 font-mono text-base text-ink placeholder:text-muted focus:outline-none focus:ring-0 sm:text-lg"
                                />
                            )}
                            <button
                                type="submit"
                                disabled={saving}
                                className="group inline-flex shrink-0 items-center gap-2 py-1 font-grotesk text-sm font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:text-accent-dark disabled:cursor-wait disabled:opacity-50"
                            >
                                {saving ? t("Saving...") : t("Save")}
                                <ArrowIcon />
                            </button>
                        </div>
                    </div>
                )}
                {error && (
                    <p role="alert" className="mt-2 text-xs text-red-600">
                        {error}
                    </p>
                )}
                {message && (
                    <p role="status" className="mt-2 text-xs text-ink">
                        {message}
                    </p>
                )}
            </form>
            <GuestClaimModal
                show={showRegistration}
                onClose={() => setShowRegistration(false)}
                title="Create an account to protect your link"
                description="Register or log in, claim your link, then open its details to add a password."
                warning="Your password has not been saved."
            />
        </div>
    )
}
