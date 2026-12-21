import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import charactersJson from "../../public/shared/characters/characters.json";
import { ink } from "../brand";
import type { ActProps } from "../types";
import { FloorProp, HandItem } from "./Act";
import { GROUND, SetBackdrop } from "./Backdrop";
import { Character, PopIn, type Look, type Mood } from "./Character";
import { MapNote } from "./WorldMap";
import { Speech } from "./Speech";

const characters = charactersJson as unknown as Record<string, { look: Look; mood?: Mood }>;

const Llama: React.FC<{ height: number; seed: number }> = ({ height, seed }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = Math.sin((frame / fps + seed * 0.6) * 6) * 14;
  return (
    <svg width={height * 0.95} height={height} viewBox="0 0 400 420" style={{ overflow: "visible" }}>
      <ellipse cx={190} cy={414} rx={150} ry={11} opacity={0.18} />
      <g stroke={ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" transform={`translate(0 ${-Math.abs(a) * 0.4})`}>
        {[110, 150, 250, 286].map((x, i) => (
          <path key={x} d={`M${x} 280V405`} strokeWidth={22} transform={`rotate(${i % 2 ? a : -a} ${x} 280)`} />
        ))}
        <path d="M74 200Q70 160 130 160H270Q300 150 296 60Q300 20 340 24Q392 30 388 66Q384 88 346 88Q350 190 322 250Q300 310 190 306Q70 306 74 200Z" fill="#EDE3D0" />
        <path d="M312 28L308 -8L330 18M338 24L346 -10L358 24" fill="#EDE3D0" />
        <circle cx={352} cy={50} r={6} fill={ink} />
        <path d="M120 130Q180 96 240 130L250 230Q180 256 110 230Z" fill="#B5472F" />
        <path d="M116 170Q180 146 244 170" stroke="#E9B82E" fill="none" strokeWidth={10} />
      </g>
    </svg>
  );
};

/** Characters doing something on a set while the narrator talks. */
export const ActScene: React.FC<ActProps> = ({ cast, set = "palace", props = [], pass, say, note, noteAt }) => {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const n = cast.length;
  const tall = n <= 3 ? 620 : 560;
  const gap = n > 1 ? Math.min(640, 1560 / n) : 0;
  const xOf = (i: number) => width / 2 + (i - (n - 1) / 2) * gap;
  const spots = n <= 1 ? [1430, 490, 1750] : n === 2 ? [960, 250, 1670] : n === 3 ? [(xOf(0) + xOf(1)) / 2, (xOf(1) + xOf(2)) / 2, 130] : [960, 150, 1770];
  const through = interpolate(frame, [0.3 * fps, durationInFrames * 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Whoever comes first sits on the armchair throne.
  const onThrone = props.some((p) => p.kind === "throne");

  // Lines take turns along the row of people; the last one stays up.
  const each = say ? Math.max(1.6, (durationInFrames / fps - 0.8) / say.length) : 0;
  const line = say ? Math.min(say.length - 1, Math.floor((t - 0.5) / each)) : -1;
  const speaker = line >= 0 ? line % n : -1;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ scale: String(1 + 0.05 * (frame / durationInFrames)), transformOrigin: "50% 70%" }}>
        <SetBackdrop name={set} />
        {onThrone ? (
          <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(${spots[0]} ${GROUND + 26})`}>
              <FloorProp kind="throne-back" k={1} />
            </g>
          </svg>
        ) : null}
        {cast.map(({ who, action = "stand", held, mood }, i) => {
          const c = characters[who];
          const llama = who === "llama";
          if (!c && !llama) throw new Error(`"${who}" is not in public/shared/characters/characters.json`);
          const moving = action === "walk" || action === "carry";
          const seated = onThrone && i === 0;
          const h = llama ? tall * 0.84 : seated ? 500 : tall;
          const w = llama ? h * 0.95 : (h * 300) / 620;
          const style = {
            position: "absolute",
            left: (seated ? spots[0] : xOf(i)) - w / 2 + (moving ? (frame / durationInFrames - 0.5) * 460 : 0),
            top: GROUND - h - (seated ? 130 : 0) + (n > 3 ? (i % 2) * 34 : 0),
            zIndex: i % 2,
          } as const;
          const body = llama ? (
            <Llama height={h} seed={i} />
          ) : (
            <Character
              look={c.look}
              mood={mood ?? c.mood}
              action={action}
              held={held}
              height={h}
              seed={i + 1}
              flip={!moving && n > 1 && i >= n / 2}
              talking={speaker === i && t < 0.5 + line * each + 1.4}
            />
          );
          return moving ? (
            <div key={i} style={style}>
              {body}
            </div>
          ) : (
            <PopIn key={i} from={i * 3} style={style}>
              {body}
            </PopIn>
          );
        })}
        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 3 }}>
          {props.map((p, i) => (
            <g key={i} transform={`translate(${spots[i] ?? 960} ${GROUND + 26})`}>
              <FloorProp kind={p.kind} k={p.change === "grow" ? 0.12 + 0.88 * through : p.change === "shrink" ? 1 - 0.72 * through : p.kind === "bills" ? 0.35 : 1} />
            </g>
          ))}
          {pass && n > 1
            ? [0, 1, 2].map((j) => {
                // Each item hops from hand to hand, first person to last, then starts over.
                const u = ((t * 0.5 + j / 3) % 1) * (n - 1);
                const i = Math.min(n - 2, Math.floor(u));
                const f = u - i;
                return (
                  <g key={j} transform={`translate(${xOf(i) + gap * f} ${GROUND - tall * 0.52 - Math.sin(f * Math.PI) * 110})`}>
                    <HandItem kind={pass} />
                  </g>
                );
              })
            : null}
        </svg>
      </AbsoluteFill>
      {say && line >= 0 ? <Speech key={line} text={say[line]} x={xOf(speaker)} y={GROUND - tall - 8} from={(0.5 + line * each) * fps} /> : null}
      <MapNote text={note} at={noteAt} />
    </AbsoluteFill>
  );
};
