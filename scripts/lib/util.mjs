import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const PUBLIC = path.join(ROOT, "public");
export const VIDEOS = path.join(PUBLIC, "videos");

export const die = (msg) => {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
};

/** Accepts a full id ("001-spain-potosi") or just its number ("001"). */
export const videoDir = (arg) => {
  const all = readdirSync(VIDEOS).filter((d) => /^\d{3}-/.test(d));
  if (!arg) die(`Which video? One of: ${all.join(", ")}`);
  const hits = all.filter((d) => d === arg || d.startsWith(`${arg}-`));
  if (hits.length !== 1) die(`No single video matches "${arg}". Have: ${all.join(", ")}`);
  return { id: hits[0], dir: path.join(VIDEOS, hits[0]) };
};

export const readJson = (file, fallback) =>
  existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : fallback;
export const writeJson = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
export const readText = (file) => (existsSync(file) ? readFileSync(file, "utf8") : "");

export const ffmpeg = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
export const duration = (file) =>
  Number(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], {
      encoding: "utf8",
    }).trim(),
  );

export const countWords = (s) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’.,:%-]*/gu) ?? []).length;
export const round = (n) => Math.round(n * 1000) / 1000;

/** Splits argv into positionals and --flags ("--x" = true, "--x=1" = "1"). */
export const args = () => {
  const flags = {};
  const pos = [];
  for (const a of process.argv.slice(2)) {
    const m = a.match(/^--([^=]+)(?:=(.*))?$/s);
    if (m) flags[m[1]] = m[2] ?? true;
    else pos.push(a);
  }
  return { pos, flags };
};
