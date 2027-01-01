import { router } from "@inertiajs/react"

/**
 * Check if the current page or specified path is an admin page.
 */
export function isAdminPath(pathname = typeof window !== "undefined" ? window.location.pathname : "") {
    if (!pathname) return false
    return pathname === "/admin" || pathname.startsWith("/admin/")
}

/**
 * Extract clean page name from pathname.
 */
export function getPageName(pathname = typeof window !== "undefined" ? window.location.pathname : "") {
    if (!pathname || pathname === "/") return "home"
    const cleaned = pathname.replace(/^\/|\/$/g, "").replace(/\//g, "-")
    return slugify(cleaned) || "home"
}

/**
 * Clean and slugify a string for data-pan identifier.
 */
function slugify(text) {
    if (!text) return ""
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40)
}

/**
 * Generate a descriptive base identifier for a button or link element.
 */
export function generateElementIdentifier(el) {
    const isLink = el.tagName.toLowerCase() === "a" || el.hasAttribute("href")
    const prefix = isLink ? "link" : "btn"

    // 1. Check title or aria-label
    const label = el.getAttribute("aria-label") || el.getAttribute("title") || el.getAttribute("name")
    if (label) {
        const slug = slugify(label)
        if (slug) return `${prefix}-${slug}`
    }

    // 2. Check img alt or title inside element (e.g. logo or banner links)
    const img = el.querySelector ? el.querySelector("img[alt], img[title]") : null
    if (img) {
        const imgLabel = img.getAttribute("alt") || img.getAttribute("title")
        if (imgLabel) {
            const slug = slugify(imgLabel)
            if (slug) return `${prefix}-${slug}`
        }
    }

    // 3. Check inner text content (ignoring large text)
    const text = el.innerText || el.textContent
    if (text) {
        const cleaned = text.replace(/\s+/g, " ").trim()
        if (cleaned && cleaned.length < 60) {
            const slug = slugify(cleaned)
            if (slug) return `${prefix}-${slug}`
        }
    }

    // 4. Check svg title or aria-label
    const svg = el.querySelector ? el.querySelector("svg title, svg[aria-label]") : null
    if (svg) {
        const svgLabel = svg.textContent || svg.getAttribute("aria-label")
        if (svgLabel) {
            const slug = slugify(svgLabel)
            if (slug) return `${prefix}-${slug}`
        }
    }

    // 5. For links, check href
    if (isLink) {
        const href = el.getAttribute("href")
        if (href) {
            if (href.startsWith("http://") || href.startsWith("https://")) {
                try {
                    const currentOrigin = typeof window !== "undefined" ? window.location.origin : ""
                    const currentHost = typeof window !== "undefined" ? window.location.hostname : ""
                    const url = new URL(href, currentOrigin || undefined)
                    const isSameOrigin =
                        url.origin === currentOrigin ||
                        url.hostname === currentHost ||
                        (currentHost === "localhost" && url.hostname === "127.0.0.1")

                    if (isSameOrigin) {
                        const path = url.pathname.replace(/^\/|\/$/g, "").replace(/\//g, "-")
                        return path ? `link-${slugify(path)}` : "link-home"
                    }

                    const host = url.hostname.replace(/^www\./, "").split(".")[0]
                    const path = url.pathname.replace(/^\/|\/$/g, "").replace(/\//g, "-")
                    return path ? `ext-${slugify(host)}-${slugify(path)}` : `ext-${slugify(host)}`
                } catch {
                    return `ext-link`
                }
            } else if (href.startsWith("/")) {
                const path = href.replace(/^\/|\/$/g, "").replace(/\//g, "-")
                return path ? `link-${slugify(path)}` : "link-home"
            } else if (href.startsWith("#")) {
                return `link-anchor-${slugify(href.slice(1)) || "top"}`
            } else if (href.startsWith("mailto:")) {
                return `link-mailto`
            } else if (href.startsWith("tel:")) {
                return `link-tel`
            }
        }
    }

    // 6. For buttons, check id, type, value, or formaction
    const id = el.getAttribute("id")
    if (id) {
        return `btn-${slugify(id)}`
    }

    const value = el.getAttribute("value")
    if (value) {
        return `btn-${slugify(value)}`
    }

    const type = el.getAttribute("type")
    if (type) {
        return `btn-${type}`
    }

    return `${prefix}-action`
}

/**
 * Generate a descriptive data-pan name for a button or link element including page context.
 * Only letters, numbers, dashes, and underscores are allowed.
 */
export function generatePanName(el, page = getPageName()) {
    const elementId = generateElementIdentifier(el)
    return `${page}__${elementId}`
}

/**
 * Tag all untagged buttons and links with a data-pan attribute.
 */
export function tagElements(root = document, forcePageUpdate = false) {
    if (typeof document === "undefined" || typeof window === "undefined") return

    // Exclude /admin pages from tracking
    if (isAdminPath(window.location.pathname)) {
        // Remove any lingering data-pan attributes on admin pages
        document.querySelectorAll("[data-pan]").forEach((el) => {
            el.removeAttribute("data-pan")
        })
        return
    }

    const currentPage = getPageName(window.location.pathname)

    // Update existing data-pan page prefix on navigation if needed
    if (forcePageUpdate) {
        document.querySelectorAll("[data-pan]").forEach((el) => {
            const currentPan = el.getAttribute("data-pan")
            if (currentPan) {
                let updated = currentPan
                if (currentPan.includes("__")) {
                    const parts = currentPan.split("__")
                    updated = `${currentPage}__${parts.slice(1).join("__")}`
                } else if (/^\[.*?\]\s*/.test(currentPan)) {
                    updated = currentPan.replace(/^\[.*?\]\s*/, `${currentPage}__`)
                }
                el.setAttribute("data-pan", updated)
            }
        })
    }

    const elements = root.querySelectorAll(
        "a, button, [role='button'], input[type='button'], input[type='submit']"
    )

    if (!elements || elements.length === 0) return

    const seenOnPage = new Set()
    document.querySelectorAll("[data-pan]").forEach((el) => {
        const val = el.getAttribute("data-pan")
        if (val) seenOnPage.add(val)
    })

    elements.forEach((el) => {
        if (el.hasAttribute("data-pan")) return

        const baseElementId = generateElementIdentifier(el)
        let name = `${currentPage}__${baseElementId}`
        let counter = 1

        // If duplicate on same page, differentiate to prevent collision
        while (seenOnPage.has(name)) {
            counter++
            name = `${currentPage}__${baseElementId}-${counter}`
        }

        seenOnPage.add(name)
        el.setAttribute("data-pan", name)
    })
}

let isInitialized = false

/**
 * Prevent Pan's delegated listener from calling Element.closest on non-elements.
 */
function installPanEventTargetGuard() {
    const guard = (event) => {
        if (event.target && typeof event.target.closest !== "function") {
            event.stopPropagation()
        }
    }

    window.addEventListener("click", guard, true)
    window.addEventListener("mouseover", guard, true)
}

/**
 * Initialize global auto-tracking for all links and buttons.
 */
export function initPanAutoTracking() {
    if (isInitialized || typeof window === "undefined" || typeof document === "undefined") {
        return
    }
    isInitialized = true

    installPanEventTargetGuard()

    // Initial pass
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => tagElements(document))
    } else {
        tagElements(document)
    }

    // Listen to Inertia navigations
    if (typeof router !== "undefined" && router.on) {
        router.on("navigate", () => {
            setTimeout(() => tagElements(document, true), 50)
        })
        router.on("finish", () => {
            setTimeout(() => tagElements(document, true), 50)
        })
    }

    // Observe DOM mutations for dynamically added buttons/links (modals, dropdowns, etc.)
    const observer = new MutationObserver((mutations) => {
        let shouldScan = false
        for (const mutation of mutations) {
            if (mutation.type === "childList" && mutation.addedNodes.length > 0) {
                for (const node of mutation.addedNodes) {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        shouldScan = true
                        break
                    }
                }
            }
            if (shouldScan) break
        }

        if (shouldScan) {
            tagElements(document)
        }
    })

    if (document.body) {
        observer.observe(document.body, { childList: true, subtree: true })
    } else {
        document.addEventListener("DOMContentLoaded", () => {
            observer.observe(document.body, { childList: true, subtree: true })
        })
    }
}
