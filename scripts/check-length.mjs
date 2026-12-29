import { readFileSync, readdirSync } from "node:fs";
import { resolve, relative } from "node:path";
import { root } from "./shared.mjs";

const maxLines = 200;
const web = resolve(root, "apps/web");
const paths = [
  "src",
  "shared",
  "tests",
  "worker",
  "worker-tests",
  "migrations",
].flatMap((folder) =>
  readdirSync(resolve(web, folder), { recursive: true })
    .filter((file) => /\.(?:[jt]sx?|css|mjs|sql)$/.test(file))
    .map((file) => resolve(web, folder, file)),
);
const sizes = paths
  .map((file) => ({
    file: relative(web, file),
    lines: readFileSync(file, "utf8").trimEnd().split("\n").length,
  }))
  .sort((a, b) => b.lines - a.lines);
const violations = sizes.filter(({ lines }) => lines > maxLines);
for (const { file, lines } of violations)
  console.error(file, lines, "lines. Split by responsibility.");
if (violations.length) process.exitCode = 1;
console.log(
  paths.length,
  "files checked. Longest:",
  sizes[0].file,
  sizes[0].lines,
  "/ " + maxLines,
);
