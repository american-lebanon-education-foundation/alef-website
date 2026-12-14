import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
    ZEFFY_DONATION_FORM_URL,
    dafDirectGrantUrl,
    dafWidgetSlotProps,
    isDafWidgetEnabled,
} from "./donateConfig";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function read(relativePath: string): string {
    return fs.readFileSync(path.join(root, relativePath), "utf8");
}

test("donor advised fund slot stays off unless the flag is exactly true", () => {
    assert.equal(isDafWidgetEnabled({}), false);
    assert.equal(isDafWidgetEnabled({ DAF_WIDGET_ENABLED: undefined }), false);
    assert.equal(isDafWidgetEnabled({ DAF_WIDGET_ENABLED: "" }), false);
    assert.equal(isDafWidgetEnabled({ DAF_WIDGET_ENABLED: "false" }), false);
    assert.equal(isDafWidgetEnabled({ DAF_WIDGET_ENABLED: "1" }), false);
    assert.equal(isDafWidgetEnabled({ DAF_WIDGET_ENABLED: "TRUE" }), false);
    assert.equal(isDafWidgetEnabled({ DAF_WIDGET_ENABLED: "true" }), true);
});

test("enabled donor advised fund slot is the documented link and stays empty when off", () => {
    assert.equal(dafWidgetSlotProps(false), null);
    const href = dafDirectGrantUrl();
    const parsed = new URL(href);
    assert.equal(parsed.origin + parsed.pathname, "https://charitablegift.fidelity.com/cgfweb/CGFLogon.cgfdo");
    assert.equal(parsed.searchParams.get("Npo_Id"), "413957218");
    assert.equal(parsed.searchParams.get("Device_Type"), "Widget");
    assert.equal(parsed.searchParams.get("App_Id"), "MDNR");
    assert.equal(parsed.searchParams.get("source"), "widget");
    assert.equal(parsed.searchParams.get("Grnt_amnt"), null);
    assert.equal(parsed.searchParams.get("Grnt_Amnt"), null);
    assert.equal(parsed.searchParams.get("Grnt_Dsg_Txt"), null);
    assert.equal(parsed.searchParams.get("ddtoken"), null);
    const props = dafWidgetSlotProps(true);
    assert.equal(props?.id, "daf-widget-slot");
    assert.equal(props?.href, href);
    assert.equal(props?.logoAlt, "Logo DAF Direct");
    const slot = read("app/[locale]/donate/DafWidgetSlot.tsx");
    assert.equal(slot.includes("useTranslations"), false);
    assert.equal(slot.includes("next/script"), false);
    assert.equal(slot.includes("dafdirect4.js"), false);
    assert.doesNotMatch(slot, /wire|brokerage|stock|Chariot|DAFpay|sign up|Sign up/i);
});

test("donate pages do not require sign in before a gift", () => {
    const client = read("app/[locale]/donate/DonateClient.tsx");
    const page = read("app/[locale]/donate/page.tsx");
    const checkout = read("app/api/checkout/route.ts");
    assert.doesNotMatch(client, /alerts\.loginRequired/);
    assert.doesNotMatch(client, /router\.push\(\s*["']\/login["']\s*\)/);
    assert.doesNotMatch(client, /if\s*\(\s*!user\s*\)/);
    assert.match(page, /DafWidgetSlot/);
    assert.doesNotMatch(checkout, /loginRequired/);
    assert.doesNotMatch(checkout, /if\s*\(\s*!userId\s*\)/);
    assert.doesNotMatch(checkout, /status:\s*401/);
    for (const locale of ["en", "ar", "es", "fr"]) {
        const messages = JSON.parse(read(`messages/${locale}.json`)) as {
            DonatePage: { alerts: Record<string, string> };
        };
        assert.equal(messages.DonatePage.alerts.loginRequired, undefined);
    }
});

function sourceFiles(dir: string, acc: string[] = []): string[] {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === "node_modules" || entry.name === ".next" || entry.name === ".git") continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) sourceFiles(full, acc);
        else if (/\.(tsx|ts|jsx|js)$/.test(entry.name)) acc.push(full);
    }
    return acc;
}

test("zeffy donation links do not fake a monthly default or suggested amounts", () => {
    const parsed = new URL(ZEFFY_DONATION_FORM_URL);
    assert.equal(parsed.search, "");
    assert.equal(parsed.pathname, "/en-US/donation-form/support-the-hezbollah-accountability-act");
    const urls = sourceFiles(root).flatMap((file) => {
        const text = fs.readFileSync(file, "utf8");
        return [...text.matchAll(/https:\/\/www\.zeffy\.com\/[^"'\\\s]*donation-form[^"'\\\s]*/g)].map((match) => match[0]);
    });
    assert.ok(urls.length > 0);
    for (const url of urls) {
        assert.equal(url, ZEFFY_DONATION_FORM_URL);
        assert.equal(new URL(url).search, "");
        assert.equal(new URL(url).searchParams.has("frequency"), false);
        assert.equal(new URL(url).searchParams.has("amount"), false);
    }
});
