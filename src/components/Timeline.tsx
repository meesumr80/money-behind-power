import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fills, ink } from "../brand";
import type { TimelineProps } from "../types";
import { Paper } from "./Backdrop";
import { PopIn } from "./Character";
import { HandText } from "./HandText";

const COLORS = [fills.red, fills.gold, fills.blue, fills.green];

/** Dates that arrive one by one along a line. */
export const Timeline: React.FC<TimelineProps> = ({ events }) => {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  const gap = 1560 / events.length;
  const xOf = (i: number) => width / 2 + (i - (events.length - 1) / 2) * gap;
  const fromOf = (i: number) => (0.4 + (i * Math.max(0.6, durationInFrames / fps - 2)) / events.length) * fps;
  const line = interpolate(frame, [0, fromOf(events.length - 1)], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Paper />
      <svg width={width} height={1080} style={{ position: "absolute" }}>
        <path d={`M120 560H${120 + (width - 240) * line}`} stroke={ink} strokeWidth={14} strokeLinecap="round" />
      </svg>
      {events.map(({ date, text }, i) => (
        <div key={i}>
          <PopIn from={fromOf(i)} style={{ position: "absolute", left: xOf(i) - 44, top: 516 }}>
            <svg width={88} height={88}>
              <circle cx={44} cy={44} r={36} fill={COLORS[i % COLORS.length]} stroke={ink} strokeWidth={8} />
            </svg>
          </PopIn>
          <HandText text={date} size={150} color={ink} outline={null} from={fromOf(i) + 4} style={{ position: "absolute", left: xOf(i) - gap / 2, width: gap, top: 310, textAlign: "center" }} />
          <HandText text={text} size={96} color={ink} outline={null} from={fromOf(i) + 10} style={{ position: "absolute", left: xOf(i) - gap / 2, width: gap, top: 640, textAlign: "center" }} />
        </div>
      ))}
    </AbsoluteFill>
  );
};
