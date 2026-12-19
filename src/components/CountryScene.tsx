import { useCurrentFrame, useVideoConfig } from "remotion";
import { fills, ink, type Fill } from "../brand";
import type { CountryProps } from "../types";
import { GROUND, Paper } from "./Backdrop";
import { PopIn } from "./Character";
import { countryDrawing } from "./geo";
import { Speech } from "./Speech";

const ORDER: Fill[] = ["red", "blue", "gold", "green"];
const LEG = 150;

const Bars: React.FC = () => (
  <g stroke={ink} strokeWidth={5} strokeLinejoin="round">
    {[[-90, 0], [0, 0], [90, 0], [-45, -42], [45, -42], [0, -84]].map(([x, y]) => (
      <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
        <path d="M-42 0L-28 -36H28L42 0Z" fill="#E9B82E" />
        <path d="M-18 -27H12" stroke="#FFF0B0" strokeLinecap="round" />
      </g>
    ))}
  </g>
);

/** Countries as characters: real outlines with eyes, arms and legs. */
export const CountryScene: React.FC<CountryProps> = ({ countries, say = [], fills: chosen = [], gold }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const n = countries.length;
  const slot = 1800 / n;
  const areas = countries.map((c) => countryDrawing(c, 100).area);
  const biggest = Math.max(...areas);
  const step = Math.max(1, (durationInFrames - 1 * fps) / Math.max(1, say.filter(Boolean).length));
  // Lines go round the countries in turn, so a single country can say several.
  const lines = say
    .map((text, k) => ({ text, who: k % n }))
    .filter((l) => l.text)
    .map((l, k) => ({ ...l, at: 0.5 * fps + k * step }));

  return (
    <Paper>
      {countries.map((name, i) => {
        // Bigger countries look bigger, but small ones stay readable.
        const size = Math.min(slot * 0.82, 640) * Math.max(0.5, Math.pow(areas[i] / biggest, 0.35));
        const c = countryDrawing(name, size);
        const x = 60 + slot * (i + 0.5);
        const y = GROUND - LEG - c.box.y1;
        const fill = fills[chosen[i] ?? ORDER[i % 4]];
        const [cx, cy] = c.center;
        const eye = Math.max(20, size * 0.05);
        const line = lines.filter((l) => l.who === i && frame >= l.at).at(-1);
        const talking = line !== undefined && frame < line.at + Math.min(step, line.text.length * 2.2 + 8);
        const blink = (t + i * 1.3) % 3.1 < 0.12 ? 0.1 : 1;
        const look = i === 0 ? 1 : -1;
        const armY = cy + size * 0.06;
        const wave = Math.sin(t * 3 + i) * 10;
        const legs = [cx - size * 0.07, cx + size * 0.07];
        const id = `half-${i}`;
        return (
          <div key={name}>
            <PopIn from={i * 5} style={{ position: "absolute", left: x, top: y }}>
              <svg width={1} height={1} style={{ overflow: "visible", display: "block" }}>
                <defs>
                  <clipPath id={id}>
                    <rect x={cx + size * 0.04} y={-size} width={size * 2} height={size * 2} />
                  </clipPath>
                </defs>
                <g stroke={ink} strokeWidth={11} strokeLinecap="round" fill="none">
                  {legs.map((lx) => (
                    <path key={lx} d={`M${lx} ${c.bottomAt(lx) - 10}V${c.box.y1 + LEG - 8}`} />
                  ))}
                  <path d={`M${c.leftAt(armY) + 12} ${armY}l-80 ${56 + wave}`} />
                  <path d={`M${c.rightAt(armY) - 12} ${armY}l80 ${-56 + wave}`} />
                </g>
                {legs.map((lx, k) => (
                  <ellipse key={lx} cx={lx + (k ? 12 : -12)} cy={c.box.y1 + LEG - 6} rx={26} ry={12} fill={ink} />
                ))}
                <g transform={`rotate(${Math.sin(t * 2 + i) * 1.2})`}>
                  <path d={c.d} fill={fill} stroke={ink} strokeWidth={9} strokeLinejoin="round" />
                  <path d={c.d} fill="#000000" opacity={0.13} clipPath={`url(#${id})`} />
                  {[-1, 1].map((s) => (
                    <g key={s}>
                      <ellipse cx={cx + s * eye * 1.35} cy={cy - eye} rx={eye} ry={eye * 1.2 * blink} fill="#FFFFFF" stroke={ink} strokeWidth={5} />
                      <ellipse cx={cx + s * eye * 1.35 + look * eye * 0.25} cy={cy - eye * 0.85} rx={eye * 0.4} ry={eye * 0.55 * blink} fill={ink} />
                    </g>
                  ))}
                  {talking ? (
                    <ellipse cx={cx} cy={cy + eye * 1.1} rx={eye * 0.75} ry={eye * (0.2 + 0.5 * Math.abs(Math.sin(t * 13)))} fill="#5B1A16" stroke={ink} strokeWidth={5} />
                  ) : (
                    <path d={`M${cx - eye * 0.7} ${cy + eye}q${eye * 0.7} ${eye * 0.6} ${eye * 1.4} 0`} fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" />
                  )}
                </g>
                {gold?.toLowerCase() === name.toLowerCase() ? (
                  <g transform={`translate(${c.box.x0 - 30} ${c.box.y1 + LEG + 4})`}>
                    <Bars />
                  </g>
                ) : null}
              </svg>
            </PopIn>
            {line ? <Speech key={line.at} text={line.text} x={x + cx} y={y + c.box.y0 - 10} from={line.at} maxWidth={Math.min(760, slot)} /> : null}
          </div>
        );
      })}
    </Paper>
  );
};
