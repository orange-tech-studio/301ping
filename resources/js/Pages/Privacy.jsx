import LegalPage from "@/Components/LegalPage"

const sections = [
    {
        title: "Information we collect",
        paragraphs: [
            "When you create an account, we collect your name and email address, a securely hashed password, and an API access token for authenticated API requests.",
            "When you create a short link, we store the destination URL and its short code. For each redirect, we update the link's visit count and most recent visit time.",
            "When you use 301 ping as a guest without signing in, we generate a high-entropy guest session token stored in an HttpOnly cookie so you can preserve and claim your created links if you choose to register."
        ]
    },
    {
        title: "How we use information",
        paragraphs: [
            "We use this information to provide and maintain 301 ping, authenticate your account and API requests, associate guest-created links with your registered profile upon claim, show link activity, and protect the service from misuse. We may also use your email address for account-related messages such as verification and password resets."
        ]
    },
    {
        title: "Cookies and tracking technologies",
        paragraphs: [
            "301 ping uses first-party cookies and browser storage strictly necessary for the operation, security, and integrity of the service:",
            "• Strictly necessary cookies: We use session cookies (laravel_session) to maintain sign-in state, security tokens (XSRF-TOKEN) to prevent cross-site request forgery, and guest session tokens (guest_session_token) to track links created by unregistered visitors so they can be securely claimed upon registration.",
            "• Performance & analytics: With your consent, we use HeyCatch and Pan telemetry to understand traffic patterns, page load times, and interface interactions. HeyCatch and Pan process technical identifiers, browser and device metadata, page views, and clicks. If you are signed in, analytics may be associated with your account ID and subscription tier to help us troubleshoot and improve the platform.",
            "• Cookie consent preferences: We store your cookie consent preferences in your browser's local storage to honor your choices across subsequent visits."
        ]
    },
    {
        title: "Managing your cookie choices",
        paragraphs: [
            "You can choose whether to allow optional analytics cookies. When you first visit 301 ping, you can accept all cookies, choose essential cookies only, or customize your preferences.",
            "You can change your cookie preferences at any time by clicking 'Cookie Settings' in the footer of any page. You can also block or clear cookies using your browser settings, though disabling strictly necessary cookies may impact login sessions and guest link retention."
        ]
    },
    {
        title: "Sharing and external links",
        paragraphs: [
            "We do not sell your personal information. We may provide information to service providers that help us host, maintain, and secure 301 ping, or disclose it when required by law or necessary to protect the service and its users.",
            "A short link redirects to the destination URL supplied by its creator. The destination site is operated by someone else and has its own privacy practices."
        ]
    },
    {
        title: "Retention and your choices",
        paragraphs: [
            "We keep information for as long as needed to operate 301 ping, maintain links and accounts, meet legal obligations, and resolve disputes. You can update account information in your profile. To request access to, correction of, or deletion of personal information, contact us using the address below."
        ]
    },
    {
        title: "Security and changes",
        paragraphs: [
            "We use reasonable measures to protect information, but no online service can guarantee complete security. We may update this policy from time to time; the latest version will be published on this page."
        ]
    },
    {
        title: "Contact",
        paragraphs: [
            <>
                Questions or privacy requests? Email{" "}
                <a
                    href="mailto:hello@301p.ing"
                    className="font-semibold text-accent-dark underline decoration-line underline-offset-4 transition-colors hover:text-ink"
                >
                    hello@301p.ing
                </a>
                .
            </>
        ]
    }
]

export default function Privacy() {
    return (
        <LegalPage
            title="Privacy Policy"
            description="Read the 301 Ping Privacy Policy to understand what account and usage information we collect, why we use it, how we protect it, and how you can request access, correction, or deletion."
            eyebrow="Privacy"
            heading={
                <>
                    Your links.
                    <br />
                    Your privacy.
                </>
            }
            introduction="This policy explains what information 301 ping handles when you use our URL shortener, how we use it, and the choices available to you."
            sections={sections}
        />
    )
}
