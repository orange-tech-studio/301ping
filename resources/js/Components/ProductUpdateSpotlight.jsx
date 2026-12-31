import { useEffect, useState } from "react"
import { Link } from "@inertiajs/react"
import axios from "axios"

const dismissedKey = "301ping.product-updates.spotlight-dismissed"

export default function ProductUpdateSpotlight() {
    const [update, setUpdate] = useState(null)
    const [dismissed, setDismissed] = useState(() => localStorage.getItem(dismissedKey))

    useEffect(() => {
        axios
            .get(route("service.product-updates.index"), { params: { channel: "spotlight" } })
            .then(({ data }) => setUpdate((data.updates || [])[0] || null))
            .catch(() => {})
    }, [])

    if (!update || dismissed === update.slug) return null

    const close = () => {
        localStorage.setItem(dismissedKey, update.slug)
        setDismissed(update.slug)
        axios
            .post(route("service.product-updates.track", update.slug), {
                event: "dismissed",
                channel: "spotlight"
            })
            .catch(() => {})
    }

    return (
        <aside className="border-b border-line bg-ink text-paper" aria-label="Product update">
            <div className="mx-auto flex max-w-grid flex-wrap items-center justify-between gap-5 px-6 py-5 md:px-10 lg:px-16">
                <div className="max-w-2xl">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                        New in 301 Ping
                    </p>
                    <h2 className="mt-2 font-editorial text-3xl">{update.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-paper/70">{update.summary}</p>
                </div>
                <div className="flex items-center gap-4">
                    <Link
                        href={route("whats-new.show", update.slug)}
                        className="border border-paper px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] hover:bg-paper hover:text-ink"
                        onClick={() =>
                            axios
                                .post(route("service.product-updates.track", update.slug), {
                                    event: "primary_clicked",
                                    channel: "spotlight"
                                })
                                .catch(() => {})
                        }
                    >
                        Explore update
                    </Link>
                    <button
                        type="button"
                        onClick={close}
                        className="font-mono text-[10px] uppercase tracking-[0.12em] text-paper/60 hover:text-paper"
                    >
                        Dismiss
                    </button>
                </div>
            </div>
        </aside>
    )
}
