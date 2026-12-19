// npm run narration -- 001          -> text files to paste into the voice tool (05-audio/text/)
// npm run narration -- 001 --join   -> joins 05-audio/chapters/*.wav|mp3 and normalizes everything to -16 LUFS
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseScript } from "./lib/script.mjs";
import { args, die, duration, ffmpeg, readJson, readText, PUBLIC, videoDir } from "./lib/util.mjs";

const { pos, flags } = args();
const { dir } = videoDir(pos[0]);
const audio = path.join(dir, "05-audio");
const { chapters, scenes, errors } = parseScript(readText(path.join(dir, "04-script.md")));
if (errors.length) die(`04-script.md:\n  ${errors.join("\n  ")}`);
const LOUD = "loudnorm=I=-16:TP=-1.5:LRA=11";

if (!flags.join) {
  const out = path.join(audio, "text");
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  mkdirSync(path.join(audio, "chapters"), { recursive: true });
  chapters.forEach((c, i) => {
    const text = scenes.filter((s) => s.chapter === c.key && s.narration).map((s) => s.narration).join("\n\n");
    if (!text) return;
    const name = `${String(i).padStart(2, "0")}-${c.key.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    writeFileSync(path.join(out, `${name}.txt`), `${text}\n`);
    console.log(`  text/${name}.txt  ->  save the voice as chapters/${name}.wav`);
  });
  const cast = readJson(path.join(PUBLIC, "shared/characters/characters.json"), {});
  const skits = scenes.flatMap((s) => s.lines).map((l) => `${l.audio}\t${cast[l.who]?.voice ?? "NO VOICE SET"}\t${l.text}`);
  if (skits.length) {
    writeFileSync(path.join(out, "skit-lines.tsv"), `file\tvoice\ttext\n${skits.join("\n")}\n`);
    console.log(`  text/skit-lines.tsv  (${skits.length} skit lines, with the file name to save each one as)`);
  }
} else {
  const src = path.join(audio, "chapters");
  const files = existsSync(src) ? readdirSync(src).filter((f) => /\.(wav|mp3|m4a|flac)$/i.test(f)).sort() : [];
  if (!files.length) die("No audio in 05-audio/chapters/. Run without --join first to get the text.");
  // Two steps (join, then normalize) so loudness is measured across the whole narration.
  const inputs = files.flatMap((f) => ["-i", path.join(src, f)]);
  const chain = files.map((_, i) => `[${i}:a]aresample=48000,aformat=channel_layouts=mono,apad=pad_dur=0.6[a${i}]`).join(";");
  const join = `${chain};${files.map((_, i) => `[a${i}]`).join("")}concat=n=${files.length}:v=0:a=1,${LOUD}[out]`;
  ffmpeg([...inputs, "-filter_complex", join, "-map", "[out]", "-ar", "48000", path.join(audio, "narration.wav")]);
  // A new recording makes the old transcript wrong.
  rmSync(path.join(audio, "narration.words.json"), { force: true });
  rmSync(path.join(audio, "narration.srt"), { force: true });

  for (const l of scenes.flatMap((s) => s.lines)) {
    const wav = path.join(dir, l.audio);
    const from = [wav, wav.replace(/\.wav$/, ".mp3")].find(existsSync);
    if (!from) {
      console.warn(`! missing ${l.audio}`);
      continue;
    }
    const tmp = wav.replace(/\.wav$/, ".tmp.wav");
    ffmpeg(["-i", from, "-af", LOUD, "-ar", "48000", "-ac", "1", tmp]);
    rmSync(from);
    renameSync(tmp, wav);
  }
  console.log(`✔ narration.wav: ${files.length} chapters, ${(duration(path.join(audio, "narration.wav")) / 60).toFixed(1)} min. Next: npm run transcribe -- ${pos[0]}`);
}
