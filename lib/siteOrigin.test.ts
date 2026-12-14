import assert from "node:assert/strict";
import test from "node:test";
import { CANONICAL_SITE_ORIGIN, resolveSiteOrigin } from "./siteOrigin";

test("allows usalef.org origins and the configured site url", () => {
  const env = { siteUrl: "https://www.usalef.org/", vercelHosts: [] };
  assert.equal(resolveSiteOrigin("https://usalef.org", env), "https://usalef.org");
  assert.equal(resolveSiteOrigin("https://www.usalef.org", env), "https://www.usalef.org");
  assert.equal(resolveSiteOrigin("https://www.usalef.org/donate", env), "https://www.usalef.org");
});

test("allows only the configured Vercel preview host", () => {
  const env = { siteUrl: "https://www.usalef.org", vercelHosts: ["alef-preview.vercel.app"] };
  assert.equal(
    resolveSiteOrigin("https://alef-preview.vercel.app", env),
    "https://alef-preview.vercel.app",
  );
  assert.equal(resolveSiteOrigin("https://evil.vercel.app", env), "https://www.usalef.org");
});

test("falls back when the request origin is not allowed", () => {
  assert.equal(
    resolveSiteOrigin("https://evil.example", { siteUrl: "https://www.usalef.org", vercelHosts: [] }),
    "https://www.usalef.org",
  );
  assert.equal(
    resolveSiteOrigin("http://usalef.org", { siteUrl: null, vercelHosts: [] }),
    CANONICAL_SITE_ORIGIN,
  );
  assert.equal(
    resolveSiteOrigin(null, { siteUrl: "  ", vercelHosts: [] }),
    CANONICAL_SITE_ORIGIN,
  );
});
