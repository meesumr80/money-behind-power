import { AbsoluteFill, Img, staticFile } from "remotion";
import { fonts } from "../brand";
import type { ThumbSpec } from "../types";
import { borders } from "../content";
import { landPath, mergedPath, project, shapePath, W as WORLD } from "./geo";
import { WorldMap } from "./WorldMap";

const W = 1280;
const H = 720;
const YELLOW = "#FFB71B";
type P = [number, number];

/** A curved arrow that starts thin and ends in a big head. `bend` pushes the middle sideways, in pixels. */
const arrowPath = (a: P, b: P, bend: number, width: number) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const c: P = [(a[0] + b[0]) / 2 + ((b[1] - a[1]) / len) * bend, (a[1] + b[1]) / 2 - ((b[0] - a[0]) / len) * bend];
  const at = (t: number): P => [0, 1].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * c[i] + t * t * b[i]) as P;
  const normal = (t: number): P => {
    const d = [0, 1].map((i) => 2 * (1 - t) * (c[i] - a[i]) + 2 * t * (b[i] - c[i]));
    const l = Math.hypot(d[0], d[1]);
    return [-d[1] / l, d[0] / l];
  };
  const head = 1 - (width * 2.5) / len;
  const side = (t: number, w: number): P => [at(t)[0] + normal(t)[0] * w, at(t)[1] + normal(t)[1] * w];
  const steps = Array.from({ length: 21 }, (_, i) => (i / 20) * head);
  const half = (t: number) => (width / 2) * (0.35 + 0.65 * (t / head));
  return `M${[...steps.map((t) => side(t, half(t))), side(head, width * 1.35), b, side(head, -width * 1.35), ...steps.reverse().map((t) => side(t, -half(t)))].map((p) => p.join(" ")).join("L")}Z`;
};

const Flag: React.FC<{ kind: "burgundy"; at: P }> = ({ at }) => (
  <g transform={`translate(${at[0] - 36} ${at[1] - 24})`} style={{ filter: "drop-shadow(0 3px 4px rgba(0,0,0,.6))" }}>
    {/* Cross of Burgundy: the flag Spain flew in this period. */}
    <rect width={72} height={48} fill="#FFFFFF" />
    <path d="M6 5L66 43M66 5L6 43" stroke="#C8102E" strokeWidth={8} />
    <path d="M14 3v12M25 10v12M47 10v12M58 3v12M14 33v12M25 26v12M47 26v12M58 33v12" stroke="#C8102E" strokeWidth={4} />
  </g>
);

/** Dark sea, grey land, bright territories, big arrows, a ruler and a question. Described in 02-thumbnails/thumbs.json. */
export const Thumbnail: React.FC<{ video: string; spec: ThumbSpec }> = ({ video, spec }) => {
  const [x, y] = project(spec.center[0], spec.center[1]);
  const k = spec.zoom;
  const place = `translate(${W / 2} ${H / 2}) scale(${k}) translate(${-x} ${-y})`;
  const px = ([lon, lat]: P): P => {
    const p = project(lon, lat);
    return [W / 2 + (p[0] - x) * k, H / 2 + (p[1] - y) * k];
  };
  const lands = spec.lands.map((l) => ({ ...l, d: l.story ? (l.ids ?? []).map((i) => shapePath(borders[l.story!].lands[i])).join("") : mergedPath(l.countries ?? []) }));
  return (
    <AbsoluteFill style={{ backgroundColor: "#0C1E3C", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: "grayscale(1) brightness(1.55) contrast(.95)" }}>
        <WorldMap camera={{ x, y, k }} tilt={0} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <mask id="sea">
            <rect width={W} height={H} fill="#FFFFFF" />
            {[-1, 0, 1].map((i) => (
              <path key={i} d={landPath} transform={`${place} translate(${i * WORLD} 0)`} fill="#000000" />
            ))}
          </mask>
          <filter id="water" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency=".007 .012" numOctaves={5} seed={4} />
            <feColorMatrix values="0 0 0 0 .45  0 0 0 0 .65  0 0 0 0 1  2.6 0 0 0 -1.05" />
          </filter>
        </defs>
        <g mask="url(#sea)">
          <rect width={W} height={H} fill="#10284F" />
          <rect width={W} height={H} filter="url(#water)" opacity={0.16} />
        </g>
        <path d={landPath} transform={place} fill="#5E6670" fillOpacity={0.45} stroke="#22304A" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
      {/* Flat color first, then again through the relief, so it stays bright but the mountains show. */}
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={place}>{lands.map((l, i) => <path key={i} d={l.d} fill={l.color} fillOpacity={0.55} />)}</g>
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", mixBlendMode: "hard-light" }}>
        <g transform={place}>{lands.map((l, i) => <path key={i} d={l.d} fill={l.color} fillOpacity={0.9} />)}</g>
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", filter: "drop-shadow(0 0 6px rgba(255,255,255,.75)) drop-shadow(0 5px 6px rgba(0,0,0,.5))" }}>
        <g transform={place} fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinejoin="round">
          {lands.map((l, i) => <path key={i} d={l.d} vectorEffect="non-scaling-stroke" />)}
        </g>
      </svg>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {(spec.labels ?? []).map((l) => {
          const [lx, ly] = px(l.at);
          return (
            <text key={l.text} x={lx} y={ly} transform={`rotate(${l.rotate ?? 0} ${lx} ${ly})`} textAnchor="middle" dominantBaseline="middle" fontFamily={fonts.thumb} fontWeight={900} fontSize={l.size} fill={l.color ?? "#141414"} stroke={l.color === "#FFFFFF" ? "#101A2C" : "none"} strokeWidth={7} paintOrder="stroke" strokeLinejoin="round">
              {l.text}
            </text>
          );
        })}
        {(spec.flags ?? []).map((f, i) => <Flag key={i} kind={f.kind} at={px(f.at)} />)}
        <g fill="#FFFFFF" style={{ filter: "drop-shadow(0 6px 6px rgba(0,0,0,.65))" }}>
          {(spec.arrows ?? []).map((a, i) => <path key={i} d={arrowPath(px(a.from), px(a.to), a.bend ?? 40, a.width ?? 20)} />)}
        </g>
      </svg>
      {spec.people.map((p, i) => (
        <Img
          key={i}
          src={staticFile(`videos/${video}/${p.src}`)}
          style={{
            position: "absolute",
            left: p.x,
            top: p.y,
            height: p.h,
            maxWidth: "none",
            scale: p.flip ? "-1 1" : undefined,
            filter: `${p.filter ?? "brightness(1.15) contrast(1.08) saturate(1.25)"} drop-shadow(0 0 3px rgba(255,236,200,.8)) drop-shadow(0 0 26px rgba(0,0,0,.85))`,
          }}
        />
      ))}
      <AbsoluteFill style={{ background: "linear-gradient(transparent 58%, rgba(4,10,24,.88) 96%)" }} />
      <div
        style={{
          position: "absolute",
          left: 34,
          bottom: 22,
          fontFamily: fonts.thumb,
          fontWeight: 900,
          lineHeight: 1.04,
          letterSpacing: "-.02em",
          color: "#FFFFFF",
          whiteSpace: "nowrap",
          WebkitTextStroke: "12px #0A1222",
          paintOrder: "stroke fill",
          strokeLinejoin: "round",
          filter: "drop-shadow(0 6px 5px rgba(0,0,0,.7))",
        }}
      >
        {spec.title.map((line) => (
          <div key={line.text} style={{ fontSize: line.size }}>
            {/* *stars* make words yellow */}
            {line.text.split("*").map((part, i) => <span key={i} style={{ color: i % 2 ? YELLOW : undefined }}>{part}</span>)}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
