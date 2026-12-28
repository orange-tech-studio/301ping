import { DialogTitle } from "@headlessui/react"
import { Link } from "@inertiajs/react"
import { useId, useState } from "react"
import GoogleAuthButton from "@/Components/GoogleAuthButton"
import Modal from "@/Components/Modal"
import { useTranslation } from "@/i18n"

export default function GuestClaimModal({ show, count, onClose, title, description, warning }) {
    const [email, setEmail] = useState("")
    const emailId = useId()
    const { language, t } = useTranslation()

    const continueWithEmail = (event) => {
        event.preventDefault()
        window.location.assign(route("register", { email: email.trim() }))
    }

    return (
        <Modal show={show} onClose={onClose} maxWidth="md">
            <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                    <DialogTitle className="font-serif text-2xl font-bold text-ink">
                        {t(title || "Your links need a home")}
                    </DialogTitle>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t("Close")}
                        className="font-mono text-xl text-muted hover:text-ink"
                    >
                        &times;
                    </button>
                </div>
                <p className="mt-4 font-grotesk text-sm leading-relaxed text-muted">
                    {description
                        ? t(description)
                        : t(
                              "You have {count} unclaimed {link} living on borrowed browser time. Register or log in to claim {pronoun} before your guest session disappears and {conjugation} lost to you forever. Links deserve a happy ending too.",
                              {
                                  count,
                                  link:
                                      language === "ar"
                                          ? count === 1
                                              ? "رابطًا"
                                              : "روابط"
                                          : language === "es"
                                            ? count === 1
                                                ? "enlace"
                                                : "enlaces"
                                            : count === 1
                                              ? "link"
                                              : "links",
                                  pronoun:
                                      language === "es"
                                          ? count === 1
                                              ? "lo"
                                              : "los"
                                          : count === 1
                                            ? "it"
                                            : "them",
                                  conjugation: count === 1 ? "it is" : "they are"
                              }
                          )}
                </p>
                {warning && (
                    <p
                        role="alert"
                        className="mt-3 border-l-4 border-accent bg-accent/10 px-3 py-2 font-grotesk text-sm font-semibold leading-relaxed text-ink"
                    >
                        {t(warning)}
                    </p>
                )}
                <form onSubmit={continueWithEmail} className="mt-6">
                    <label
                        htmlFor={emailId}
                        className="font-grotesk text-xs font-semibold uppercase tracking-[0.12em] text-ink"
                    >
                        {t("Email address")}
                    </label>
                    <input
                        id={emailId}
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="your@email.com"
                        maxLength={255}
                        required
                        className="mt-2 w-full border border-line bg-paper px-4 py-3 font-grotesk text-ink focus:border-accent focus:ring-accent"
                    />
                    <button
                        type="submit"
                        className="mt-4 w-full border border-ink bg-ink px-4 py-3.5 font-grotesk text-sm font-semibold uppercase tracking-[0.08em] text-paper transition-colors hover:border-accent hover:bg-accent"
                    >
                        {t("Continue")}
                    </button>
                </form>
                <GoogleAuthButton claim />
                <p className="mt-6 text-center font-grotesk text-sm text-muted">
                    {t("Already have an account?")}{" "}
                    <Link
                        href={route("links.claim")}
                        className="font-semibold text-ink underline underline-offset-4"
                    >
                        {t("Log in")}
                    </Link>
                </p>
            </div>
        </Modal>
    )
}
