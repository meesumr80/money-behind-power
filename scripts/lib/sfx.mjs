// Chooses the sound effects of a video from what its scenes show. Sounds: public/shared/sfx/library.json.
// A scene tag can overrule it:  sfx="splash,growl@2.5" (these instead; seconds into the scene)  or  sfx=none (silence, for serious scenes).
const BACKGROUND = {
  harbor: "port", sea: "sea", storm: "rain", raid: "sea", deck: "sea", market: "market", street: "market", china: "market", countryside: "birds",
  camp: "birds", fort: "birds", mountains: "wind", highland: "wind", mine: "wind", snow: "wind", dryfield: "wind", riverside: "river",
  rain: "rain", fire: "fire", study: "clock", office: "clock", bank: "clock", parliament: "crowd", commons: "crowd", london: "market", "fort-fire": "fire",
};
const ITEM = { coin: "coin", coins: "coin", sword: "sword", rifle: "musket", pistol: "musket", scroll: "page", pickaxe: "chisel" };
const ACTION = { write: "pen", count: "coins", dig: "dig", cheer: "cheer" };
const PROP = { coins: "coins", chest: "chest", tiger: "growl", teachest: "drawer", crate: "drawer" };
const TROOPS = /soldier|sepoy|redcoat|prussian|austrian|french$/;

/** Everything a scene suggests, most important first: [name, seconds into the scene, playing time]. */
const ideas = (s, len) => {
  const p = s.props;
  const out = [];
  if (s.type === "title") return [["drum", 0.1]];
  if (s.type === "quote") return [["page", 0.1]];
  if (s.type === "timeline") return p.events.map((_, i) => ["whoosh-soft", (len * i) / p.events.length + 0.1]);
  if (s.type === "image") out.push(["page", 0]);
  if (s.type === "map" || s.type === "borders") {
    for (const a of p.arrows ?? []) {
      const sound = { army: "march", train: "train", wagon: "horse", ship: "sea" }[a.kind];
      if (sound) out.push([sound, 0.4, len * 0.72 - 0.4]);
    }
    if (p.clash?.length) out.push(["sword", len * 0.72], ["cannon", len * 0.72 + 0.25]);
    (p.years ?? []).forEach((_, i) => i && out.push(["whoosh-soft", (len * i) / p.years.length]));
    if (!out.length) out.push(["whoosh", 0]);
  }
  if (s.type === "act") {
    for (const c of p.cast) {
      const item = ITEM[c.held];
      if (c.action === "walk") out.push([TROOPS.test(c.who) ? "march" : "steps", 0.2, len - 0.4]);
      else if (item && ["point", "raise", "give"].includes(c.action)) out.push([item, 0.7]);
      else if (ACTION[c.action]) out.push([ACTION[c.action], 0.5]);
    }
    if (ITEM[p.pass]) out.push([ITEM[p.pass], 0.6]);
    for (const x of p.props ?? []) if (PROP[x.kind]) out.push([PROP[x.kind], 0.3]);
  }
  if (p.note) out.push(["pop", p.noteAt ?? 0.8]);
  return out;
};

/** Adds sound to finished scenes: at most two effects each, none repeated too soon, plus a quiet background. */
export const soundtrack = (scenes, wishes, library) => {
  const out = [];
  const last = {};
  const r = (n) => Math.round(n * 1000) / 1000;
  const known = (n, id) => library[n] ?? (() => { throw new Error(`${id}: no sound "${n}" in public/shared/sfx/library.json`); })();
  const add = (s, name, at, time) => {
    const l = known(name, s.id);
    const len = s.end - s.start;
    if (at >= len) at = Math.max(0, len - 1);
    out.push({ name, at: r(s.start + at), seconds: r(Math.min(time ?? l.seconds, l.seconds, l.kind === "background" ? len : Infinity)), volume: l.volume });
    last[name] = s.start + at;
  };
  scenes.forEach((s, i) => {
    const wish = wishes[i];
    if (wish === "none") return;
    const len = s.end - s.start;
    const asked = wish?.split(",").map((w) => {
      const [name, at = "0.4"] = w.trim().split("@");
      return [name, Number(at)];
    });
    for (const [name, at] of asked ?? []) add(s, name, at, known(name, s.id).kind === "background" ? len - at : undefined);
    if (!asked) {
      let n = 0;
      const here = new Set();
      for (const [name, at, time] of ideas(s, len)) {
        if (n === 2 || (here.has(name) && name !== "whoosh-soft")) continue;
        const l = known(name, s.id);
        if (l.gap && s.start + at - (last[name] ?? -99) < l.gap) continue;
        here.add(name);
        add(s, name, at, time);
        if (name !== "pop") n++;
      }
    }
    const back = s.type === "act" && BACKGROUND[s.props.set];
    if (back && !asked?.some(([n]) => library[n].kind === "background")) {
      // The same place in the next scene keeps its sound going instead of starting over.
      const p = out.findLast((x) => x.name === back);
      if (p && Math.abs(p.at + p.seconds - s.start) < 0.01 && p.seconds + len <= library[back].seconds - 1) p.seconds = r(p.seconds + len);
      else add(s, back, 0, len);
    }
  });
  return out.sort((a, b) => a.at - b.at);
};
