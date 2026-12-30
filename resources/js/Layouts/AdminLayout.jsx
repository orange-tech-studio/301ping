import Header from "@/Components/Header"
import { Link } from "@inertiajs/react"

const navItems = [
    { key: "admin.dashboard", label: "Dashboard", index: "01" },
    { key: "admin.users", label: "Users", index: "02" },
    { key: "admin.links", label: "Links", index: "03" },
    { key: "admin.redirects", label: "Redirects", index: "04" }
]

export default function AdminLayout({ user, header, children }) {
    return (
        <div className="min-h-screen flex flex-col bg-paper">
            <Header isAuthenticated={true} user={user} />

            <div className="border-b border-line bg-paper">
                <nav
                    aria-label="Admin navigation"
                    className="mx-auto flex w-full max-w-grid gap-1 overflow-x-auto px-6 md:px-10"
                >
                    {navItems.map((item) => {
                        const active = route().current(item.key)

                        return (
                            <Link
                                key={item.key}
                                href={route(item.key)}
                                aria-current={active ? "page" : undefined}
                                className={`flex min-h-12 items-center gap-3 whitespace-nowrap border-b-2 px-4 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors hover:bg-white/40 ${
                                    active
                                        ? "border-accent bg-white/50 text-ink"
                                        : "border-transparent text-muted hover:text-ink"
                                }`}
                            >
                                <span className={active ? "text-accent-dark" : "text-muted"}>{item.index}</span>
                                {item.label}
                            </Link>
                        )
                    })}
                </nav>
            </div>

            <div className="mx-auto w-full max-w-grid flex-1">
                {header && (
                    <header className="border-b border-line bg-paper">
                        <div className="px-6 py-6 md:px-10">{header}</div>
                    </header>
                )}
                <main className="font-grotesk text-ink">{children}</main>
            </div>
        </div>
    )
}
