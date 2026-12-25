import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_SITE_URL,
  absoluteSiteUrl,
  isAllowedSiteOrigin,
  resolveSafeSiteBaseUrl,
} from "./siteUrl";

test("defaults to the public ALEF origin when Origin is omitted", () => {
  assert.equal(resolveSafeSiteBaseUrl({ origin: null, env: {} }), DEFAULT_SITE_URL);
  assert.equal(absoluteSiteUrl("/profile", { origin: null, env: {} }), `${DEFAULT_SITE_URL}/profile`);
  assert.equal(absoluteSiteUrl("/donate", { origin: undefined, env: {} }).startsWith("https://"), true);
});

test("uses a configured NEXT_PUBLIC_SITE_URL when Origin is omitted", () => {
  assert.equal(
    resolveSafeSiteBaseUrl({
      origin: null,
      env: { NEXT_PUBLIC_SITE_URL: "https://www.usalef.org/" },
    }),
    "https://www.usalef.org",
  );
});

test("accepts allowlisted ALEF origins and rejects untrusted Origin values", () => {
  assert.equal(
    resolveSafeSiteBaseUrl({ origin: "https://usalef.org", env: { NODE_ENV: "production" } }),
    "https://usalef.org",
  );
  assert.equal(
    resolveSafeSiteBaseUrl({ origin: "https://evil.example", env: { NODE_ENV: "production" } }),
    DEFAULT_SITE_URL,
  );
  assert.equal(isAllowedSiteOrigin("https://www.usalef.org", { NODE_ENV: "production" }), true);
});

test("allows localhost in development and a verified Vercel preview origin", () => {
  assert.equal(
    resolveSafeSiteBaseUrl({
      origin: "http://localhost:3000",
      env: { NODE_ENV: "development" },
    }),
    "http://localhost:3000",
  );
  assert.equal(
    resolveSafeSiteBaseUrl({
      origin: "http://localhost:3000",
      env: { NODE_ENV: "production" },
    }),
    DEFAULT_SITE_URL,
  );
  assert.equal(
    resolveSafeSiteBaseUrl({
      origin: "https://alef-website-git-preview.vercel.app",
      env: {
        NODE_ENV: "production",
        VERCEL_URL: "alef-website-git-preview.vercel.app",
      },
    }),
    "https://alef-website-git-preview.vercel.app",
  );
});
