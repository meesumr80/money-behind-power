// npm run publish -- 001               push this video to the public repo and render it on GitHub
// npm run publish -- 001 --seconds=20  same, but only render the first 20 seconds
// npm run publish -- 001 --push-only   push without rendering
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { args, die, readJson, ROOT, videoDir } from "./lib/util.mjs";

const { pos, flags } = args();
const { id, dir } = videoDir(pos[0]);
const run = (cmd, a) => execFileSync(cmd, a, { cwd: ROOT, stdio: "inherit" });
const read = (cmd, a) => execFileSync(cmd, a, { cwd: ROOT, encoding: "utf8" }).trim();

// The repo is public, so a file in it is being republished. Stock-site and music licenses forbid that.
const assets = path.join(dir, "06-assets");
const credits = new Map(readJson(path.join(dir, "06-credits.json"), []).map((c) => [c.file, c.license]));
const blocked = (existsSync(assets) ? readdirSync(assets) : [])
  .filter((f) => !f.endsWith(".csv") && !/^(public domain|pd|cc0|cc by|own work|ai)/i.test(credits.get(f) ?? ""));
if (blocked.length) die(`Not free to republish in a public repo (or no license logged):\n  ${blocked.join("\n  ")}`);

const big = readdirSync(dir, { recursive: true }).filter((f) => statSync(path.join(dir, f)).size > 95e6);
if (big.length) die(`Too big for GitHub (100 MB limit):\n  ${big.join("\n  ")}`);

run(process.execPath, ["scripts/check.mjs", pos[0], "--render"]);
run("git", ["add", "-A"]);
if (read("git", ["status", "--porcelain"])) run("git", ["commit", "-q", "-m", `Update ${id}`]);
run("git", ["push", "-u", "origin", "HEAD"]);

if (!flags["push-only"]) {
  run("gh", ["workflow", "run", "render.yml", "-f", `video=${id}`, ...(flags.seconds ? ["-f", `seconds=${flags.seconds}`] : [])]);
  const url = read("gh", ["repo", "view", "--json", "url", "--jq", ".url"]);
  console.log(`✔ Rendering ${id}\n  Progress: ${url}/actions\n  Finished video: ${url}/releases (a draft only you can see)`);
}
