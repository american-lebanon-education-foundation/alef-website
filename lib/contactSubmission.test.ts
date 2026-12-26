import assert from "node:assert/strict";
import test from "node:test";
import { MemoryContactRateLimitStore, hashContactClientIp } from "./contactRateLimit";
import {
  CONTACT_SUCCESS_BODY,
  containsBlockedNameOrOrgLink,
  handleContactSubmission,
  type ContactNotifyPayload,
} from "./contactSubmission";

const NOW = 1_700_000_010_000;
const VALID_ELAPSED_MS = 5000;

function headers(ip = "203.0.113.10"): Headers {
  return new Headers({ "x-forwarded-for": `${ip}, 10.0.0.1` });
}

function validBody(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    name: "Ada Lovelace",
    email: "ada@example.com",
    organization: "Analytical Engine Society",
    subject: "general",
    message: "I would like to learn more about ALEF programs.",
    hpContactRef: "",
    formElapsedMs: VALID_ELAPSED_MS,
    ...overrides,
  };
}

async function submit(options: {
  body?: Record<string, unknown>;
  ip?: string;
  store?: MemoryContactRateLimitStore;
  env?: Record<string, string | undefined>;
  now?: number;
  verifyTurnstile?: (input: { secret: string; token: string; remoteip: string }) => Promise<boolean>;
}) {
  const sent: ContactNotifyPayload[] = [];
  const store = options.store ?? new MemoryContactRateLimitStore();
  const result = await handleContactSubmission({
    body: options.body ?? validBody(),
    headers: headers(options.ip),
    store,
    env: options.env ?? {},
    now: options.now ?? NOW,
    notify: async (payload) => {
      sent.push(payload);
    },
    verifyTurnstile: options.verifyTurnstile,
  });
  return { result, sent, store };
}

test("honeypot filled returns silent HTTP 200 and sends no notification", async () => {
  const { result, sent } = await submit({
    body: validBody({ hpContactRef: "https://spam.example" }),
  });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, CONTACT_SUCCESS_BODY);
  assert.equal(sent.length, 0);
});

test("missing formElapsedMs returns silent HTTP 200 and sends no notification", async () => {
  const body = validBody();
  delete body.formElapsedMs;
  const { result, sent } = await submit({ body });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, CONTACT_SUCCESS_BODY);
  assert.equal(sent.length, 0);
});

test("submission under 3 seconds returns silent HTTP 200 and sends no notification", async () => {
  const { result, sent } = await submit({
    body: validBody({ formElapsedMs: 2999 }),
  });
  assert.equal(result.status, 200);
  assert.equal(sent.length, 0);
});

test("valid formElapsedMs of at least 3 seconds is accepted", async () => {
  const { result, sent } = await submit({
    body: validBody({ formElapsedMs: 3000 }),
    ip: "203.0.113.30",
  });
  assert.equal(result.status, 200);
  assert.equal(sent.length, 1);
});

test("formElapsedMs over 24 hours returns silent HTTP 200 and sends no notification", async () => {
  const { result, sent } = await submit({
    body: validBody({ formElapsedMs: 86_400_001 }),
  });
  assert.equal(result.status, 200);
  assert.equal(sent.length, 0);
});

test("share.google in Full Name, Organization, or Message returns HTTP 400 and sends nothing", async () => {
  const cases = [
    validBody({ name: "https://share.google/abc123" }),
    validBody({ organization: "https://share.google/abc123" }),
    validBody({ message: "Please review https://share.google/abc123 thanks" }),
  ];
  for (const body of cases) {
    const { result, sent } = await submit({ body, ip: `203.0.113.${cases.indexOf(body) + 20}` });
    assert.equal(result.status, 400);
    assert.equal(typeof result.body.error, "string");
    assert.equal(sent.length, 0);
  }
});

test("legitimate organization names with dots are allowed", async () => {
  assert.equal(containsBlockedNameOrOrgLink("St. Jude Foundation"), false);
  assert.equal(containsBlockedNameOrOrgLink("ALEF Inc."), false);
  assert.equal(containsBlockedNameOrOrgLink("U.S. Chamber"), false);

  for (const organization of ["St. Jude Foundation", "ALEF Inc.", "U.S. Chamber"]) {
    const { result, sent } = await submit({
      body: validBody({ organization }),
      ip: `198.51.100.${organization.length}`,
    });
    assert.equal(result.status, 200);
    assert.equal(sent.length, 1);
    assert.equal(sent[0]?.organization, organization);
  }
});

test("invalid email or missing required fields return HTTP 400 and send nothing", async () => {
  const invalidEmail = await submit({
    body: validBody({ email: "not-an-email" }),
    ip: "198.51.100.10",
  });
  assert.equal(invalidEmail.result.status, 400);
  assert.equal(invalidEmail.sent.length, 0);

  const missingName = await submit({
    body: validBody({ name: "   " }),
    ip: "198.51.100.11",
  });
  assert.equal(missingName.result.status, 400);
  assert.equal(missingName.sent.length, 0);

  const missingMessage = await submit({
    body: validBody({ message: "" }),
    ip: "198.51.100.12",
  });
  assert.equal(missingMessage.result.status, 400);
  assert.equal(missingMessage.sent.length, 0);
});

test("sixth request in 15 minutes returns HTTP 429 and sends nothing", async () => {
  const store = new MemoryContactRateLimitStore();
  const ip = "203.0.113.77";
  for (let i = 0; i < 5; i += 1) {
    const allowed = await submit({
      store,
      ip,
      now: NOW + i * 1000,
      body: validBody({ formElapsedMs: 5000 }),
    });
    assert.equal(allowed.result.status, 200);
    assert.equal(allowed.sent.length, 1);
  }

  const blocked = await submit({
    store,
    ip,
    now: NOW + 6000,
    body: validBody({ formElapsedMs: 5000 }),
  });
  assert.equal(blocked.result.status, 429);
  assert.equal(blocked.sent.length, 0);
  assert.equal(typeof blocked.result.body.error, "string");
  assert.ok(blocked.result.headers?.["Retry-After"]);
  assert.equal(store.snapshot(hashContactClientIp(ip))?.timestamps.length, 5);
});

test("Turnstile enabled rejects missing or invalid tokens", async () => {
  const env = { TURNSTILE_SECRET_KEY: "secret" };
  const missing = await submit({
    env,
    ip: "203.0.113.80",
    verifyTurnstile: async () => true,
  });
  assert.equal(missing.result.status, 400);
  assert.equal(missing.sent.length, 0);

  const invalid = await submit({
    env,
    ip: "203.0.113.81",
    body: validBody({ turnstileToken: "bad-token" }),
    verifyTurnstile: async () => false,
  });
  assert.equal(invalid.result.status, 400);
  assert.equal(invalid.sent.length, 0);
});

test("Turnstile enabled accepts a valid token", async () => {
  const seen: Array<{ secret: string; token: string; remoteip: string }> = [];
  const { result, sent } = await submit({
    env: { TURNSTILE_SECRET_KEY: "secret" },
    ip: "203.0.113.82",
    body: validBody({ turnstileToken: "good-token" }),
    verifyTurnstile: async (input) => {
      seen.push(input);
      return true;
    },
  });
  assert.equal(result.status, 200);
  assert.equal(sent.length, 1);
  assert.deepEqual(seen, [{ secret: "secret", token: "good-token", remoteip: "203.0.113.82" }]);
});

test("Turnstile disabled lets a valid submission send the internal notification only", async () => {
  const { result, sent } = await submit({
    env: {},
    ip: "203.0.113.83",
  });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, CONTACT_SUCCESS_BODY);
  assert.equal(sent.length, 1);
  assert.equal(sent[0]?.email, "ada@example.com");
  assert.equal(sent[0]?.name, "Ada Lovelace");
});

test("bare domains in organization are rejected while a single message URL is allowed", async () => {
  const blocked = await submit({
    body: validBody({ organization: "foo.ru" }),
    ip: "203.0.113.84",
  });
  assert.equal(blocked.result.status, 400);
  assert.equal(blocked.sent.length, 0);

  const allowed = await submit({
    body: validBody({ message: "Our program page is https://www.usalef.org/contact for details." }),
    ip: "203.0.113.85",
  });
  assert.equal(allowed.result.status, 200);
  assert.equal(allowed.sent.length, 1);
});

test("messages with two URLs or a bare URL are rejected", async () => {
  const two = await submit({
    body: validBody({ message: "See https://example.com and https://example.org" }),
    ip: "203.0.113.86",
  });
  assert.equal(two.result.status, 400);
  assert.equal(two.sent.length, 0);

  const bare = await submit({
    body: validBody({ message: "https://example.com/path" }),
    ip: "203.0.113.87",
  });
  assert.equal(bare.result.status, 400);
  assert.equal(bare.sent.length, 0);
});
