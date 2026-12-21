// npm run sync -- 001
// Script + audio -> manifest.json (the edit), captions.json (burned in), captions.srt (for YouTube).
// Without narration it estimates timings from word count, so an edit can be previewed before the voice exists.
import { parseSrt } from "@remotion/captions";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { align } from "./lib/align.mjs";
import { parseScript } from "./lib/script.mjs";
import { soundtrack } from "./lib/sfx.mjs";
import { args, countWords, die, duration, PUBLIC, readJson, readText, round, videoDir, writeJson } from "./lib/util.mjs";

const WPM = 150;
const TITLE_SECONDS = 2.5;
const SKIT_LEAD = 0.5;
const SKIT_GAP = 0.25;
const SKIT_TAIL = 0.9; // let the punchline land

const { pos } = args();
const { id, dir } = videoDir(pos[0]);
const { scenes, errors } = parseScript(readText(path.join(dir, "04-script.md")));
if (errors.length) die(`04-script.md:\n  ${errors.join("\n  ")}`);
if (!scenes.length) die("04-script.md has no scenes yet.");
const has = (f) => existsSync(path.join(dir, f));

// 1. Every narration word, in order.
const words = scenes.flatMap((s, si) => s.narration.split(/\s+/).filter(Boolean).map((t) => ({ t, si })));

// 2. When each word is spoken, in narration.wav time.
const WAV = "05-audio/narration.wav";
const loadHeard = () => {
  const json = readJson(path.join(dir, "05-audio/narration.words.json"), null);
  if (json) return json;
  if (!has("05-audio/narration.srt")) return null;
  const { captions } = parseSrt({ input: readText(path.join(dir, "05-audio/narration.srt")) });
  return captions.flatMap((c) => {
    const w = c.text.split(/\s+/).filter(Boolean);
    const total = w.join("").length || 1;
    let t = c.startMs / 1000;
    return w.map((x) => {
      const s = t;
      t += ((c.endMs - c.startMs) / 1000) * (x.length / total);
      return { t: x, s, e: t };
    });
  });
};
const heard = has(WAV) ? loadHeard() : null;
if (has(WAV) && !heard) console.warn("! narration.wav has no transcript yet (npm run transcribe). Estimating timings.");
const draft = !heard;
let wavEnd = 0;
let matched = 1;
if (heard) {
  wavEnd = duration(path.join(dir, WAV));
  const r = align(words.map((w) => w.t), heard);
  matched = r.matched;
  words.forEach((w, i) => Object.assign(w, r.times[i]));
} else {
  const per = 60 / WPM;
  let t = 0;
  for (const w of words) {
    w.s = t;
    t += per * (/[.!?]["”]?$/.test(w.t) ? 1.5 : 0.95);
    w.e = t;
  }
  wavEnd = t;
}

// 3. Lay scenes on the timeline. Narration pauses for skits, title cards and silent shots.
const spoken = scenes.map((_, si) => words.filter((w) => w.si === si));
const firstAfter = (si) => words.find((w) => w.si > si);
const segments = [];
const out = [];
const srtCues = [];
const missing = [];
let now = 0; // timeline
let src = 0; // narration.wav

scenes.forEach((s, si) => {
  const start = now;
  const props = JSON.parse(JSON.stringify(s.props));

  if (s.type === "skit") {
    let t = SKIT_LEAD;
    props.lines = s.lines.map((l) => {
      const ok = has(l.audio);
      if (!ok) missing.push(l.audio);
      const len = ok ? duration(path.join(dir, l.audio)) : Math.max(1, (countWords(l.text) * 60) / WPM);
      const line = { ...l, ...(ok ? {} : { missing: true }), start: round(t), end: round(t + len) };
      srtCues.push({ start: start + t, end: start + t + len, text: l.text });
      t += len + SKIT_GAP;
      return line;
    });
    now += t - SKIT_GAP + SKIT_TAIL;
  } else if (!spoken[si].length) {
    now += s.seconds ?? TITLE_SECONDS;
  } else {
    // Cut halfway through the pause before the next scene's first word.
    const next = firstAfter(si);
    const lastWord = spoken[si].at(-1);
    const cut = next ? Math.max(src, (lastWord.e + next.s) / 2) : Math.max(src, wavEnd);
    const shift = now - src;
    for (const w of spoken[si]) Object.assign(w, { at: w.s + shift, to: w.e + shift });
    const seg = segments.at(-1);
    if (seg && Math.abs(seg.at + (seg.to - seg.from) - now) < 1e-6) seg.to = cut;
    else segments.push({ at: now, from: src, to: cut });
    now += cut - src;
    src = cut;
  }

  // A note appears when the narrator says its first long word; otherwise shortly after the cut.
  if (props.note) {
    const plain = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
    const key = props.note.split(/\s+/).map(plain).find((w) => w.length > 3);
    const hit = spoken[si].find((w) => plain(w.t) === key);
    if (hit) props.noteAt = round(Math.max(0.2, hit.at - start - 0.15));
  }
  if (s.type === "image" || s.type === "video") {
    if (!has(props.src)) {
      props.missing = true;
      missing.push(props.src);
    }
  }
  if (s.type === "chart") {
    const rows = readText(path.join(dir, props.data))
      .split(/\r?\n/)
      .filter((l) => l.trim() && !l.startsWith("#"))
      .slice(1)
      .map((l) => {
        const [x, y] = l.split(",").map((c) => c.trim());
        if (y === undefined || y === "" || Number.isNaN(Number(y))) die(`${props.data}: bad row "${l}" (expected x,value)`);
        return { x, y: Number(y) };
      });
    props.rows = rows;
    if (!rows.length) {
      props.missing = true;
      missing.push(props.data);
    }
  }
  out.push({ id: s.id, type: s.type, start: round(start), end: round(now), chapter: s.chapter, props });
});

// 4. Captions: 2-5 words per page, breaking on punctuation, pauses and scene cuts.
const pages = [];
let page = [];
const flush = () => {
  if (page.length) pages.push(page);
  page = [];
};
words.forEach((w, i) => {
  const p = words[i - 1];
  if (p && (p.si !== w.si || w.at - p.to > 0.5)) flush();
  page.push(w);
  const chars = page.reduce((n, x) => n + x.t.length + 1, 0);
  if (page.length >= 5 || chars > 30 || /[.!?:;]["”]?$/.test(w.t) || (page.length >= 3 && /,$/.test(w.t))) flush();
});
flush();
const captions = pages.map((p, i) => {
  const next = pages[i + 1]?.[0].at ?? Infinity;
  const sceneEnd = out[p[0].si].end;
  return {
    start: round(p[0].at),
    end: round(Math.min(next, sceneEnd, p.at(-1).to + 0.4)),
    words: p.map((w) => ({ t: w.t, s: round(w.at), e: round(w.to) })),
  };
});

// 5. YouTube SRT: longer cues, includes the skit lines, in FINAL video time.
let cue = [];
const flushCue = () => {
  if (cue.length) srtCues.push({ start: cue[0].at, end: cue.at(-1).to, text: cue.map((w) => w.t).join(" ") });
  cue = [];
};
words.forEach((w, i) => {
  const p = words[i - 1];
  if (p && (p.si !== w.si || w.at - p.to > 0.8)) flushCue();
  cue.push(w);
  if (/[.!?]["”]?$/.test(w.t) || cue.reduce((n, x) => n + x.t.length + 1, 0) > 80) flushCue();
});
flushCue();
srtCues.sort((a, b) => a.start - b.start);
const stamp = (t) => {
  const ms = Math.round(t * 1000);
  const p = (n, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const srt = srtCues.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}\n`).join("\n");

// 6. Write. Hand edits survive in "music" and "overrides" ({ "S03": { "motion": "still" } }).
const file = path.join(dir, "manifest.json");
const old = readJson(file, {});
const overrides = old.overrides ?? {};
for (const s of out) if (overrides[s.id]) Object.assign(s.props, overrides[s.id]);
const music = old.music ?? [];
for (const m of music) if (!existsSync(path.join(PUBLIC, m.file))) die(`Music file not found: public/${m.file}`);

let sfx = [];
try {
  sfx = soundtrack(out, scenes.map((s) => s.sfx), readJson(path.join(PUBLIC, "shared/sfx/library.json")).sounds);
} catch (e) {
  die(e.message);
}
for (const { name } of sfx) if (!existsSync(path.join(PUBLIC, `shared/sfx/${name}.mp3`))) die(`Sound ${name}.mp3 is missing. Run: npm run sfx`);

mkdirSync(path.join(dir, "05-audio"), { recursive: true });
writeJson(file, {
  _note: "Generated by `npm run sync`. Edit 04-script.md instead; only music, overrides and burnCaptions are kept.",
  id,
  fps: old.fps ?? 30,
  width: old.width ?? 1920,
  height: old.height ?? 1080,
  draft,
  burnCaptions: old.burnCaptions ?? false,
  narration: draft ? null : WAV,
  narrationSegments: segments.map((s) => ({ at: round(s.at), from: round(s.from), to: round(s.to) })),
  music,
  sfx,
  overrides,
  scenes: out,
});
writeJson(path.join(dir, "05-audio/captions.json"), captions);
writeFileSync(path.join(dir, "05-audio/captions.srt"), srt);

const mmss = `${Math.floor(now / 60)}:${String(Math.floor(now % 60)).padStart(2, "0")}`;
console.log(`✔ ${id}: ${scenes.length} scenes, ${mmss}${draft ? " (DRAFT: estimated timings, silent narration)" : ""}`);
if (!draft) {
  console.log(`  ${(matched * 100).toFixed(1)}% of script words matched to the recording`);
  if (matched < 0.9) console.warn("! Under 90%: the recording and 04-script.md probably differ. Check before editing.");
}
if (missing.length) console.log(`  ${missing.length} missing file(s):\n    ${missing.join("\n    ")}`);
