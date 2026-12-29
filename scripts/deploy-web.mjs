import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { root, shared } from "./shared.mjs";

const args = process.argv.slice(2);
if (args.some((arg) => arg !== "--dry-run"))
  throw new Error("Only --dry-run is supported.");
const { loadCloudflare } = await import(
  pathToFileURL(resolve(shared, "scripts/lib/cloudflare.mjs"))
);
const { token, accountId } = await loadCloudflare();
if (accountId !== "00ceb2e69d4837453cace28999fa7560")
  throw new Error("Expected personal Cloudflare account.");

const env = Object.fromEntries(
  Object.entries(process.env).filter(
    ([name]) => !/^(CF_|CLOUDFLARE_|WRANGLER_)/.test(name),
  ),
);
Object.assign(env, {
  CLOUDFLARE_API_TOKEN: token,
  CLOUDFLARE_ACCOUNT_ID: accountId,
  CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: "false",
  WRANGLER_SEND_METRICS: "false",
});
const web = resolve(root, "apps/web");
const cli = resolve(web, "node_modules/wrangler/bin/wrangler.js");
const result = spawnSync(process.execPath, [cli, "deploy", ...args], {
  cwd: web,
  env,
  stdio: "inherit",
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
