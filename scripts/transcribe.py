"""npm run transcribe -- 001 : narration.wav -> word timings (05-audio/narration.words.json).

Misheard names don't matter: `npm run sync` takes spelling from the script and only timing from here.
"""
import json
import sys
from pathlib import Path

from faster_whisper import WhisperModel

root = Path(__file__).resolve().parent.parent
args = [a for a in sys.argv[1:] if not a.startswith("--")]
model_name = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--model=")), "small.en")
if not args:
    sys.exit("Which video? e.g. npm run transcribe -- 001")
hits = [d for d in (root / "public/videos").iterdir() if d.name == args[0] or d.name.startswith(args[0] + "-")]
if len(hits) != 1:
    sys.exit(f"No single video matches {args[0]}")
audio = hits[0] / "05-audio"
wav = audio / "narration.wav"
if not wav.exists():
    sys.exit(f"{wav} not found. Run: npm run narration -- {args[0]} --join")

model = WhisperModel(model_name, device="cpu", compute_type="int8")
segments, info = model.transcribe(str(wav), language="en", word_timestamps=True, vad_filter=False)
words = []
for seg in segments:
    words += [{"t": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for w in seg.words]
    print(f"\r{seg.end / info.duration:5.0%}", end="", flush=True)
(audio / "narration.words.json").write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
print(f"\n{len(words)} words. Next: npm run sync -- {args[0]}")
