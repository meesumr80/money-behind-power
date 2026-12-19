// npm run check -- 001            exit checks from the pipeline that a machine can judge
// npm run check -- 001 --render   only what would break or spoil a render (used on GitHub Actions)
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { parseScript } from "./lib/script.mjs";
import { args, countWords, PUBLIC, readJson, readText, videoDir } from "./lib/util.mjs";

const { pos, flags } = args();
const { id, dir } = videoDir(pos[0]);
const at = (f) => path.join(dir, f);
let failed = 0;
const ok = (pass, msg, detail) => {
  if (!pass) failed++;
  console.log(`  ${pass ? "✔" : "✖"} ${msg}${!pass && detail ? `\n      ${[detail].flat().slice(0, 8).join("\n      ")}` : ""}`);
};
const head = (s) => console.log(`\n${s}`);
const m = readJson(at("manifest.json"), null);
const script = readText(at("04-script.md"));
const { chapters, scenes, errors } = parseScript(script);
const credits = readJson(at("06-credits.json"), []);

if (!flags.render) {
  head("1 Titles");
  const titles = [...readText(at("01-titles.md")).matchAll(/^\|\s*\d+\s*\|\s*([^|]+?)\s*\|/gm)].map((x) => x[1]).filter((t) => !/^\[/.test(t));
  ok(titles.length >= 4, `4 titles (have ${titles.length})`);
  ok(titles.every((t) => [...t].length <= 60), "all titles 60 characters or less", titles.filter((t) => [...t].length > 60));

  head("2 Thumbnails");
  const pngs = existsSync(at("02-thumbnails")) ? readdirSync(at("02-thumbnails")).filter((f) => /^thumb-.*\.png$/.test(f)) : [];
  ok(pngs.length >= 4, `4 rendered thumbnails (have ${pngs.length})`);
  ok(pngs.every((f) => statSync(at(`02-thumbnails/${f}`)).size < 2e6), "each under 2 MB");

  head("3 Research");
  const rows = [...readText(at("03-research.md")).matchAll(/^\|\s*(F\d+)\s*\|(.*)\|\s*$/gm)].map((r) => [r[1], ...r[2].split("|").map((c) => c.trim())]);
  const open = rows.filter((r) => !r[2] || !/^https?:/.test(r[3] ?? "") || /verify/i.test(r[4] ?? ""));
  ok(rows.length > 0 && !open.length, `every fact has a source and link (${rows.length - open.length}/${rows.length})`, open.map((r) => `${r[0]}: ${r[1]}`));

  head("4 Script");
  ok(!errors.length, "markup is valid", errors);
  const total = countWords([...scenes.map((s) => s.narration), ...scenes.flatMap((s) => s.lines.map((l) => l.text))].join(" "));
  ok(total >= 3000 && total <= 3800, `3,000-3,800 words (have ${total.toLocaleString("en-US")})`);
  const long = scenes.flatMap((s) => s.narration.split(/(?<=[.!?])\s+/).filter((x) => countWords(x) > 25).map((x) => `${s.id}: ${x.slice(0, 80)}…`));
  ok(!long.length, "sentences under 25 words", long);
  ok(!/\(verify/i.test(script), "no (verify) notes left");
  const body = chapters.filter((c) => /^CH/i.test(c.key));
  const without = (types) => body.filter((c) => !scenes.some((s) => s.chapter === c.key && types.includes(s.type))).map((c) => c.key);
  ok(body.length >= 5 && body.length <= 7, `5-7 chapters (have ${body.length})`);
  const maps = scenes.filter((s) => ["map", "moneyflow"].includes(s.type));
  ok(maps.length <= scenes.length * 0.15, `maps are at most 15% of scenes (${maps.length} of ${scenes.length})`, "Use ACT, VID or IMG unless the place or route is the point");
  ok(!without(["act"]).length, "people acting in every chapter", without(["act"]));
  ok(!without(["skit"]).length, "a skit in every chapter", without(["skit"]));
}

head("Edit");
if (!m) ok(false, "manifest.json exists", `npm run sync -- ${pos[0]}`);
else {
  ok(!m.draft, "timed to the real narration (not a draft)");
  ok(JSON.stringify(m.scenes.map((s) => s.id)) === JSON.stringify(scenes.map((s) => s.id)), "manifest matches the script", `npm run sync -- ${pos[0]}`);
  const files = [
    ...(m.narration ? [at(m.narration)] : []),
    ...m.music.map((x) => path.join(PUBLIC, x.file)),
    ...m.scenes.flatMap((s) =>
      s.type === "skit" ? s.props.lines.map((l) => at(l.audio)) : ["image", "video"].includes(s.type) ? [at(s.props.src)] : [],
    ),
  ];
  const gone = files.filter((f) => !existsSync(f)).map((f) => path.relative(PUBLIC, f));
  ok(!gone.length, `all ${files.length} media files present`, gone);
  const stale = m.scenes.filter((s) => s.props.missing || s.props.lines?.some((l) => l.missing)).map((s) => s.id);
  ok(!stale.length, "no placeholder scenes", stale.length ? [stale.join(", "), `Files added since? npm run sync -- ${pos[0]}`] : []);
  if (!flags.render) {
    const slow = m.scenes.filter((s) => s.type !== "skit" && s.end - s.start > 12).map((s) => `${s.id}: ${(s.end - s.start).toFixed(1)}s`);
    ok(!slow.length, "visual changes every 5-10 s (none over 12 s)", slow);
  }
}

head("Credits");
const used = scenes.filter((s) => ["image", "video"].includes(s.type)).map((s) => path.basename(s.props.src));
const logged = new Map(credits.map((c) => [c.file, c]));
const bad = used.filter((f) => !logged.get(f)?.license || /unknown/i.test(logged.get(f).license));
ok(!bad.length, "every image and clip has a license entry", bad);

console.log(failed ? `\n✖ ${id}: ${failed} check(s) not passing yet` : `\n✔ ${id}: all checks pass`);
process.exit(failed ? 1 : 0);
