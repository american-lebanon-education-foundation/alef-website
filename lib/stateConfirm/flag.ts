import type { EnvSource } from "./env";

export const STATE_CONFIRM_FLAG = ["STATE", "CONFIRM", "PAGE", "ENABLED"].join("_");

// Anything other than the exact string true is off, including an empty or missing value.
export function isStateConfirmPageEnabled(env: EnvSource = process.env): boolean {
  return env[STATE_CONFIRM_FLAG] === "true";
}
