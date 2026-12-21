// npm run package -- 001 : fills the generated parts of 10-packaging.md (chapters, sources, image credits)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseScript } from "./lib/script.mjs";
import { args, die, readJson, readText, videoDir } from "./lib/util.mjs";

const { pos } = args();
const { dir } = videoDir(pos[0]);
const m = readJson(path.join(dir, "manifest.json"), null) ?? die(`Run npm run sync -- ${pos[0]} first.`);
const file = path.join(dir, "10-packaging.md");
if (!existsSync(file)) die("10-packaging.md is missing.");

const { chapters } = parseScript(readText(path.join(dir, "04-script.md")));
const list = chapters
  .map((c) => ({ title: c.title, start: m.scenes.find((s) => s.chapter === c.key)?.start }))
  .filter((c) => c.start !== undefined);
const end = m.scenes.at(-1).end;
// YouTube needs 10 s or more per chapter: fold short ones into the chapter before.
const kept = list.filter((c, i) => i === 0 || (list[i + 1]?.start ?? end) - c.start >= 10);
const long = end >= 3600;
const mmss = (t) => {
  const p = (n) => String(Math.floor(n)).padStart(2, "0");
  return long ? `${Math.floor(t / 3600)}:${p((t / 60) % 60)}:${p(t % 60)}` : `${p(t / 60)}:${p(t % 60)}`;
};
const chaptersText = kept.map((c) => `${mmss(c.start)} ${c.title}`).join("\n");
if (kept.length < 3) console.warn("! YouTube needs at least 3 chapters.");
if (m.draft) console.warn("! Chapter times are estimates until the real narration is synced.");

const seen = new Set();
const found = [...readText(path.join(dir, "03-research.md")).matchAll(/^\|\s*F\d+\s*\|([^|]*)\|([^|]*)\|([^|]*)\|/gm)]
  .map((r) => ({ name: r[2].trim(), link: r[3].trim() }))
  .filter((s) => /^https?:/.test(s.link) && !seen.has(s.link) && seen.add(s.link));
// Wikipedia articles share one line of titles: thirty links would break the 5,000 character limit.
const wiki = found.filter((s) => s.name.startsWith("Wikipedia, "));
const sources = [
  ...found.filter((s) => !wiki.includes(s)).map((s) => `- ${s.name} — ${s.link}`),
  ...(wiki.length ? [`- Wikipedia articles: ${wiki.map((s) => s.name.slice(11)).join("; ")}`] : []),
].join("\n");

const credits = readJson(path.join(dir, "06-credits.json"), []);
const ai = credits.filter((c) => /^AI/i.test(c.license));
// Full credit with a link where the license asks for it; public-domain pictures share one short line.
const human = credits.filter((c) => !ai.includes(c));
const free = human.filter((c) => !c.attributionRequired);
const via = (c) => (/wikimedia/.test(c.source) ? "Wikimedia Commons" : new URL(c.source).host);
const artist = (c) => (c.attribution && !/unknown|anonymous/i.test(c.attribution) ? c.attribution.replace(/ \(.*$/, "") : null);
const images = [
  ...human.filter((c) => c.attributionRequired).map((c) => `- "${c.title}"${c.attribution ? ` by ${c.attribution}` : ""}, ${c.license}, via ${via(c)} ${c.source}`),
  ...(free.length ? [`- Public domain and CC0 pictures via ${[...new Set(free.map(via))].join(", ")}: ${[...new Set(free.map(artist).filter(Boolean))].join("; ")}`] : []),
].join("\n");

const blocks = {
  chapters: chaptersText,
  sources: sources || "(no sourced facts in 03-research.md yet)",
  credits: images || "(no images logged yet)",
  ai: ai.length ? "🤖 Some illustrations in this video were created with AI where no historical images exist." : "",
};
let text = readFileSync(file, "utf8");
for (const [k, v] of Object.entries(blocks)) {
  const re = new RegExp(`(<!-- auto:${k} -->)[\\s\\S]*?(<!-- /auto -->)`);
  if (!re.test(text)) die(`10-packaging.md has lost its <!-- auto:${k} --> block.`);
  text = text.replace(re, (_, a, b) => `${a}\n${v}${v ? "\n" : ""}${b}`);
}
writeFileSync(file, text);

const desc = text.match(/## Description\n([\s\S]*?)(?=\n## )/)?.[1].replace(/<!--.*?-->\n?/g, "").trim() ?? "";
writeFileSync(path.join(dir, "10-description.txt"), `${desc}\n`);
console.log(`✔ 10-packaging.md updated, 10-description.txt ready to paste (${desc.length}/5000 characters)`);
if (desc.length > 5000) console.warn("! Over YouTube's 5,000 character limit.");
if (/[<>]/.test(desc)) console.warn("! YouTube rejects < and > in descriptions.");
