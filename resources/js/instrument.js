import * as Sentry from "@sentry/react"

const dsn = import.meta.env.VITE_SENTRY_DSN

if (dsn) {
    Sentry.init({
        dsn,
        environment: import.meta.env.MODE,
        release: import.meta.env.VITE_SENTRY_RELEASE || undefined,
        integrations: [Sentry.browserTracingIntegration(), Sentry.replayIntegration()],
        enableLogs: true,
        tracesSampleRate: import.meta.env.PROD ? 0.1 : 1.0,
        tracePropagationTargets: [/^\//, window.location.origin],
        replaysSessionSampleRate: import.meta.env.PROD ? 0.1 : 1.0,
        replaysOnErrorSampleRate: 1.0
    })
}
