import { useCurrentFrame, useVideoConfig } from "remotion";
import { fonts, ink } from "../brand";
import type { CaptionPage } from "../types";

/** Burned-in captions, 2-5 words at a time. Pages come from `npm run sync`. */
export const Captions: React.FC<{ pages: CaptionPage[] }> = ({ pages }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  let lo = 0;
  let hi = pages.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (pages[mid].start <= t) lo = mid;
    else hi = mid - 1;
  }
  const page = pages[lo];
  if (!page || t < page.start || t >= page.end) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 160,
        right: 160,
        bottom: 80,
        textAlign: "center",
        fontFamily: fonts.hand,
        fontSize: 72,
        color: "#FFFFFF",
        WebkitTextStroke: `10px ${ink}`,
        paintOrder: "stroke fill",
      }}
    >
      {page.words.map((w, i) => (
        <span key={i} style={{ opacity: t >= w.s ? 1 : 0.55 }}>
          {w.t}{" "}
        </span>
      ))}
    </div>
  );
};
