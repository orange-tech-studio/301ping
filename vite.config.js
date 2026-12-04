import { defineConfig } from "vite"
import laravel from "laravel-vite-plugin"
import react from "@vitejs/plugin-react"

export default defineConfig({
    server: {
        host: "0.0.0.0",
        port: 5173,
        allowedHosts: ["app.301ping.kiri.local", ".301ping.kiri.local"],
        hmr: {
            host: "app.301ping.kiri.local"
        }
    },
    plugins: [
        laravel({
            input: ["resources/css/app.css", "resources/js/app.jsx"],
            refresh: true
        }),
        react()
    ]
})
