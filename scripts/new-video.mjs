// npm run new -- 002 dutch-golden-age "The Swamp That Became the Richest Nation"
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { args, die, ROOT, VIDEOS } from "./lib/util.mjs";

const { pos } = args();
const [num, slug, title = "Working title"] = pos;
if (!/^\d{3}$/.test(num ?? "") || !/^[a-z0-9-]+$/.test(slug ?? ""))
  die('Usage: npm run new -- 002 short-slug "Working title"');
const id = `${num}-${slug}`;
const dir = path.join(VIDEOS, id);
if (readdirSync(VIDEOS).some((d) => d.startsWith(`${num}-`)) || existsSync(dir)) die(`Video ${num} already exists.`);

cpSync(path.join(ROOT, "templates/video"), dir, { recursive: true });
for (const d of ["02-thumbnails", "05-audio/chapters", "06-assets"]) mkdirSync(path.join(dir, d), { recursive: true });
for (const f of readdirSync(dir).filter((f) => f.endsWith(".md"))) {
  const p = path.join(dir, f);
  writeFileSync(p, readFileSync(p, "utf8").replaceAll("{{NUM}}", num).replaceAll("{{TITLE}}", title));
}
console.log(`✔ Created public/videos/${id}. Start with 01-titles.md.`);
