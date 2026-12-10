import LegalPage from "@/Components/LegalPage"

const sections = [
    {
        title: "Checks before shortening",
        paragraphs: [
            "Each destination is checked against 301 Ping's URL safety rules before a short link is created. HTTP and HTTPS destinations are allowed; other protocols, such as javascript: or data:, are rejected outright.",
            "The checks also reject private or internal addresses (loopback, private, and reserved IP ranges, which helps prevent a short link from being used to reach internal network resources), configured blocked domains, host names containing blocked keywords such as phishing or malware, and file types that are not on the allowed list."
        ]
    },
    {
        title: "Why file types are restricted",
        paragraphs: [
            "When a destination points directly at a downloadable file, only common document, image, audio, video, and archive extensions are accepted. Executable and script file types, such as .exe, .bat, .sh, and .apk, are rejected so a short link cannot be used to distribute them directly.",
            "This check only applies to URLs that end in a file extension. A destination without one, such as an ordinary web page, is unaffected by this rule."
        ]
    },
    {
        title: "What these checks do not mean",
        paragraphs: [
            "These checks reduce risk, but they cannot identify every harmful or misleading destination. A short link still sends people to the destination its creator provided, so check the destination and share clear context with your audience.",
            <>
                If you want to limit who can open a saved link in the first place, a{" "}
                <a
                    href={route("services.password-protected-links")}
                    className="font-semibold text-accent-dark underline decoration-line underline-offset-4 transition-colors hover:text-ink"
                >
                    password-protected link
                </a>{" "}
                requires visitors to enter a password before they reach the destination.
            </>
        ]
    },
    {
        title: "Keeping destinations trustworthy over time",
        paragraphs: [
            <>
                A destination that passes these checks today can still change later, since the owner of that
                page controls what it shows. Review{" "}
                <a
                    href={route("services.link-analytics")}
                    className="font-semibold text-accent-dark underline decoration-line underline-offset-4 transition-colors hover:text-ink"
                >
                    link analytics
                </a>{" "}
                periodically to understand how a link is being used, and use{" "}
                <a
                    href={route("services.broken-destinations")}
                    className="font-semibold text-accent-dark underline decoration-line underline-offset-4 transition-colors hover:text-ink"
                >
                    broken-destination monitoring
                </a>{" "}
                to catch a destination that has gone offline before visitors do.
            </>
        ]
    },
    {
        title: "Report a suspicious link",
        paragraphs: [
            <>
                If you find a short link that appears unsafe, contact{" "}
                <a
                    href="mailto:hello@301p.ing"
                    className="font-semibold text-accent-dark underline decoration-line underline-offset-4 transition-colors hover:text-ink"
                >
                    hello@301p.ing
                </a>
                . To learn more about how 301 Ping is built and maintained, see the{" "}
                <a
                    href={route("founder")}
                    className="font-semibold text-accent-dark underline decoration-line underline-offset-4 transition-colors hover:text-ink"
                >
                    founder page
                </a>
                .
            </>
        ]
    }
]

export default function Safety() {
    return (
        <LegalPage
            title="Link Safety"
            description="Learn how 301 Ping checks link destinations before shortening and what those checks can and cannot catch."
            eyebrow="Link safety"
            heading={
                <>
                    Checks before
                    <br />
                    links go live.
                </>
            }
            introduction="Every destination goes through URL safety rules before we create its short link. Those checks reduce risk; they cannot catch everything."
            sections={sections}
        />
    )
}
