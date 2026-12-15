import type { Metadata } from "next";

// Preview gate for diaspora profiles.
// Off unless NEXT_PUBLIC_DIASPORA_PROFILES is the string "true".
// Set it on a Vercel Preview environment, or on one git branch, and redeploy.
// Leave it unset in Production.
// Pages stay noindex until DIASPORA_PROFILES_INDEXABLE is turned on at launch.
export const DIASPORA_PROFILES_ENABLED =
  process.env.NEXT_PUBLIC_DIASPORA_PROFILES === "true";

// Stays false until launch. The preview flag can be on while search engines are still blocked.
export const DIASPORA_PROFILES_INDEXABLE: boolean = false;

export function diasporaRobots(): Metadata["robots"] {
  if (!DIASPORA_PROFILES_ENABLED || !DIASPORA_PROFILES_INDEXABLE) {
    return { index: false, follow: false };
  }
  return { index: true, follow: true };
}
