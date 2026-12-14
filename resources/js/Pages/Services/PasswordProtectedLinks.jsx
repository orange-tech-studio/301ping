import { Link, usePage } from "@inertiajs/react"
import Footer from "@/Components/Footer"
import Header from "@/Components/Header"
import SeoHead from "@/Components/SeoHead"
import ConnectedTools from "@/Components/Services/ConnectedTools"

const steps = [
    {
        title: "Save your link",
        description:
            "Create a short link and save it to your account. If you made it as a guest, claim it first."
    },
    {
        title: "Add a password",
        description: "Open the link's details, turn on password protection, enter a password, and save."
    },
    {
        title: "Share with your audience",
        description:
            "Share the short link and password with the people who need them. Visitors enter the password before continuing."
    }
]

const useCases = [
    {
        title: "Event resources",
        description:
            "Share a short link to attendee materials and give the password only to people who should reach them."
    },
    {
        title: "Drafts and previews",
        description: "Add a password gate to a saved short link when sharing a preview with a small group."
    },
    {
        title: "Small-group sharing",
        description: "Keep a link easy to share while asking visitors for a password before they continue."
    }
]

export default function PasswordProtectedLinks() {
    const { auth } = usePage().props
    const user = auth?.user
    const isAuthenticated = Boolean(user)
    const actionHref = isAuthenticated ? route("links") : route("register")

    return (
        <div className="min-h-screen bg-paper">
            <SeoHead />
            <Header isAuthenticated={isAuthenticated} user={user} />

            <main className="font-grotesk text-ink">
                <section className="border-b border-line">
                    <div className="mx-auto grid max-w-grid grid-cols-1 gap-12 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-16 lg:py-28">
                        <div className="lg:col-span-6">
                            <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                Services / Password-protected links
                            </p>
                            <h1 className="max-w-2xl font-editorial text-5xl font-normal leading-[1.05] text-ink sm:text-6xl lg:text-7xl">
                                Password-protected <span className="text-accent">short links.</span>
                            </h1>
                            <p className="mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                                Add a password to a saved short link. Visitors will be asked for it before they
                                can continue to your destination.
                            </p>
                            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                                <Link
                                    href={actionHref}
                                    className="inline-flex items-center justify-center border border-ink bg-ink px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-paper transition-colors hover:border-accent-dark hover:bg-accent-dark"
                                >
                                    {isAuthenticated ? "Manage your links" : "Create your account"}
                                </Link>
                                <Link
                                    href={route("pricing")}
                                    className="inline-flex items-center justify-center border border-line px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink"
                                >
                                    Explore plans
                                </Link>
                            </div>
                        </div>

                        <div className="bg-ink p-6 text-paper sm:p-10 lg:col-span-6" aria-hidden="true">
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-paper/50">
                                301 Ping / Protected link
                            </p>
                            <p className="mt-6 border-y border-paper/20 py-4 font-mono text-sm">
                                301p.ing / your-link
                            </p>
                            <div className="mt-8 border border-paper/20 bg-paper p-6 text-ink">
                                <p className="font-editorial text-3xl">Password protected</p>
                                <p className="mt-3 text-sm text-muted">Enter the password to open this link.</p>
                                <div className="mt-6 border-b border-ink pb-3 font-mono text-lg tracking-[0.2em]">
                                    ••••••••
                                </div>
                                <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.14em]">
                                    Open link →
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="border-b border-line">
                    <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-24 lg:px-16">
                        <div className="grid gap-10 lg:grid-cols-12">
                            <div className="lg:col-span-4">
                                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                    How it works
                                </p>
                                <h2 className="mt-5 font-editorial text-4xl font-normal leading-tight sm:text-5xl">
                                    A little more control over sharing.
                                </h2>
                            </div>
                            <div className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
                                {steps.map((step, index) => (
                                    <div key={step.title} className="border-t border-line pt-5">
                                        <span className="font-mono text-xs text-muted">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                        <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
                                        <p className="mt-3 text-sm leading-relaxed text-muted">
                                            {step.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <section className="border-b border-line bg-white">
                    <div className="mx-auto max-w-grid px-6 py-16 md:px-10 md:py-20 lg:px-16">
                        <div className="max-w-2xl">
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                                When to use a password
                            </p>
                            <h2 className="mt-5 font-editorial text-4xl font-normal leading-tight text-ink sm:text-5xl">
                                Add a password gate to a shared short link.
                            </h2>
                            <p className="mt-5 text-base leading-relaxed text-muted">
                                Password protection is useful when you want to share a link with a selected
                                audience without changing the short URL. It adds a prompt before visitors
                                continue to the destination.
                            </p>
                        </div>
                        <div className="mt-10 grid gap-8 sm:grid-cols-3">
                            {useCases.map((useCase) => (
                                <article key={useCase.title} className="border-t border-line pt-5">
                                    <h3 className="font-grotesk text-base font-bold text-ink">
                                        {useCase.title}
                                    </h3>
                                    <p className="mt-3 text-sm leading-relaxed text-muted">
                                        {useCase.description}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="border-b border-line bg-ink text-paper">
                    <div className="mx-auto grid max-w-grid gap-8 px-6 py-16 md:px-10 lg:grid-cols-12 lg:px-16">
                        <h2 className="font-editorial text-4xl font-normal leading-tight text-paper sm:text-5xl lg:col-span-5">
                            Change your mind? Change the password.
                        </h2>
                        <div className="max-w-2xl text-sm leading-relaxed text-paper/75 lg:col-span-7">
                            <p>
                                Return to your link details to change or remove its password. The short URL
                                stays the same, including when it is shared as a QR code.
                            </p>
                            <p className="mt-5">
                                Password protection applies to the short link, not the destination itself.
                                Anyone who already knows the destination URL may still be able to access it
                                directly, so protect the destination separately when needed.
                            </p>
                        </div>
                    </div>
                </section>

                <ConnectedTools service="password-protected-links" />

                <section className="bg-ink text-paper">
                    <div className="mx-auto flex max-w-grid flex-col gap-8 px-6 py-16 md:px-10 md:py-20 lg:flex-row lg:items-center lg:justify-between lg:px-16">
                        <h2 className="max-w-2xl font-editorial text-4xl font-normal leading-tight text-paper sm:text-5xl">
                            Add a password to your next link.
                        </h2>
                        <Link
                            href={actionHref}
                            className="inline-flex items-center justify-center border border-paper/30 px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors hover:border-paper hover:bg-paper/10"
                        >
                            {isAuthenticated ? "Manage your links" : "Create your account"}
                        </Link>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    )
}
