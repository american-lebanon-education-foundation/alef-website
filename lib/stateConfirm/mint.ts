import type { StateConfirmStore } from "./store";
import { generateTestToken } from "./tokens";

export function parseMintArgs(argv: string[]): { count: number } | { error: string } {
  if (!argv.includes("--test")) {
    return { error: "Refusing to mint. Pass --test. This script writes test tokens only." };
  }

  let count = 1;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--test") continue;
    if (arg === "--count") {
      const raw = argv[index + 1];
      if (!raw || !/^[1-9][0-9]*$/.test(raw)) {
        return { error: "Pass a count from 1 to 20." };
      }
      count = Number(raw);
      if (count > 20) return { error: "Pass a count from 1 to 20." };
      index += 1;
      continue;
    }
    return { error: "Unknown argument. Use --test and an optional --count." };
  }

  return { count };
}

export async function mintTestTokens(
  store: StateConfirmStore,
  count: number
): Promise<{ ok: true; tokens: string[] } | { ok: false; tokens: string[]; error: string }> {
  const tokens: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const token = generateTestToken();
    const stored = await store.issueTestToken(token);
    if (!stored) {
      return { ok: false, tokens, error: "Could not store a test token." };
    }
    tokens.push(token);
  }
  return { ok: true, tokens };
}
