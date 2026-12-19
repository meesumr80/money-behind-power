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
  /** Hand-lettered words over the scene, and when they appear (seconds). */
  note?: string;
  noteAt?: number;
  /** Degrees the map leans back. */
  tilt?: number;
  /** Lays true-size copies of one country over another: compare "Germany" x5 on "Bolivia". */
  compare?: { country: string; count: number; over: string };
};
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
export type SetName = "harbor" | "palace" | "bank" | "mountains" | "highland" | "stage" | "paper" | "sea" | "storm" | "raid" | "deck" | "mine" | "market" | "fire" | "camp" | "study" | "china" | "snow";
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
  scenes: Scene[];
};

export type CaptionPage = {
  start: number;
  end: number;
  words: { t: string; s: number; e: number }[];
};

export type ThumbSpec = {
  key: string;
  text: string;
  focal: "mountain" | "map" | "image";
  /** Focal cut-out PNG (focal: "image") and background, relative to the video folder. */
  image?: string;
  background?: string;
  accent?: "crack" | "arrow-down" | "none";
  textSide?: "left" | "right";
  map?: MapProps;
};
