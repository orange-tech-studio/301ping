import { createContext, useContext, useEffect, useMemo, useState } from "react"
import { router } from "@inertiajs/react"
import arabicTranslations from "@/translations/ar"
import englishTranslations from "@/translations/en"
import spanishTranslations from "@/translations/es"

const translations = {
    en: englishTranslations,
    ar: arabicTranslations,
    es: spanishTranslations
}

const LanguageContext = createContext(null)

function getSavedLanguage() {
    if (typeof window === "undefined") return "en"

    const savedLanguage = window.localStorage.getItem("301ping-language")

    return ["ar", "es"].includes(savedLanguage) ? savedLanguage : "en"
}

function updateDocumentLanguage(language, pageUrl = window.location.pathname) {
    const pathname = new URL(pageUrl, window.location.origin).pathname
    const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/")
    const documentLanguage = isAdminPage ? "en" : language

    document.documentElement.lang = documentLanguage
    document.documentElement.dir = documentLanguage === "ar" ? "rtl" : "ltr"
}

export function LanguageProvider({ children }) {
    const [language, setLanguage] = useState(getSavedLanguage)

    useEffect(() => {
        window.localStorage.setItem("301ping-language", language)
        updateDocumentLanguage(language)

        return router.on("navigate", (event) => {
            updateDocumentLanguage(language, event.detail.page.url)
        })
    }, [language])

    const value = useMemo(() => {
        const t = (text, values = {}) => {
            const translated = translations[language][text] ?? text

            return Object.entries(values).reduce(
                (result, [key, replacement]) => result.replaceAll(`{${key}}`, String(replacement)),
                translated
            )
        }

        return {
            language,
            setLanguage,
            isArabic: language === "ar",
            t
        }
    }, [language])

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useTranslation() {
    const context = useContext(LanguageContext)

    if (!context) {
        throw new Error("useTranslation must be used within a LanguageProvider")
    }

    return context
}
