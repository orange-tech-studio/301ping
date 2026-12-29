import { defineConfig, loadEnv } from "vite"
import laravel from "laravel-vite-plugin"
import react from "@vitejs/plugin-react"
import { sentryVitePlugin } from "@sentry/vite-plugin"

export default defineConfig(({ mode }) => {
    const env = { ...loadEnv(mode, process.cwd(), ""), ...process.env }
    const uploadSourceMaps = Boolean(env.SENTRY_AUTH_TOKEN)

    return {
        server: {
            host: "0.0.0.0",
            port: 5200,
            strictPort: true,
            origin: "https://vite.ms0.org",
            cors: true,
            hmr: {
                host: "vite.ms0.org",
                protocol: "wss",
                clientPort: 443
            }
        },
        build: {
            sourcemap: uploadSourceMaps ? "hidden" : false
        },
        plugins: [
            laravel({
                input: ["resources/css/app.css", "resources/js/app.jsx"],
                refresh: true
            }),
            react(),
            uploadSourceMaps &&
                sentryVitePlugin({
                    org: env.SENTRY_ORG,
                    project: env.SENTRY_PROJECT,
                    authToken: env.SENTRY_AUTH_TOKEN,
                    release: env.SENTRY_RELEASE ? { name: env.SENTRY_RELEASE } : undefined,
                    sourcemaps: { filesToDeleteAfterUpload: ["public/build/**/*.map"] },
                    telemetry: false
                })
        ]
    }
})
