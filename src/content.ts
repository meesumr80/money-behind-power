import type { CaptionPage, Manifest, ThumbSpec } from "./types";

// Every folder in public/videos registers itself: no imports to maintain.
type Ctx = { keys(): string[]; (key: string): unknown };
declare const require: {
  context(dir: string, deep: boolean, filter: RegExp): Ctx;
};

const ctx = require.context("../public/videos", true, /(manifest|captions|thumbs)\.json$/);

const collect = <T>(file: string) => {
  const out: Record<string, T> = {};
  for (const key of ctx.keys()) {
    const m = key.match(/^\.\/([^/]+)\/(.*)$/);
    if (m && m[2] === file) out[m[1]] = ctx(key) as T;
  }
  return out;
};

export const manifests = collect<Manifest>("manifest.json");
export const captions = collect<CaptionPage[]>("05-audio/captions.json");
/** Dated lands for BORDERS scenes, one file per story. */
export type BorderData = {
  view: [number, number, number, number];
  separate: string[];
  underlay: string[];
  groups: Record<string, { name: string; color: string; at: [number, number] }>;
  states: Record<string, Record<string, string[]>>;
  land: unknown;
  lands: Record<string, unknown>;
};
const maps = require.context("../public/shared/maps/borders", false, /\.json$/);
export const borders = Object.fromEntries(maps.keys().map((k) => [k.slice(2, -5), maps(k) as BorderData]));
export const thumbs = collect<ThumbSpec[]>("02-thumbnails/thumbs.json");
