import axios from "axios"
import { addMonths, format, parseISO, startOfDay, subMonths } from "date-fns"
import { DayPicker } from "react-day-picker"
import "react-day-picker/style.css"
import { createPortal } from "react-dom"
import { useEffect, useId, useRef, useState } from "react"
import GuestClaimModal from "@/Components/GuestClaimModal"
import ArrowIcon from "@/Components/Home/ArrowIcon"
import { useTranslation } from "@/i18n"

const toDateInput = (value) => {
    if (!value) return ""
    return format(parseISO(value), "yyyy-MM-dd")
}

export default function LinkExpiration({ linkId, initiallyExpiresAt = null, user }) {
    const { t } = useTranslation()
    const id = useId()
    const [expiresAt, setExpiresAt] = useState(toDateInput(initiallyExpiresAt))
    const [enabled, setEnabled] = useState(Boolean(initiallyExpiresAt))
    const [hasExpiry, setHasExpiry] = useState(Boolean(initiallyExpiresAt))
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")
    const [showRegistration, setShowRegistration] = useState(false)
    const [showPicker, setShowPicker] = useState(false)
    const [pickerPosition, setPickerPosition] = useState({ top: 0, left: 0 })
    const [calendarMonth, setCalendarMonth] = useState(
        initiallyExpiresAt ? parseISO(initiallyExpiresAt) : new Date()
    )
    const pickerButtonRef = useRef(null)
    const pickerRef = useRef(null)

    const positionPicker = () => {
        const button = pickerButtonRef.current
        if (!button) return

        const rect = button.getBoundingClientRect()
        setPickerPosition({
            top: rect.bottom + 12,
            left: Math.min(rect.left, window.innerWidth - 320)
        })
    }

    useEffect(() => {
        if (!showPicker) return

        positionPicker()
        const closeOnOutsideClick = (event) => {
            if (
                !pickerButtonRef.current?.contains(event.target) &&
                !pickerRef.current?.contains(event.target)
            ) {
                setShowPicker(false)
            }
        }
        const closeOnEscape = (event) => {
            if (event.key === "Escape") setShowPicker(false)
        }

        document.addEventListener("pointerdown", closeOnOutsideClick)
        document.addEventListener("keydown", closeOnEscape)
        window.addEventListener("resize", positionPicker)
        window.addEventListener("scroll", positionPicker, true)

        return () => {
            document.removeEventListener("pointerdown", closeOnOutsideClick)
            document.removeEventListener("keydown", closeOnEscape)
            window.removeEventListener("resize", positionPicker)
            window.removeEventListener("scroll", positionPicker, true)
        }
    }, [showPicker])

    const save = async (event) => {
        event.preventDefault()
        setError("")
        setMessage("")
        if (!user) {
            setShowRegistration(true)
            return
        }
        if (enabled && !expiresAt) {
            setError(t("Choose an expiry date and time."))
            return
        }

        setSaving(true)
        try {
            const { data } = await axios.patch(route("links.expiration.update", linkId), {
                expires_at: enabled ? expiresAt : null
            })
            setExpiresAt(toDateInput(data.expires_at))
            setEnabled(Boolean(data.expires_at))
            setHasExpiry(Boolean(data.expires_at))
            setShowPicker(false)
            setMessage(t("Expiry settings saved."))
        } catch (err) {
            setError(
                err.response?.data?.errors?.expires_at?.[0] ||
                    t("Could not save expiry settings. Please try again.")
            )
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="mt-8 border-t border-line pt-6">
            <form onSubmit={save}>
                <label className="inline-flex cursor-pointer items-center gap-3 font-grotesk text-sm font-semibold text-ink">
                    <span className="relative inline-flex shrink-0" dir="ltr">
                        <input
                            type="checkbox"
                            role="switch"
                            checked={enabled}
                            disabled={saving}
                            onChange={(event) => {
                                setEnabled(event.target.checked)
                                setShowPicker(false)
                                setError("")
                                setMessage("")
                            }}
                            className="peer sr-only"
                        />
                        <span
                            aria-hidden="true"
                            className="h-6 w-11 rounded-full border border-line bg-sand transition-colors peer-checked:bg-accent peer-disabled:opacity-50 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-line after:bg-paper after:transition-transform after:content-[''] peer-checked:after:translate-x-full peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
                        />
                    </span>
                    <span>{t("Set an expiry date")}</span>
                </label>
                {expiresAt && (
                    <p className="mt-2 text-xs text-muted">
                        {t("This link expires on {date}.", {
                            date: format(parseISO(expiresAt), "MMMM d, yyyy")
                        })}
                    </p>
                )}
                {enabled && (
                    <div className="mt-4">
                        <label
                            htmlFor={id}
                            className="mb-3 block font-mono text-[11px] uppercase tracking-[0.18em] text-ink"
                        >
                            {t("Expiry date")}
                        </label>
                        <div className="border-t-2 border-ink" />
                        <div className="relative flex items-center gap-4 border-b border-line py-4 transition-[padding,border] duration-200 focus-within:border-b-2 focus-within:border-accent focus-within:pb-[15px]">
                            <button
                                id={id}
                                ref={pickerButtonRef}
                                type="button"
                                aria-haspopup="dialog"
                                aria-expanded={showPicker}
                                onClick={() => {
                                    setCalendarMonth(expiresAt ? parseISO(expiresAt) : new Date())
                                    setShowPicker((visible) => !visible)
                                    positionPicker()
                                }}
                                className="flex w-full min-w-0 flex-1 items-center justify-between gap-4 border-0 bg-white p-0 text-left font-mono text-base text-ink focus:outline-none focus:ring-0 sm:text-lg"
                            >
                                <span className={expiresAt ? "text-ink" : "text-muted"}>
                                    {expiresAt
                                        ? format(parseISO(expiresAt), "MMMM d, yyyy")
                                        : t("Choose an expiry date")}
                                </span>
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    className="h-5 w-5 shrink-0 text-muted"
                                    aria-hidden="true"
                                >
                                    <rect width="18" height="18" x="3" y="4" rx="2" />
                                    <path d="M16 2v4M8 2v4M3 10h18" />
                                </svg>
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="group inline-flex shrink-0 items-center gap-2 py-1 font-grotesk text-sm font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:text-accent-dark disabled:cursor-wait disabled:opacity-50"
                            >
                                {saving ? t("Saving...") : t("Save")}
                                <ArrowIcon />
                            </button>
                        </div>
                    </div>
                )}
                {!enabled && hasExpiry && (
                    <button
                        type="submit"
                        disabled={saving}
                        className="mt-4 inline-flex items-center gap-2 font-grotesk text-sm font-semibold uppercase tracking-[0.08em] text-ink hover:text-accent-dark disabled:opacity-50"
                    >
                        {saving ? t("Saving...") : t("Remove expiry")}
                        <ArrowIcon />
                    </button>
                )}
                {error && (
                    <p role="alert" className="mt-2 text-xs text-red-600">
                        {error}
                    </p>
                )}
                {message && (
                    <p role="status" className="mt-2 text-xs text-ink">
                        {message}
                    </p>
                )}
            </form>
            <GuestClaimModal
                show={showRegistration}
                onClose={() => setShowRegistration(false)}
                title="Create an account to set an expiry"
                description="Register or log in, claim your link, then open its details to set an expiry date."
                warning="Your expiry date has not been saved."
            />
            {showPicker &&
                createPortal(
                    <div
                        ref={pickerRef}
                        role="dialog"
                        aria-label={t("Choose an expiry date")}
                        aria-modal="false"
                        className="fixed z-[100] min-w-[300px] border border-ink bg-paper p-4 shadow-[6px_6px_0_0_rgba(17,17,17,0.12)]"
                        style={pickerPosition}
                    >
                        <div className="mb-3 flex items-start justify-between gap-4 border-b border-line pb-3">
                            <div>
                                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent-dark">
                                    {t("Link expiry")}
                                </p>
                                <p className="mt-1 font-grotesk text-sm font-semibold text-ink">
                                    {format(calendarMonth, "MMMM yyyy")}
                                </p>
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => setCalendarMonth((month) => subMonths(month, 1))}
                                    aria-label={t("Previous month")}
                                    className="inline-flex h-8 w-8 items-center justify-center border border-line font-mono text-lg leading-none text-ink transition-colors hover:border-ink hover:bg-white"
                                >
                                    &larr;
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setCalendarMonth((month) => addMonths(month, 1))}
                                    aria-label={t("Next month")}
                                    className="inline-flex h-8 w-8 items-center justify-center border border-line font-mono text-lg leading-none text-ink transition-colors hover:border-ink hover:bg-white"
                                >
                                    &rarr;
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowPicker(false)}
                                    aria-label={t("Close")}
                                    className="ml-2 inline-flex h-8 w-8 items-center justify-center border border-line font-mono text-lg leading-none text-muted transition-colors hover:border-ink hover:bg-white hover:text-ink"
                                >
                                    &times;
                                </button>
                            </div>
                        </div>
                        <DayPicker
                            mode="single"
                            month={calendarMonth}
                            onMonthChange={setCalendarMonth}
                            hideNavigation
                            classNames={{
                                root: "font-grotesk text-ink",
                                months: "flex",
                                month: "space-y-3",
                                month_caption: "sr-only",
                                month_grid: "w-full border-collapse",
                                weekdays: "border-b border-line",
                                weekday: "px-2 py-2 font-mono text-[10px] uppercase text-muted",
                                week: "border-b border-line last:border-b-0",
                                day: "p-0 text-center",
                                day_button:
                                    "inline-flex h-9 w-9 items-center justify-center font-mono text-xs text-inherit transition-colors hover:bg-ink hover:text-paper",
                                selected: "bg-ink text-paper",
                                today: "font-bold text-accent-dark",
                                outside: "text-muted/40",
                                disabled:
                                    "cursor-not-allowed text-muted/30 hover:bg-transparent hover:text-muted/30"
                            }}
                            modifiersClassNames={{
                                selected: "bg-ink text-paper",
                                today: "text-accent-dark"
                            }}
                            selected={expiresAt ? parseISO(expiresAt) : undefined}
                            onSelect={(date) => {
                                setExpiresAt(date ? format(date, "yyyy-MM-dd") : "")
                                setError("")
                                setMessage("")
                                setShowPicker(false)
                            }}
                            disabled={{ before: startOfDay(new Date()) }}
                            showOutsideDays
                        />
                    </div>,
                    document.body
                )}
        </div>
    )
}
