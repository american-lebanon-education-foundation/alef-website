import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { OUTSIDE_US_CODE, STATE_OPTIONS, isAllowedStateCode } from "./allowlist";
import { COPY, PAGE_VERSION } from "./copy";
import { readFirestoreConfig } from "./firestoreStore";
import { isStateConfirmPageEnabled, STATE_CONFIRM_FLAG } from "./flag";
import { parseMintArgs, mintTestTokens } from "./mint";
import { enterConfirmStatePage, isStateConfirmPath } from "./pageGate";
import { createRateLimiter } from "./rateLimit";
import { MemoryStateConfirmStore, UnavailableStateConfirmStore, createStateConfirmStore, type StateConfirmRecord } from "./store";
import { submitStateConfirmation } from "./submit";
import { generateTestToken } from "./tokens";

const NOW = new Date("2026-12-14T19:00:00.000Z");

function notFound(): never {
  throw new Error("NEXT_NOT_FOUND");
}

function issuedStore(): MemoryStateConfirmStore {
  return new MemoryStateConfirmStore();
}

async function saveAnswer(store: MemoryStateConfirmStore, value: string, token = generateTestToken()) {
  assert.equal(await store.issueTestToken(token), true);
  return submitStateConfirmation({
    enabled: true,
    token,
    value,
    ip: "203.0.113.10",
    now: NOW,
    https: true,
    store,
    limiter: createRateLimiter(),
  });
}

test("visitor strings match the page spec and the token message has no dashes", () => {
  assert.equal(COPY.title, "Tell us where you are");
  assert.equal(COPY.label, "Your state of residence");
  assert.equal(COPY.helper, "Choose one. Your answer helps us send updates that fit where you live.");
  assert.equal(COPY.button, "Confirm my state");
  assert.equal(COPY.thanks, "Thank you. We have noted your answer.");
  assert.equal(/[-\u2013\u2014]/.test(COPY.tokenRejected), false);
  assert.match(COPY.tokenRejected, /Nothing was saved/);
});

test("allowlist is the 50 states, District of Columbia, and Outside the U.S.", () => {
  assert.equal(STATE_OPTIONS.length, 52);
  assert.equal(new Set(STATE_OPTIONS.map((option) => option.code)).size, 52);
  assert.equal(STATE_OPTIONS.filter((option) => option.code === "NY")[0]?.label, "New York");
  assert.equal(STATE_OPTIONS.filter((option) => option.code === "TX")[0]?.label, "Texas");
  assert.equal(STATE_OPTIONS.filter((option) => option.code === "DC")[0]?.label, "District of Columbia");
  assert.equal(STATE_OPTIONS[STATE_OPTIONS.length - 1]?.code, OUTSIDE_US_CODE);
  assert.equal(STATE_OPTIONS[STATE_OPTIONS.length - 1]?.label, "Outside the U.S.");
  const domesticLabels = STATE_OPTIONS.slice(0, -1).map((option) => option.label);
  assert.deepEqual(domesticLabels, [...domesticLabels].sort((a, b) => a.localeCompare(b, "en")));
  assert.equal(isAllowedStateCode("NY"), true);
  assert.equal(isAllowedStateCode("TX"), true);
  assert.equal(isAllowedStateCode("CA"), true);
  assert.equal(isAllowedStateCode(OUTSIDE_US_CODE), true);
  assert.equal(isAllowedStateCode("PR"), false);
  assert.equal(isAllowedStateCode("GU"), false);
  assert.equal(isAllowedStateCode("New York"), false);
  assert.equal(isAllowedStateCode("ny"), false);
  assert.equal(isAllowedStateCode(""), false);
  assert.equal(isAllowedStateCode(null), false);
});

test("flag off calls notFound and only the exact string true is on", () => {
  assert.equal(isStateConfirmPageEnabled({}), false);
  assert.equal(isStateConfirmPageEnabled({ [STATE_CONFIRM_FLAG]: "true" }), true);
  assert.equal(isStateConfirmPageEnabled({ [STATE_CONFIRM_FLAG]: "TRUE" }), false);
  assert.equal(isStateConfirmPageEnabled({ [STATE_CONFIRM_FLAG]: "1" }), false);
  assert.equal(isStateConfirmPageEnabled({ [STATE_CONFIRM_FLAG]: "yes" }), false);
  assert.equal(isStateConfirmPageEnabled({ [STATE_CONFIRM_FLAG]: " true" }), false);
  assert.equal(isStateConfirmPageEnabled({ [STATE_CONFIRM_FLAG]: "true " }), false);

  assert.throws(
    () => enterConfirmStatePage({ enabled: false, locale: "en", notFound }),
    /NEXT_NOT_FOUND/
  );
  enterConfirmStatePage({ enabled: true, locale: "en", notFound });
  for (const locale of ["fr", "ar", "es"]) {
    assert.throws(
      () => enterConfirmStatePage({ enabled: true, locale, notFound }),
      /NEXT_NOT_FOUND/
    );
  }
});

test("missing or used token saves nothing", async () => {
  const store = issuedStore();
  const missing = await submitStateConfirmation({
    enabled: true,
    token: generateTestToken(),
    value: "NY",
    ip: "203.0.113.20",
    now: NOW,
    https: true,
    store,
    limiter: createRateLimiter(),
  });
  assert.equal(missing.status, "rejected");
  if (missing.status === "rejected") assert.equal(missing.message, COPY.tokenRejected);
  assert.equal(store.records.length, 0);

  const short = await submitStateConfirmation({
    enabled: true,
    token: "missing",
    value: "NY",
    ip: "203.0.113.21",
    now: NOW,
    https: true,
    store,
    limiter: createRateLimiter(),
  });
  assert.equal(short.status, "rejected");
  assert.equal(store.records.length, 0);

  const token = generateTestToken();
  const first = await saveAnswer(store, "NY", token);
  assert.equal(first.status, "saved");
  const second = await submitStateConfirmation({
    enabled: true,
    token,
    value: "TX",
    ip: "203.0.113.22",
    now: NOW,
    https: true,
    store,
    limiter: createRateLimiter(),
  });
  assert.equal(second.status, "rejected");
  if (second.status === "rejected") assert.equal(second.message, COPY.tokenRejected);
  assert.equal(store.records.length, 1);
  assert.equal(store.records[0]?.value, "NY");
  assert.equal(await store.lookup(token), "used");
});

test("adapter mock saves exactly one record for NY, TX, one other state, and Outside the U.S.", async () => {
  const store = issuedStore();
  const answers = ["NY", "TX", "CA", OUTSIDE_US_CODE];

  for (const value of answers) {
    const result = await saveAnswer(store, value);
    assert.equal(result.status, "saved");
  }

  assert.equal(store.records.length, 4);
  for (const value of answers) {
    const matches = store.records.filter((record) => record.value === value);
    assert.equal(matches.length, 1);
    assert.equal(matches[0]?.timestamp, NOW.toISOString());
    assert.equal(matches[0]?.pageVersion, PAGE_VERSION);
    assert.deepEqual(Object.keys(matches[0] ?? {}).sort(), ["pageVersion", "timestamp", "token", "value"]);
  }

  const extra = {
    token: store.records[0]?.token ?? "",
    value: "NY",
    timestamp: NOW.toISOString(),
    pageVersion: PAGE_VERSION,
    ip: "203.0.113.9",
    email: "person@example.com",
    name: "Pat",
  } as StateConfirmRecord;
  assert.equal(await store.save(extra), "used");
  assert.equal(store.records.length, 4);
  assert.equal(JSON.stringify(store.records).includes("203.0.113.9"), false);
  assert.equal(JSON.stringify(store.records).includes("person@example.com"), false);
});

test("flag off and a bad value and a closed datastore record nothing", async () => {
  const store = issuedStore();
  const token = generateTestToken();
  await store.issueTestToken(token);

  const disabled = await submitStateConfirmation({
    enabled: false,
    token,
    value: "NY",
    ip: "203.0.113.30",
    now: NOW,
    https: true,
    store,
    limiter: createRateLimiter(),
  });
  assert.equal(disabled.status, "disabled");
  assert.equal(store.records.length, 0);
  assert.equal(await store.lookup(token), "issued");

  const invalid = await submitStateConfirmation({
    enabled: true,
    token,
    value: "PR",
    ip: "203.0.113.31",
    now: NOW,
    https: true,
    store,
    limiter: createRateLimiter(),
  });
  assert.equal(invalid.status, "rejected");
  if (invalid.status === "rejected") assert.equal(invalid.message, COPY.invalidValue);
  assert.equal(store.records.length, 0);

  const closed = new UnavailableStateConfirmStore();
  const unavailable = await submitStateConfirmation({
    enabled: true,
    token,
    value: "NY",
    ip: "203.0.113.32",
    now: NOW,
    https: true,
    store: closed,
    limiter: createRateLimiter(),
  });
  assert.equal(unavailable.status, "rejected");
  if (unavailable.status === "rejected") assert.equal(unavailable.message, COPY.unavailable);
  assert.equal(await closed.issueTestToken(token), false);

  assert.equal(readFirestoreConfig({}), null);
  assert.equal(
    readFirestoreConfig({
      [ ["STATE", "CONFIRM", "FIREBASE", "PROJECT", "ID"].join("_") ]: "demo",
      [ ["STATE", "CONFIRM", "FIREBASE", "CLIENT", "EMAIL"].join("_") ]: "demo@demo.iam.gserviceaccount.com",
      [ ["STATE", "CONFIRM", "FIREBASE", "PRIVATE", "KEY"].join("_") ]: "not-a-real-key",
    }),
    null
  );
  const unconfigured = createStateConfirmStore({});
  assert.equal(await unconfigured.save({ token, value: "NY", timestamp: NOW.toISOString(), pageVersion: PAGE_VERSION }), "unavailable");
});

test("rate limit per address saves nothing once the limit is reached", async () => {
  const store = issuedStore();
  const limiter = createRateLimiter();
  const limits = { tokenLimit: 5, ipLimit: 2, windowMs: 60_000 };
  let saves = 0;
  const watching = {
    lookup: store.lookup.bind(store),
    issueTestToken: store.issueTestToken.bind(store),
    async save(record: StateConfirmRecord) {
      saves += 1;
      return store.save(record);
    },
  };

  for (let index = 0; index < 3; index += 1) {
    const token = generateTestToken();
    await store.issueTestToken(token);
    const result = await submitStateConfirmation({
      enabled: true,
      token,
      value: "WA",
      ip: "198.51.100.40",
      now: NOW,
      https: true,
      store: watching,
      limiter,
      limits,
    });
    if (index < 2) assert.equal(result.status, "saved");
    else {
      assert.equal(result.status, "rejected");
      if (result.status === "rejected") assert.equal(result.message, COPY.rateLimited);
    }
  }

  assert.equal(saves, 2);
  assert.equal(store.records.length, 2);
});

test("mint helper refuses to run without --test and writes nothing when the datastore is closed", async () => {
  assert.equal("error" in parseMintArgs([]), true);
  assert.equal("error" in parseMintArgs(["--count", "2"]), true);
  assert.deepEqual(parseMintArgs(["--test"]), { count: 1 });
  assert.deepEqual(parseMintArgs(["--test", "--count", "4"]), { count: 4 });
  assert.equal("error" in parseMintArgs(["--test", "--count", "21"]), true);

  const closed = new UnavailableStateConfirmStore();
  const failed = await mintTestTokens(closed, 2);
  assert.equal(failed.ok, false);
  if (!failed.ok) assert.equal(failed.tokens.length, 0);

  const store = issuedStore();
  const minted = await mintTestTokens(store, 2);
  assert.equal(minted.ok, true);
  if (minted.ok) {
    assert.equal(minted.tokens.length, 2);
    assert.equal(await store.lookup(minted.tokens[0] ?? ""), "issued");
    assert.equal(store.records.length, 0);
  }
});

test("confirm state path is recognized and stays out of the sitemap", () => {
  assert.equal(isStateConfirmPath("/confirm-state"), true);
  assert.equal(isStateConfirmPath("/confirm-state?token=abc"), true);
  assert.equal(isStateConfirmPath("/fr/confirm-state"), true);
  assert.equal(isStateConfirmPath("/donate"), false);

  const root = new URL("../../", import.meta.url);
  const sitemap = readFileSync(new URL("app/sitemap.ts", root), "utf8");
  const robots = readFileSync(new URL("app/robots.ts", root), "utf8");
  const navbar = readFileSync(new URL("app/components/CommonCom/Navbar.tsx", root), "utf8");
  assert.equal(sitemap.includes('"/confirm-state"'), false);
  assert.equal(robots.includes("'/confirm-state'"), true);
  assert.equal(navbar.includes("confirm-state"), false);
});
