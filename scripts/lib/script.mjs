// Parses 04-script.md (the markup described in docs/production-pipeline.md, stage 4).

const TYPES = {
  MAP: "map",
  IMG: "image",
  VID: "video",
  CHART: "chart",
  MONEYFLOW: "moneyflow",
  BORDERS: "borders",
  TIMELINE: "timeline",
  SKIT: "skit",
  TITLE: "title",
  QUOTE: "quote",
  COUNTRY: "country",
  ACT: "act",
};

const unquote = (s) => s.replace(/^"(.*)"$/s, "$1");
const list = (s) => s.split(",").map((x) => x.trim()).filter(Boolean);

/** `south-america zoom=potosi title="A b"` -> { value: "south-america", opts: {...} } */
const parseBody = (body) => {
  const opts = {};
  const value = body
    .replace(/([\w-]+)=("[^"]*"|\S+)/g, (_, k, v) => {
      opts[k] = unquote(v);
      return "";
    })
    .trim();
  return { value: unquote(value), opts };
};

/** File in 06-assets, prefixed with the scene id unless it already is. */
// arrows="berlin>vienna:army(prussia)*0.6": the way, who travels, their color, how far they get
const marches = (v) =>
  list(v).map((a) => {
    const m = a.match(/^([^:]+)(?::(army|ship|train|wagon)(?:\(([^)]+)\))?(?:\*([\d.]+))?)?$/);
    if (!m || !m[1].includes(">")) throw new Error(`arrows look like "berlin>vienna:army(prussia)", not "${a}"`);
    return { via: m[1].split(">").map((s) => s.trim()), kind: m[2], color: m[3], stop: m[4] && Number(m[4]) };
  });
const asset = (id, name) => `06-assets/${/^S\d+/i.test(name) ? name : `${id}-${name}`}`;

/** `miner:dig@worried*3` or `banker:give(scroll)` -> one entry per person. */
const person = (s) => {
  const m = s.match(/^([a-z-]+)(?::([a-z]+))?(?:\(([a-z]+)\))?(?:@([a-z]+))?(?:\*(\d+))?$/);
  if (!m) throw new Error(`can't read "${s}" (looks like miner:dig@worried*3 or banker:give(scroll))`);
  const [, who, action, held, mood, n = 1] = m;
  return Array.from({ length: Number(n) }, () => ({ who, action, held, mood }));
};

const toProps = (id, type, value, o) => {
  switch (type) {
    case "map":
      return {
        region: value || "world",
        zoomTo: o.zoom,
        highlight: o.highlight,
        countries: o.countries && list(o.countries),
        labels: o.labels && list(o.labels),
        arrows: o.arrows && marches(o.arrows),
        clash: o.clash && list(o.clash),
        note: o.note,
        tilt: o.tilt && Number(o.tilt),
        compare: o.compare && { country: o.compare, count: Number(o.count ?? 1), over: o.over },
      };
    case "moneyflow":
      return {
        route: value.split("->").map((s) => s.trim()).filter(Boolean),
        highlight: o.highlight,
        countries: o.countries && list(o.countries),
        note: o.note,
        tilt: o.tilt && Number(o.tilt),
      };
    case "borders": {
      const [story, ...years] = value.replace(/->/g, " ").split(/\s+/).filter(Boolean);
      if (!years.length) throw new Error("BORDERS needs a story and a year, like: germany 1815 -> 1871");
      return {
        story,
        years,
        only: o.only && list(o.only),
        labels: o.labels && list(o.labels),
        arrows: o.arrows && marches(o.arrows),
        clash: o.clash && list(o.clash),
        zoom: o.zoom && list(o.zoom),
        note: o.note,
      };
    }
    case "timeline":
      return {
        events: value.split("|").map((e) => {
          const [date, ...text] = e.trim().split(" ");
          return { date, text: text.join(" ") };
        }),
      };
    case "country":
      return { countries: list(value), say: o.say?.split("|").map((x) => x.trim()), fills: o.fills && list(o.fills), gold: o.gold };
    case "act":
      return {
        cast: list(value).flatMap(person),
        set: o.set,
        props: o.props && list(o.props).map((p) => ({ kind: p.split(":")[0], change: p.split(":")[1] })),
        pass: o.pass,
        say: o.say?.split("|").map((x) => x.trim()),
        note: o.note,
      };
    case "skit":
      return { set: o.set };
    case "image":
      return { src: asset(id, value), motion: o.motion, focus: o.focus, full: o.full === "yes" || undefined, note: o.note, label: o.need };
    case "video":
      return { src: asset(id, value), note: o.note, label: o.need };
    case "chart":
      return {
        data: asset(id, value.endsWith(".csv") ? value : `${value}.csv`),
        chartType: o.type,
        title: o.title,
        unit: o.unit,
        source: o.source,
        crash: o.crash && list(o.crash),
      };
    case "title":
      return { text: value, number: o.number };
    case "quote":
      return { text: value, source: o.source, highlight: o.highlight };
    default:
      return {};
  }
};

export const parseScript = (md) => {
  const errors = [];
  const chapters = [];
  const scenes = [];
  let chapter = null;
  let scene = null;

  // Blank out comments but keep line numbers right.
  const lines = md.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, "")).split(/\r?\n/);
  lines.forEach((raw, i) => {
    const line = raw.trim();
    const at = `line ${i + 1}`;
    if (!line || /^#\s/.test(line) || /^---+$/.test(line) || line.startsWith(">")) return;

    const h = line.match(/^##\s+(.*)$/);
    if (h) {
      const m = h[1].match(/^(.*?)\s+[—–-]\s+(.*)$/);
      chapter = { key: (m ? m[1] : h[1]).trim(), title: (m ? m[2] : h[1]).trim(), line: i + 1 };
      chapters.push(chapter);
      scene = null;
      return;
    }

    if (line.startsWith("[")) {
      const m = line.match(/^\[(S\d+[a-z]?)\s*\|\s*([A-Z]+)(?::\s*(.*))?\]$/);
      if (!m) return errors.push(`${at}: can't read tag ${line}`);
      const [, id, tag, body = ""] = m;
      const type = TYPES[tag];
      if (!type) return errors.push(`${at}: unknown tag type ${tag}. Use ${Object.keys(TYPES).join(", ")}`);
      if (scenes.some((s) => s.id === id)) errors.push(`${at}: duplicate scene id ${id}`);
      if (!chapter) errors.push(`${at}: ${id} comes before the first "## " heading`);
      const { value, opts } = parseBody(body);
      let props = {};
      try {
        props = toProps(id, type, value, opts);
      } catch (e) {
        errors.push(`${at}: ${id}: ${e.message}`);
      }
      scene = {
        id,
        type,
        line: i + 1,
        chapter: chapter?.key,
        chapterTitle: chapter?.title,
        sfx: opts.sfx,
        seconds: opts.seconds ? Number(opts.seconds) : undefined,
        cast: type === "skit" ? list(value).map((s) => s.toLowerCase()) : undefined,
        props,
        narration: "",
        lines: [],
      };
      scenes.push(scene);
      return;
    }

    if (!scene) return errors.push(`${at}: narration without a scene tag: "${line.slice(0, 50)}"`);

    if (scene.type === "skit") {
      const m = line.match(/^([A-Z][A-Z' -]*):\s*(.+)$/);
      if (!m) return errors.push(`${at}: skit lines look like "BANKER: text"`);
      const who = m[1].toLowerCase().trim().replace(/\s+/g, "-");
      if (scene.cast.length && !scene.cast.includes(who)) errors.push(`${at}: ${who} is not in the cast of ${scene.id}`);
      const n = String(scene.lines.length + 1).padStart(2, "0");
      scene.lines.push({ who, text: m[2], audio: `05-audio/skit-${scene.id}-${n}-${who}.wav` });
      return;
    }
    scene.narration += (scene.narration ? " " : "") + line.replace(/\s*\(verify[^)]*\)/gi, "").replace(/\*+|_{2,}/g, "");
  });

  for (const s of scenes) {
    if (s.type === "skit" && !s.lines.length) errors.push(`line ${s.line}: skit ${s.id} has no lines`);
    if (!["skit", "title"].includes(s.type) && !s.narration && !s.seconds)
      errors.push(`line ${s.line}: ${s.id} has no narration (add text, or seconds=4 for a silent shot)`);
  }
  return { chapters, scenes, errors };
};
