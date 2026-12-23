import assert from "node:assert/strict";
import test from "node:test";
import {
    PRIVACY_POLICY,
    SMS_TERMS,
    TERMS_OF_USE,
    getOpenLegalSlots,
    type LegalDocument,
} from "./legalContent";
import { privacyPolicyForLocale, termsOfUseForLocale } from "./legalLocale";

const LOCALES = ["en", "ar", "es", "fr"] as const;
const LINK = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;

function textsOf(doc: LegalDocument): string[] {
    const parts = [doc.title, doc.description, doc.lastUpdated, ...doc.intro];
    for (const section of doc.sections) {
        parts.push(section.heading);
        for (const block of section.blocks) {
            if (block.type === "ul") parts.push(...block.items);
            else parts.push(block.text);
        }
    }
    return parts;
}

function shapeOf(doc: LegalDocument): unknown {
    return {
        intro: doc.intro.length,
        sections: doc.sections.map((section) => ({
            id: section.id,
            blocks: section.blocks.map((block) =>
                block.type === "ul" ? { type: "ul", n: block.items.length } : { type: block.type }
            ),
        })),
    };
}

function urlsOf(doc: LegalDocument): string[] {
    const urls: string[] = [];
    for (const text of textsOf(doc)) {
        for (const match of text.matchAll(LINK)) urls.push(match[2]);
    }
    return urls;
}

const PRIVACY_LITERALS = [
    "American Lebanon Education Foundation Inc.",
    "EIN 41-3957218",
    "501(c)(3)",
    "contact@usalef.org",
    "+1 (212) 970-ALEF (2533)",
    "445 Park Avenue, 9th Floor, New York, NY 10022",
    "December 14, 2026",
    "G-ZMFX7TNF9P",
    "Stripe",
    "Zeffy",
    "Every.org",
    "Google Analytics",
    "Google Tag Manager",
    "Vercel Web Analytics",
    "Firebase",
    "HighLevel",
    "PCI DSS",
    "Do Not Track",
    "Internal Revenue Code",
    "Schedule B",
    "IRS",
    "New York SHIELD Act (New York General Business Law Sections 899-aa and 899-bb)",
    "Children's Online Privacy Protection Act (COPPA, 15 U.S.C. Sections 6501 to 6506)",
    "California Consumer Privacy Act",
    "YouTube",
    "Instagram",
    "Facebook",
    "Threads",
    "TikTok",
    "LinkedIn",
    "Privacy Request",
    "unsubscribe",
    "https://stripe.com/privacy",
    "https://support.zeffy.com/privacy-policy-6d7zh",
    "https://www.every.org/privacy",
    "https://policies.google.com/privacy",
    "https://vercel.com/legal/privacy-notice",
    "https://www.gohighlevel.com/privacy-policy",
    "https://tools.google.com/dlpage/gaoptout",
];

const TERMS_LITERALS = [
    "American Lebanon Education Foundation Inc.",
    "American Lebanon Education Foundation (usalef.org)",
    "445 Park Avenue, 9th Floor, New York, NY 10022",
    "contact@usalef.org",
    "+1 (212) 970-ALEF (2533)",
    "December 14, 2026",
    "March 26, 2026",
    "January 16, 2026",
    "May 15, 2027",
    "Section 501(c)(3)",
    "Section 170(b)(1)(A)(vi)",
    "41-3957218",
    "17 U.S.C. Section 512(c)(3)",
    "usalef.org/privacy",
    "usalef.org/donate",
    "Stripe",
    "Zeffy",
    "Every.org",
    "US $100",
    "YouTube",
    "Instagram",
    "Executive Law Section 174-b",
    "Youth Sovereignty Academy",
    "House of Corruption",
    "New York State Attorney General's Charities Bureau",
    "www.charitiesnys.com",
    "(212) 416-8686",
    "New York State Registration No. 51-40-69",
    "State of New York",
    "New York County, New York",
];

function assertSameDocument(locale: string, translated: LegalDocument, english: LegalDocument, literals: string[]) {
    assert.deepEqual(shapeOf(translated), shapeOf(english), `${locale} shape`);
    assert.deepEqual(urlsOf(translated), urlsOf(english), `${locale} urls`);
    const blob = textsOf(translated).join("\n");
    for (const literal of literals) {
        assert.ok(blob.includes(literal), `${locale} missing ${literal}`);
    }
    assert.equal(blob.includes("\u2013"), false, `${locale} en dash`);
    assert.equal(blob.includes("\u2014"), false, `${locale} em dash`);
    assert.equal(blob.includes("\u2012"), false, `${locale} figure dash`);
    for (const text of textsOf(translated)) {
        const markers = text.split("**").length - 1;
        assert.equal(markers % 2, 0, `${locale} unbalanced bold: ${text.slice(0, 80)}`);
    }
    assert.deepEqual(getOpenLegalSlots(translated), []);
    const dates = blob.match(/December 14, 2026/g) ?? [];
    assert.ok(dates.length >= 2, `${locale} effective date`);
}

test("English privacy and terms objects are the published text", () => {
    assert.equal(privacyPolicyForLocale("en"), PRIVACY_POLICY);
    assert.equal(termsOfUseForLocale("en"), TERMS_OF_USE);
    assert.equal(privacyPolicyForLocale("de"), PRIVACY_POLICY);
    assert.equal(termsOfUseForLocale("de"), TERMS_OF_USE);
    assert.equal(privacyPolicyForLocale("pt"), PRIVACY_POLICY);
    assert.equal(termsOfUseForLocale("pt"), TERMS_OF_USE);
});

test("privacy translations keep the English structure and fixed text", () => {
    for (const locale of LOCALES) {
        const doc = privacyPolicyForLocale(locale);
        assertSameDocument(locale, doc, PRIVACY_POLICY, PRIVACY_LITERALS);
        if (locale !== "en") {
            assert.notEqual(doc.title, PRIVACY_POLICY.title);
            assert.notEqual(doc.description, PRIVACY_POLICY.description);
            assert.notEqual(doc.sections[0].heading, PRIVACY_POLICY.sections[0].heading);
        }
    }
    assert.match(privacyPolicyForLocale("ar").title, /[\u0600-\u06FF]/);
    assert.match(privacyPolicyForLocale("es").title, /Política de Privacidad/);
    assert.match(privacyPolicyForLocale("fr").title, /Politique de confidentialité/);
});

test("terms translations keep the English structure and fixed text", () => {
    for (const locale of LOCALES) {
        const doc = termsOfUseForLocale(locale);
        assertSameDocument(locale, doc, TERMS_OF_USE, TERMS_LITERALS);
        if (locale !== "en") {
            assert.notEqual(doc.title, TERMS_OF_USE.title);
            assert.notEqual(doc.description, TERMS_OF_USE.description);
            assert.notEqual(doc.sections[0].heading, TERMS_OF_USE.sections[0].heading);
        }
    }
    assert.match(termsOfUseForLocale("ar").title, /[\u0600-\u06FF]/);
    assert.match(termsOfUseForLocale("es").title, /Términos de Uso/);
    assert.match(termsOfUseForLocale("fr").title, /Conditions d'utilisation/);
    assert.match(ulItem(termsOfUseForLocale("es"), 3, 4), /Gestiona Tu Suscripción/);
    assert.match(ulItem(termsOfUseForLocale("fr"), 3, 4), /Gérer Votre Abonnement/);
    assert.match(ulItem(termsOfUseForLocale("ar"), 3, 4), /إدارة اشتراكك/);
});

function ulItem(doc: LegalDocument, sectionIndex: number, itemIndex: number): string {
    const block = doc.sections[sectionIndex].blocks[0];
    assert.equal(block.type, "ul");
    if (block.type !== "ul") return "";
    return block.items[itemIndex];
}

test("sms terms stay unpublished and in English only", () => {
    assert.ok(getOpenLegalSlots(SMS_TERMS).length > 0);
    assert.equal(SMS_TERMS.title, "SMS Program Terms and Conditions");
});
