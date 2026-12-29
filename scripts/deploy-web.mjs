import { runWrangler } from "./wrangler.mjs";

const args = process.argv.slice(2);
if (args.some((arg) => arg !== "--dry-run"))
  throw new Error("Only --dry-run is supported.");
await runWrangler(["deploy", ...args]);
