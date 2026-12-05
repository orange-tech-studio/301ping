import { defineConfig } from "vite"
import laravel from "laravel-vite-plugin"
import react from "@vitejs/plugin-react"

export default defineConfig({
    server: {
        host: "0.0.0.0",
        port: 5173,
        strictPort: true,
        origin: "https://vite.ms0.org",
        cors: true,
        hmr: {
            host: "vite.ms0.org",
            protocol: "wss",
            clientPort: 443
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
