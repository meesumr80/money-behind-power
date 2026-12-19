import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { MapProps } from "../types";
import { compareShapes, getPlace, project, regionCamera, regions } from "./geo";
import { MapNote, WorldMap } from "./WorldMap";

export const MapScene: React.FC<MapProps> = ({
  region = "world",
  zoomTo,
  highlight,
  countries = [],
  labels = [],
  note,
  noteAt,
  tilt,
  compare,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();

  const from = regionCamera(region, width, height);
  let to = { ...from, k: from.k * 1.08 };
  if (zoomTo && regions[zoomTo]) {
    to = regionCamera(zoomTo, width, height);
  } else if (zoomTo) {
    const p = getPlace(zoomTo);
    const [x, y] = project(p.lon, p.lat);
    to = { x, y, k: from.k * 2.4 };
  }

  const t = interpolate(frame, [0.4 * fps, Math.max(0.5 * fps, Math.min(3 * fps, durationInFrames * 0.75))], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.25, 1),
  });
  // Geometric zoom: constant perceived speed, with the target staying on a straight screen path.
  const k = from.k * Math.pow(to.k / from.k, t);
  const s = to.k === from.k ? t : (1 / from.k - 1 / k) / (1 / from.k - 1 / to.k);
  const drift = 1 + 0.03 * (frame / durationInFrames); // never fully static
  const camera = { x: from.x + (to.x - from.x) * s, y: from.y + (to.y - from.y) * s, k: k * drift };

  const focal = zoomTo && !regions[zoomTo] ? [zoomTo] : [];
  const ids = [...focal, ...labels.filter((l) => !focal.includes(l))];

  return (
    <>
      <WorldMap
        camera={camera}
        tilt={tilt}
        countries={[...countries, ...(compare ? [compare.over] : [])]}
        fill={highlight ?? "red"}
        copies={
          compare
            ? compareShapes(compare.country, compare.count, compare.over).map((c, i) => ({ ...c, label: String(i + 1), from: (1.3 + i * 0.35) * fps }))
            : []
        }
        markers={ids.map((id, i) => {
          const p = getPlace(id);
          return { key: id, label: p.name, at: project(p.lon, p.lat), focal: focal.includes(id), from: (0.9 + i * 0.35) * fps };
        })}
      />
      <MapNote text={note} at={noteAt} />
    </>
  );
};
