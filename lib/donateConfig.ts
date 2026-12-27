// Settings for the /donate page. Everything here is a switch or a fixed fact, so a
// reviewer can change behavior without touching the page layout.
//
// STATUS: DRAFT FOR ZIAD AND COUNSEL SIGN OFF. Defaults keep today's live behavior.

export const ORG_EIN = "41-3957218";
export const ORG_ADDRESS = "445 Park Avenue, New York, NY 10022";
export const NY_CHARITIES_BUREAU_URL = "https://www.charitiesnys.com";
export const NY_CHARITIES_BUREAU_PHONE = "(212) 416-8686";
export const NY_174B_DISCLOSURE_EN =
    "A description of ALEF's programs and a copy of its latest annual financial report are available on request from ALEF, 445 Park Avenue, New York, NY 10022, or from the New York State Attorney General's Charities Bureau at www.charitiesnys.com or (212) 416-8686.";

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

// Longer New York Executive Law Section 174-B draft used by buildNy174bDisclosure.
// The public /donate notice is the shorter Attorney General sentence in
// DonatePage.nyDisclosure, shown in every locale. This longer draft stays unused
// until counsel has supplied the items below:
//   1. NY_174B_PROGRAM_DESCRIPTION: a short, accurate description of ALEF's programs.
//   2. NY_174B_FIRST_REPORT_DATE: only if ALEF has not yet filed an annual financial report.
//   3. NY_174B_FUND_RAISER_NAME: only if a professional fund raiser is used.
// The longer draft shows only when the switch is true and the program description is filled in.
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
