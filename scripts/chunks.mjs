// Splits a composition into frame ranges for parallel rendering (GitHub Actions).
import { bundle } from "@remotion/bundler";
import { selectComposition } from "@remotion/renderer";

const [id, n = "8", only] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const { durationInFrames, fps } = await selectComposition({ serveUrl, id });
const total = only ? Math.min(durationInFrames, Math.round(Number(only) * fps)) : durationInFrames;
const size = Math.ceil(total / Math.max(1, Math.min(20, Number(n) || 8)));
const ranges = [];
for (let i = 0; i * size < total; i++) {
  ranges.push({ i: i + 1, from: i * size, to: Math.min(total, (i + 1) * size) - 1 });
}
process.stdout.write(JSON.stringify(ranges));
