// npm run sfx : downloads every sound in public/shared/sfx/library.json that isn't on disk yet, trimmed and at one loudness.
// Add a sound: find it on https://bigsoundbank.com, put its number in library.json as "id", run this.
// All BigSoundBank sounds used here are CC0: free for commercial use, no credit needed, not in YouTube's Content ID.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { die, PUBLIC, readJson } from "./lib/util.mjs";

const DIR = path.join(PUBLIC, "shared/sfx");
const { sounds } = readJson(path.join(DIR, "library.json"), null) ?? die("public/shared/sfx/library.json is missing.");
const tmp = mkdtempSync(path.join(tmpdir(), "sfx-"));
const ffmpeg = (...a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);

for (const [name, s] of Object.entries(sounds)) {
  const out = path.join(DIR, `${name}.mp3`);
  if (existsSync(out)) continue;
  let input = ["-f", "lavfi", "-i", s.synth];
  if (s.id) {
    const r = await fetch(`https://bigsoundbank.com/UPLOAD/mp3/${s.id}.mp3`, { headers: { "User-Agent": "documentary-asset-tool/1.0" } });
    if (!r.ok || !/audio|octet/.test(r.headers.get("content-type") ?? "")) die(`${name}: BigSoundBank answered ${r.status} for sound ${s.id}`);
    const raw = path.join(tmp, `${s.id}.mp3`);
    writeFileSync(raw, Buffer.from(await r.arrayBuffer()));
    input = ["-ss", String(s.from ?? 0), "-i", raw];
    await new Promise((ok) => setTimeout(ok, 1200));
  }
  const loop = s.kind === "background";
  const filters = [
    s.id && !loop ? "silenceremove=start_periods=1:start_threshold=-42dB" : null, // starts right on its cue
    s.filter,
    `atrim=0:${s.seconds}`,
    `loudnorm=I=${loop ? -26 : -20}:TP=-3`,
    "aresample=48000",
    loop ? null : `areverse,afade=d=${Math.min(0.5, s.seconds * 0.25)},areverse`,
  ].filter(Boolean);
  ffmpeg(...input, "-t", String(s.seconds + 8), "-af", filters.join(","), "-ac", "2", "-b:a", "128k", out);
  console.log(`✔ ${name}.mp3 (${Math.round(statSync(out).size / 1024)} KB)`);
}
console.log(`✔ ${Object.keys(sounds).length} sounds ready in public/shared/sfx`);
