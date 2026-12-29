import { runWrangler } from "./wrangler.mjs";
await runWrangler(["d1", "migrations", "apply", "DB", "--remote"]);
