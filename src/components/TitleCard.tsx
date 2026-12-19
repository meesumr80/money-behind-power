import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fills, ink } from "../brand";
import type { TitleProps } from "../types";
import { Paper } from "./Backdrop";
import { HandText } from "./HandText";

/** Chapter card: hand lettering on paper, underlined with a gold brush stroke. */
export const TitleCard: React.FC<TitleProps> = ({ text, number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = interpolate(frame, [0.6 * fps, 1.2 * fps], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <Paper>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 200px 60px" }}>
        {number ? <HandText text={number} size={120} color={fills.red} outline="#FFFFFF" /> : null}
        <HandText text={text} size={text.length > 24 ? 150 : 190} color={ink} outline="#FFFFFF" from={0.15 * fps} style={{ textWrap: "balance" }} />
        <svg width={760} height={60} viewBox="0 0 760 60" style={{ marginTop: 18 }}>
          <path d="M14 34Q180 12 380 30T746 24" pathLength={1} strokeDasharray={1} strokeDashoffset={draw} fill="none" stroke={fills.gold} strokeWidth={18} strokeLinecap="round" opacity={draw === 1 ? 0 : 1} />
        </svg>
      </AbsoluteFill>
    </Paper>
  );
};
