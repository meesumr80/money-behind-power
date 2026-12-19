import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts, ink } from "../brand";
import type { QuoteProps } from "../types";
import { Paper } from "./Backdrop";

/** Period document with one highlighted phrase. Real quotes only: give the source. */
export const QuoteCard: React.FC<QuoteProps> = ({ text, source, highlight }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const at = highlight ? text.indexOf(highlight) : -1;
  const sweep = interpolate(frame, [1 * fps, 2 * fps], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Paper color="#A88B66">
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            width: 1340,
            padding: "90px 110px 70px",
            background: "#F0E4C6",
            border: `6px solid ${ink}`,
            borderRadius: 14,
            boxShadow: "0 16px 0 rgba(34,28,23,.25)",
            rotate: "-1.2deg",
            scale: String(interpolate(frame, [0, durationInFrames], [1, 1.05])),
            color: ink,
            fontFamily: fonts.document,
          }}
        >
          <div style={{ fontSize: 76, lineHeight: 1.35 }}>
            {at >= 0 && highlight ? (
              <>
                {text.slice(0, at)}
                <span
                  style={{
                    backgroundImage: "linear-gradient(rgba(233,184,46,.8), rgba(233,184,46,.8))",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: `${sweep}% 100%`,
                  }}
                >
                  {highlight}
                </span>
                {text.slice(at + highlight.length)}
              </>
            ) : (
              text
            )}
          </div>
          {source ? <div style={{ marginTop: 44, fontSize: 42, textAlign: "right", color: "#5A4730" }}>{source}</div> : null}
        </div>
      </AbsoluteFill>
    </Paper>
  );
};
