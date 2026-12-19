"""One-off: turns a lat/lon world image into Mercator tiles for the maps (public/shared/maps/tiles).

Source: NASA Blue Marble, public domain,
https://commons.wikimedia.org/wiki/File:Whole_world_-_land_and_oceans_12000.jpg
Usage: .venv/Scripts/python scripts/map-tiles.py out/src/world.jpg
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image  # pip install pillow

src = sys.argv[1]
out = Path(__file__).resolve().parent.parent / "public/shared/maps/tiles"
TILE = 2048
BIG = 16384
SRC_H = 12000
FF = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y"]

Image.MAX_IMAGE_PIXELS = None  # 24000x12000 is expected here
img = np.asarray(Image.open(src).convert("RGB").resize((BIG, SRC_H), Image.Resampling.LANCZOS))

# Mercator only moves rows: find the source row for every output row.
y = (np.arange(BIG) + 0.5) / BIG
lat = np.arctan(np.sinh(np.pi * (1 - 2 * y)))
rows = np.clip((0.5 - lat / np.pi) * SRC_H - 0.5, 0, SRC_H - 1.001)
lo = rows.astype(int)
f = (rows - lo)[:, None, None].astype(np.float32)


def band(a, b):
    v = img[lo[a:b]] * (1 - f[a:b]) + img[lo[a:b] + 1] * f[a:b]
    return np.clip(v, 0, 255).astype(np.uint8)


for level, size in enumerate([4096, 8192, 16384]):
    step = BIG // size
    d = out / str(level)
    d.mkdir(parents=True, exist_ok=True)
    for ty in range(size // TILE):
        strip = band(ty * TILE * step, (ty + 1) * TILE * step)
        if step > 1:
            h, w, _ = strip.shape
            strip = strip.reshape(h // step, step, w // step, step, 3).mean((1, 3)).astype(np.uint8)
        for tx in range(size // TILE):
            t = strip[:, tx * TILE : (tx + 1) * TILE]
            # A little brighter and more vivid than the original, so lettering and fills sit well on top.
            subprocess.run(
                [*FF, "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{TILE}x{TILE}", "-i", "-",
                 "-vf", "eq=brightness=0.02:saturation=1.2:contrast=1.06,format=yuvj420p", "-q:v", "4", str(d / f"{tx}-{ty}.jpg")],
                input=t.tobytes(), check=True,
            )
    print(level, size)
