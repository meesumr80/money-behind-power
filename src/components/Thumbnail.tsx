import { AbsoluteFill, Img, staticFile } from "remotion";
import { colors, fonts } from "../brand";
import type { ThumbSpec } from "../types";
import { fit, getPlace, project, regionCamera, unwrap } from "./geo";
import { WorldMap } from "./WorldMap";

const Vignette: React.FC<{ strength: number }> = ({ strength }) => (
  <AbsoluteFill
    style={{ background: `radial-gradient(ellipse at center, transparent 45%, ${colors.navy} 115%)`, opacity: strength }}
  />
);

const W = 1280;
const H = 720;

const Mountain: React.FC<{ cx: number }> = ({ cx }) => (
  <g transform={`translate(${cx} 0)`}>
    <ellipse cx={0} cy={400} rx={560} ry={420} fill="url(#tglow)" />
    <path
      d="M-470 720L-300 500L-215 430L-95 235L-30 165L25 150L75 190L150 320L265 440L330 520L470 720Z"
      fill="url(#tgold)"
    />
    <path
      d="M25 150L75 190L150 320L265 440L330 520L470 720L120 720L150 560L70 430L90 300Z"
      fill={colors.goldDark}
      opacity=".6"
    />
    <path d="M-95 235L-60 330L-120 440L-60 560L-110 720L-260 720L-190 560L-215 430Z" fill="#FFF0B0" opacity=".28" />
  </g>
);

const MapFocal: React.FC<{ spec: ThumbSpec }> = ({ spec }) => {
  const map = spec.map ?? {};
  const pts = unwrap(map.route ?? []);
  const place = map.zoomTo ? getPlace(map.zoomTo) : null;
  const camera = pts.length > 1 ? fit(pts, W, H, 0.6) : regionCamera(map.region ?? "world", W, H);
  return (
    <WorldMap
      camera={camera}
      tilt={0}
      countries={map.countries}
      markers={[
        ...(place ? [{ key: "focal", label: "", at: project(place.lon, place.lat), focal: true, from: -60 }] : []),
        ...pts.slice(1).map((at, i) => ({ key: String(i), label: "", at, from: -60 })),
      ]}
      overlay={(toScreen) =>
        pts.slice(0, -1).map((p, i) => {
          const a = toScreen(p);
          const b = toScreen(pts[i + 1]);
          const c = [(a[0] + b[0]) / 2 - 60, (a[1] + b[1]) / 2 - 120];
          return (
            <path key={i} d={`M${a}Q${c} ${b}`} fill="none" stroke={colors.gold} strokeWidth={16} strokeLinecap="round" />
          );
        })
      }
    />
  );
};

export const Thumbnail: React.FC<{ video: string; spec: ThumbSpec }> = ({ video, spec }) => {
  const side = spec.textSide ?? "left";
  const cx = side === "left" ? 860 : 420;
  const file = (p: string) => staticFile(`videos/${video}/${p}`);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at ${(cx / W) * 100}% 50%, #3A4C66, ${colors.slate} 50%, ${colors.navy})`,
      }}
    >
      {spec.background ? (
        <Img
          src={file(spec.background)}
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "saturate(.25) brightness(.6)",
          }}
        />
      ) : null}
      {spec.focal === "map" ? <MapFocal spec={spec} /> : null}
      <Vignette strength={0.6} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="tgold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFF0B0" />
            <stop offset=".45" stopColor={colors.gold} />
            <stop offset="1" stopColor={colors.goldDark} />
          </linearGradient>
          <radialGradient id="tglow">
            <stop offset="0" stopColor={colors.gold} stopOpacity=".6" />
            <stop offset="1" stopColor={colors.gold} stopOpacity="0" />
          </radialGradient>
        </defs>
        {spec.focal === "mountain" ? <Mountain cx={cx} /> : null}
        {spec.focal === "image" ? <ellipse cx={cx} cy={380} rx={480} ry={400} fill="url(#tglow)" /> : null}
      </svg>
      {spec.focal === "image" && spec.image ? (
        <Img
          src={file(spec.image)}
          style={{
            position: "absolute",
            left: cx - 400,
            top: 40,
            width: 800,
            height: 680,
            objectFit: "contain",
            objectPosition: "bottom",
          }}
        />
      ) : null}
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {spec.accent === "crack" ? (
          <path
            transform={`translate(${cx} 0)`}
            d="M18 150L48 250L0 330L52 420L-20 520L40 610L-10 720L40 720L86 606L34 522L98 416L44 334L88 246Z"
            fill={colors.crimson}
          />
        ) : null}
        {spec.accent === "arrow-down" ? (
          <path
            transform={`translate(${cx} 110)`}
            d="M-45 0H45V300H120L0 480L-120 300H-45Z"
            fill={colors.crimson}
            stroke={colors.navy}
            strokeWidth={8}
          />
        ) : null}
      </svg>
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          [side]: 56,
          width: 640,
          display: "flex",
          alignItems: "center",
          justifyContent: side === "left" ? "flex-start" : "flex-end",
          textAlign: side,
          fontFamily: fonts.thumb,
          fontSize: spec.text.length > 9 ? 168 : 220,
          lineHeight: 1.04,
          color: colors.text,
          textShadow: "0 8px 24px rgba(0,0,0,.95), 0 0 60px rgba(0,0,0,.8)",
        }}
      >
        {spec.text}
      </div>
    </AbsoluteFill>
  );
};
