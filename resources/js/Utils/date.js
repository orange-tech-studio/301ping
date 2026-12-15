const dateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
})

export function formatDate(value, fallback = "Unknown") {
    if (!value) return fallback

    const rawValue = String(value)
    const date = /^\d{4}-\d{2}-\d{2}$/.test(rawValue) ? new Date(`${rawValue}T00:00:00`) : new Date(rawValue)

    if (Number.isNaN(date.getTime())) return rawValue

    const parts = dateFormatter.formatToParts(date)
    const month = parts.find((part) => part.type === "month")?.value
    const day = parts.find((part) => part.type === "day")?.value
    const year = parts.find((part) => part.type === "year")?.value

    return `${month}, ${day} ${year}`
}
