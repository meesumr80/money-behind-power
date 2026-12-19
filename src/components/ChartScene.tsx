import { scaleLinear } from "d3-scale";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fills, fonts, ink } from "../brand";
import type { ChartProps } from "../types";
import { MissingAsset, Paper } from "./Backdrop";
import { HandText } from "./HandText";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** One series: gold for the story, crimson for crashes. Draws itself left to right. */
export const ChartScene: React.FC<ChartProps> = ({
  data,
  chartType = "line",
  title,
  unit,
  source,
  crash = [],
  rows,
  missing,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (missing || rows.length === 0) return <MissingAsset file={data} label="CSV with a header row: x,value" />;

  const m = { top: 270, right: 220, bottom: 260, left: 220 };
  const xs = rows.map((r) => Number(r.x));
  const numericX = chartType === "line" && xs.every((v) => !Number.isNaN(v));
  const band = (width - m.left - m.right) / rows.length;
  const xScale = scaleLinear()
    .domain([Math.min(...xs), Math.max(...xs)])
    .range([m.left, width - m.right]);
  const x = (i: number) => (numericX ? xScale(xs[i]) : m.left + band * (i + 0.5));
  const y = scaleLinear()
    .domain([Math.min(0, ...rows.map((r) => r.y)), Math.max(0, ...rows.map((r) => r.y))])
    .nice(5)
    .range([height - m.bottom, m.top]);

  const progress = interpolate(
    frame,
    [0.4 * fps, Math.max(0.5 * fps, Math.min(4 * fps, durationInFrames * 0.7))],
    [0, 1],
    { ...clamp, easing: Easing.inOut(Easing.cubic) },
  );
  const head = m.left + (width - m.left - m.right) * progress;
  const points = rows.map((r, i) => [x(i), y(r.y)] as const);
  const last = points[points.length - 1];
  const line = `M${points.map((p) => p.join(" ")).join("L")}`;
  const every = Math.ceil(rows.length / 10);
  const tick = { fontFamily: fonts.hand, fontSize: 42, fill: ink } as const;

  return (
    <Paper>
      <div style={{ position: "absolute", left: m.left, top: 80, right: m.right }}>
        {title ? <HandText text={title} size={92} color={ink} outline={null} /> : null}
        {unit ? (
          <div style={{ fontFamily: fonts.hand, fontSize: 46, color: ink, opacity: 0.75 }}>{unit}</div>
        ) : null}
      </div>
      <svg width={width} height={height} style={{ position: "absolute" }}>
        <defs>
          <clipPath id="reveal">
            <rect x={0} y={0} width={head} height={height} />
          </clipPath>
          <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={fills.gold} stopOpacity=".5" />
            <stop offset="1" stopColor={fills.gold} stopOpacity="0" />
          </linearGradient>
        </defs>
        {y.ticks(5).map((v) => (
          <g key={v}>
            <line
              x1={m.left}
              x2={width - m.right}
              y1={y(v)}
              y2={y(v)}
              stroke={ink}
              strokeOpacity={v === 0 ? 1 : 0.16}
              strokeWidth={v === 0 ? 6 : 3}
              strokeLinecap="round"
            />
            <text x={m.left - 24} y={y(v) + 10} textAnchor="end" {...tick}>
              {v.toLocaleString("en-US")}
            </text>
          </g>
        ))}
        {(numericX
          ? xScale.ticks(8).map((v) => ({ label: String(v), at: xScale(v) }))
          : rows.map((r, i) => ({ label: r.x, at: x(i) })).filter((_, i) => i % every === 0)
        ).map((l) => (
          <text key={l.label} x={l.at} y={height - m.bottom + 48} textAnchor="middle" {...tick}>
            {l.label}
          </text>
        ))}

        {chartType === "bar"
          ? rows.map((r, i) => {
              const at = (i / rows.length) * 0.7;
              const grow = interpolate(progress, [at, at + 0.3], [0, 1], clamp);
              const h = Math.abs(y(r.y) - y(0)) * grow;
              const w = Math.min(band * 0.7, 120);
              return (
                <rect
                  key={r.x}
                  x={x(i) - w / 2}
                  width={w}
                  y={r.y >= 0 ? y(0) - h : y(0)}
                  height={h}
                  rx={6}
                  stroke={ink}
                  strokeWidth={6}
                  strokeLinejoin="round"
                  fill={crash.includes(r.x) ? fills.red : fills.gold}
                />
              );
            })
          : null}

        {chartType === "line" ? (
          <>
            <g clipPath="url(#reveal)">
              <path d={`${line}L${last[0]} ${y(0)}L${points[0][0]} ${y(0)}Z`} fill="url(#area)" />
              <path d={line} fill="none" stroke={ink} strokeWidth={20} strokeLinejoin="round" strokeLinecap="round" />
              <path d={line} fill="none" stroke={fills.gold} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
            </g>
            {rows.map((r, i) =>
              crash.includes(r.x) && points[i][0] <= head ? (
                <g key={r.x}>
                  <line
                    x1={points[i][0]}
                    x2={points[i][0]}
                    y1={m.top}
                    y2={y(0)}
                    stroke={fills.red}
                    strokeWidth={6}
                    strokeDasharray="4 16"
                    strokeLinecap="round"
                  />
                  <circle cx={points[i][0]} cy={points[i][1]} r={17} fill={fills.red} stroke={ink} strokeWidth={5} />
                  <text x={points[i][0]} y={m.top - 16} textAnchor="middle" {...tick}>
                    {r.x}
                  </text>
                </g>
              ) : null,
            )}
            {progress === 1 ? (
              <>
                <circle cx={last[0]} cy={last[1]} r={17} fill={fills.gold} stroke={ink} strokeWidth={5} />
                <text x={last[0] + 32} y={last[1] + 12} {...tick} fontSize={64}>
                  {rows[rows.length - 1].y.toLocaleString("en-US")}
                </text>
              </>
            ) : null}
          </>
        ) : null}
      </svg>
      {source ? (
        <div
          style={{
            position: "absolute",
            right: 48,
            bottom: 32,
            fontFamily: fonts.hand,
            fontSize: 34,
            color: ink,
            opacity: 0.75,
          }}
        >
          Source: {source}
        </div>
      ) : null}
    </Paper>
  );
};
