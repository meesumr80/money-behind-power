// Find free media, download it named by scene, and log its license in 06-credits.json.
//   npm run stock -- search "potosi engraving"                       (Wikimedia Commons, no key)
//   npm run stock -- search "silver coins" --from=pexels --type=video
//   npm run stock -- add 001 S02 "commons:Some_file.jpg" --as=cerro-rico-1553
// Pexels/Pixabay need PEXELS_API_KEY / PIXABAY_API_KEY in .env
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { args, die, readJson, ROOT, videoDir, writeJson } from "./lib/util.mjs";

if (existsSync(path.join(ROOT, ".env"))) process.loadEnvFile(path.join(ROOT, ".env"));
const UA = { "User-Agent": "documentary-asset-tool/1.0 (node fetch)" };
const key = (name) => process.env[name] || die(`${name} is not set. Add it to .env (see .env.example).`);
const get = async (url, headers = {}) => {
  let r;
  for (let n = 1; !r; n++) {
    try {
      r = await fetch(url, { headers: { ...UA, ...headers } });
    } catch (e) {
      if (n === 4) die(`Can't reach ${new URL(url).host} (${e.cause?.code ?? e.message}). Check your connection.`);
      await new Promise((ok) => setTimeout(ok, n * 1000));
    }
  }
  if (!r.ok) die(`${new URL(url).host} answered ${r.status} ${r.statusText}`);
  return r;
};
const strip = (h = "") => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

// Each item: { ref, title, page, w, h, seconds?, license, attribution, required, download, ext }
// Commons is read through Wikipedia's API: same files, and it also works on networks that block commons.wikimedia.org.
const commons = {
  url: (q) =>
    `https://en.wikipedia.org/w/api.php?${new URLSearchParams({
      action: "query", format: "json", formatversion: "2", prop: "imageinfo",
      iiprop: "url|size|mime|extmetadata", iiurlwidth: "3840", ...q,
    })}`,
  item: (p) => {
    const i = p.imageinfo[0];
    const m = i.extmetadata ?? {};
    const license = strip(m.LicenseShortName?.value) || "UNKNOWN";
    // Huge scans come as a 3840px copy; TIFFs (which browsers cannot show) as a JPEG copy.
    const scaled = (i.width > 3840 || /\.tiff?$/i.test(p.title)) && i.thumburl;
    const url = scaled ? i.thumburl : i.url;
    return {
      ref: `commons:${p.title.replace(/^File:/, "").replace(/ /g, "_")}`, title: p.title.replace(/^File:/, "").replace(/\.\w+$/, ""), page: i.descriptionurl,
      w: i.width, h: i.height, license, attribution: strip(m.Artist?.value) || null,
      required: !/^(public domain|cc0|pd)/i.test(license), download: url,
      ext: path.extname(new URL(url).pathname).toLowerCase(),
    };
  },
  async search(q) {
    const r = await (await get(commons.url({ generator: "search", gsrnamespace: "6", gsrlimit: "20", gsrsearch: `filetype:bitmap ${q.normalize("NFC")}` }))).json();
    if (r.error) die(`Wikipedia: ${r.error.info}`);
    // "shared" = hosted on Commons. Wikipedia's own files are mostly non-free.
    return (r.query?.pages ?? []).filter((p) => p.imagerepository === "shared" && p.imageinfo).sort((a, b) => a.index - b.index).map(commons.item);
  },
  async byId(n) {
    const r = await (await get(commons.url({ titles: `File:${n}` }))).json();
    const p = r.query?.pages?.[0];
    return p?.imageinfo && p.imagerepository === "shared" ? commons.item(p) : die(`No Commons file ${n}`);
  },
};

const pexels = {
  auth: () => ({ Authorization: key("PEXELS_API_KEY") }),
  photo: (p) => ({
    ref: `pexels:photo-${p.id}`, title: p.alt || `Photo ${p.id}`, page: p.url, w: p.width, h: p.height,
    license: "Pexels License", attribution: p.photographer, required: false, download: p.src.original, ext: ".jpg",
  }),
  video: (v) => {
    const mp4 = v.video_files.filter((f) => f.file_type === "video/mp4").sort((a, b) => a.width - b.width);
    const f = mp4.find((x) => x.width >= 1920) ?? mp4.at(-1);
    return {
      ref: `pexels:video-${v.id}`, title: v.url.split("/").filter(Boolean).at(-1), page: v.url, w: f.width, h: f.height,
      seconds: v.duration, license: "Pexels License", attribution: v.user.name, required: false, download: f.link, ext: ".mp4",
    };
  },
  async search(q, type) {
    const p = new URLSearchParams({ query: q, per_page: "20", orientation: "landscape" });
    const base = type === "video" ? "https://api.pexels.com/videos/search" : "https://api.pexels.com/v1/search";
    const r = await (await get(`${base}?${p}`, pexels.auth())).json();
    return type === "video" ? r.videos.map(pexels.video) : r.photos.map(pexels.photo);
  },
  async byId(n) {
    const [type, num] = n.split("-");
    const url = type === "video" ? `https://api.pexels.com/videos/videos/${num}` : `https://api.pexels.com/v1/photos/${num}`;
    const r = await (await get(url, pexels.auth())).json();
    return type === "video" ? pexels.video(r) : pexels.photo(r);
  },
};

const pixabay = {
  item: (type) => (h) => {
    const base = { page: h.pageURL, title: h.tags, license: "Pixabay Content License", attribution: h.user, required: false };
    if (type === "video") {
      const f = h.videos.large?.url ? h.videos.large : h.videos.medium;
      return { ...base, ref: `pixabay:video-${h.id}`, w: f.width, h: f.height, seconds: h.duration, download: f.url, ext: ".mp4" };
    }
    // Pixabay's standard API tops out at 1280px wide.
    const w = Math.min(1280, h.imageWidth);
    return { ...base, ref: `pixabay:photo-${h.id}`, w, h: Math.round((w * h.imageHeight) / h.imageWidth), download: h.largeImageURL, ext: path.extname(new URL(h.largeImageURL).pathname) };
  },
  async fetch(type, q) {
    const p = new URLSearchParams({ key: key("PIXABAY_API_KEY"), per_page: "20", safesearch: "true", ...q });
    const r = await (await get(`https://pixabay.com/api/${type === "video" ? "videos/" : ""}?${p}`)).json();
    return r.hits.map(pixabay.item(type));
  },
  search: (q, type) => pixabay.fetch(type, { q }),
  async byId(n) {
    const [type, id] = n.split("-");
    return (await pixabay.fetch(type, { id }))[0] ?? die(`No Pixabay item ${n}`);
  },
};

const sources = { commons, pexels, pixabay };
const { pos, flags } = args();

if (pos[0] === "search" && pos[1]) {
  const from = flags.from ?? "commons";
  const src = sources[from] ?? die(`--from must be one of ${Object.keys(sources).join(", ")}`);
  if (from === "commons" && flags.type === "video") die("Use --from=pexels or --from=pixabay for video.");
  const items = await src.search(pos.slice(1).join(" "), flags.type ?? "photo");
  if (!items.length) console.log("Nothing found. Try fewer or broader words.");
  for (const i of items) {
    const note = [i.seconds && `${i.seconds}s`, i.license, i.w < 1920 && "UNDER 1920px", i.required && "must credit"].filter(Boolean);
    console.log(`"${i.ref}"\n  ${i.title.slice(0, 100)}\n  ${i.w}x${i.h} · ${note.join(" · ")}\n  ${i.page}`);
  }
} else if (pos[0] === "add" && pos.length === 4) {
  const [, video, scene, ref] = pos;
  if (!/^S\d+[a-z]?$/.test(scene)) die(`Scene should look like S02, not "${scene}"`);
  const [from, n] = ref.split(/:(.*)/s);
  const item = await (sources[from] ?? die(`Unknown source in "${ref}"`)).byId(n);
  const { dir } = videoDir(video);
  const slug = String(flags.as ?? item.title).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/\.(jpe?g|png|webp|mp4)$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);
  const file = `${scene}-${slug}${item.ext}`;
  mkdirSync(path.join(dir, "06-assets"), { recursive: true });
  writeFileSync(path.join(dir, "06-assets", file), Buffer.from(await (await get(item.download)).arrayBuffer()));
  const log = path.join(dir, "06-credits.json");
  const credits = readJson(log, []).filter((c) => c.file !== file);
  credits.push({ file, scene, title: item.title, source: item.page, license: item.license, attribution: item.attribution, attributionRequired: item.required });
  writeJson(log, credits);
  console.log(`✔ 06-assets/${file} (${item.license})${item.w < 1920 ? "  ! under 1920px wide" : ""}`);
  console.log(`  Script tag: [${scene} | ${item.ext === ".mp4" ? "VID" : "IMG"}: ${file.slice(scene.length + 1)}]`);
} else {
  die('Usage:\n  npm run stock -- search "words" [--from=commons|pexels|pixabay] [--type=video]\n  npm run stock -- add 001 S02 "commons:Some_file.jpg" [--as=short-name]');
}
