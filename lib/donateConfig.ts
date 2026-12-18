// Settings for the /donate page. Everything here is a switch or a fixed fact, so a
// reviewer can change behavior without touching the page layout.
//
// STATUS: DRAFT FOR ZIAD AND COUNSEL SIGN OFF. Defaults keep today's live behavior.

export const ORG_EIN = "41-3957218";
export const ORG_ADDRESS = "445 Park Avenue, New York, NY 10022";

export type DonationFrequency = "one-time" | "monthly" | "sponsor";

export const DONATION_FREQUENCIES: readonly DonationFrequency[] = ["one-time", "monthly", "sponsor"];

// ZIAD DECISION: open /donate with Monthly selected instead of One-Time.
// false keeps One-Time as the first view (today's behavior). Set to true only after Ziad approves.
export const MONTHLY_DEFAULT_ENABLED = false;

// A link such as /donate?frequency=monthly always wins over the default above.
// Accepted values: monthly, one-time, sponsor. Anything else is ignored.
export function parseDonationFrequency(value: string | null | undefined): DonationFrequency | null {
    return DONATION_FREQUENCIES.find((option) => option === value) ?? null;
}

export function getInitialDonationFrequency(): DonationFrequency {
    return MONTHLY_DEFAULT_ENABLED ? "monthly" : "one-time";
}

// Donor advised fund slot. Off unless DAF_WIDGET_ENABLED is the exact string true.
// The public DAF Direct guide shows a settings string that is issued only after
// registration, so this slot uses the documented Fidelity Charitable link and
// puts the organization EIN in Npo_Id. Amount and designation stay unset.
// Guide: https://www.dafdirect.org/popups/DAF-Direct-User-Guide.pdf
export const DAF_DIRECT_LOGO_URL = "https://www.dafdirect.org/ddirect/images/logo-DAF-direct2.jpg";
export const DAF_DIRECT_LOGO_ALT = "Logo DAF Direct";

export function isDafWidgetEnabled(env: Record<string, string | undefined> = process.env): boolean {
    return env.DAF_WIDGET_ENABLED === "true";
}

export function dafDirectGrantUrl(ein: string = ORG_EIN): string {
    const npoId = ein.replace(/\D/g, "");
    const url = new URL("https://charitablegift.fidelity.com/cgfweb/CGFLogon.cgfdo");
    url.searchParams.set("Npo_Id", npoId);
    url.searchParams.set("Device_Type", "Widget");
    url.searchParams.set("App_Id", "MDNR");
    url.searchParams.set("source", "widget");
    return url.toString();
}

export function dafWidgetSlotProps(enabled: boolean): {
    id: string;
    href: string;
    logoUrl: string;
    logoAlt: string;
} | null {
    if (!enabled) return null;
    return {
        id: "daf-widget-slot",
        href: dafDirectGrantUrl(),
        logoUrl: DAF_DIRECT_LOGO_URL,
        logoAlt: DAF_DIRECT_LOGO_ALT,
    };
}

// Zeffy donation form linked from the Hezbollah Accountability Act page.
// Those links are plain URLs with an empty query string. Zeffy can prefill amount,
// firstName, lastName, email, address, city, postalCode, and country. The public link
// and the embed URL cannot set the giving frequency or the suggested amount buttons.
// Set both in the Zeffy form editor for "Support the Hezbollah Accountability Initiative":
//   1. Open the form editor. In giving frequencies, turn Monthly on.
//   2. For Monthly, set three suggested amounts: 25, 50, and 100 USD.
//   3. In Default options, set Default a frequency to Monthly.
// Monthly must be turned on, or it cannot be the default.
// Guide: https://support.zeffy.com/set-suggested-donation-amounts-and-custom-amount-options-3dnzs
export const ZEFFY_DONATION_FORM_URL =
    "https://www.zeffy.com/en-US/donation-form/support-the-hezbollah-accountability-act";

// NEW YORK EXECUTIVE LAW SECTION 174-B DISCLOSURE.
// Wording comes from Document 03, Part C of the 2027 compliance pack (Attorney General
// guidance, August 2019). It stays hidden until counsel has supplied the items below and
// Ziad has approved. Counsel must supply:
//   1. NY_174B_PROGRAM_DESCRIPTION: a short, accurate description of ALEF's programs.
//   2. NY_174B_FIRST_REPORT_DATE: only if ALEF has not yet filed an annual financial report.
//   3. NY_174B_FUND_RAISER_NAME: only if a professional fund raiser is used.
// The disclosure shows only when the switch is true and the program description is filled in.
export const NY_174B_DISCLOSURE_ENABLED = false;
export const NY_174B_PROGRAM_DESCRIPTION = "";
export const NY_174B_FIRST_REPORT_DATE = "";
export const NY_174B_FUND_RAISER_NAME = "";

export function buildNy174bDisclosure(): string | null {
    if (!NY_174B_DISCLOSURE_ENABLED) return null;
    const description = NY_174B_PROGRAM_DESCRIPTION.trim();
    if (!description) return null;
    const parts = [
        `ALEF programs: ${description}.`,
        "A full description of our programs is available on request.",
        "A copy of ALEF's latest annual financial report may be obtained from ALEF at American Lebanon Education Foundation Inc., 445 Park Avenue, New York, NY 10022, or from the New York State Attorney General's Charities Bureau at www.charitiesnys.com.",
        "You may also call the New York State Attorney General's Charities Bureau at (212) 416-8686 for information about charities.",
    ];
    if (NY_174B_FIRST_REPORT_DATE.trim()) {
        parts.push(`ALEF's first annual financial report will be filed on or before ${NY_174B_FIRST_REPORT_DATE.trim()}.`);
    }
    parts.push(`ALEF is a 501(c)(3) public charity, EIN ${ORG_EIN}.`);
    if (NY_174B_FUND_RAISER_NAME.trim()) {
        parts.push(`This solicitation is being conducted by ${NY_174B_FUND_RAISER_NAME.trim()}, a professional fund raiser registered with the Charities Bureau.`);
    }
    return parts.join(" ");
}
