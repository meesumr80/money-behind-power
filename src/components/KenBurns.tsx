import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ink } from "../brand";
import type { ImageProps } from "../types";
import { MissingAsset, Paper } from "./Backdrop";
import { HandText } from "./HandText";

// [scale from, scale to, x% from, x% to]
const MOTIONS: Record<string, [number, number, number, number]> = {
  "kenburns-in": [1, 1.1, 0, 0],
  "kenburns-out": [1.1, 1, 0, 0],
  "pan-left": [1.1, 1.1, 2.5, -2.5],
  "pan-right": [1.1, 1.1, -2.5, 2.5],
  still: [1, 1, 0, 0],
};

/** A painting or photo: a rounded card on paper with a hand-lettered note, or edge to edge with full=yes. */
export const KenBurns: React.FC<ImageProps & { base: string }> = ({
  src,
  base,
  motion = "kenburns-in",
  focus = "center",
  full,
  note,
  noteAt = 0.6,
  missing,
  label,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  if (missing) return <MissingAsset file={src} label={label} />;

  const [s0, s1, x0, x1] = MOTIONS[motion] ?? MOTIONS["kenburns-in"];
  const ease = { easing: Easing.inOut(Easing.sin), extrapolateRight: "clamp" as const };
  const move = {
    scale: String(interpolate(frame, [0, durationInFrames], [s0, s1], ease)),
    translate: `${interpolate(frame, [0, durationInFrames], [x0, x1], ease)}% 0`,
    transformOrigin: focus,
  };
  const url = staticFile(`${base}/${src}`);

  if (full) {
    return (
      <AbsoluteFill style={{ backgroundColor: ink, overflow: "hidden" }}>
        <Img src={url} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: focus, ...move }} />
        {note ? <HandText text={note} size={110} from={noteAt * fps} style={{ position: "absolute", left: 120, right: 120, bottom: 90, textAlign: "center" }} /> : null}
      </AbsoluteFill>
    );
  }

  const pop = interpolate(frame, [0, 8, 12], [0.9, 1.015, 1], { extrapolateRight: "clamp" });
  return (
    <Paper>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 36 }}>
        <div style={{ borderRadius: 22, overflow: "hidden", boxShadow: "0 10px 34px rgba(34,28,23,.4)", scale: String(pop), display: "flex" }}>
          <Img src={url} style={{ display: "block", maxWidth: 1400, maxHeight: note ? 800 : 940, ...move }} />
        </div>
        {note ? <HandText text={note} size={92} color={ink} outline="#FFFFFF" from={noteAt * fps} /> : null}
      </AbsoluteFill>
    </Paper>
  );
};
