import { DialogTitle } from "@headlessui/react"
import { Link } from "@inertiajs/react"
import { useState } from "react"
import GoogleAuthButton from "@/Components/GoogleAuthButton"
import Modal from "@/Components/Modal"

export default function GuestClaimModal({ show, count, onClose }) {
    const [email, setEmail] = useState("")

    const continueWithEmail = (event) => {
        event.preventDefault()
        window.location.assign(route("register", { email: email.trim() }))
    }

    return (
        <Modal show={show} onClose={onClose} maxWidth="md">
            <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                    <DialogTitle className="font-serif text-2xl font-bold text-ink">
                        Your links need a home
                    </DialogTitle>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="font-mono text-xl text-muted hover:text-ink"
                    >
                        &times;
                    </button>
                </div>
                <p className="mt-4 font-grotesk text-sm leading-relaxed text-muted">
                    You have{" "}
                    <strong className="text-base font-semibold text-accent-dark">
                        {count} unclaimed {count === 1 ? "link" : "links"}
                    </strong>{" "}
                    living on borrowed browser time. Register or log in to claim {count === 1 ? "it" : "them"}{" "}
                    before your guest session disappears and {count === 1 ? "it is" : "they are"} lost to you
                    forever. Links deserve a happy ending too.
                </p>
                <form onSubmit={continueWithEmail} className="mt-6">
                    <label
                        htmlFor="claim-email"
                        className="font-grotesk text-xs font-semibold uppercase tracking-[0.12em] text-ink"
                    >
                        Email address
                    </label>
                    <input
                        id="claim-email"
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
                        Continue
                    </button>
                </form>
                <GoogleAuthButton claim />
                <p className="mt-6 text-center font-grotesk text-sm text-muted">
                    Already have an account?{" "}
                    <Link
                        href={route("links.claim")}
                        className="font-semibold text-ink underline underline-offset-4"
                    >
                        Log in
                    </Link>
                </p>
            </div>
        </Modal>
    )
}
