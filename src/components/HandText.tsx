import { Easing, interpolate, useCurrentFrame } from "remotion";
import { fonts, ink } from "../brand";

/** Hand lettering whose letters drop in one by one. */
export const HandText: React.FC<{
  text: string;
  size?: number;
  color?: string;
  /** Outline color; pass null for plain text. */
  outline?: string | null;
  /** Frame the first letter lands. */
  from?: number;
  style?: React.CSSProperties;
}> = ({ text, size = 72, color = "#FFFFFF", outline = ink, from = 0, style }) => {
  const frame = useCurrentFrame();
  let n = 0;
  return (
    <div
      style={{
        fontFamily: fonts.hand,
        fontSize: size,
        lineHeight: 1.08,
        color,
        WebkitTextStroke: outline ? `${Math.max(4, size * 0.13)}px ${outline}` : undefined,
        paintOrder: "stroke fill",
        strokeLinejoin: "round",
        ...style,
      }}
    >
      {text.split(" ").map((word, w) => (
        <span key={w} style={{ display: "inline-block", whiteSpace: "pre" }}>
          {[...(w ? ` ${word}` : word)].map((ch, i) => {
            const at = from + n++ * 1.2;
            const t = interpolate(frame, [at, at + 7], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.back(1.6)),
            });
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  whiteSpace: "pre",
                  opacity: Math.min(1, t * 1.5),
                  translate: `0 ${(1 - t) * size * 0.6}px`,
                  rotate: `${(1 - t) * 18}deg`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
};
