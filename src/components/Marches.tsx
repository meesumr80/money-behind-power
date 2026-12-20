import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ink } from "../brand";
import type { March } from "../types";
import { getPlace } from "./geo";
import { HandText } from "./HandText";

type P = [number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const line = { stroke: ink, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Two places: a gentle arc. More: a smooth line through all of them. Returned as evenly spaced points. */
const trace = (stops: P[]) => {
  const raw: P[] = [];
  if (stops.length === 2) {
    const [a, b] = stops;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const bend = Math.min(90, len * 0.18);
    const c: P = [(a[0] + b[0]) / 2 + ((b[1] - a[1]) / len) * bend, (a[1] + b[1]) / 2 - ((b[0] - a[0]) / len) * bend];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      raw.push([0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * c[k] + t * t * b[k]) as P);
    }
  } else {
    for (let s = 0; s < stops.length - 1; s++) {
      const [p0, p1, p2, p3] = [stops[Math.max(0, s - 1)], stops[s], stops[s + 1], stops[Math.min(stops.length - 1, s + 2)]];
      for (let i = s ? 1 : 0; i <= 30; i++) {
        const t = i / 30;
        raw.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3)) as P);
      }
    }
  }
  const at = [0];
  for (let i = 1; i < raw.length; i++) at.push(at[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const length = at[at.length - 1];
  /** Position and direction after walking `d` pixels. */
  const walk = (d: number) => {
    const n = Math.max(1, at.findIndex((x) => x >= Math.min(Math.max(d, 0), length)));
    const [a, b] = [raw[n - 1], raw[n]];
    const span = at[n] - at[n - 1] || 1;
    const t = (Math.min(Math.max(d, 0), length) - at[n - 1]) / span;
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, dx: (b[0] - a[0]) / span, dy: (b[1] - a[1]) / span };
  };
  return { length, walk };
};

/** A little soldier, feet at 0,0, facing right. `step` swings the legs. */
const Soldier: React.FC<{ color: string; step: number; flag?: boolean }> = ({ color, step, flag }) => (
  <g>
    <ellipse cx={0} cy={2} rx={17} ry={5} fill="#000000" opacity={0.28} />
    <path d={`M-4 -24L${-4 + Math.sin(step) * 11} 0M5 -24L${5 - Math.sin(step) * 11} 0`} stroke={ink} strokeWidth={7} strokeLinecap="round" />
    {flag ? (
      <>
        <path d="M12 -20V-122" {...line} strokeWidth={5} />
        <path {...line} d={`M12 -120q-22 ${-8 + Math.sin(step) * 5} -44 2q-10 4 -14 0v32q12 4 20 -2q18 -8 38 -2Z`} fill={color} />
      </>
    ) : (
      <path d="M-16 -22L13 -92" stroke={ink} strokeWidth={6} strokeLinecap="round" />
    )}
    <path {...line} d="M-14 -22Q-15 -56 0 -57Q15 -56 14 -22Z" fill={color} />
    <path d="M-12 -33H12" stroke="#F4F1EA" strokeWidth={4} />
    <circle {...line} cx={1} cy={-68} r={13} fill="#EFC59F" />
    <path {...line} d="M-14 -69Q-14 -87 1 -87Q15 -87 16 -69ZM1 -87V-97" fill="#2B2B33" />
  </g>
);

/** A wooden sailing ship, waterline at 0,0, sailing right. */
const Ship: React.FC<{ color: string; t: number }> = ({ color, t }) => (
  <g transform={`translate(0 ${Math.sin(t * 3) * 4}) rotate(${Math.sin(t * 2.2) * 3})`}>
    <path d="M-92 10q16 -10 32 0t32 0t32 0t32 0t32 0" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
    <path d="M-34 -26V-128M22 -26V-140" {...line} strokeWidth={6} />
    <path {...line} d="M-60 -118Q-34 -108 -12 -118Q-4 -82 -12 -48Q-36 -40 -62 -48Q-52 -84 -60 -118Z" fill="#F8F1DF" />
    <path {...line} d="M-6 -130Q22 -120 48 -130Q58 -88 48 -44Q22 -36 -6 -44Q6 -88 -6 -130Z" fill="#F8F1DF" />
    <path {...line} d={`M22 -140h34l-8 -9l8 -9H22Z`} fill={color} />
    <path {...line} d="M-78 -32H74L96 -44Q88 2 54 8H-54Q-78 0 -78 -32Z" fill="#8B5A32" />
    <path d="M-74 -16H82" stroke={color} strokeWidth={8} />
    <path d="M-48 -4h6M-24 -4h6M0 -4h6M24 -4h6M48 -4h6" stroke={ink} strokeWidth={7} strokeLinecap="round" />
  </g>
);

/** Part 0 is the engine, the rest are wagons. Rails at 0. */
const TrainCar: React.FC<{ part: number; color: string; roll: number; t: number }> = ({ part, color, roll, t }) => (
  <g>
    {part === 0 ? (
      <>
        {[0, 1, 2].map((i) => {
          const p = (t * 0.9 + i / 3) % 1;
          return <circle key={i} cx={17 - p * 60} cy={-68 - p * 46} r={8 + p * 16} fill="#FFFFFF" stroke="#8A8378" strokeWidth={2} opacity={0.9 - p * 0.9} />;
        })}
        <rect {...line} x={-30} y={-46} width={30} height={36} fill={color} />
        <rect {...line} x={-4} y={-38} width={38} height={26} rx={11} fill="#3A4049" />
        <path {...line} d="M11 -38V-60H24V-38Z" fill="#3A4049" />
      </>
    ) : (
      <>
        <rect {...line} x={-30} y={-40} width={60} height={29} fill={color} />
        <path d="M-18 -26h8M-4 -26h8M10 -26h8" stroke="#F4EBD6" strokeWidth={10} />
      </>
    )}
    {[-17, 17].map((x) => (
      <g key={x} transform={`translate(${x} -7) rotate(${roll})`}>
        <circle r={9} fill="#E9DCC0" stroke={ink} strokeWidth={4} />
        <path d="M-7 0H7" stroke={ink} strokeWidth={3} />
      </g>
    ))}
  </g>
);

/** A horse and covered wagon, wheels at 0, going right. */
const Wagon: React.FC<{ step: number; color: string }> = ({ step, color }) => (
  <g>
    <ellipse cx={0} cy={2} rx={78} ry={7} fill="#000000" opacity={0.25} />
    {[34, 42, 66, 74].map((x, i) => (
      <path key={x} d={`M${x} -32L${x + Math.sin(step + i * 1.8) * 10} 0`} stroke="#6E4627" strokeWidth={8} strokeLinecap="round" />
    ))}
    <path {...line} d="M28 -34Q26 -56 46 -56H66L80 -84L88 -90L92 -82L104 -72L98 -64L88 -66L80 -38Q60 -28 28 -34Z" fill="#9A683F" />
    <path d="M28 -44H4" {...line} />
    <path {...line} d="M-84 -42Q-90 -100 -40 -102Q8 -100 4 -42Z" fill="#F4EBD6" />
    <path {...line} d="M-88 -44H8V-22H-84Z" fill={color} />
    {[-64, -14].map((x) => (
      <g key={x} transform={`translate(${x} -16) rotate(${step * 40})`}>
        <circle r={17} fill="none" stroke={ink} strokeWidth={7} />
        <path d="M-14 0H14M0 -14V14" stroke={ink} strokeWidth={5} />
      </g>
    ))}
  </g>
);

/** Crossed swords on a burst: a battle happens here. */
const Clash: React.FC<{ at: P; from: number }> = ({ at, from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from) return null;
  const grow = interpolate(frame, [from, from + 5, from + 10], [0.2, 1.25, 1], clamp);
  const shake = Math.sin((frame - from) * 1.3) * 5 * Math.exp(-(frame - from) / (fps * 0.8));
  const burst = Array.from({ length: 22 }, (_, i) => {
    const [a, r] = [(i * Math.PI) / 11, i % 2 ? 58 : 96];
    return `${Math.cos(a) * r} ${Math.sin(a) * r}`;
  }).join("L");
  const sword = (
    <g>
      <path {...line} d="M-6 30L-5 -62L0 -74L5 -62L6 30Z" fill="#EEF2F6" />
      <path d="M-18 30H18M0 32V52" stroke={ink} strokeWidth={11} strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${grow}) rotate(${shake})`}>
      <path {...line} strokeWidth={7} d={`M${burst}Z`} fill="#E0331F" />
      <path d={`M${burst}Z`} transform="scale(.66)" fill="#FFC531" />
      <g transform="rotate(42) translate(0 10)">{sword}</g>
      <g transform="rotate(-42) translate(0 10)">{sword}</g>
    </g>
  );
};

/** Arrows over any map, with whoever travels along them. Put inside the map's <svg>. */
export const Marches: React.FC<{
  arrows: March[];
  clash?: string[];
  at: (lon: number, lat: number) => P;
  colorOf?: (name: string) => string;
  /** Size of the figures. */
  size?: number;
}> = ({ arrows, clash = [], at, colorOf = (c) => c, size = 1.3 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const spot = (id: string) => at(getPlace(id).lon, getPlace(id).lat);

  // People on the march need most of the scene; a plain arrow is quick.
  const timeOf = (m: March, i: number) => {
    const a = (m.kind ? 0.4 + i * 0.2 : 0.8 + i * 0.4) * fps;
    return [a, m.kind ? Math.max(a + fps, durationInFrames * 0.74) : a + 1.2 * fps];
  };
  const routes = arrows.map((m, i) => {
    const path = trace(m.via.map(spot));
    const [a, b] = timeOf(m, i);
    const part = interpolate(frame, [a, b], [0, 1], clamp);
    const goal = path.length * (m.stop ?? 1) - (m.kind ? 0 : Math.min(46, path.length * 0.3));
    return { ...m, ...path, done: goal * part, moving: part > 0 && part < 1, started: part > 0, fill: colorOf(m.color ?? "#C23A2B") };
  });
  const dash = (r: (typeof routes)[number], from: number, to: number) => {
    const n = Math.max(2, Math.ceil((to - from) / 12));
    return Array.from({ length: n + 1 }, (_, i) => r.walk(from + ((to - from) * i) / n)).map((p) => `${p.x} ${p.y}`).join("L");
  };

  // Everyone on the road, drawn from back to front.
  const figures = routes.flatMap((r, ri) => {
    if (!r.kind || !r.started) return [];
    const spread = 1 / Math.max(1, r.length / 200);
    const put = (key: string, behind: number, side: number, draw: (pace: number) => React.ReactNode) => {
      const d = r.done - behind * size;
      if (d < 0 && behind > 0) return [];
      const p = r.walk(d);
      // Shrink in at the start instead of popping out of nowhere.
      const s = size * Math.min(1, 0.4 + d / (60 * size));
      const [x, y] = [p.x - p.dy * side * size, p.y + p.dx * side * size * 0.8];
      return [{ key: `${ri}${key}`, y, node: <g transform={`translate(${x} ${y}) scale(${p.dx < -0.05 ? -s : s} ${s})`}>{draw(r.moving ? (r.done / size) * 0.11 + behind : 0)}</g> }];
    };
    if (r.kind === "ship") return put("ship", 0, 0, () => <Ship color={r.fill} t={t} />);
    if (r.kind === "wagon") return put("wagon", 0, 0, (pace) => <Wagon step={pace} color={r.fill} />);
    if (r.kind === "train") return [0, 1, 2].flatMap((c) => put(`car${c}`, c * 66, 0, (pace) => <TrainCar part={c} color={r.fill} roll={pace * 60} t={t} />));
    // As many ranks as the road has room for.
    const ranks = Math.max(2, Math.min(4, Math.floor(3 / Math.max(0.5, spread))));
    return [
      ...put("flag", 0, 0, (pace) => <Soldier color={r.fill} step={pace} flag />),
      ...Array.from({ length: ranks }, (_, i) => [-18, 18].flatMap((side) => put(`${i}${side}`, 48 + i * 44, side, (pace) => <Soldier color={r.fill} step={pace + side} />))).flat(),
    ];
  });

  return (
    <g>
      {routes.map((r, i) => {
        if (!r.started) return null;
        const tip = r.walk(r.done);
        const angle = (Math.atan2(tip.dy, tip.dx) * 180) / Math.PI;
        return (
          <g key={i}>
            {/* A journey that stops short shows where it was meant to go. */}
            {r.stop ? <path d={`M${dash(r, 0, r.length)}`} fill="none" stroke="#FFFFFF" strokeWidth={7} strokeDasharray="4 20" strokeLinecap="round" opacity={0.75} /> : null}
            {r.done > 4 ? (
              <path d={`M${dash(r, 0, r.done)}`} fill="none" stroke="#FFFFFF" strokeWidth={r.kind ? 9 : 14} strokeDasharray={r.kind ? "20 16" : undefined} strokeLinejoin="round" opacity={r.kind ? 0.9 : 1} />
            ) : null}
            {!r.kind && r.done > 10 ? <path d="M0 -30L52 0L0 30Z" transform={`translate(${tip.x} ${tip.y}) rotate(${angle}) translate(-12 0)`} fill="#FFFFFF" /> : null}
          </g>
        );
      })}
      {/* A pale edge, so an army stands out on land of its own color. */}
      <g style={{ filter: "drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 0 3px #FFFFFF)" }}>{figures.sort((a, b) => a.y - b.y).map((f) => <g key={f.key}>{f.node}</g>)}</g>
      {clash.map((id) => <Clash key={id} at={spot(id)} from={durationInFrames * 0.72} />)}
    </g>
  );
};

/** Dots under the figures, and names for the places on the way. */
export const placesOf = (arrows: March[], clash: string[] = []) =>
  [...new Set([...arrows.flatMap((a) => a.via), ...clash])].filter((id) => getPlace(id).name);

export const PlaceNames: React.FC<{ ids: string[]; clash?: string[]; at: (lon: number, lat: number) => P }> = ({ ids, clash = [], at }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {ids.map((id, i) => {
        const p = getPlace(id);
        const [x, y] = at(p.lon, p.lat);
        return <HandText key={id} text={p.name} size={54} from={(0.5 + i * 0.2) * fps} style={{ position: "absolute", left: x - 300, width: 600, top: y + (clash.includes(id) ? 84 : 14), textAlign: "center" }} />;
      })}
    </>
  );
};

export const PlaceDots: React.FC<{ ids: string[]; at: (lon: number, lat: number) => P }> = ({ ids, at }) => (
  <>
    {ids.map((id) => {
      const [x, y] = at(getPlace(id).lon, getPlace(id).lat);
      return <circle key={id} cx={x} cy={y} r={11} fill="#FFFFFF" stroke={ink} strokeWidth={5} />;
    })}
  </>
);
