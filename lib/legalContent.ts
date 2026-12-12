// Content for the /privacy and /sms-terms pages.
//
// STATUS: DRAFT, AWAITING COUNSEL AND ZIAD APPROVAL.
// The text below is Legal Review's Privacy Policy (Part I) and SMS Program Terms and
// Conditions (Part II) from 06-USALEF-Privacy-Policy-and-SMS-Terms.md in the 2027
// compliance pack, carried over word for word. Only two things were changed: review
// notes were moved out of the visible text into LEGAL_REVIEW_NOTES below, and the fill in
// slots that Legal Review left in square brackets were kept exactly as written.
//
// Two safeguards keep this draft from reaching visitors:
//   1. LEGAL_PAGES_APPROVED is false. Counsel and Ziad must approve before it is changed.
//   2. LEGAL_PAGES_LIVE also requires that no square bracket slot is left in the text, so a
//      page can never go live with a blank such as [PHONE NUMBER TO INSERT].
// While LEGAL_PAGES_LIVE is false, both pages return a 404, carry noindex, stay out of
// the sitemap, and the footer keeps its current links.
//
// Release steps:
//   1. Counsel fills every square bracket slot (listed by getOpenLegalSlots).
//   2. Counsel and Ziad approve the final wording.
//   3. Set LEGAL_PAGES_APPROVED to true.
//   4. Arabic, Spanish, and French visitors see this English text until approved
//      translations exist. Ask a native reviewer before adding them.

export const LEGAL_PAGES_APPROVED = false;

export type LegalBlock =
    | { type: "p"; text: string }
    | { type: "ul"; items: string[] };

export type LegalSection = {
    id: string;
    heading: string;
    blocks: LegalBlock[];
};

export type LegalDocument = {
    title: string;
    description: string;
    lastUpdated: string;
    intro: string[];
    sections: LegalSection[];
};

export const PRIVACY_POLICY: LegalDocument = {
    title: "Privacy Policy",
    description: "How American Lebanon Education Foundation (ALEF) collects, uses, and protects information.",
    lastUpdated: "Effective Date: [DATE OF PUBLICATION] | Last Updated: [DATE OF PUBLICATION]",
    intro: [
        "American Lebanon Education Foundation Inc.",
        "The American Lebanon Education Foundation Inc. (\"ALEF,\" \"we,\" \"us,\" or \"our\") is a New York nonprofit corporation and a 501(c)(3) public charity. We respect the privacy of everyone who visits usalef.org, signs up for our updates, attends our events, or supports our work. This Privacy Policy explains what information we collect, how we use it, and the choices you have. It applies to usalef.org and its subdomains, our online forms and donation pages, our email and text message programs, and our events (together, the \"Services\").",
    ],
    sections: [
        {
            id: "information-we-collect",
            heading: "1. Information we collect",
            blocks: [
                { type: "p", text: "**Information you give us.** We collect information you choose to provide, such as when you:" },
                { type: "ul", items: [
                    "sign up for email or text updates, or fill out a contact form;",
                    "make a donation, set up a recurring gift, or make a pledge;",
                    "register for, buy a ticket to, or check in at an ALEF event;",
                    "volunteer, apply for a program, or write to us.",
                ] },
                { type: "p", text: "This may include your name, email address, mailing address, phone number (including mobile number), employer or organization, donation amount and history, event preferences, tribute or dedication details, and anything you write in a message to us." },
                { type: "p", text: "**Payment information.** Online donations and purchases are processed by our third-party payment processor, [PAYMENT PROCESSOR NAME, for example Stripe or PayPal], which is certified to the Payment Card Industry Data Security Standard (PCI DSS). Your full card or bank account number goes directly to the processor. **ALEF does not receive or store full card numbers.** We receive limited details, such as your name, the amount, the date, the last four digits of the card, and the card type, so we can record your gift and send your receipt." },
                { type: "p", text: "**Information collected automatically.** When you visit usalef.org, we and our service providers may automatically collect technical information, such as your IP address, browser and device type, operating system, referring page, pages viewed, time spent on pages, and general location (city or region, based on IP address). We collect this through cookies, pixels, and similar tools." },
                { type: "ul", items: [
                    "**Essential cookies** make the site and donation forms work.",
                    "**Analytics cookies** help us understand how visitors use the site so we can improve it. We use [ANALYTICS TOOLS, for example Google Analytics].",
                    "**Email and form tools.** Our email and form platform may record whether an email was opened or a link was clicked.",
                ] },
                { type: "p", text: "You can block or delete cookies in your browser settings. Some parts of the site, such as donation forms, may not work without essential cookies. Some browsers send a \"Do Not Track\" signal. Because there is no common industry standard for these signals, our site does not currently respond to them." },
                { type: "p", text: "**Information from others.** We may receive information about you from event co-hosts, peer-to-peer fundraisers, donor-advised fund sponsors (for gifts you recommend), matching gift programs, and publicly available sources. We use it only as described in this policy." },
            ],
        },
        {
            id: "how-we-use-information",
            heading: "2. How we use information",
            blocks: [
                { type: "p", text: "We use the information we collect to:" },
                { type: "ul", items: [
                    "send you educational updates, newsletters, research, and news about ALEF's programs, if you have asked for them;",
                    "send event notices, invitations, confirmations, and reminders;",
                    "process donations and pledges, and send **donation receipts and tax acknowledgments** required by the Internal Revenue Code;",
                    "respond to your questions and requests;",
                    "manage events, volunteers, and programs;",
                    "operate, secure, and improve usalef.org;",
                    "keep accurate records and prevent fraud;",
                    "meet **legal and compliance duties**, such as charity registration and reporting, tax rules, sanctions screening, and responding to lawful requests from authorities; and",
                    "protect the rights, safety, and property of ALEF, our supporters, and others.",
                ] },
            ],
        },
        {
            id: "our-donor-privacy-commitment",
            heading: "3. Our donor privacy commitment",
            blocks: [
                { type: "p", text: "**ALEF does not sell, rent, or trade our donor, member, or contact lists to anyone.** We do not share your name or contact details with other organizations for their own fundraising or marketing. If you ask us to keep your gift anonymous, we will not publish your name in donor listings or event programs." },
                { type: "p", text: "We share information only:" },
                { type: "ul", items: [
                    "with **service providers** who help us run the Services (for example, payment processing, email and text delivery, our donor and contact database, website hosting, event ticketing, and analytics), who may use it only to provide services to ALEF and must protect it;",
                    "with your consent, or at your direction (for example, a tribute notice to the person you name);",
                    "when required by law, such as a subpoena, a court order, or a request from a government regulator, or for tax and charity reporting (for example, a Schedule B filed with the IRS, which is kept confidential from public disclosure as federal law provides); and",
                    "to protect ALEF or others, or in connection with a merger or transfer of ALEF's assets to another charitable organization, which would remain bound by this policy.",
                ] },
            ],
        },
        {
            id: "mobile-information-and-text-messaging-non-sharing",
            heading: "4. Mobile information and text messaging (non-sharing)",
            blocks: [
                { type: "p", text: "**No mobile information will be shared with third parties or affiliates for marketing or promotional purposes. Mobile information, text messaging originator opt-in data, and consent will not be shared with or sold to any third parties or affiliates for marketing or promotional purposes.** All of the categories of sharing in Section 3 exclude text messaging originator opt-in data and consent. This information will not be shared with any third parties, except with service providers (such as our text messaging platform and mobile carriers) solely to deliver the messages you asked for." },
                { type: "p", text: "Our text message program is described in our SMS Program Terms and Conditions at usalef.org/sms-terms. You can stop texts at any time by replying STOP." },
            ],
        },
        {
            id: "data-security",
            heading: "5. Data security",
            blocks: [
                { type: "p", text: "We use reasonable administrative, technical, and physical safeguards to protect personal information, including encrypted (HTTPS) connections on our forms, PCI DSS compliant payment processing, access limited to people who need it, and multi-factor sign-in on our systems. No method of transmission or storage is completely secure, so we cannot guarantee absolute security. If a breach of your personal information occurs, we will notify you and the authorities as required by law, including the New York SHIELD Act (New York General Business Law Section 899-aa and 899-bb)." },
            ],
        },
        {
            id: "data-retention",
            heading: "6. Data retention",
            blocks: [
                { type: "p", text: "We keep personal information only as long as we need it for the purposes in this policy. Donation and receipt records are kept for at least **[7 YEARS]** to meet tax, audit, and charity reporting rules. Consent records, opt-out records, and suppression lists are kept for at least **[4 YEARS]**, and opt-out records are kept as long as needed to honor your choice. Other contact information is kept until you ask us to delete it or it is no longer needed." },
            ],
        },
        {
            id: "childrens-privacy",
            heading: "7. Children's privacy",
            blocks: [
                { type: "p", text: "The Services are intended for adults and are **not directed to children under 13**. We do not knowingly collect personal information from children under 13, consistent with the Children's Online Privacy Protection Act (COPPA, 15 U.S.C. Sections 6501 to 6506). If you believe a child under 13 has given us personal information, contact us at contact@usalef.org and we will delete it. Our text program and online donations are for people 18 or older." },
            ],
        },
        {
            id: "your-privacy-choices",
            heading: "8. Your privacy choices",
            blocks: [
                { type: "ul", items: [
                    "**Access and correction.** You may ask what personal information we hold about you and ask us to correct it.",
                    "**Deletion.** You may ask us to delete your personal information. We will do so unless we must keep it by law (for example, gift and tax records) or to honor an opt-out.",
                    "**Email opt-out.** Click \"unsubscribe\" in any ALEF email, or write to contact@usalef.org. We honor email opt-outs promptly and within 10 business days.",
                    "**Text opt-out.** Reply STOP (or QUIT, END, REVOKE, OPT OUT, CANCEL, or UNSUBSCRIBE) to any ALEF text, or tell us another reasonable way. See usalef.org/sms-terms.",
                    "**Mail and phone.** Ask us to remove you from our mailing or calling lists at contact@usalef.org or [PHONE NUMBER].",
                    "**State privacy rights.** Depending on where you live, you may have additional rights under state law, such as the right to know, correct, delete, or obtain a copy of your personal information, and to opt out of targeted advertising or the sale of personal information. Many state privacy laws, including the California Consumer Privacy Act, apply only to for-profit businesses and do not cover nonprofit organizations like ALEF, while some states (for example Colorado, Oregon, Delaware, Minnesota, New Jersey, and Maryland) apply their laws to some nonprofits. Wherever you live, we will honor the access, correction, deletion, and opt-out requests described above. ALEF does not sell personal information.",
                    "**Outside the United States.** ALEF is based in the United States and your information is processed in the United States. If you live elsewhere, including in Lebanon, Canada, the European Union, or the United Kingdom, you may have rights under your local law. Contact us to use them.",
                ] },
                { type: "p", text: "To make a request, email contact@usalef.org with the subject \"Privacy Request.\" We may need to verify your identity before acting. We will respond within **[45 DAYS]**. We will not treat you differently for using your privacy rights." },
            ],
        },
        {
            id: "third-party-links-and-platforms",
            heading: "9. Third-party links and platforms",
            blocks: [
                { type: "p", text: "Our site may link to other websites and platforms, such as YouTube, X, Instagram, Facebook, LinkedIn, booksellers, and partner organizations. We are not responsible for their content or privacy practices. Please read their privacy policies. Embedded videos and social media buttons may set their own cookies." },
            ],
        },
        {
            id: "changes-to-this-policy",
            heading: "10. Changes to this policy",
            blocks: [
                { type: "p", text: "We may update this Privacy Policy from time to time. We will post the new version on this page and change the \"Last Updated\" date. If we make a material change to how we use personal information, we will give notice on the site or by email before the change takes effect." },
            ],
        },
        {
            id: "contact-us",
            heading: "11. Contact us",
            blocks: [
                { type: "p", text: "American Lebanon Education Foundation Inc.\nAttn: Privacy\n445 Park Avenue, New York, NY 10022\nEmail: contact@usalef.org | Phone: [PHONE NUMBER]" },
            ],
        },
    ],
};

export const SMS_TERMS: LegalDocument = {
    title: "SMS Program Terms and Conditions",
    description: "Terms for text messages from American Lebanon Education Foundation (ALEF).",
    lastUpdated: "Effective Date: [DATE OF PUBLICATION] | Last Updated: [DATE OF PUBLICATION]",
    intro: [
        "American Lebanon Education Foundation Inc.",
        "These SMS Program Terms and Conditions (\"SMS Terms\") govern the text message program operated by the American Lebanon Education Foundation Inc. (\"ALEF,\" \"we,\" or \"us\"), 445 Park Avenue, New York, NY 10022, EIN 41-3957218. By opting in, you agree to these SMS Terms and to our Privacy Policy at usalef.org/privacy.",
    ],
    sections: [
        {
            id: "program-name-and-description",
            heading: "1. Program name and description",
            blocks: [
                { type: "p", text: "**Program name: ALEF Updates**." },
                { type: "p", text: "ALEF Updates sends recurring text messages from ALEF to people who have opted in. There are two separate message types, and you choose each one separately:" },
                { type: "ul", items: [
                    "**ALEF Alerts and Event Reminders (informational).** Educational updates, news about ALEF programs, publications and videos, event invitations, event confirmations, reminders, and logistics.",
                    "**ALEF Support Messages (fundraising).** Requests to donate to ALEF, gala and event ticket offers, campaign deadlines, and links to our secure donation page. You receive these only if you check the separate fundraising box.",
                ] },
                { type: "p", text: "Messages are sent from [10-DIGIT NUMBER TO INSERT]. ALEF texts are not used for political campaign activity and do not support or oppose any candidate for public office." },
            ],
        },
        {
            id: "consent-opt-in",
            heading: "2. Consent (opt-in)",
            blocks: [
                { type: "p", text: "You join ALEF Updates only by giving your express consent, for example by checking an opt-in box on a usalef.org or ALEF event form, by texting [KEYWORD, for example JOIN] to [10-DIGIT NUMBER TO INSERT], or by signing a paper sign-up sheet that shows these terms. By opting in, you confirm that you are the subscriber or the authorized user of the mobile number you provide, that you are 18 or older, and that you agree to receive recurring text messages from ALEF at that number, which may be sent using automated technology." },
                { type: "p", text: "**Consent is not a condition of any donation, purchase, ticket, event attendance, or membership.** You can give, attend, or sign up for email without agreeing to texts." },
                { type: "p", text: "After you opt in, you will receive one confirmation text describing the program and how to opt out." },
            ],
        },
        {
            id: "message-frequency-and-costs",
            heading: "3. Message frequency and costs",
            blocks: [
                { type: "p", text: "**Message frequency varies.** **Message and data rates may apply.** Charges depend on your mobile plan. ALEF does not charge for texts. ALEF does not bill donations to your phone bill. Any donation is made only on our secure donation page." },
            ],
        },
        {
            id: "how-to-opt-out-stop-and-revoke-consent",
            heading: "4. How to opt out (STOP) and revoke consent",
            blocks: [
                { type: "p", text: "You can cancel at any time." },
                { type: "ul", items: [
                    "**Reply STOP** to any ALEF text. We also honor these words, in any capitalization, as a request to stop: **STOP, QUIT, END, REVOKE, OPT OUT, CANCEL, UNSUBSCRIBE.**",
                    "**Any reasonable method works.** You may also revoke consent by replying in your own words (for example, \"please stop texting me\"), by emailing contact@usalef.org, by calling [PHONE NUMBER TO INSERT], or by telling us at an event. ALEF does not require you to use only one method.",
                    "**When it takes effect.** Keyword replies are processed automatically and right away. Other requests are honored promptly and **no later than 10 business days** after we receive them, as required by Federal Communications Commission rules (47 C.F.R. Section 64.1200(a)(10) to (12), as amended by FCC Order 26-67, effective November 25, 2026). Our internal goal for requests made by email, phone, or in person is 2 business days.",
                    "**One confirmation reply.** After you opt out, we will send **one** final text confirming that you are unsubscribed. That text will contain no marketing or fundraising content, and we will send no further texts unless you opt in again.",
                    "**Stop means stop for all.** A STOP reply to any ALEF text ends **both** ALEF Alerts and ALEF Support Messages for that number.",
                    "**To rejoin,** text START or [KEYWORD] to [10-DIGIT NUMBER TO INSERT], or opt in again on our website.",
                ] },
            ],
        },
        {
            id: "help",
            heading: "5. Help",
            blocks: [
                { type: "p", text: "Reply **HELP** to any ALEF text for help, or contact us at **contact@usalef.org** or **[PHONE NUMBER TO INSERT]**." },
            ],
        },
        {
            id: "carriers-and-delivery",
            heading: "6. Carriers and delivery",
            blocks: [
                { type: "p", text: "Supported carriers include AT&T, Verizon Wireless, T-Mobile, and most other U.S. carriers. Carrier support may change. **Mobile carriers are not liable for delayed or undelivered messages.** Delivery depends on your carrier, device, and coverage, and ALEF is not responsible for messages that are delayed or not delivered. If you change or give up your mobile number, please text STOP from that number first or tell us, so we do not text the new holder of that number." },
            ],
        },
        {
            id: "privacy",
            heading: "7. Privacy",
            blocks: [
                { type: "p", text: "We respect your privacy. See our Privacy Policy at usalef.org/privacy. **Mobile information, text messaging originator opt-in data, and consent will not be shared with or sold to any third parties or affiliates for marketing or promotional purposes.**" },
            ],
        },
        {
            id: "changes-and-contact",
            heading: "8. Changes and contact",
            blocks: [
                { type: "p", text: "We may change these SMS Terms or end the program at any time. We will post changes on this page and, for a material change, send a text notice. Questions: American Lebanon Education Foundation Inc., 445 Park Avenue, New York, NY 10022, contact@usalef.org, [PHONE NUMBER TO INSERT]." },
            ],
        },
    ],
};

// Review notes that Legal Review placed inside the draft text. They are kept here for
// counsel and are never shown on the pages.
export const LEGAL_REVIEW_NOTES: { doc: string; note: string }[] = [
    { doc: "Privacy Policy", note: "[COUNSEL TO CONFIRM: if ALEF adds advertising pixels or retargeting, add a cookie banner and an opt-out description here, and honor Global Privacy Control signals where state law requires it.]" },
    { doc: "Privacy Policy", note: "[COUNSEL TO CONFIRM which state laws apply based on ALEF's volume of state residents' data.]" },
    { doc: "SMS Terms", note: "[CONFIRM: must match the name in the A2P 10DLC campaign registration]" },
    { doc: "SMS Terms", note: "[OPTIONAL: Typically up to [4] messages per month, with more around events.] (optional sentence, left out)" },
];

const SLOT_PATTERN = /\[[^\]]+\]/g;

function collectText(doc: LegalDocument): string[] {
    const parts: string[] = [doc.lastUpdated, ...doc.intro];
    for (const section of doc.sections) {
        parts.push(section.heading);
        for (const block of section.blocks) {
            if (block.type === "p") parts.push(block.text);
            else parts.push(...block.items);
        }
    }
    return parts;
}

// Returns every square bracket slot that is still open in a document.
export function getOpenLegalSlots(doc: LegalDocument): string[] {
    const found = new Set<string>();
    for (const text of collectText(doc)) {
        for (const match of text.matchAll(SLOT_PATTERN)) found.add(match[0]);
    }
    return [...found];
}

// The pages, the footer links, and the sitemap use this value, not LEGAL_PAGES_APPROVED.
export const LEGAL_PAGES_LIVE =
    LEGAL_PAGES_APPROVED &&
    getOpenLegalSlots(PRIVACY_POLICY).length === 0 &&
    getOpenLegalSlots(SMS_TERMS).length === 0;
