import { geoMercator, geoPath } from "d3-geo";
import type { MultiPolygon } from "geojson";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { borders } from "../content";
import { ink } from "../brand";
import type { BorderProps } from "../types";
import { getPlace } from "./geo";
import { HandText } from "./HandText";
import { Marches, PlaceDots, PlaceNames, placesOf } from "./Marches";

const SEA = "#12305A";
const LAND = "#8D949B";
/** Small separate states: quiet, but different from their neighbors. */
const QUIET = ["#B7A77E", "#9DB08A", "#C69F86", "#A79BB8", "#8FB0B5", "#CDB98F"];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Lands on a dated map, changing color as they change hands. Data: public/shared/maps/borders. */
export const BorderScene: React.FC<BorderProps> = ({ story, years, only, labels = [], arrows = [], clash = [], zoom, note, noteAt = 0.8 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const data = borders[story];
  if (!data) throw new Error(`No border data for "${story}". Add public/shared/maps/borders/${story}.json`);
  for (const y of years) if (!data.states[y]) throw new Error(`"${story}" has no borders for ${y}. Use ${Object.keys(data.states).join(", ")}`);

  // Corners of the part of the map to show.
  const corners = zoom?.length
    ? zoom.map(getPlace).flatMap((p) => [[p.lon - 2, p.lat - 1.2], [p.lon + 2, p.lat + 1.2]])
    : [[data.view[0], data.view[1]], [data.view[2], data.view[3]], ...arrows.flatMap((a) => a.via).map(getPlace).map((p) => [p.lon, p.lat])];
  const projection = geoMercator().fitExtent(
    [[60, 60], [width - 60, height - 60]],
    { type: "MultiPoint", coordinates: corners },
  );
  const path = geoPath(projection);
  const at = (p: [number, number]) => projection(p) as [number, number];
  const onMap = (lon: number, lat: number) => at([lon, lat]);
  // Too many names would cover the map.
  const stops = placesOf(arrows, clash);
  const named = stops.length > 5 ? [] : stops;

  // Each year gets an equal share of the scene, then its lands change one after another.
  const changeAt = (i: number) => (durationInFrames * i) / years.length;
  const now = years.reduce((n, _, i) => (i > 0 && frame >= changeAt(i) ? i : n), 0);

  const separate = Object.keys(data.lands).filter((k) => data.separate.includes(k));
  const colorOf = (land: string, year: string) => {
    const group = Object.entries(data.states[year]).find(([, ids]) => ids.includes(land))?.[0];
    if (group && (!only || only.includes(group))) return data.groups[group].color;
    return data.separate.includes(land) && !only ? QUIET[separate.indexOf(land) % QUIET.length] : LAND;
  };
  const ids = Object.keys(data.lands).sort((a, b) => Number(data.underlay.includes(b)) - Number(data.underlay.includes(a)));
  const appear = interpolate(frame, [0, 0.5 * fps], [0, 1], clamp);
  const year = years[now].replace(/\D+$/, "");
  const shown = labels.filter((g) => data.states[years[now]][g]);

  return (
    <AbsoluteFill style={{ backgroundColor: SEA, overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: String(1 + 0.04 * (frame / durationInFrames)) }}>
        <svg width={width} height={height}>
          <path d={path(data.land as MultiPolygon) ?? ""} fill={LAND} stroke="#6F767D" strokeWidth={2} />
          {ids.map((id, n) => {
            // Walk through the years: color now, with the latest change blending in.
            const from = changeAt(now) + (n % 7) * 2;
            const prev = years[Math.max(0, now - 1)];
            const [a, b] = [colorOf(id, prev), colorOf(id, years[now])];
            const k = now === 0 ? 1 : interpolate(frame, [from, from + 12], [0, 1], clamp);
            const fill = a === b ? b : interpolateColors(k, [0, 1], [a, b]);
            const under = data.underlay.includes(id);
            // A whole-country outline sits under its parts and only shows in years that name it.
            if (under && b === LAND) return null;
            const flash = a === b || now === 0 ? 0 : Math.sin(Math.PI * k);
            const united = !under && Object.values(data.states[years[now]]).some((g) => g.includes(id) && g.some((x) => data.underlay.includes(x)));
            return (
              <path
                key={id}
                d={path(data.lands[id] as MultiPolygon) ?? ""}
                fill={fill}
                stroke={united ? fill : "#FFFFFF"}
                strokeWidth={united ? 2 : under ? 4 : fill === LAND ? 1 : 3 + flash * 6}
                strokeLinejoin="round"
                opacity={under ? k * appear : appear}
              />
            );
          })}
          <PlaceDots ids={stops} at={onMap} />
        </svg>
        <PlaceNames ids={named} clash={clash} at={onMap} />
        {shown.map((g, i) => {
          const [x, y] = at(data.groups[g].at);
          return (
            <HandText
              key={`${g}${now}`}
              text={data.groups[g].name}
              size={g === "prussia" || g === "austria" || data.states[years[now]][g].length > 9 ? 76 : 54}
              from={(now ? changeAt(now) : 0.5 * fps) + 6 + i * 5}
              style={{ position: "absolute", left: x - 450, width: 900, top: y - 40, textAlign: "center" }}
            />
          );
        })}
        <svg width={width} height={height} style={{ position: "absolute" }}>
          <Marches arrows={arrows} clash={clash} at={onMap} colorOf={(c) => data.groups[c]?.color ?? c} />
        </svg>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 60, bottom: 50, padding: "8px 34px 14px", borderRadius: 20, background: "#FFFFFF", border: `6px solid ${ink}` }}>
        <HandText key={year} text={year} size={104} color={ink} outline={null} from={now ? changeAt(now) : 2} />
      </div>
      {note ? <HandText text={note} size={104} from={noteAt * fps} color="#FFE27A" style={{ position: "absolute", left: 60, top: 46, width: 1100 }} /> : null}
    </AbsoluteFill>
  );
};
