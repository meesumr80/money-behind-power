import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import charactersJson from "../../public/shared/characters/characters.json";
import type { SkitProps } from "../types";
import { GROUND, SetBackdrop } from "./Backdrop";
import { Character, PopIn, type Look, type Mood } from "./Character";
import { Speech } from "./Speech";

type Entry = { look: Look; mood?: Mood };
const characters = charactersJson as unknown as Record<string, Entry>;
const FALLBACK: Entry = { look: { outfit: "#6B7A8F" } };
const TALL = 640;

export const Skit: React.FC<SkitProps & { base: string }> = ({ lines, set = "palace", base }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  const cast = [...new Set(lines.map((l) => l.who))];
  const current = lines.findLast((l) => t >= l.start);
  const gap = Math.min(620, 1500 / cast.length);
  const xOf = (i: number) => width / 2 + (i - (cast.length - 1) / 2) * gap;

  return (
    <AbsoluteFill>
      <SetBackdrop name={set} />
      {cast.map((who, i) => {
        const c = characters[who] ?? FALLBACK;
        return (
          <PopIn key={who} from={i * 4} style={{ position: "absolute", left: xOf(i) - (TALL * 300) / 620 / 2, top: GROUND - TALL }}>
            <Character look={c.look} mood={c.mood} height={TALL} seed={i + 1} flip={i >= cast.length / 2} talking={current?.who === who && t < current.end} />
          </PopIn>
        );
      })}
      {current ? (
        <Speech key={current.start} text={current.text} x={xOf(cast.indexOf(current.who))} y={GROUND - TALL + 10} from={current.start * fps} />
      ) : null}
      {lines.map((l, i) =>
        l.missing ? null : (
          <Sequence key={i} name={l.who} from={Math.round(l.start * fps)} layout="none">
            <Audio src={staticFile(`${base}/${l.audio}`)} />
          </Sequence>
        ),
      )}
    </AbsoluteFill>
  );
};
