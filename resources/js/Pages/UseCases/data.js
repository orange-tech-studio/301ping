export const categories = {
    sharing: "Sharing and access control",
    qr: "QR codes and physical marketing",
    marketing: "Marketing and analytics",
    reliability: "Link reliability and maintenance",
    branding: "Professional and personal branding",
    developers: "Developers and automation",
    industry: "Industry solutions"
}

const shared = {
    services: {
        shortLinks: { label: "URL shortener", route: "home" },
        custom: { label: "Custom short links", route: "services.custom-links" },
        qr: { label: "QR codes with your logo", route: "services.qr-code-logo" },
        analytics: { label: "Link analytics", route: "services.link-analytics" },
        tags: { label: "Link tags", route: "services.link-tags" },
        edit: { label: "Editable destinations", route: "services.edit-destination" },
        password: { label: "Password-protected links", route: "services.password-protected-links" },
        expiration: { label: "Link expiration", route: "services.link-expiration" },
        monitoring: { label: "Broken destination monitoring", route: "services.broken-destinations" },
        premium: { label: "Premium short links", route: "services.premium-short-links" },
        api: { label: "URL shortener API", route: "documentation.api" }
    }
}

export const serviceCatalog = shared.services

export const useCases = {
    "temporary-link-sharing": {
        ...shared,
        category: "sharing",
        eyebrow: "Sharing / temporary access",
        title: "Temporary link sharing",
        headline: "Share it for a while. Close it when the work is done.",
        intro: "Create one short link for a draft, event page, download, or application window. Set an expiry date so the shared route has a clear end.",
        problem:
            "Temporary resources often outlive their useful moment. A link in an old email or group chat can keep sending people to an outdated form, offer, or file.",
        solution:
            "301 Ping puts the boundary on the short link. Visitors can use it until the date you choose; after that, the short link shows an expired-link page. The destination itself is not revoked.",
        benefits: [
            "One link across email, chat, and print",
            "An expiry date you can adjust later",
            "A clear end for time-sensitive sharing",
            "Visit information for the link you shared"
        ],
        steps: [
            "Create a short link for the resource",
            "Open its details and set an expiry date",
            "Share it, then update or clear the date if plans change"
        ],
        scenarios: [
            "A design team shares a review link until feedback closes.",
            "A school shares a temporary worksheet during a course.",
            "A team publishes an application form for one hiring window."
        ],
        services: ["shortLinks", "expiration", "analytics"],
        related: ["password-protected-document-sharing", "expiring-event-registration"],
        faqs: [
            [
                "Does expiration delete the original resource?",
                "No. Expiration disables access through the 301 Ping short link. It does not revoke access to the underlying destination."
            ],
            [
                "Can I change the expiry date?",
                "Yes. Open the saved link details and update, remove, or replace its expiration setting."
            ]
        ],
        cta: "Create a temporary link"
    },
    "change-qr-code-destination": {
        ...shared,
        category: "qr",
        eyebrow: "QR codes / editable destinations",
        title: "Change a QR code destination without reprinting",
        headline: "Your QR code stays. The destination can change.",
        intro: "Use a QR code that points to a managed 301 Ping short link, then update the destination whenever the content moves.",
        problem:
            "Printed QR codes are expensive to replace. A menu, sign, package, or flyer can remain in circulation long after its original page changes.",
        solution:
            "The QR code does not point directly to the final page. It points to your short link, which you can edit from your account. Keep the printed code and change the route behind it.",
        benefits: [
            "Keep printed materials in use",
            "Update menus, campaigns, or product pages",
            "Track visits through the managed link",
            "Organize codes with tags"
        ],
        steps: [
            "Create a short link for the first destination",
            "Download its QR code for print or digital use",
            "Edit the short-link destination when the content changes"
        ],
        scenarios: [
            "A café swaps a breakfast menu for a seasonal menu.",
            "A product team sends packaging traffic from a manual to a support page.",
            "An event changes its schedule page after invitations are printed."
        ],
        services: ["shortLinks", "qr", "edit", "analytics"],
        related: ["restaurant-menu-qr-codes", "product-packaging"],
        faqs: [
            [
                "Can I edit any QR code?",
                "Only QR codes that point to a managed 301 Ping short link can be changed from 301 Ping."
            ],
            [
                "Does the QR code itself change?",
                "No. The printed code remains the same while the managed short-link destination changes."
            ]
        ],
        cta: "Make an editable QR code"
    },
    "password-protected-document-sharing": {
        ...shared,
        category: "sharing",
        eyebrow: "Sharing / access control",
        title: "Password-protected document sharing",
        headline: "Put a deliberate checkpoint in front of a shared document.",
        intro: "Share a short URL that asks for a password before continuing to its destination.",
        problem:
            "A document link copied into a public channel can be opened by anyone who receives it. Sometimes a simple access prompt is the right first layer of control.",
        solution:
            "Password protection works on the 301 Ping short link. Visitors enter the password before continuing; it does not independently encrypt or secure the original document destination.",
        benefits: [
            "A concise link for email and chat",
            "A password prompt before the redirect",
            "One place to update or remove the setting",
            "Clear limits about what the control protects"
        ],
        steps: [
            "Create a short link to the document",
            "Set a password in the saved link details",
            "Share the short URL and the password through an appropriate channel"
        ],
        scenarios: [
            "A consultant shares a proposal with a client team.",
            "A recruiter sends a private interview pack.",
            "A design team sends a preview deck before a launch."
        ],
        services: ["shortLinks", "password", "edit"],
        related: ["temporary-link-sharing", "permanent-resume-links"],
        faqs: [
            [
                "Does password protection secure the original document?",
                "No. It controls access through the short link. Anyone who can access the original destination directly is outside that control."
            ],
            [
                "Can I change the destination later?",
                "Yes. Saved links can use the editable destination feature when your plan includes it."
            ]
        ],
        cta: "Create a protected link"
    },
    "google-review-qr-codes": {
        ...shared,
        category: "qr",
        eyebrow: "QR codes / customer feedback",
        title: "QR codes for Google reviews",
        headline: "Make the next review one scan away.",
        intro: "Turn a Google review URL into a recognizable short link and QR code for receipts, counters, tables, or follow-up messages.",
        problem:
            "Review pages are difficult to type and easy to lose. Asking customers to search for a business creates extra steps at the exact moment you want feedback.",
        solution:
            "Create a managed short link to the correct Google review page, then download a QR code. Add a logo on paid plans and review visits in your link activity.",
        benefits: [
            "A shorter route to the review page",
            "A QR code for physical touchpoints",
            "A destination you can correct later",
            "Visit counts for the shared route"
        ],
        steps: [
            "Copy your business's Google review URL",
            "Create a short link and QR code",
            "Place it where the customer has just finished an interaction"
        ],
        scenarios: [
            "A salon adds a code to appointment receipts.",
            "A restaurant places a review code near the exit.",
            "A service business includes one in a post-visit email."
        ],
        services: ["shortLinks", "qr", "analytics", "edit"],
        related: ["restaurant-menu-qr-codes", "social-media-link-tracking"],
        faqs: [
            [
                "Can 301 Ping create the Google review page?",
                "No. You provide the review URL; 301 Ping creates and manages the short route and QR code."
            ],
            ["Can I add my logo?", "Logo placement on QR codes is available on paid plans."]
        ],
        cta: "Shorten your review link"
    },
    "restaurant-menu-qr-codes": {
        ...shared,
        category: "qr",
        eyebrow: "QR codes / restaurants",
        title: "Editable restaurant menu QR codes",
        headline: "Your menu changes. Your QR code does not have to.",
        intro: "Keep one code on the table while seasonal menus, prices, ordering pages, and specials change behind it.",
        problem:
            "A printed menu code becomes a liability when it points to a page that moved. Replacing every table card or window sticker is slow and wasteful.",
        solution:
            "Point the QR code at a 301 Ping short link. Update that managed destination for breakfast, dinner, seasonal, or ordering content without touching the code.",
        benefits: [
            "One code for multiple menu changes",
            "A recognizable route for table cards",
            "Visit information for print placements",
            "Optional logo treatment on paid plans"
        ],
        steps: [
            "Create a short link to your current menu",
            "Download and print the QR code",
            "Edit the destination whenever the menu or ordering flow changes"
        ],
        scenarios: [
            "Switch from lunch to a holiday menu.",
            "Move ordering from one provider to another.",
            "Send guests to a temporary promotion while keeping the same table code."
        ],
        services: ["shortLinks", "qr", "edit", "analytics"],
        related: ["change-qr-code-destination", "google-review-qr-codes"],
        faqs: [
            [
                "Can I update a menu QR code after printing?",
                "Yes, when the code points to a 301 Ping managed short link."
            ],
            [
                "Can I track scans?",
                "301 Ping reports visits to the short link. It does not claim to distinguish every physical scan from every other visit."
            ]
        ],
        cta: "Create a menu QR code"
    },
    "limited-time-offers": {
        ...shared,
        category: "marketing",
        eyebrow: "Marketing / promotions",
        title: "Short links for limited-time offers",
        headline: "Give every offer a clear route and a clear end.",
        intro: "Create a memorable campaign address, measure visits, and let the link expire when the promotion closes.",
        problem:
            "Long campaign URLs are hard to read aloud, hard to recognize in a post, and easy to leave active after the offer ends.",
        solution:
            "Combine a custom short link, optional tags, visit analytics, editable destinations, and expiration. The link can be reused for a new campaign after the old offer is over.",
        benefits: [
            "Readable campaign addresses",
            "A date-based stopping point",
            "Visits grouped by link and tag",
            "A destination you can repurpose"
        ],
        steps: [
            "Create a short link with a campaign-friendly slug",
            "Tag it and set the offer's end date",
            "Review visits, then update the destination for the next promotion"
        ],
        scenarios: [
            "A retailer promotes a weekend code.",
            "A publisher shares a launch offer across social channels.",
            "An agency runs several client offers at once."
        ],
        services: ["custom", "tags", "analytics", "expiration", "edit"],
        related: ["sms-marketing", "affiliate-link-tracking"],
        faqs: [
            [
                "Does expiration remove the offer from the destination?",
                "No. It closes the short-link route; the underlying offer page remains under your control."
            ],
            [
                "Can one short link be reused?",
                "Yes. You can edit its destination and manage its expiry settings for a later campaign."
            ]
        ],
        cta: "Create an offer link"
    },
    "real-estate-qr-codes": {
        ...shared,
        category: "industry",
        eyebrow: "Industry / real estate",
        title: "QR codes for real estate agents",
        headline: "Turn every sign into a useful next step.",
        intro: "Give buyers a quick route from a yard sign, brochure, or business card to listing details, a tour form, or the next property update.",
        problem:
            "Property information changes quickly. A printed sign should not become obsolete because a listing page moved or a showing form changed.",
        solution:
            "Use a managed short link behind the QR code. Edit the destination as the listing status changes and use tags to keep properties and campaigns organized.",
        benefits: [
            "One code across signs and brochures",
            "Editable listing and showing destinations",
            "Tags for properties and neighborhoods",
            "Visit information for shared links"
        ],
        steps: [
            "Create a short link for the property destination",
            "Download the QR code for signs or print",
            "Update the route when the listing, showing, or status changes"
        ],
        scenarios: [
            "A listing moves from details to an offer form.",
            "A sold property points to the agent's current listings.",
            "A neighborhood mailer routes to a local property collection."
        ],
        services: ["shortLinks", "qr", "edit", "tags", "analytics"],
        related: ["change-qr-code-destination", "permanent-resume-links"],
        faqs: [
            [
                "Can one code survive a property status change?",
                "Yes. Edit the managed short-link destination behind the QR code."
            ],
            [
                "Can I organize codes by listing?",
                "Use link tags for properties, neighborhoods, campaigns, or agents."
            ]
        ],
        cta: "Create a property QR code"
    },
    "marketing-agencies": {
        ...shared,
        category: "industry",
        eyebrow: "Industry / marketing agencies",
        title: "Link management for marketing agencies",
        headline: "Keep every client link findable after launch day.",
        intro: "Organize campaign links by client and channel, update destinations without changing public URLs, and review the visits that matter.",
        problem:
            "Agency link work spreads across spreadsheets, chat threads, ad platforms, and old campaign documents. When a destination changes, the original owner may be hard to find.",
        solution:
            "Use tags as a lightweight client and campaign index. Pair them with custom slugs, editable destinations, analytics, expiration, and CSV export for a maintainable handoff.",
        benefits: [
            "Tags for clients, campaigns, and channels",
            "Stable public links during revisions",
            "A shared view of visits and destinations",
            "CSV export for handoffs and reporting"
        ],
        steps: [
            "Create a consistent tag structure for clients and campaigns",
            "Save each short link with its destination and channel",
            "Review, update, or export the link set as work changes"
        ],
        scenarios: [
            "A seasonal campaign needs a new landing page.",
            "A client asks for a list of every active campaign link.",
            "A team hands a project from launch to account management."
        ],
        services: ["custom", "tags", "analytics", "edit", "expiration", "monitoring"],
        related: ["limited-time-offers", "affiliate-link-tracking"],
        faqs: [
            [
                "Can agencies separate clients?",
                "Use tags to organize links by client, campaign, channel, or owner."
            ],
            ["Can I export the links?", "Saved links can be exported as CSV from the Links page."]
        ],
        cta: "Organize your campaign links"
    },
    "affiliate-link-tracking": {
        ...shared,
        category: "marketing",
        eyebrow: "Marketing / affiliate links",
        title: "Affiliate link tracking and monitoring",
        headline: "Keep partner links short, visible, and changeable.",
        intro: "Create a short route for affiliate destinations, organize links by partner or channel, and update them when a program changes.",
        problem:
            "Affiliate URLs are often long and brittle. A partner can change a landing page or tracking parameter while an old link remains in a post, newsletter, or resource page.",
        solution:
            "301 Ping gives each shared route a manageable record. Track visits, tag partner campaigns, monitor destinations, and edit the target without replacing every published link.",
        benefits: [
            "Readable links for content and newsletters",
            "Tags for partners and placements",
            "Visit counts for shared routes",
            "Broken-destination checks and edits"
        ],
        steps: [
            "Create a short link for the affiliate destination",
            "Add partner or placement tags",
            "Review activity and update the destination when needed"
        ],
        scenarios: [
            "A creator updates a product recommendation.",
            "An agency manages partner links across client sites.",
            "A publisher needs to find every link for one affiliate program."
        ],
        services: ["custom", "tags", "analytics", "monitoring", "edit"],
        related: ["marketing-agencies", "social-media-link-tracking"],
        faqs: [
            [
                "Does 301 Ping report affiliate commissions?",
                "No. It reports activity available for the short link, not commissions from an affiliate network."
            ],
            [
                "Can a broken destination be updated?",
                "Yes. Review the flagged destination and edit the saved short link when appropriate."
            ]
        ],
        cta: "Track an affiliate link"
    },
    "product-packaging": {
        ...shared,
        category: "qr",
        eyebrow: "QR codes / packaging",
        title: "QR codes for product packaging",
        headline: "Print the route once. Keep the product experience current.",
        intro: "Put a managed QR code on packaging for manuals, support, recipes, offers, or product updates that may change after production.",
        problem:
            "Packaging has a long shelf life, but digital content does not. A direct URL can become outdated while millions of printed units remain in circulation.",
        solution:
            "Point the QR code to a 301 Ping short link and edit the destination when the product page, manual, or support flow changes.",
        benefits: [
            "One code across packaging runs",
            "Editable product and support routes",
            "Visit activity for the shared link",
            "Tags for SKUs and product lines"
        ],
        steps: [
            "Create a short link for the initial product resource",
            "Download the QR code and place it on packaging",
            "Change the destination when the product experience evolves"
        ],
        scenarios: [
            "A manual moves to a new support center.",
            "A product launch changes from waitlist to purchase.",
            "A brand replaces a temporary offer with a care guide."
        ],
        services: ["shortLinks", "qr", "edit", "tags", "analytics"],
        related: ["change-qr-code-destination", "limited-time-offers"],
        faqs: [
            [
                "Does this work with a direct QR code?",
                "Editable destinations require the QR code to point to a managed 301 Ping short link."
            ],
            [
                "Can packaging scans be isolated?",
                "Use separate short links or tags for distinct products and placements."
            ]
        ],
        cta: "Create a packaging QR code"
    },
    "sms-marketing": {
        ...shared,
        category: "marketing",
        eyebrow: "Marketing / SMS",
        title: "Short links for SMS marketing",
        headline: "Make the message short without losing the route.",
        intro: "Use a concise link in a text message, with a recognizable slug and the controls you need for a campaign that has a start and an end.",
        problem:
            "Long URLs consume attention and make a text message feel unreliable. They are also difficult to read back to a customer or compare across campaigns.",
        solution:
            "Create a custom short link, tag it by message or audience, and use analytics to review visits. Add expiration when the message is tied to a limited-time action.",
        benefits: [
            "More readable text messages",
            "Recognizable campaign slugs",
            "Tags for message variants",
            "Optional expiry for time-sensitive sends"
        ],
        steps: [
            "Create a short link for the campaign destination",
            "Add a tag for the audience or message",
            "Send the link and review visits in your account"
        ],
        scenarios: [
            "A retailer texts a weekend offer.",
            "A service business sends an appointment reminder.",
            "An event team texts a last-call registration route."
        ],
        services: ["custom", "tags", "analytics", "expiration"],
        related: ["limited-time-offers", "social-media-link-tracking"],
        faqs: [
            [
                "Can 301 Ping send SMS messages?",
                "No. 301 Ping creates and manages the short link; use your existing messaging provider to send it."
            ],
            [
                "Are UTM parameters supported?",
                "UTM parameters can remain part of the destination URL you shorten."
            ]
        ],
        cta: "Create an SMS link"
    },
    "permanent-resume-links": {
        ...shared,
        category: "branding",
        eyebrow: "Branding / professional profiles",
        title: "Permanent resume links",
        headline: "Give your work one address that can grow with it.",
        intro: "Create a memorable short link for your resume, portfolio, or professional profile and update the destination as your work changes.",
        problem:
            "A resume URL should be easy to type and safe to print. But portfolios move, job titles change, and the best destination today may not be the best one next year.",
        solution:
            "Use a custom short link as the stable public address. Edit its destination when your portfolio, profile, or work samples change.",
        benefits: [
            "A clean address for print and conversation",
            "A destination that can evolve",
            "Visit information for shared links",
            "Premium three- or four-character slugs on eligible plans"
        ],
        steps: [
            "Choose a recognizable short slug",
            "Point it to your current resume or portfolio",
            "Keep the same public address while you update the destination"
        ],
        scenarios: [
            "A candidate prints the link on a resume.",
            "An author changes a book portfolio after publication.",
            "A freelancer uses one address on proposals and business cards."
        ],
        services: ["custom", "edit", "premium", "analytics"],
        related: ["temporary-link-sharing", "social-media-link-tracking"],
        faqs: [
            [
                "Can I keep the same link when my portfolio changes?",
                "Yes. Edit the saved short-link destination without changing the public short URL."
            ],
            [
                "Are premium slugs included in every plan?",
                "Premium three- and four-character slugs have their own availability and plan rules. Check current pricing before choosing one."
            ]
        ],
        cta: "Create your resume link"
    },
    "expiring-event-registration": {
        ...shared,
        category: "sharing",
        eyebrow: "Sharing / events",
        title: "Expiring event registration links",
        headline: "Let registration close when the event begins.",
        intro: "Share one short route across invitations, reminders, social posts, and signage, then let it stop accepting visits after your chosen date.",
        problem:
            "Registration links often remain visible after capacity is reached or the event has started. Old links create confusion and extra manual cleanup.",
        solution:
            "Create a short link to the registration page and set an expiry date. The short link closes at that point; it does not change the form or event system behind it.",
        benefits: [
            "One route across every channel",
            "A clear deadline for late visitors",
            "Visit counts before the event",
            "An editable destination when details change"
        ],
        steps: [
            "Create a short link to the registration page",
            "Set the close date in link details",
            "Share it widely and update the route if the event page moves"
        ],
        scenarios: [
            "A conference closes RSVPs at midnight.",
            "A workshop stops registration when seats are filled.",
            "A community event replaces registration with a schedule after launch."
        ],
        services: ["custom", "expiration", "analytics", "edit", "qr"],
        related: ["temporary-link-sharing", "limited-time-offers"],
        faqs: [
            [
                "Does expiry close the registration form?",
                "No. It closes access through the short link. Manage the form's own status in the form platform."
            ],
            [
                "Can event signage use the same link?",
                "Yes. You can create a QR code for the managed short link."
            ]
        ],
        cta: "Create an event registration link"
    },
    logistics: {
        ...shared,
        category: "industry",
        eyebrow: "Industry / logistics",
        title: "URL shortener for logistics companies",
        headline: "Make shipment updates easier to send and maintain.",
        intro: "Create compact tracking routes for customers, dispatch teams, and delivery notifications without pasting long carrier URLs.",
        problem:
            "Tracking URLs can be long, provider-specific, and difficult to update when a shipment moves between systems or a status page changes.",
        solution:
            "Use a short link as the customer-facing route. Organize links with tags, review visits, and edit destinations when the operational tracking page changes.",
        benefits: [
            "Compact links for notifications",
            "Tags for carriers, routes, or shipments",
            "A stable customer-facing address",
            "API access for programmatic creation"
        ],
        steps: [
            "Create a short link manually or through the API",
            "Tag it by shipment, carrier, or workflow",
            "Update the destination if the tracking route changes"
        ],
        scenarios: [
            "A delivery message includes a readable tracking route.",
            "A logistics team changes carrier portals.",
            "A SaaS shipping platform creates links as orders move."
        ],
        services: ["shortLinks", "api", "tags", "analytics", "edit"],
        related: ["sms-marketing", "affiliate-link-tracking"],
        faqs: [
            [
                "Can links be created automatically?",
                "The 301 Ping API supports programmatic short-link creation with an access token."
            ],
            [
                "Does 301 Ping provide shipment status?",
                "No. It manages the link route; shipment status comes from your logistics or carrier system."
            ]
        ],
        cta: "Explore the URL shortener API"
    },
    "social-media-link-tracking": {
        ...shared,
        category: "marketing",
        eyebrow: "Marketing / social media",
        title: "Social media link tracking",
        headline: "Know which shared routes are still doing work.",
        intro: "Create short URLs for social posts and profiles, then organize links by channel or campaign and review visits in one place.",
        problem:
            "A social team can publish dozens of links in a month. Without recognizable routes and a link library, it becomes difficult to find an old destination or compare activity.",
        solution:
            "Give each post or campaign a manageable short link. Use tags for channel and theme, keep UTM parameters in the destination, and review the visits 301 Ping records.",
        benefits: [
            "Readable URLs for captions and profiles",
            "Tags for channels and campaigns",
            "Visit counts for shared links",
            "Editable routes when a page moves"
        ],
        steps: [
            "Create a short link for the destination",
            "Add tags for network, campaign, or content",
            "Share it and review visits from your Links page"
        ],
        scenarios: [
            "A creator keeps one profile link current.",
            "A brand compares campaign routes across networks.",
            "A social team replaces a landing page after launch."
        ],
        services: ["custom", "tags", "analytics", "edit"],
        related: ["sms-marketing", "limited-time-offers"],
        faqs: [
            [
                "Can I keep UTM parameters?",
                "Yes. UTM parameters can remain in the destination URL behind the short link."
            ],
            [
                "Does a visit equal a conversion?",
                "No. 301 Ping reports link activity; conversions belong to your analytics or sales system."
            ]
        ],
        cta: "Start tracking social links"
    }
}
