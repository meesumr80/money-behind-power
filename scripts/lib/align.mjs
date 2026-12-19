// Gives every word of the script a time, using a (possibly misheard) transcript.
// The script is the truth for spelling; the transcript only supplies timings.

const norm = (w) =>
  w
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const similar = (a, b) => {
  if (a === b) return 2;
  if (!a || !b) return -1;
  // Bigram overlap catches mishearings such as "Potosee" for "Potosí".
  const grams = (s) => new Set(Array.from({ length: Math.max(1, s.length - 1) }, (_, i) => s.slice(i, i + 2)));
  const [ga, gb] = [grams(a), grams(b)];
  let hit = 0;
  for (const g of ga) if (gb.has(g)) hit++;
  return (2 * hit) / (ga.size + gb.size) >= 0.5 ? 1 : -1;
};

/** @returns {{ times: {s:number,e:number}[], matched: number }} one entry per script word */
export const align = (script, heard) => {
  const a = script.map(norm);
  const b = heard.map((h) => norm(h.t));
  const n = a.length;
  const m = b.length;
  const GAP = -1;
  let prev = Float32Array.from({ length: m + 1 }, (_, j) => j * GAP);
  const back = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
  back[0].fill(2);
  for (let i = 1; i <= n; i++) {
    const cur = new Float32Array(m + 1);
    cur[0] = i * GAP;
    back[i][0] = 1;
    for (let j = 1; j <= m; j++) {
      const diag = prev[j - 1] + similar(a[i - 1], b[j - 1]);
      const up = prev[j] + GAP;
      const left = cur[j - 1] + GAP;
      const best = Math.max(diag, up, left);
      cur[j] = best;
      back[i][j] = best === diag ? 0 : best === up ? 1 : 2;
    }
    prev = cur;
  }

  const times = new Array(n).fill(null);
  let matched = 0;
  for (let i = n, j = m; i > 0 && j > 0; ) {
    const d = back[i][j];
    if (d === 0) {
      if (similar(a[i - 1], b[j - 1]) > 0) {
        times[i - 1] = { s: heard[j - 1].s, e: heard[j - 1].e };
        matched++;
      }
      i--;
      j--;
    } else if (d === 1) i--;
    else j--;
  }

  // Words the transcript missed share the gap between their matched neighbours.
  for (let i = 0; i < n; i++) {
    if (times[i]) continue;
    let k = i;
    while (k < n && !times[k]) k++;
    const from = i ? times[i - 1].e : 0;
    const to = k < n ? times[k].s : Math.max(from, heard.at(-1)?.e ?? 0);
    const step = Math.max(0, to - from) / (k - i);
    for (let q = i; q < k; q++) times[q] = { s: from + step * (q - i), e: from + step * (q - i + 1) };
    i = k;
  }
  return { times, matched: n ? matched / n : 1 };
};
