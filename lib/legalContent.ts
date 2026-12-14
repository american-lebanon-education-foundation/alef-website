// Content for the /privacy, /terms, and /sms-terms pages.
//
// STATUS: DRAFT. LEGAL_PAGES_APPROVED is false.
// The Privacy Policy wording is taken from privacy.html and the Terms of Use
// wording is taken from terms.html, word for word. HTML was converted into this
// structure: strong text uses bold markers, each link keeps its label and https
// address, and the terms blockquote is a quote block. script, style, and iframe
// tags are removed. Those tags were not in the source files. The SMS Program
// Terms below are unchanged.
//
// Square bracket slots are kept exactly as written. Notes that are not part of
// the page text stay in LEGAL_REVIEW_NOTES and are never shown.
//
// Two safeguards keep this draft from reaching visitors:
//   1. LEGAL_PAGES_APPROVED is false until there is written approval.
//   2. LEGAL_PAGES_LIVE also requires that no square bracket slot is left in the
//      privacy, terms, or SMS text, so a page can never go live with a blank
//      such as [PHONE NUMBER TO INSERT].
// While LEGAL_PAGES_LIVE is false, the pages return a 404, carry noindex, stay
// out of the sitemap, and the footer keeps its current links.
//
// Release steps:
//   1. Fill every square bracket slot (listed by getOpenLegalSlots).
//   2. Approve the final wording in writing.
//   3. Set LEGAL_PAGES_APPROVED to true.
//   4. Arabic, Spanish, and French visitors see this English text until approved
//      translations exist. A native reviewer should add them.

export const LEGAL_PAGES_APPROVED = false;

export type LegalBlock =
    | { type: "p"; text: string }
    | { type: "ul"; items: string[] }
    | { type: "quote"; text: string };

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
    description: "This Privacy Policy explains what information we collect, how we use it, and the choices you have.",
    lastUpdated: "Effective Date: December 14, 2026 | Last Updated: December 14, 2026",
    intro: [
        "**American Lebanon Education Foundation Inc.**",
        "The American Lebanon Education Foundation Inc. (\"ALEF,\" \"we,\" \"us,\" or \"our\") is a New York nonprofit corporation and a 501(c)(3) public charity, EIN 41-3957218. We respect the privacy of everyone who visits usalef.org, signs up for our updates, attends our events, or supports our work. This Privacy Policy explains what information we collect, how we use it, and the choices you have. It applies to usalef.org and its subdomains, our online forms and donation pages, our email updates, and our events (together, the \"Services\").",
    ],
    sections: [
        {
            id: "information-we-collect",
            heading: "1. Information we collect",
            blocks: [
                { type: "p", text: "**Information you give us.** We collect information you choose to provide, such as when you:" },
                { type: "ul", items: [
                    "sign up for email updates, join our mailing list, sign a petition, submit an article, or fill out a contact form;",
                    "make a donation, set up a monthly gift, sponsor a program, or make a pledge;",
                    "register for, buy a ticket to, or check in at an ALEF event;",
                    "use the chat feature on our website, book a meeting with us, or write to us; or",
                    "volunteer or apply for a program.",
                ] },
                { type: "p", text: "This may include your name, email address, mailing address, phone number, employer or organization, donation amount and history, event preferences, tribute or dedication details, and anything you write in a message to us." },
                { type: "p", text: "**Payment information.** Online donations, monthly gifts, event tickets, and sponsorships are processed by third-party payment processors that comply with the Payment Card Industry Data Security Standard (PCI DSS):" },
                { type: "ul", items: [
                    "**Stripe**, for donations made on usalef.org. See the [Stripe Privacy Policy](https://stripe.com/privacy).",
                    "**Zeffy**, for donations, event tickets, and sponsorships made through Zeffy. See the [Zeffy Privacy Policy](https://support.zeffy.com/privacy-policy-6d7zh).",
                    "**Every.org**, if you choose to give stock or cryptocurrency through Every.org. See the [Every.org Privacy Policy](https://www.every.org/privacy).",
                ] },
                { type: "p", text: "Your full card or bank account number goes directly to the processor. **ALEF does not receive or store full card numbers.** We receive limited details, such as your name, the amount, the date, the last four digits of the card, and the card type, so we can record your gift and send your receipt." },
                { type: "p", text: "**Information collected automatically.** When you visit usalef.org, we and our service providers automatically collect technical information, such as your IP address, browser and device type, operating system, referring page, pages viewed, and general location (city or region, based on IP address). We collect this through cookies and similar tools." },
                { type: "ul", items: [
                    "**Essential cookies** make the site, sign-in, forms, and donation checkout work. Our website uses Firebase (Google) for sign-in.",
                    "**Analytics.** We use Google Analytics (measurement ID G-ZMFX7TNF9P), loaded through Google Tag Manager, and Vercel Web Analytics to understand how visitors use the site so we can improve it. See the [Google Privacy Policy](https://policies.google.com/privacy) and the [Vercel Privacy Notice](https://vercel.com/legal/privacy-notice).",
                    "**Chat.** Our website chat feature is provided by HighLevel. If you use it, HighLevel processes the messages and contact details you enter. See the [HighLevel Privacy Policy](https://www.gohighlevel.com/privacy-policy).",
                    "**Email.** Our email platform may record whether an email was opened or a link was clicked.",
                    "**Advertising.** We do not currently use advertising pixels or retargeting tools on usalef.org.",
                ] },
                { type: "p", text: "You can block or delete cookies in your browser settings. Some parts of the site, such as donation checkout and sign-in, may not work without essential cookies. You can also opt out of Google Analytics with the [Google Analytics opt-out browser add-on](https://tools.google.com/dlpage/gaoptout). Some browsers send a \"Do Not Track\" signal. Because there is no common industry standard for these signals, our site does not currently respond to them." },
                { type: "p", text: "**Information from others.** We may receive information about you from event co-hosts, peer-to-peer fundraisers, donor-advised fund sponsors (for gifts you recommend), matching gift programs, payment platforms, and publicly available sources. We use it only as described in this policy." },
            ],
        },
        {
            id: "how-we-use-information",
            heading: "2. How we use information",
            blocks: [
                { type: "p", text: "We use the information we collect to:" },
                { type: "ul", items: [
                    "send you educational updates, newsletters, research, and news about ALEF's programs, if you have asked for them or have a relationship with ALEF;",
                    "send event notices, invitations, confirmations, and reminders;",
                    "process donations, monthly gifts, tickets, and pledges, and send **donation receipts and tax acknowledgments** required by the Internal Revenue Code;",
                    "respond to your questions, chat messages, and requests;",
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
                { type: "p", text: "**ALEF does not sell, rent, trade, or exchange our donor, supporter, or contact lists with anyone.** We do not share your name or contact details with other organizations for their own fundraising or marketing. If you ask us to keep your gift anonymous, we will not publish your name in donor listings or event programs." },
                { type: "p", text: "We share information only:" },
                { type: "ul", items: [
                    "with **service providers** who help us run the Services (for example, payment processing, email delivery, our contact database and website chat, website hosting, analytics, event ticketing, and sign-in), who may use it only to provide services to ALEF and must protect it;",
                    "with your consent, or at your direction (for example, a tribute notice to the person you name);",
                    "when required by law, such as a subpoena, a court order, or a request from a government regulator, or for tax and charity reporting (for example, a Schedule B filed with the IRS, which is kept confidential from public disclosure as federal law provides); and",
                    "to protect ALEF or others, or in connection with a merger or transfer of ALEF's assets to another charitable organization, which would remain bound by this policy.",
                ] },
            ],
        },
        {
            id: "text-messages",
            heading: "4. Text messages",
            blocks: [
                { type: "p", text: "**ALEF does not currently send text messages, and will post SMS terms before it starts.** If you give us a mobile number, we use it only to call or reply to you about your request, your donation, or an event, unless you separately agree to receive texts." },
            ],
        },
        {
            id: "data-security",
            heading: "5. Data security",
            blocks: [
                { type: "p", text: "We use reasonable administrative, technical, and physical safeguards to protect personal information, including encrypted (HTTPS) connections on our forms, PCI DSS compliant payment processing, access limited to people who need it, and multi-factor sign-in on our systems. No method of transmission or storage is completely secure, so we cannot guarantee absolute security. If a breach of your personal information occurs, we will notify you and the authorities as required by law, including the New York SHIELD Act (New York General Business Law Sections 899-aa and 899-bb)." },
            ],
        },
        {
            id: "data-retention",
            heading: "6. Data retention",
            blocks: [
                { type: "p", text: "We keep personal information only as long as we need it for the purposes in this policy. Donation, receipt, and accounting records are kept for at least **seven years** to meet tax, audit, and charity reporting rules. Consent records, unsubscribe records, and suppression lists are kept for at least **four years**, and unsubscribe records are kept as long as needed to honor your choice. Other contact information is kept until you ask us to delete it or it is no longer needed." },
            ],
        },
        {
            id: "childrens-privacy",
            heading: "7. Children's privacy",
            blocks: [
                { type: "p", text: "The Services are intended for adults and are **not directed to children under 13**. We do not knowingly collect personal information from children under 13, consistent with the Children's Online Privacy Protection Act (COPPA, 15 U.S.C. Sections 6501 to 6506). If you believe a child under 13 has given us personal information, contact us at contact@usalef.org and we will delete it. Online donations are for people 18 or older, or minors giving with a parent's or guardian's permission." },
            ],
        },
        {
            id: "your-privacy-choices",
            heading: "8. Your privacy choices",
            blocks: [
                { type: "ul", items: [
                    "**Access and correction.** You may ask what personal information we hold about you and ask us to correct it.",
                    "**Deletion.** You may ask us to delete your personal information. We will do so unless we must keep it by law (for example, gift and tax records) or to honor an unsubscribe request.",
                    "**Email opt-out.** Click \"unsubscribe\" in any ALEF email, or write to contact@usalef.org. We honor email opt-outs promptly and within 10 business days.",
                    "**Mail and phone.** Ask us to remove you from our mailing or calling lists at contact@usalef.org or +1 (212) 970-ALEF (2533).",
                    "**State privacy rights.** Depending on where you live, you may have additional rights under state law, such as the right to know, correct, delete, or obtain a copy of your personal information, and to opt out of targeted advertising or the sale of personal information. Many state privacy laws, including the California Consumer Privacy Act, apply only to for-profit businesses and do not cover nonprofit organizations like ALEF, while some states apply their laws to some nonprofits. Wherever you live, we will honor the access, correction, deletion, and opt-out requests described above. ALEF does not sell personal information and does not use targeted advertising.",
                    "**Outside the United States.** ALEF is based in the United States and your information is processed in the United States. If you live elsewhere, including in Lebanon, Canada, the European Union, or the United Kingdom, you may have rights under your local law. Contact us to use them.",
                ] },
                { type: "p", text: "To make a request, email contact@usalef.org with the subject \"Privacy Request.\" We may need to verify your identity before acting. We will respond within **30 days**. We will not treat you differently for using your privacy rights." },
            ],
        },
        {
            id: "third-party-links-and-platforms",
            heading: "9. Third-party links and platforms",
            blocks: [
                { type: "p", text: "Our site may link to or embed other websites and platforms, such as YouTube, X, Instagram, Facebook, Threads, TikTok, LinkedIn, booksellers, and partner organizations. We are not responsible for their content or privacy practices. Please read their privacy policies. Embedded videos and social media links may set their own cookies when you use them." },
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
                { type: "p", text: "American Lebanon Education Foundation Inc." },
                { type: "p", text: "445 Park Avenue, 9th Floor, New York, NY 10022" },
                { type: "p", text: "Email: contact@usalef.org | Phone: +1 (212) 970-ALEF (2533)" },
            ],
        },
    ],
};

export const TERMS_OF_USE: LegalDocument = {
    title: "Terms of Use",
    description: "These Terms of Use (\"Terms\") govern your use of usalef.org and its subdomains, forms, donation pages, and online content (the \"Site\"), operated by the American Lebanon Education Foundation Inc. (\"ALEF,\" \"we,\" or \"us\"), 445 Park Avenue, 9th Floor, New York, NY 10022.",
    lastUpdated: "Effective Date: December 14, 2026 | Last Updated: December 14, 2026",
    intro: [
        "**American Lebanon Education Foundation Inc.**",
    ],
    sections: [
        {
            id: "acceptance-of-terms",
            heading: "1. Acceptance of terms",
            blocks: [
                { type: "p", text: "These Terms of Use (\"Terms\") govern your use of usalef.org and its subdomains, forms, donation pages, and online content (the \"Site\"), operated by the American Lebanon Education Foundation Inc. (\"ALEF,\" \"we,\" or \"us\"), 445 Park Avenue, 9th Floor, New York, NY 10022. By using the Site or making a donation, you agree to these Terms and to our Privacy Policy (usalef.org/privacy). If you do not agree, please do not use the Site. If you use the Site for an organization, you confirm you may accept these Terms for it." },
            ],
        },
        {
            id: "who-we-are-and-tax-deductibility-notice",
            heading: "2. Who we are, and tax-deductibility notice",
            blocks: [
                { type: "p", text: "ALEF is a New York nonprofit corporation recognized by the Internal Revenue Service as tax-exempt under **Section 501(c)(3)** of the Internal Revenue Code and classified as a public charity under **Section 170(b)(1)(A)(vi)**. Our IRS determination letter is dated March 26, 2026, with exemption effective January 16, 2026. **Our federal Employer Identification Number (EIN) is 41-3957218.**" },
                { type: "p", text: "Contributions to ALEF are **tax-deductible to the extent allowed by law.** Unless we tell you otherwise in writing, no goods or services are provided in exchange for a donation. When you receive something of value (for example, a gala ticket or a dinner), only the amount above the fair market value of what you receive may be deductible, and we will tell you that value in your receipt. ALEF does not give tax advice. Please consult your own tax advisor about your situation." },
            ],
        },
        {
            id: "intellectual-property",
            heading: "3. Intellectual property",
            blocks: [
                { type: "p", text: "All content on the Site, including text, research, reports, publications, books, videos, documentaries, photographs, graphics, the ALEF name and logo, and the site design, is owned by ALEF or used with permission and is protected by copyright, trademark, and other laws." },
                { type: "p", text: "**Permitted sharing.** You may view, download, print, and share ALEF content for **personal, educational, and non-commercial** purposes, such as sharing a link, quoting a short passage, or showing a video in a classroom, as long as you (a) credit \"American Lebanon Education Foundation (usalef.org),\" (b) do not change the content in a way that misrepresents it or ALEF, and (c) do not suggest ALEF endorses you, your organization, a product, or a candidate. Any other use, including commercial use, re-editing videos, or using the ALEF name or logo, needs our written permission. To request permission, email contact@usalef.org." },
                { type: "p", text: "**Copyright complaints.** If you believe content on the Site infringes your copyright, send a notice with the information required by 17 U.S.C. Section 512(c)(3) to ALEF's designated copyright notice recipient at contact@usalef.org or American Lebanon Education Foundation Inc., 445 Park Avenue, 9th Floor, New York, NY 10022. We will review it and remove infringing material where appropriate." },
            ],
        },
        {
            id: "online-donations",
            heading: "4. Online donations",
            blocks: [
                { type: "ul", items: [
                    "**Processing.** Donations are processed securely by Stripe on usalef.org, or by Zeffy on Zeffy donation, ticket, and sponsorship pages. Stock and cryptocurrency gifts may be made through Every.org. ALEF does not store full card numbers. You confirm you are authorized to use the payment method.",
                    "**Receipts.** We send an electronic receipt for every gift. It serves as your written acknowledgment for tax purposes.",
                    "**Use of gifts.** ALEF has full discretion and control over the use of all donations, consistent with its charitable and educational purposes and its board's direction, including for programs that serve Lebanon and the Lebanese people. We honor written donor restrictions that ALEF accepts in writing. If a restricted purpose becomes impossible or impractical, ALEF will use the gift for the closest related purpose, as New York law allows.",
                    "**Right to decline.** ALEF may decline or return any gift, including one that conflicts with our mission, our policies, or the law (for example, U.S. sanctions rules).",
                    "**Monthly gifts.** If you choose a monthly gift, you authorize ALEF and its payment processor to charge your payment method each month until you cancel. **To cancel or change a monthly gift,** use the \"Manage Your Subscription\" option on usalef.org/donate, email contact@usalef.org, or call +1 (212) 970-ALEF (2533). A cancellation received before your next billing date stops future charges.",
                    "**Refunds.** If you believe an error has been made with your online donation, contact us at contact@usalef.org and we will work with you to correct it and, if needed, issue a refund. If you change your mind about an online donation for any reason, we will refund it if you ask within **5 calendar days** of the date you made the donation. Refund requests made after 5 calendar days will not be accepted. Refunds are issued to the card or payment method used for the original donation. If a refund is issued, the gift is no longer tax-deductible and we will issue a corrected receipt. Event ticket refunds follow the policy stated on the event page.",
                    "**Disputes.** Please contact us before disputing a charge with your bank, so we can resolve it quickly.",
                ] },
            ],
        },
        {
            id: "educational-and-informational-purpose",
            heading: "5. Educational and informational purpose",
            blocks: [
                { type: "p", text: "ALEF is a **nonpartisan** 501(c)(3) educational organization. ALEF does not support or oppose any candidate for public office or any political party, and nothing on the Site should be read as doing so. Site content, including research, commentary, documentaries, and open letters, is offered for educational and informational purposes. It reflects ALEF's views as of the date posted and may not reflect later events. **Nothing on the Site is legal, tax, financial, or investment advice.** Views of guest authors, speakers, and interviewees are their own." },
            ],
        },
        {
            id: "acceptable-use",
            heading: "6. Acceptable use",
            blocks: [
                { type: "p", text: "You agree not to:" },
                { type: "ul", items: [
                    "use the Site for any unlawful purpose or to violate anyone's rights;",
                    "post or send content that is defamatory, threatening, harassing, hateful, obscene, or that invades someone's privacy;",
                    "impersonate ALEF or anyone else, or falsely claim to represent ALEF or raise funds in ALEF's name without written permission;",
                    "scrape, copy in bulk, or harvest email addresses or other data from the Site;",
                    "upload viruses or malicious code, probe or attack the Site's security, or interfere with its operation; or",
                    "use the Site to make a donation with stolen or unauthorized payment details.",
                ] },
                { type: "p", text: "If you submit content to the Site, such as an article, you keep ownership of what you submit but give ALEF a non-exclusive, royalty-free license to review, edit, and publish it, with credit to you. ALEF may remove any user content for any reason and is not responsible for content posted by others." },
            ],
        },
        {
            id: "third-party-links",
            heading: "7. Third-party links",
            blocks: [
                { type: "p", text: "The Site may link to or embed third-party websites and services (for example, YouTube, X, Instagram, booksellers, and payment processors). ALEF does not control and is not responsible for them, and a link is not an endorsement. Their own terms and privacy policies apply." },
            ],
        },
        {
            id: "disclaimer-of-warranties",
            heading: "8. Disclaimer of warranties",
            blocks: [
                { type: "p", text: "THE SITE AND ITS CONTENT ARE PROVIDED \"AS IS\" AND \"AS AVAILABLE.\" TO THE FULLEST EXTENT ALLOWED BY LAW, ALEF DISCLAIMS ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, ACCURACY, AND NON-INFRINGEMENT. ALEF DOES NOT PROMISE THE SITE WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF HARMFUL COMPONENTS." },
            ],
        },
        {
            id: "limitation-of-liability",
            heading: "9. Limitation of liability",
            blocks: [
                { type: "p", text: "TO THE FULLEST EXTENT ALLOWED BY LAW, ALEF AND ITS DIRECTORS, OFFICERS, EMPLOYEES, AND VOLUNTEERS WILL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING FROM YOUR USE OF THE SITE. ALEF'S TOTAL LIABILITY FOR ANY CLAIM RELATED TO THE SITE WILL NOT EXCEED THE GREATER OF THE AMOUNT YOU PAID ALEF IN THE 12 MONTHS BEFORE THE CLAIM (EXCLUDING CHARITABLE DONATIONS) OR US $100. Some laws do not allow these limits, so they may not apply to you." },
            ],
        },
        {
            id: "indemnification",
            heading: "10. Indemnification",
            blocks: [
                { type: "p", text: "You agree to defend, indemnify, and hold harmless ALEF and its directors, officers, employees, and volunteers from claims, losses, and expenses (including reasonable attorneys' fees) arising from your misuse of the Site, content you submit, or your violation of these Terms or of the law." },
            ],
        },
        {
            id: "governing-law-and-venue",
            heading: "11. Governing law and venue",
            blocks: [
                { type: "p", text: "These Terms are governed by the laws of the State of New York, without regard to its conflict of laws rules. Any dispute about the Site or these Terms will be brought only in the state or federal courts located in New York County, New York, and you consent to their jurisdiction." },
            ],
        },
        {
            id: "changes-severability-and-contact",
            heading: "12. Changes, severability, and contact",
            blocks: [
                { type: "p", text: "We may update these Terms by posting a new version with a new \"Last Updated\" date. Continued use of the Site means you accept the changes. If any part of these Terms is found unenforceable, the rest stays in effect. Our failure to enforce a term is not a waiver. Questions: American Lebanon Education Foundation Inc., 445 Park Avenue, 9th Floor, New York, NY 10022, contact@usalef.org, +1 (212) 970-ALEF (2533)." },
            ],
        },
        {
            id: "charitable-solicitation-disclosures",
            heading: "13. Charitable solicitation disclosures",
            blocks: [
                { type: "p", text: "**New York (Executive Law Section 174-b).**" },
                { type: "quote", text: "**ALEF programs: educational programs on Lebanon's sovereignty, transparency, and civic engagement, including the Youth Sovereignty Academy, the House of Corruption documentary, and public educational briefings. A full description of our programs is available on request. A copy of ALEF's latest annual financial report may be obtained from ALEF at American Lebanon Education Foundation Inc., 445 Park Avenue, 9th Floor, New York, NY 10022, or from the New York State Attorney General's Charities Bureau at www.charitiesnys.com. You may also call the New York State Attorney General's Charities Bureau at (212) 416-8686 for information about charities. ALEF's first annual financial report will be filed on or before May 15, 2027. ALEF is a 501(c)(3) public charity, EIN 41-3957218. New York State Registration No. 51-40-69.**" },
                { type: "p", text: "**Other states.** As ALEF registers in other states, each state's required notice will be added to this section and to our donation pages. Registration with a state agency does not constitute or imply endorsement, approval, or recommendation by that state." },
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

// Review notes kept off the SMS page. The privacy and terms HTML did not include
// separate review notes.
export const LEGAL_REVIEW_NOTES: { doc: string; note: string }[] = [
    { doc: "SMS Terms", note: "[CONFIRM: must match the name in the A2P 10DLC campaign registration]" },
    { doc: "SMS Terms", note: "[OPTIONAL: Typically up to [4] messages per month, with more around events.] (optional sentence, left out)" },
];

const SLOT_PATTERN = /\[[^\]]+\]/g;

function collectText(doc: LegalDocument): string[] {
    const parts: string[] = [doc.lastUpdated, ...doc.intro];
    for (const section of doc.sections) {
        parts.push(section.heading);
        for (const block of section.blocks) {
            if (block.type === "p" || block.type === "quote") parts.push(block.text);
            else parts.push(...block.items);
        }
    }
    return parts;
}

// Returns every square bracket slot that is still open in a document.
// Labeled https links use the same brackets and are not slots.
export function getOpenLegalSlots(doc: LegalDocument): string[] {
    const found = new Set<string>();
    for (const text of collectText(doc)) {
        for (const match of text.matchAll(SLOT_PATTERN)) {
            const start = match.index ?? 0;
            const after = text.slice(start + match[0].length, start + match[0].length + 9);
            if (after.startsWith("(https://")) continue;
            found.add(match[0]);
        }
    }
    return [...found];
}

// The pages, the footer links, and the sitemap use this value, not LEGAL_PAGES_APPROVED.
export const LEGAL_PAGES_LIVE =
    LEGAL_PAGES_APPROVED &&
    getOpenLegalSlots(PRIVACY_POLICY).length === 0 &&
    getOpenLegalSlots(TERMS_OF_USE).length === 0 &&
    getOpenLegalSlots(SMS_TERMS).length === 0;
