import type { Fill } from "./brand";
import type { Action, Held } from "./components/Act";
import type { Mood } from "./components/Character";

export type SceneBase = { id: string; start: number; end: number; chapter?: string };

/** focus: CSS object-position for the 16:9 crop, e.g. "top" or "50% 20%". */
export type ImageProps = { src: string; motion?: string; focus?: string; full?: boolean; note?: string; noteAt?: number; missing?: boolean; label?: string };
export type VideoClipProps = { src: string; note?: string; noteAt?: number; missing?: boolean; label?: string };
export type MapProps = {
  region?: string;
  zoomTo?: string;
  highlight?: Fill;
  countries?: string[];
  /** Place ids; the route is drawn in order. */
  route?: string[];
  labels?: string[];
  arrows?: March[];
  clash?: string[];
  /** Hand-lettered words over the scene, and when they appear (seconds). */
  note?: string;
  noteAt?: number;
  /** Degrees the map leans back. */
  tilt?: number;
  /** Lays true-size copies of one country over another: compare "Germany" x5 on "Bolivia". */
  compare?: { country: string; count: number; over: string };
};
/** A way across a map, with whoever travels it. */
export type March = {
  /** Place ids; nameless places are just bends in the route. */
  via: string[];
  kind?: "army" | "ship" | "train" | "wagon";
  /** A border group's name, or any CSS color. */
  color?: string;
  /** How far they get: 0.5 = halfway, with the rest dotted. */
  stop?: number;
};
/** Lands changing hands. Each year must exist in public/shared/maps/borders/<story>.json. */
export type BorderProps = {
  story: string;
  years: string[];
  /** Color only these groups. */
  only?: string[];
  /** Groups to name on the map. */
  labels?: string[];
  arrows?: March[];
  /** Places where a battle breaks out. */
  clash?: string[];
  /** Place ids to close in on. */
  zoom?: string[];
  note?: string;
  noteAt?: number;
};
export type TimelineProps = { events: { date: string; text: string }[] };
export type ChartProps = {
  data: string;
  chartType?: "line" | "bar";
  title?: string;
  unit?: string;
  source?: string;
  /** x values to mark in red. */
  crash?: string[];
  rows: { x: string; y: number }[];
  missing?: boolean;
};
export type SkitLine = {
  who: string;
  text: string;
  audio: string;
  missing?: boolean;
  /** Seconds, relative to the scene. */
  start: number;
  end: number;
};
export type SetName = "harbor" | "palace" | "bank" | "mountains" | "highland" | "stage" | "paper" | "sea" | "storm" | "raid" | "deck" | "mine" | "market" | "fire" | "camp" | "study" | "china" | "snow" | "hall" | "parliament" | "railway" | "street" | "rain" | "countryside" | "durbar" | "tent" | "riverside" | "dryfield" | "fort" | "fort-fire" | "office" | "commons" | "london";
export type SkitProps = { lines: SkitLine[]; set?: SetName };
/** People doing something while the narrator talks. They have no sound of their own. */
export type ActProps = {
  cast: { who: string; action?: Action; held?: Held; mood?: Mood }[];
  set?: SetName;
  /** Things on the floor; "grow" and "shrink" play over the whole scene. */
  props?: { kind: string; change?: "grow" | "shrink" }[];
  /** Something handed along the row of people, first to last. */
  pass?: Held;
  say?: string[];
  note?: string;
  noteAt?: number;
};
export type CountryProps = { countries: string[]; say?: string[]; fills?: Fill[]; gold?: string };
export type TitleProps = { text: string; number?: string };
export type QuoteProps = { text: string; source?: string; highlight?: string };

export type Scene = SceneBase &
  (
    | { type: "image"; props: ImageProps }
    | { type: "video"; props: VideoClipProps }
    | { type: "map"; props: MapProps }
    | { type: "moneyflow"; props: MapProps }
    | { type: "borders"; props: BorderProps }
    | { type: "timeline"; props: TimelineProps }
    | { type: "chart"; props: ChartProps }
    | { type: "skit"; props: SkitProps }
    | { type: "act"; props: ActProps }
    | { type: "country"; props: CountryProps }
    | { type: "title"; props: TitleProps }
    | { type: "quote"; props: QuoteProps }
  );

export type Manifest = {
  id: string;
  fps: number;
  width: number;
  height: number;
  /** True while timings are estimated from word count (no voice yet). */
  draft: boolean;
  /** Word-by-word captions in the picture. Off: YouTube gets 05-audio/captions.srt instead. */
  burnCaptions: boolean;
  narration: string | null;
  /** Pieces of narration.wav. The voice pauses while skits and title cards play. */
  narrationSegments: { at: number; from: number; to: number }[];
  music: { file: string; from: number; volume: number }[];
  /** Chosen by `npm run sync`; names are in public/shared/sfx/library.json. */
  sfx?: { name: string; at: number; seconds: number; volume: number }[];
  scenes: Scene[];
};

export type CaptionPage = {
  start: number;
  end: number;
  words: { t: string; s: number; e: number }[];
};

/** One 1280x720 thumbnail. Places are [longitude, latitude]; people are placed in pixels. */
export type ThumbSpec = {
  key: string;
  /** The middle of the map, and how close: 0.6 = an ocean, 3 = one country. */
  center: [number, number];
  zoom: number;
  /** Each entry is drawn as one territory, without the borders between its countries. */
  lands: { countries?: string[]; /** Or old lands: a file in shared/maps/borders, and ids in it. */ story?: string; ids?: string[]; color: string }[];
  arrows?: { from: [number, number]; to: [number, number]; bend?: number; width?: number }[];
  labels?: { text: string; at: [number, number]; size: number; color?: string; rotate?: number }[];
  flags?: { kind: "burgundy"; at: [number, number] }[];
  /** Cut-out PNGs relative to the video folder; the last one is in front. */
  people: { src: string; x: number; y: number; h: number; flip?: boolean; filter?: string }[];
  /** Lines at the bottom left; *stars* make words yellow. */
  title: { text: string; size: number }[];
};
