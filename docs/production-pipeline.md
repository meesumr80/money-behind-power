# Production Pipeline
**Channel:** Economic History & Geopolitics — The Money Behind World Power
**Format:** Faceless documentary · AI voice · Remotion (code-based editing) · Rendered on GitHub Actions
**Target:** 20–25 min videos (3,000–3,800 words), one every 1–2 weeks

---

## Pipeline overview

```
PRE-PRODUCTION                PRODUCTION                       POST
─────────────────             ──────────────────────           ─────────────────
0. Topic validation           8. Edit in Remotion              10. Packaging
1. Titles (3–4)                  (voice + SRT + assets,            (description, tags,
2. Thumbnails (3–4)               maps, charts, characters)         chapters, credits)
3. Research & sources         9. Render via GitHub Actions     11. Publish & review
4. Script                        (public repo, chunked render)
5. Voice + SRT
6. Assets
7. AI prompts (optional)
```

Every stage produces a file in the video's folder. Nothing moves to the next stage until its **exit check** passes.

---

## Repository structure

One repo for the whole channel. Each video is a folder; shared components live in `src/`.

```
money-behind-power/
├── .github/workflows/render.yml     # render on GitHub Actions
├── src/
│   ├── Root.tsx                     # registers one composition per video
│   ├── components/
│   │   ├── KenBurns.tsx             # slow zoom/pan on stills
│   │   ├── MapScene.tsx             # animated maps (GeoJSON + d3-geo)
│   │   ├── ChartScene.tsx           # animated line/bar charts
│   │   ├── MoneyFlow.tsx            # animated arrows of money/goods
│   │   ├── Skit.tsx                 # character portraits + dialogue
│   │   ├── TitleCard.tsx            # chapter titles
│   │   └── Captions.tsx             # burned-in captions from SRT
│   ├── brand.ts                     # colors, fonts, timing constants
│   └── Video.tsx                    # builds a video from its manifest
├── shared/
│   ├── fonts/  music/  sfx/  maps/  # reusable, licensed for reuse
├── videos/
│   └── 001-spain-potosi/
│       ├── 01-titles.md
│       ├── 02-thumbnails/           # concepts + final PNGs
│       ├── 03-research.md
│       ├── 04-script.md
│       ├── 05-audio/                # narration.wav, skit lines, narration.srt
│       ├── 06-assets/               # images/videos (see license note)
│       ├── 06-credits.json          # license log for every asset
│       ├── 07-ai-prompts.md
│       ├── manifest.json            # scene list that drives the edit
│       └── 10-packaging.md
├── scripts/
│   ├── srt-to-scenes.mjs            # aligns script tags to SRT timings
│   └── chunks.mjs                   # splits render into frame ranges
└── package.json
```

---

## Stage 0 — Topic validation (30 min)

Before any work, confirm the topic is worth a video.

1. Search the core keyword in **vidIQ → Keywords**. Note volume, competition, overall score.
2. Search the **broad parent keyword** (e.g. "spanish empire") — this is the real audience size.
3. Open **vidIQ → Videos** for the topic. Look for: top videos that are old, from small channels, or with weak thumbnails = opportunity.
4. Write one sentence: **the paradox** of this video. If you can't, pick another topic.

**Output:** a short note at the top of `01-titles.md`.
**Exit check:** paradox sentence written · parent keyword ≥ ~10k monthly searches · no current-politics ending required.

---

## Stage 1 — Titles (min 4 options)

Write **4 titles**, each built on a different formula, so you can test them.

| Formula | Pattern | Example (Spain) |
|---|---|---|
| **Paradox** | The [X] That [opposite outcome] | The Silver Mountain That Bankrupted Spain |
| **How-story** | How [subject] [surprising result] | How Spain Went Bankrupt Sitting on the World's Richest Mine |
| **Question** | Why did [subject] [contradiction]? | Why Did the Richest Empire on Earth Keep Going Broke? |
| **Character / object** | [Name]: The [object] That [result] | Potosí: The Mine That Made Spain Rich, Then Broke It |

**Rules**
- Under ~60 characters so it doesn't cut off on mobile.
- Put the broad keyword (from Stage 0) in at least two of the four.
- No "secret", "hidden truth", "they don't want you to know". No predictions.
- Each title must pair with a thumbnail that **adds** information, not repeats it.

**Scoring:** run each through vidIQ's title score, then pick **1 main + 1 backup** (the backup becomes your A/B variant).

**Output:** `01-titles.md`
```markdown
# Titles — 001 Spain & Potosí
Paradox: The more silver Spain dug up, the poorer it got.
Parent keyword: spanish empire (90,622/mo, rising)

| # | Title | Chars | vidIQ score | Notes |
|---|---|---|---|---|
| 1 | The Silver Mountain That Bankrupted Spain | 41 | | MAIN |
| 2 | How Spain Went Bankrupt Sitting on the World's Richest Mine | 59 | | BACKUP |
| 3 | Why Did the Richest Empire on Earth Keep Going Broke? | 53 | | |
| 4 | Potosí: The Mine That Made Spain Rich, Then Broke It | 52 | | |
```

---

## Stage 2 — Thumbnails (min 4, one per title)

### Brand system (never changes)
| Role | Color | Rule |
|---|---|---|
| Edges / vignette | `#0B192C` navy | Edges only — keep the center brighter (dark mode!) |
| Midtones | `#1E293B` slate | Desaturated photos, maps |
| Focal point | `#D4AF37` gold, with gradient | **One** element per thumbnail |
| Crisis accent | `#DC2626` crimson | Shapes/arrows only, never text |
| Text | `#F4F1EA` off-white | 2–4 words, heavy dark shadow |

**Channel signature:** the subject (country, mine, coin) always lit in glowing gold against a dark, desaturated scene.

### Process
1. For each title, write a **one-line concept**: focal object + background + 2–4 words of text.
2. Make sure the text **doesn't repeat** the title.
3. Build them in Remotion as stills (same repo, same fonts and colors) or Photopea/Figma. Remotion stills: `npx remotion still Thumb-001-a out/thumb-a.png`.
4. Test each at **160 px wide on a black background** and next to 5 competitor thumbnails.
5. Keep the best **3** for YouTube's Test & Compare (it accepts up to 3 thumbnails per video).

**Output:** `02-thumbnails/concepts.md` + `thumb-a.png` … `thumb-d.png` (1280×720, under 2 MB)

| Title | Concept | Text |
|---|---|---|
| 1 Silver Mountain… | Cerro Rico glowing gold, dark sky, red crack running down it | "TOO RICH" |
| 2 How Spain Went Bankrupt… | Philip II portrait, desaturated, gold coins spilling out of empty chest | "BROKE" |
| 3 Why Did the Richest… | Spanish galleon in gold silhouette, red downward arrow | "4× BANKRUPT" |
| 4 Potosí… | Map of South America, Potosí glowing, gold flow to Spain | "THE MINE" |

**Exit check:** 4 thumbnails · each readable at 160 px · one gold focal point each · text ≠ title.

---

## Stage 3 — Research & references

### Source hierarchy (use the highest tier available)
| Tier | Type | Where |
|---|---|---|
| 1 | Academic & primary | Google Scholar, JSTOR (free reading tier), university press books, archival documents |
| 2 | Official data | IMF Data, World Bank Open Data, FRED (St. Louis Fed), OECD Data, Bank of England "Millennium of Macroeconomic Data", national central banks |
| 3 | Data explainers | Our World in Data, Britannica, encyclopedia entries by named experts |
| 4 | Quality journalism | FT, The Economist, Reuters, Bloomberg, BBC (for modern events) |
| 5 | Starting points only | Wikipedia (follow its citations; never cite it directly) |

### Useful links
- Google Scholar — https://scholar.google.com
- JSTOR — https://www.jstor.org
- Internet Archive (old books, public-domain texts) — https://archive.org
- Our World in Data — https://ourworldindata.org
- FRED — https://fred.stlouisfed.org
- IMF Data — https://data.imf.org
- World Bank Open Data — https://data.worldbank.org
- Bank of England research datasets — https://www.bankofengland.co.uk/statistics/research-datasets
- Library of Congress — https://www.loc.gov
- Britannica — https://www.britannica.com

### Research doc format
Every number and every anecdote gets a row. If it has no source, it doesn't go in the script.

**Output:** `03-research.md`
```markdown
# Research — 001 Spain & Potosí

## Key facts
| # | Claim | Source | Link | Confidence |
|---|---|---|---|---|
| F1 | Cerro Rico silver discovered in 1545 | [book/paper] | [url] | High |
| F2 | Philip II's defaults: 1557, 1560, 1575, 1596 | [source] | [url] | High |

## Anecdotes (for chapters & skits)
| # | Story | Source | True / legend? |
|---|---|---|---|

## Myths to bust
| Myth | What's actually true | Source |
|---|---|---|

## Numbers that need a relatable comparison
| Number | Comparison |
|---|---|
```

**Exit check:** ≥ 2 tier 1–2 sources for every key claim · every anecdote marked true or legend · myths list has ≥ 2 entries.

---

## Stage 4 — Script

Follow **Script Structure Template.md** (cold open → teaser → frame + question → chapters → reveal → full-circle ending).

### Writing passes
1. **Outline** — chapter list with one character + one anecdote + one money beat each.
2. **Draft** — full narration, hitting the word budget.
3. **Fact-check** — every claim matched to a row in `03-research.md`.
4. **Read aloud** — cut anything you stumble on. Sentences under ~25 words.
5. **Visual tagging** — add tags (below) so the edit can be built from the script.

### Script markup (drives the edit)
Tags sit on their own line **before** the narration they cover. Every paragraph gets a scene ID.

```markdown
## CH1 — Cerro Rico

[S01 | MAP: south-america zoom=potosi highlight=gold]
In 1545, high in the Andes, Spain found a mountain made of silver.

[S02 | IMG: cerro-rico-1553.jpg motion=kenburns-in]
The locals called it Cerro Rico. The Rich Hill.

[S03 | CHART: silver-output-1550-1650 type=line]
Within a few decades, it was producing a huge share of the world's silver.

[S04 | SKIT: banker, treasurer]
BANKER: Your Majesty's silver fleet arrived?
TREASURER: It did. Forty tons.
BANKER: Wonderful. So you can repay the loan.
TREASURER: We spent it.

[S05 | MONEYFLOW: potosi -> seville -> genoa]
And the silver didn't stay in Spain for long.
```

**`ACT`: people acting out the narration (the default scene).**

```markdown
[S32 | ACT: villager:dig@worried*3 set=mine props=ore note="one week on"]
[S21 | ACT: merchant:give, treasurer:take@happy set=mountains props=coins:grow pass=coin]
```

- Person: `who:action(held)@mood*count`. `who` is a name in `public/shared/characters/characters.json`, or `llama`.
- Actions: stand, talk, walk, carry, dig, count, write, give, take, point, raise, cheer, shrug, refuse
- Held: coin, ore, scroll, quill, torch, cloth, bread, pickaxe, sword, spear, ledger · Moods: neutral, worried, angry, happy
- `set`: harbor, palace, bank, mountains (sunset), highland (day), mine, market, study, camp, fire, deck, sea, storm, raid, china, snow
- `props` (on the floor; add `:grow` or `:shrink`): coins, coin, bills, chest, crate, barrel, ore, bread, cloth, vase, bench, scales
- `pass=coin` hands something along the row. `say="a|b"` shows short lines, one person after another.

**Tag types:** `ACT` · `COUNTRY` · `MAP` · `IMG` · `VID` · `CHART` · `MONEYFLOW` · `SKIT` · `TITLE` (chapter card) · `QUOTE` (on-screen document/letter)

**Output:** `04-script.md`
**Exit check:** word count in range · every scene tagged · every fact traced · bridge line at the end of each chapter.

---

## Stage 5 — Voice recording + SRT

### Voices
- **Narrator:** one consistent AI voice for the whole channel (ElevenLabs, vidIQ voiceover, or similar).
- **Skit voices:** 2–3 fixed character voices (e.g. "pompous king", "nervous official", "dry banker"). Reuse them across videos so viewers recognize them.

### Process
1. Export narration **without the tags** (strip lines starting with `[`), and skit lines separately.
2. Generate narration in **chapter-sized chunks** (easier re-takes), then join.
3. Generate each skit line as its own file: `skit-S04-01-banker.wav`.
4. Normalize loudness:
   ```bash
   ffmpeg -i narration_raw.wav -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 narration.wav
   ```
5. Make the SRT with word timings (use the TTS service's timestamps if it gives them, otherwise Whisper):
   ```bash
   pip install faster-whisper
   # transcribe narration.wav -> narration.srt with word timestamps
   ```
6. **Correct the SRT** against the script (names like Potosí, Philip II are often misheard).
7. Run `scripts/srt-to-scenes.mjs` to match each scene's first words to SRT timings and write start/end times into `manifest.json`.

**Output:** `05-audio/narration.wav` · `05-audio/skit-*.wav` · `05-audio/narration.srt`
**Exit check:** no mispronounced names · loudness ≈ −16 LUFS · SRT matches script word for word.

---

## Stage 6 — Assets

### Where to find them
| Type | Source | License to check |
|---|---|---|
| Paintings, portraits, engravings | Wikimedia Commons — https://commons.wikimedia.org | Per file (PD / CC BY / CC BY-SA) |
| Museum art (high-res) | Rijksmuseum — https://www.rijksmuseum.nl/en/rijksstudio | Mostly public domain |
| Museum art | The Met Open Access — https://www.metmuseum.org/art/collection | CC0 for open-access items |
| Museum art & objects | Smithsonian Open Access — https://www.si.edu/openaccess | CC0 for open-access items |
| Photos, maps, newspapers | Library of Congress — https://www.loc.gov/free-to-use | Mostly no known restrictions |
| Historical maps | David Rumsey Map Collection — https://www.davidrumsey.com | Check per item |
| Map data (for animated maps) | Natural Earth — https://www.naturalearthdata.com | Public domain |
| Stock video | Pexels — https://www.pexels.com · Pixabay — https://pixabay.com | Their own licenses |
| Archive footage | Internet Archive — https://archive.org | Check each item; many are not PD |
| Data for charts | Stage 3 sources | Cite in description |

### Rules
- **Log every asset** in `06-credits.json` the moment you download it.
- **Name files by scene:** `S02-cerro-rico-1553.jpg`.
- Minimum 1920 px wide for stills (they'll be zoomed).
- Avoid modern photos of real public figures unless clearly licensed for reuse.

```json
[
  {
    "file": "S02-cerro-rico-1553.jpg",
    "scene": "S02",
    "title": "Cerro Rico de Potosí (Pedro Cieza de León, 1553)",
    "source": "https://commons.wikimedia.org/wiki/File:...",
    "license": "Public domain",
    "attribution": null
  }
]
```

**Exit check:** every tagged scene has an asset or is marked `NEEDS-AI` · every asset has a license entry.

---

## Stage 7 — AI prompts (optional, only for gaps)

Use AI images/video **only** where no real asset exists (e.g. a reconstruction of a 16th-century mine, a skit character portrait).

### Rules
- **Never** make an AI image that looks like a real historical photograph of a real event or person. Use a clearly illustrated style.
- Keep one **style block** for the whole channel so AI images look consistent.
- Realistic synthetic content must be disclosed using YouTube's "altered or synthetic content" setting at upload.
- Mark every AI asset in `06-credits.json` with `"license": "AI-generated"` and the tool used.

### Channel style block (paste into every prompt)
```
Style: 17th-century oil painting with visible brushwork, dramatic chiaroscuro lighting,
muted desaturated palette of deep navy and slate with warm metallic gold highlights,
cinematic 16:9 composition, no text, no watermarks, no modern objects.
```

### Prompt template
```
[Subject], [action], [setting], [time period], [camera angle/framing].
[Channel style block]
```
**Example:**
```
Thousands of laborers carrying silver ore down the steep slopes of a huge reddish mountain,
a colonial mining town below, Andes, 1590s, wide aerial establishing shot.
Style: 17th-century oil painting with visible brushwork, dramatic chiaroscuro lighting, ...
```

**Output:** `07-ai-prompts.md` (scene ID → prompt → tool → output file)

---

## Stage 8 — Edit in Remotion

The edit is **built from data**, not dragged on a timeline. `manifest.json` lists every scene; `Video.tsx` turns it into a video.

### manifest.json
```json
{
  "id": "001-spain-potosi",
  "fps": 30,
  "width": 1920,
  "height": 1080,
  "narration": "05-audio/narration.wav",
  "srt": "05-audio/narration.srt",
  "music": [{ "file": "shared/music/dark-ambient-01.mp3", "from": 0, "volume": 0.12 }],
  "scenes": [
    { "id": "S01", "type": "map", "start": 0.0, "end": 6.2,
      "props": { "region": "south-america", "zoomTo": "potosi", "highlight": "gold" } },
    { "id": "S02", "type": "image", "start": 6.2, "end": 11.0,
      "props": { "src": "06-assets/S02-cerro-rico-1553.jpg", "motion": "kenburns-in" } },
    { "id": "S03", "type": "chart", "start": 11.0, "end": 18.5,
      "props": { "data": "06-assets/S03-silver-output.csv", "chartType": "line" } },
    { "id": "S04", "type": "skit", "start": 18.5, "end": 30.0,
      "props": { "lines": [
        { "who": "banker", "audio": "05-audio/skit-S04-01-banker.wav" },
        { "who": "treasurer", "audio": "05-audio/skit-S04-02-treasurer.wav" }
      ] } }
  ]
}
```

### Scene components
| Component | What it does | Notes |
|---|---|---|
| `KenBurns` | Slow zoom/pan on stills, desaturate + navy tint | Default for every image |
| `MapScene` | Animated map: zoom, highlight country, draw borders/routes | GeoJSON from Natural Earth + `d3-geo` |
| `MoneyFlow` | Gold arrows/particles moving between places | The channel's signature visual |
| `ChartScene` | Line/bar charts that draw themselves | Gold for the key line, red for crashes |
| `Skit` | Character portraits (AI or historical) with speech captions, timed to skit audio | Same characters reused across videos |
| `TitleCard` | Chapter number + title on navy | 2–3 s each |
| `Captions` | Burned-in captions from SRT, 2–5 words at a time | Use `@remotion/captions` to parse the SRT |
| `QuoteCard` | Old letter/document with highlighted line | For primary-source quotes |

### Edit rules
- Change the visual every **5–10 seconds**.
- Music bed at ~12% volume, ducked further under skits.
- Maps in at most 15% of scenes, only where the place or route is the point. People acting (`ACT`) carry the story.
- Preview in Remotion Studio (`npx remotion studio`) before pushing.

**Exit check:** full watch-through in Studio · no black frames · captions in sync · people acting in every chapter.

---

## Stage 9 — Render on GitHub Actions

### Before you push: public repo warnings
- **Everything in a public repo is public**: scripts, audio, assets. Competitors can copy them.
- **Stock licenses** (Pexels, Pixabay, music libraries) generally let you use files in videos, but not redistribute the raw files. Don't commit licensed stock or music to a public repo. Options:
  - keep those files in private storage (e.g. Cloudflare R2 or S3) and download them during the workflow using repo **secrets**, or
  - use a **private repo** (Actions minutes are then limited by your plan).
- Public-domain assets and your own code are fine to commit.
- GitHub blocks files over 100 MB; use Git LFS (has bandwidth limits) or external storage for large media.
- **Remotion licensing:** free for individuals and small companies; larger companies need a company license. Check remotion.dev/license.

### One repo for every video
All videos share one public repo. `npm run publish -- 001` checks the video, refuses files that aren't free to republish, pushes, and starts the render. Add `--seconds=20` for a quick test.

### How the render works
```
        ┌─► video 1 ... video 8 ─┐
plan ───┤                        ├─► combine ─► draft release (MP4)
        └─► audio ───────────────┘
```

- `plan` checks the files and splits the frames into 8 equal parts (`scripts/chunks.mjs`).
- Each `video` job renders one part without sound. `audio` renders the whole soundtrack once, as WAV.
- `combine` joins the parts, adds the sound, checks that no frame is missing, and attaches the MP4 to a draft release that only repo members can see.
- The workflow is `.github/workflows/render.yml`. It can also be started by hand: **Actions > Render video > Run workflow**.
- Delete the draft release after uploading to YouTube.

**Exit check:** full video downloaded · watched end-to-end at 1× · audio in sync at the end (sync drift shows up last).

---

## Stage 10 — YouTube packaging

### Description template
```
[Line 1–2: the hook. Restate the paradox in plain words. These show above "more".]
In the 1500s, Spain controlled the richest silver mine in history. It still went bankrupt again and again. This is how the world's richest empire went broke.

[2–3 sentences: what the video covers, using the parent keyword naturally.]

⏱️ Chapters
00:00 The mountain of silver
01:45 Cerro Rico
...
(Generated from the script's chapter headings + SRT times. First chapter must be 00:00, at least 3 chapters, each ≥ 10 seconds.)

📚 Sources
- [Author, Title, Publisher, Year] — [link]
- [Dataset name] — [link]
(Pulled from 03-research.md — tier 1–2 sources only.)

🖼️ Image credits
- "Cerro Rico de Potosí" (1553), public domain, via Wikimedia Commons
- [Title] by [Author], CC BY 4.0, via [source]
(Generated from 06-credits.json. CC BY / CC BY-SA files REQUIRE attribution.)

🤖 Some illustrations in this video were created with AI where no historical images exist.

🎬 Watch next
[Next video in the series] — [link]
[Playlist] — [link]

#EconomicHistory #History #SpanishEmpire
```

### Tags (5–15, most specific first)
Tags carry little weight on YouTube today; they mainly help with misspellings. Use the Stage 0 keywords.
```
spanish empire bankruptcy, potosi silver mine, spanish empire, why did spain decline,
price revolution, philip ii bankruptcy, economic history, history of spain, cerro rico,
spanish silver, empire collapse
```

### Hashtags
3 max in the description: one broad (`#History`), one niche (`#EconomicHistory`), one topic (`#SpanishEmpire`).

### Upload settings
| Setting | Value |
|---|---|
| Title | Main title from Stage 1 |
| Thumbnail | Test & Compare with the best 3 from Stage 2 |
| Category | Education |
| Language / caption language | English, upload the corrected `narration.srt` as captions |
| Altered or synthetic content | **Yes** if realistic AI visuals are used |
| Playlist | The matching series (Money Behind History / Economics of Nations / …) |
| End screen | Next video in series + subscribe, last 20 s |
| Cards | Related video at the cross-link moment in the script |
| Pinned comment | The comment question from the script ending |

**Output:** `10-packaging.md`

---

## Stage 11 — Publish & review

| When | What |
|---|---|
| Publish | Pick a consistent day/time. Reply to early comments in the first hour. |
| 24–48 h | Compare views vs. your channel's typical curve (vidIQ new-upload review). Low impressions → thumbnail problem. Low CTR → title/thumbnail. Low retention → script. |
| 7 days | Check Test & Compare result. Check retention graph: where do people drop? Note it for the next script. |
| 28 days | Log results in a channel tracker: CTR, avg view duration, retention at 30 s, subs gained. |

---

## Per-video checklist

- [ ] **0** Paradox sentence · keyword data noted
- [ ] **1** 4 titles · scored · main + backup chosen
- [ ] **2** 4 thumbnails · tested at 160 px · best 3 picked
- [ ] **3** Research doc · every claim sourced · myths listed
- [ ] **4** Script · word count · tagged · fact-checked · read aloud
- [ ] **5** Narration + skit audio · normalized · SRT corrected
- [ ] **6** Assets for every scene · credits logged
- [ ] **7** AI gaps filled (optional) · marked in credits
- [ ] **8** Remotion edit · full Studio preview
- [ ] **9** Rendered on Actions · watched end-to-end
- [ ] **10** Description · chapters · sources · credits · tags · AI disclosure
- [ ] **11** Published · 48 h check · 7 day check · logged

---

## Time estimate per video (once the repo is set up)

| Stage | Time |
|---|---|
| 0–2 Topic, titles, thumbnails | 3–4 h |
| 3 Research | 4–6 h |
| 4 Script | 5–8 h |
| 5 Voice + SRT | 1–2 h |
| 6–7 Assets + AI | 3–5 h |
| 8 Edit | 6–10 h |
| 9 Render | 1–3 h (unattended) |
| 10–11 Packaging & publish | 1–2 h |
| **Total** | **~24–40 h** |

Building the shared components (maps, money flow, skits, captions) once is the big upfront cost. After that, each video is mostly writing the manifest.
