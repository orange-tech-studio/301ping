import "./bootstrap"
import "../css/app.css"

import { createRoot } from "react-dom/client"
import { createInertiaApp } from "@inertiajs/react"
import { resolvePageComponent } from "laravel-vite-plugin/inertia-helpers"
import { ToastProvider } from "@/Components/ToastProvider"
import SiteNotice from "@/Components/SiteNotice"
import { initPanAutoTracking } from "@/panAutoTrack"
import { LanguageProvider } from "@/i18n"

initPanAutoTracking()

const appName = import.meta.env.VITE_APP_NAME || "301 ping"

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(`./Pages/${name}.jsx`, import.meta.glob("./Pages/**/*.jsx")),
    setup({ el, App, props }) {
        const root = createRoot(el)

        root.render(
            <LanguageProvider>
                <ToastProvider>
                    <App {...props} />
                    <SiteNotice />
                </ToastProvider>
            </LanguageProvider>
        )
    },
    progress: {
        color: "#4B5563"
    }
})
