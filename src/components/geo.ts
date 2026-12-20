import { geoArea, geoAzimuthalEqualArea, geoCentroid, geoDistance, geoMercator, geoPath, geoRotation } from "d3-geo";
import type { Feature, FeatureCollection, Geometry, MultiPolygon, Polygon, Position } from "geojson";
import { feature, merge, mesh } from "topojson-client";
import world from "world-atlas/countries-50m.json";
import placesJson from "../../public/shared/maps/places.json";

// Natural Earth (public domain). Borders are MODERN: say so when a scene is about an older period.
const topo = world as any;

export type Place = { name: string; lon: number; lat: number };
export const places = placesJson.places as Record<string, Place>;
export const regions = placesJson.regions as unknown as Record<string, [number, number, number, number]>;

/** Map units: the whole world is W wide. Everything is drawn once, then moved by the camera. */
export const W = 4000;
const projection = geoMercator()
  .scale(W / (2 * Math.PI))
  .translate([W / 2, W / 2]);
const path = geoPath(projection);

export const project = (lon: number, lat: number) => projection([lon, lat]) as [number, number];

const collection = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>;
const byName = new Map(collection.features.map((c) => [c.properties.name.toLowerCase(), path(c) ?? ""]));

export const countryPath = (name: string) => {
  const d = byName.get(name.toLowerCase());
  if (!d) throw new Error(`Unknown country "${name}". Use the Natural Earth name, e.g. "Spain", "Netherlands".`);
  return d;
};
/** Several countries as one shape, without the borders between them. */
export const mergedPath = (names: string[]) => {
  const wanted = names.map((n) => n.toLowerCase());
  const found = topo.objects.countries.geometries.filter((g: any) => wanted.includes(g.properties.name.toLowerCase()));
  if (found.length < wanted.length) throw new Error(`Unknown country in: ${names.join(", ")}`);
  return path(merge(topo, found)) ?? "";
};
/** Any shape (such as an old border) in the same map units. */
export const shapePath = (g: unknown) => path(g as never) ?? "";
export const landPath = path(feature(topo, topo.objects.land) as never) ?? "";
export const borderPath = path(mesh(topo, topo.objects.countries, (a, b) => a !== b)) ?? "";

export const getPlace = (id: string): Place => {
  const p = places[id];
  if (!p) throw new Error(`Unknown place "${id}". Add it to public/shared/maps/places.json.`);
  return p;
};

/** Consecutive points take the shorter way round, so Acapulco -> Manila crosses the Pacific. */
export const unwrap = (ids: string[]) => {
  const pts: [number, number][] = [];
  for (const id of ids) {
    const p = getPlace(id);
    const [x0, y] = project(p.lon, p.lat);
    let x = x0;
    const prev = pts.at(-1);
    if (prev) {
      while (x - prev[0] > W / 2) x -= W;
      while (prev[0] - x > W / 2) x += W;
    }
    pts.push([x, y]);
  }
  return pts;
};

export type Camera = { x: number; y: number; k: number };

export const fit = (pts: [number, number][], vw: number, vh: number, pad = 0.62, maxK = 9): Camera => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((vw * pad) / Math.max(1, x1 - x0), (vh * pad) / Math.max(1, y1 - y0), maxK);
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, k };
};

export const regionCamera = (id: string, vw: number, vh: number) => {
  const r = regions[id];
  if (!r) throw new Error(`Unknown region "${id}". Add it to public/shared/maps/places.json.`);
  return fit([project(r[0], r[3]), project(r[2], r[1])], vw, vh, 0.95);
};

type Shape = Feature<MultiPolygon>;

/** The main landmass plus nearby islands: no overseas territories. */
const mainland = (name: string): Shape => {
  const f = collection.features.find((c) => c.properties.name.toLowerCase() === name.toLowerCase());
  if (!f) throw new Error(`Unknown country "${name}".`);
  const g = f.geometry as Polygon | MultiPolygon;
  const polys = (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map((coordinates) => {
    const p = { type: "Polygon" as const, coordinates };
    return { coordinates, area: geoArea(p), center: geoCentroid(p) };
  });
  const main = polys.reduce((a, b) => (b.area > a.area ? b : a));
  const reach = Math.max(0.12, Math.sqrt(main.area));
  return {
    type: "Feature",
    properties: {},
    geometry: {
      type: "MultiPolygon",
      coordinates: polys
        .filter((p) => p.area > main.area * 0.0005 && geoDistance(p.center, main.center) < reach)
        .map((p) => p.coordinates),
    },
  };
};

/** True-size copies of one country laid over another (Mercator-correct). Returns path + center for each. */
export const compareShapes = (country: string, count: number, over: string) => {
  const shape = mainland(country);
  const from = geoCentroid(shape);
  const target = geoCentroid(mainland(over));
  const toZero = geoRotation([-from[0], -from[1]]);
  const place = (lon: number, lat: number): Shape => {
    const out = geoRotation([-lon, -lat]);
    const move = (p: Position) => out.invert(toZero(p as [number, number])) as Position;
    return {
      ...shape,
      geometry: {
        type: "MultiPolygon",
        coordinates: shape.geometry.coordinates.map((poly) => poly.map((ring) => ring.map(move))),
      },
    };
  };
  const [[x0, y0], [x1, y1]] = path.bounds(place(target[0], target[1]));
  const cols = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / cols);
  const [cx, cy] = project(target[0], target[1]);
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / cols);
    const inRow = row === rows - 1 ? count - row * cols : cols;
    const x = cx + ((i % cols) - (inRow - 1) / 2) * (x1 - x0) * 0.95;
    const y = cy + (row - (rows - 1) / 2) * (y1 - y0) * 0.85;
    const at = projection.invert!([x, y]) as [number, number];
    return { d: path(place(at[0], at[1])) ?? "", at: [x, y] as [number, number] };
  });
};

/** One country as a drawing, centered on 0,0. `size` is the longer side. */
export const countryDrawing = (name: string, size: number) => {
  const shape = mainland(name);
  const c = geoCentroid(shape);
  const proj = geoAzimuthalEqualArea()
    .rotate([-c[0], -c[1]])
    .fitExtent([[-size / 2, -size / 2], [size / 2, size / 2]], shape);
  const p = geoPath(proj);
  const points = shape.geometry.coordinates.reduce((a, b) => (b[0].length > a[0].length ? b : a))[0].map(
    (q) => proj(q as [number, number]) as [number, number],
  );
  const [[x0, y0], [x1, y1]] = p.bounds(shape);
  const center = p.centroid(shape);
  const near = (axis: 0 | 1, v: number, tolerance: number) => points.filter((q) => Math.abs(q[axis] - v) < tolerance);
  const t = size * 0.05;
  return {
    d: p(shape) ?? "",
    area: geoArea(shape),
    box: { x0, y0, x1, y1 },
    center,
    bottomAt: (x: number) => Math.max(center[1], ...near(0, x, t).map((q) => q[1])),
    leftAt: (y: number) => Math.min(center[0], ...near(1, y, t).map((q) => q[0])),
    rightAt: (y: number) => Math.max(center[0], ...near(1, y, t).map((q) => q[0])),
  };
};
