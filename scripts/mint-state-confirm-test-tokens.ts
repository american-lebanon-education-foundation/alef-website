// Writes test tokens only. Refuses to run without --test.
// Does not call any CRM. If the datastore env vars are missing, it writes nothing.

import { mintTestTokens, parseMintArgs } from "../lib/stateConfirm/mint";
import { createStateConfirmStore } from "../lib/stateConfirm/store";

async function main(): Promise<void> {
  const parsed = parseMintArgs(process.argv.slice(2));
  if ("error" in parsed) {
    console.error(parsed.error);
    process.exit(1);
  }

  const store = createStateConfirmStore();
  const result = await mintTestTokens(store, parsed.count);
  if (!result.ok) {
    console.error(result.error);
    if (result.tokens.length === 0) {
      console.error("No token was written.");
    }
    process.exit(1);
  }

  for (const token of result.tokens) {
    console.log(token);
  }
}

main().catch(() => {
  console.error("Could not mint test tokens.");
  process.exit(1);
});
