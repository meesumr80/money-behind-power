import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fills, ink, type Fill } from "../brand";
import { HandText } from "./HandText";
import { countryPath, W, type Camera } from "./geo";

type P = [number, number];
export type Marker = { key: string; label: string; at: P; focal?: boolean; from: number };
export type Copy = { d: string; at: P; label: string; from: number };

const PERSPECTIVE = 1700;
const TILE = 2048;
const LEVELS = [4096, 8192, 16384];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Pin: React.FC<{ color: string }> = ({ color }) => (
  <svg width={64} height={84} viewBox="0 0 64 84" style={{ display: "block" }}>
    <path d="M32 80C14 54 5 44 5 29A27 27 0 0 1 59 29C59 44 50 54 32 80Z" fill={color} stroke={ink} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={32} cy={29} r={10} fill={ink} />
  </svg>
);

/** NASA satellite map seen from one camera position, leaning back like a table. */
export const WorldMap: React.FC<{
  camera: Camera;
  tilt?: number;
  countries?: string[];
  fill?: Fill;
  markers?: Marker[];
  copies?: Copy[];
  overlay?: (toScreen: (p: P) => P) => React.ReactNode;
}> = ({ camera, tilt = 16, countries = [], fill = "red", markers = [], copies = [], overlay }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const a = (tilt * Math.PI) / 180;
  const [cos, sin] = [Math.cos(a), Math.sin(a)];

  // Same math as CSS perspective() + rotateX(), so upright labels land on the leaning map.
  const toScreen = ([x, y]: P): P => {
    const dx = (x - camera.x) * camera.k;
    const dy = (y - camera.y) * camera.k;
    const s = PERSPECTIVE / (PERSPECTIVE - dy * sin);
    return [width / 2 + dx * s, height / 2 + dy * cos * s];
  };
  const groundY = (sy: number) => (sy * PERSPECTIVE) / (PERSPECTIVE * cos + sy * sin);
  const top = groundY(-height / 2);
  const bottom = groundY(height / 2);
  const half = (width / 2) * (1 - (Math.min(top, 0) * sin) / PERSPECTIVE);

  // Only the tiles in view, at the resolution this zoom needs.
  const level = Math.max(0, LEVELS.findIndex((s) => s * 1.3 >= W * camera.k) === -1 ? 2 : LEVELS.findIndex((s) => s * 1.3 >= W * camera.k));
  const n = LEVELS[level] / TILE;
  const unit = W / n;
  const tiles = [];
  for (let ty = Math.max(0, Math.floor((camera.y + top / camera.k) / unit)); ty <= Math.min(n - 1, (camera.y + bottom / camera.k) / unit); ty++) {
    for (let tx = Math.floor((camera.x - half / camera.k) / unit); tx <= (camera.x + half / camera.k) / unit; tx++) {
      tiles.push({ tx, ty, file: `${level}/${((tx % n) + n) % n}-${ty}.jpg` });
    }
  }
  const worlds = [-2, -1, 0, 1, 2].filter(
    (i) => i * W < camera.x + half / camera.k && (i + 1) * W > camera.x - half / camera.k,
  );
  const fillIn = interpolate(frame, [0.5 * fps, 1.1 * fps], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: "linear-gradient(#1D4C86, #123A6E 30%, #06123A)", overflow: "hidden", perspective: PERSPECTIVE }}>
      <div style={{ position: "absolute", left: width / 2, top: height / 2, width: 0, height: 0, transformOrigin: "0 0", transform: `rotateX(${tilt}deg)` }}>
        {tiles.map((t) => (
          <Img
            key={`${level}/${t.tx}/${t.ty}`}
            src={staticFile(`shared/maps/tiles/${t.file}`)}
            style={{
              position: "absolute",
              maxWidth: "none",
              left: (t.tx * unit - camera.x) * camera.k,
              top: (t.ty * unit - camera.y) * camera.k,
              width: unit * camera.k + 1, // hides hairline seams
              height: unit * camera.k + 1,
            }}
          />
        ))}
        <svg width={1} height={1} style={{ position: "absolute", overflow: "visible" }}>
          {worlds.map((i) => (
            <g key={i} transform={`scale(${camera.k}) translate(${i * W - camera.x} ${-camera.y})`}>
              {countries.map((c) => (
                <path
                  key={c}
                  d={countryPath(c)}
                  fill={fills[fill]}
                  fillOpacity={0.78 * fillIn}
                  stroke="#FFFFFF"
                  strokeOpacity={fillIn}
                  strokeWidth={5}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>
          ))}
          <g transform={`scale(${camera.k}) translate(${-camera.x} ${-camera.y})`}>
            {copies.map((c, i) => (
              <path
                key={i}
                d={c.d}
                fill={fills.gold}
                stroke="#FFFFFF"
                strokeWidth={5}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                opacity={interpolate(frame, [c.from, c.from + 5], [0, 1], clamp)}
              />
            ))}
          </g>
        </svg>
      </div>

      <svg width={width} height={height} style={{ position: "absolute" }}>
        {overlay?.(toScreen)}
      </svg>
      {copies.map((c, i) => {
        const [x, y] = toScreen(c.at);
        return (
          <HandText key={i} text={c.label} size={90} from={c.from + 3} style={{ position: "absolute", left: x - 60, width: 120, top: y - 50, textAlign: "center" }} />
        );
      })}
      {markers.map((m) => {
        const [x, y] = toScreen(m.at);
        const t = interpolate(frame, [m.from, m.from + 8], [0, 1], clamp);
        const drop = m.focal ? (1 - t) * (1 - t) * -160 : 0;
        return (
          <div key={m.key} style={{ position: "absolute", left: x, top: y, opacity: t }}>
            {m.focal ? (
              <div style={{ position: "absolute", left: -32, top: -82 + drop }}>
                <Pin color={fills.gold} />
              </div>
            ) : (
              <div style={{ position: "absolute", left: -11, top: -11, width: 22, height: 22, boxSizing: "border-box", borderRadius: 11, background: "#FFFFFF", border: `4px solid ${ink}` }} />
            )}
            <HandText
              text={m.label}
              size={m.focal ? 72 : 56}
              from={m.from + 4}
              color={m.focal ? "#FFE27A" : "#FFFFFF"}
              style={{ position: "absolute", left: -400, width: 800, top: 10, textAlign: "center" }}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Big words over a map. */
export const MapNote: React.FC<{ text?: string; at?: number }> = ({ text, at = 0.8 }) => {
  const { fps } = useVideoConfig();
  if (!text) return null;
  return <HandText text={text} size={116} from={at * fps} style={{ position: "absolute", left: 120, right: 120, top: 90, textAlign: "center" }} />;
};
