import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  NY_174B_DISCLOSURE_EN,
  NY_CHARITIES_BUREAU_PHONE,
  NY_CHARITIES_BUREAU_URL,
  ORG_ADDRESS,
} from "./donateConfig";

const LOCALES = ["en", "ar", "es", "fr", "pt"] as const;
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DASH_PUNCTUATION = /[\u2012\u2013\u2014\u2015]/;

function loadDonateMessages(locale: (typeof LOCALES)[number]) {
  const raw = readFileSync(join(ROOT, "messages", `${locale}.json`), "utf8");
  return JSON.parse(raw) as {
    DonatePage: {
      nyDisclosure: { ariaLabel: string; text: string };
      toggles: { oneTime: string; monthly: string; monthlyCue: string };
    };
  };
}

function visibleDisclosure(text: string): string {
  return text
    .replaceAll("<link>", "")
    .replaceAll("</link>", "")
    .replaceAll("<address>", "")
    .replaceAll("</address>", "")
    .replaceAll("<phone>", "")
    .replaceAll("</phone>", "");
}

test("English NY 174-b disclosure matches the required Attorney General sentence", () => {
  const messages = loadDonateMessages("en");
  assert.equal(visibleDisclosure(messages.DonatePage.nyDisclosure.text), NY_174B_DISCLOSURE_EN);
  assert.match(messages.DonatePage.nyDisclosure.text, /<link>www\.charitiesnys\.com<\/link>/);
});

test("every locale keeps the official address, Charities Bureau site, and phone", () => {
  for (const locale of LOCALES) {
    const { nyDisclosure, toggles } = loadDonateMessages(locale).DonatePage;
    const visible = visibleDisclosure(nyDisclosure.text);
    assert.ok(visible.includes(ORG_ADDRESS), `${locale} is missing the Park Avenue address`);
    assert.ok(visible.includes("www.charitiesnys.com"), `${locale} is missing the Charities Bureau site`);
    assert.ok(visible.includes(NY_CHARITIES_BUREAU_PHONE), `${locale} is missing the Charities Bureau phone`);
    assert.match(nyDisclosure.text, /<link>www\.charitiesnys\.com<\/link>/);
    assert.equal(DASH_PUNCTUATION.test(nyDisclosure.text), false, `${locale} disclosure uses a dash as punctuation`);
    assert.equal(DASH_PUNCTUATION.test(nyDisclosure.ariaLabel), false, `${locale} aria label uses a dash as punctuation`);
    assert.equal(DASH_PUNCTUATION.test(toggles.monthlyCue), false, `${locale} monthly cue uses a dash as punctuation`);
    assert.ok(toggles.oneTime.length > 0);
    assert.ok(toggles.monthly.length > 0);
    assert.ok(toggles.monthlyCue.length > 0);
  }
});

test("the Charities Bureau link uses the official https URL", () => {
  assert.equal(NY_CHARITIES_BUREAU_URL, "https://www.charitiesnys.com");
});
