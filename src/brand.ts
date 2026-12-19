import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadArchivo } from "@remotion/google-fonts/Archivo";
import { loadFont as loadHand } from "@remotion/google-fonts/CaveatBrush";
import { loadFont as loadFell } from "@remotion/google-fonts/IMFellEnglish";
import { loadFont as loadCaslon } from "@remotion/google-fonts/LibreCaslonText";

export const fonts = {
  /** The channel's lettering: labels, notes, speech, titles. */
  hand: loadHand("normal", { subsets: ["latin", "latin-ext"], weights: ["400"] }).fontFamily,
  heading: loadCaslon("normal", { subsets: ["latin", "latin-ext"], weights: ["400", "700"] }).fontFamily,
  /** 17th-century type: letters and documents only. */
  document: loadFell("normal", { subsets: ["latin"], weights: ["400"] }).fontFamily,
  body: loadArchivo("normal", { subsets: ["latin", "latin-ext"], weights: ["500", "700"] }).fontFamily,
  thumb: loadAnton("normal", { subsets: ["latin", "latin-ext"], weights: ["400"] }).fontFamily,
};

/** In-video palette. The navy/gold set below is for thumbnails. */
export const ink = "#221C17";
export const paper = "#DAD2C2";
export const fills = { red: "#D8392B", gold: "#E9B82E", blue: "#2F5FAE", green: "#4F8A4C" };
export type Fill = keyof typeof fills;

export const colors = {
  navy: "#0B192C", // edges / vignette
  slate: "#1E293B", // midtones
  land: "#33445C", // slate, one step up: land against navy sea
  gold: "#D4AF37", // ONE focal point
  goldLight: "#F6E08F",
  goldDark: "#8C6A14",
  crimson: "#DC2626", // shapes and arrows only, never text
  text: "#F4F1EA",
  muted: "#A9B3C1",
};

export const goldGradient = `linear-gradient(135deg, ${colors.goldLight}, ${colors.gold} 45%, ${colors.goldDark})`;
export const textShadow = "0 3px 10px rgba(0,0,0,.85), 0 0 30px rgba(0,0,0,.6)";

export const timing = {
  /** Each scene fades in over the tail of the previous one. */
  crossfadeFrames: 8,
  /** Music level under skits, relative to normal. */
  skitDuck: 0.4,
  musicFadeSec: 2,
};
