import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fills, ink } from "../brand";
import type { MapProps } from "../types";
import { fit, getPlace, unwrap } from "./geo";
import { MapNote, WorldMap } from "./WorldMap";

type P = [number, number];

/** Control point that bows the leg upward, whichever way it runs. */
const control = (a: P, b: P): P => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const side = dx >= 0 ? 1 : -1;
  return [(a[0] + b[0]) / 2 + dy * 0.22 * side, (a[1] + b[1]) / 2 - dx * 0.22 * side];
};
const bezier = (a: P, c: P, b: P, t: number): P => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t ** 2 * b[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t ** 2 * b[1],
];

/** The channel's signature visual: coins rolling along thick arrows from place to place. */
export const MoneyFlow: React.FC<MapProps> = ({ route = [], highlight, countries, note, noteAt, tilt }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const pts = unwrap(route);
  const base = fit(pts, width, height, 0.6, 5);
  const camera = { ...base, k: base.k * (1 + 0.05 * (frame / durationInFrames)) };

  const legs = Math.max(1, pts.length - 1);
  const drawEnd = Math.max(1, Math.min(durationInFrames * 0.7, legs * 1.6 * fps));
  const legProgress = (i: number) =>
    interpolate(frame, [(drawEnd * i) / legs, (drawEnd * (i + 1)) / legs], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.quad),
    });

  return (
    <>
      <WorldMap
        camera={camera}
        tilt={tilt}
        fill={highlight ?? "red"}
        countries={countries}
        markers={route.map((id, i) => ({
          key: `${id}-${i}`,
          label: getPlace(id).name,
          at: pts[i],
          focal: i === 0,
          from: i === 0 ? 4 : (drawEnd * i) / legs - 6,
        }))}
        overlay={(toScreen) =>
          pts.slice(0, -1).map((p, i) => {
            const progress = legProgress(i);
            if (progress === 0) return null;
            const a = toScreen(p);
            const b = toScreen(pts[i + 1]);
            const c = control(a, b);
            const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
            const stop = 1 - Math.min(0.3, 34 / length); // leave the marker visible
            const steps = 48;
            const line = Array.from({ length: steps + 1 }, (_, n) => bezier(a, c, b, (n / steps) * progress * stop));
            const tip = line[steps];
            const before = line[steps - 3];
            const angle = (Math.atan2(tip[1] - before[1], tip[0] - before[0]) * 180) / Math.PI;
            const d = `M${line.map((q) => q.join(" ")).join("L")}`;
            const coins = Math.max(2, Math.round(length / 120));
            return (
              <g key={i} strokeLinecap="round" strokeLinejoin="round">
                <path d={d} fill="none" stroke={ink} strokeOpacity={0.45} strokeWidth={22} transform="translate(0 5)" />
                <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={14} />
                {Array.from({ length: coins }, (_, n) => {
                  const t = (n / coins + (frame / fps) * (130 / Math.max(length, 130))) % 1;
                  if (t > progress * stop - 0.03) return null;
                  const [x, y] = bezier(a, c, b, t);
                  return (
                    <g key={n}>
                      <circle cx={x} cy={y} r={17} fill={fills.gold} stroke={ink} strokeWidth={4} />
                      <circle cx={x} cy={y} r={9} fill="none" stroke="#FFF0B0" strokeWidth={3} />
                    </g>
                  );
                })}
                <path d="M30 0L-18 -26V26Z" fill={fills.red} stroke="#FFFFFF" strokeWidth={5} transform={`translate(${tip[0]} ${tip[1]}) rotate(${angle})`} />
              </g>
            );
          })
        }
      />
      <MapNote text={note} at={noteAt} />
    </>
  );
};
