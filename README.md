# Animated World History & Geopolitics

How countries, empires and borders were made: illustrated history videos, built in code with [Remotion](https://www.remotion.dev). Every video lives in this one repo, in its own folder under `public/videos/`.

## How a video is made

1. `npm run new -- 002-some-title`: start a folder from the template.
2. Research goes in `03-research.md`, the tagged script in `04-script.md`.
3. Put the recording in `05-audio/` (`narration.wav`, `narration.srt`).
4. `npm run transcribe -- 002`, then `npm run sync -- 002`: times every scene to the voice.
5. `npm run studio`: watch it. `npm run check -- 002`: automatic checks.
6. `npm run publish -- 002`: push it here and render it on GitHub.

Details: [docs/production-pipeline.md](docs/production-pipeline.md), [docs/visual-style.md](docs/visual-style.md).

## Rendering

Actions > Render video > Run workflow. `plan` splits the video into 8 parts, 8 `video` jobs render them side by side, `audio` renders the sound once, and `combine` joins it all into one MP4 on a draft release.

## Pictures

Only public-domain and Creative Commons pictures are stored here. Title, author, license and source for each one are in that video's `06-credits.json`. Maps: NASA Blue Marble and Natural Earth (public domain). Historical borders in `public/shared/maps/borders/` are adapted from [historical-basemaps](https://github.com/aourednik/historical-basemaps) by A. Ourednik and contributors, GPL-3.0, and those files stay under GPL-3.0.

Scripts, narration and characters are the channel's own work, all rights reserved.
