#!/usr/bin/env python3
"""Cut every school's strips from art/source/stage2-package (crop only, no rescale).

Keeps the six approved Murmillo/Thraex entries untouched and adds every other
track, plus all tracks of the other fourteen schools, to data/stage2_atlases.json.
"""
import json
import os
from PIL import Image

SOURCE = "art/source/stage2-package"
MANIFEST = "data/stage2_atlases.json"
# (crop origin x, y, cell width, cell height); every option keeps the feet pivot exact.
CROPS = [(16, 28, 64, 64), (16, 28, 96, 64), (0, 0, 112, 96)]
PIVOT = (48, 88)

animations = json.load(open(f"{SOURCE}/animaciones.json"))["schools"]
manifest = json.load(open(MANIFEST))
for school, tracks in sorted(animations.items()):
    sheet = Image.open(f"{SOURCE}/hojas/{school}.png").convert("RGBA")
    entry = manifest["schools"].setdefault(school, {"tracks": {}})
    os.makedirs(f"art/gladiators/stage2/{school}", exist_ok=True)
    for name, meta in tracks.items():
        if name in entry["tracks"] and "selected_source_indices_zero_based" in entry["tracks"][name]:
            continue
        frames = [sheet.crop((i * 112, meta["row"] * 96, (i + 1) * 112, (meta["row"] + 1) * 96)) for i in range(meta["frames"])]
        boxes = [b for b in (f.getbbox() for f in frames) if b]
        for x, y, w, h in CROPS:
            if all(b[0] >= x and b[1] >= y and b[2] <= x + w and b[3] <= y + h for b in boxes):
                break
        strip = Image.new("RGBA", (w * len(frames), h))
        for i, frame in enumerate(frames):
            strip.paste(frame.crop((x, y, x + w, y + h)), (i * w, 0))
        path = f"art/gladiators/stage2/{school}/{name}.png"
        strip.save(path)
        total = sum(meta["durations_ms"])
        entry["tracks"][name] = {
            "path": path, "cell_px": [w, h], "pivot_px": [PIVOT[0] - x, PIVOT[1] - y],
            "frames": len(frames), "source_frame_count": len(frames),
            "durations_ms": meta["durations_ms"], "loop": meta["loop"], "total_ms": total,
            "engine_target": {"total_ms": total, "total_scale": 1.0},
        }
json.dump(manifest, open(MANIFEST, "w"), separators=(",", ":"))
print(len(manifest["schools"]), "schools")
