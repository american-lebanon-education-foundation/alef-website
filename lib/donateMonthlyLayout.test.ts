import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { DONATE_MONTHLY_COPY, HIDDEN_UNTIL_COUNSEL_IDS, RENDERED_MONTHLY_LAYOUT_IDS } from "./donateMonthlyCopy";
import { shouldShowMonthlyDefaultLayout } from "./donateMonthlyLayout";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

test("monthly layout stays off in production unless the flag is exactly true", () => {
    assert.equal(shouldShowMonthlyDefaultLayout({ flag: undefined, frequency: "monthly", vercelEnv: "production" }), false);
    assert.equal(shouldShowMonthlyDefaultLayout({ flag: "false", frequency: "monthly", vercelEnv: "production" }), false);
    assert.equal(shouldShowMonthlyDefaultLayout({ flag: "TRUE", frequency: "monthly", vercelEnv: "production" }), false);
    assert.equal(shouldShowMonthlyDefaultLayout({ flag: "true", frequency: undefined, vercelEnv: "production" }), true);
});

test("monthly query previews the layout only outside production", () => {
    assert.equal(shouldShowMonthlyDefaultLayout({ flag: undefined, frequency: "monthly", vercelEnv: "preview" }), true);
    assert.equal(shouldShowMonthlyDefaultLayout({ flag: undefined, frequency: "monthly", vercelEnv: "development" }), true);
    assert.equal(shouldShowMonthlyDefaultLayout({ flag: undefined, frequency: "monthly", vercelEnv: undefined }), true);
    assert.equal(shouldShowMonthlyDefaultLayout({ flag: undefined, frequency: "one-time", vercelEnv: "preview" }), false);
    assert.equal(shouldShowMonthlyDefaultLayout({ flag: undefined, frequency: undefined, vercelEnv: undefined }), false);
});

test("staged copy keeps fee line S23 and hides counsel blocks", () => {
    const rendered = RENDERED_MONTHLY_LAYOUT_IDS as readonly string[];
    assert.equal(rendered.includes("S23"), true);
    assert.equal(rendered.includes("S24"), false);
    for (const id of HIDDEN_UNTIL_COUNSEL_IDS) {
        assert.equal(rendered.includes(id), false);
        assert.ok(DONATE_MONTHLY_COPY[id].length > 0);
    }
    assert.match(DONATE_MONTHLY_COPY.S41, /\[coming soon\]/);
    assert.match(DONATE_MONTHLY_COPY.S42, /\[coming soon\]/);
    assert.match(DONATE_MONTHLY_COPY.S43, /\[coming soon\]/);
    assert.doesNotMatch(DONATE_MONTHLY_COPY.S41 + DONATE_MONTHLY_COPY.S42 + DONATE_MONTHLY_COPY.S43, /routing|account number|brokerage/i);
});

test("new donate files do not use em or en dashes", () => {
    const files = [
        "lib/donateMonthlyCopy.ts",
        "lib/donateMonthlyLayout.ts",
        "lib/donateMonthlyLayout.test.ts",
        "app/[locale]/donate/DonateMonthlyLayout.tsx",
    ];
    for (const relative of files) {
        const text = fs.readFileSync(path.join(root, relative), "utf8");
        assert.equal(text.includes("\u2014"), false, relative);
        assert.equal(text.includes("\u2013"), false, relative);
    }
});
