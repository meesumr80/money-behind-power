// npm run thumbs -- 001 : renders 02-thumbnails/thumb-*.png plus a 160px contact sheet on black
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { args, die, ffmpeg, readJson, ROOT, videoDir } from "./lib/util.mjs";

const { pos } = args();
const { id, dir } = videoDir(pos[0]);
const specs = readJson(path.join(dir, "02-thumbnails/thumbs.json"), []);
if (!specs.length) die("02-thumbnails/thumbs.json has no thumbnails.");
const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src/index.ts") });
const files = [];
for (const s of specs) {
  const composition = await selectComposition({ serveUrl, id: `Thumb-${id.slice(0, 3)}-${s.key}` });
  const output = path.join(dir, `02-thumbnails/thumb-${s.key}.png`);
  await renderStill({ serveUrl, composition, output });
  files.push(output);
  console.log(`✔ thumb-${s.key}.png`);
}
const cells = files.map((_, i) => `[${i}:v]scale=160:90:flags=lanczos,pad=200:130:20:20:black[v${i}]`).join(";");
const stack = files.length > 1 ? `;${files.map((_, i) => `[v${i}]`).join("")}hstack=inputs=${files.length}` : ";[v0]null";
ffmpeg([...files.flatMap((f) => ["-i", f]), "-filter_complex", cells + stack, "-frames:v", "1", path.join(dir, "02-thumbnails/test-160px.png")]);
console.log("✔ test-160px.png: can you read every one at this size?");
