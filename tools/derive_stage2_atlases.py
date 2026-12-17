#!/usr/bin/env python3
"""Derive the P246 Stage 2 runtime atlas strips from the original sprite package.

Source package: blood-laurel-sprites.zip (16 schools, 112x96 cells, pivot (48,88),
animaciones.json with 9 tracks per school). Only Murmillo and Thraex, and only the
six approved tracks (guardia, correr, tajo, estocada, bloqueo, herido), are derived.

Derivation is a crop with NO rescale:
  source cell 112x96, pivot (48,88)
  crop origin (16,28) -> pivot lands on (32,60) in the target cell
  standard tracks: 64x64 cells
  tajo / estocada: 96x64 extended cells (weapon reach up to source x 112)

Frame order, per-frame durations, loop flags and contact frame markers are preserved
from the source animaciones.json. No pixel of the source is resampled or recoloured.
"""
import argparse
import hashlib
import io
import json
import os
import sys
import zipfile

from PIL import Image

SOURCE_PACKAGE = "blood-laurel-sprites.zip"
SOURCE_SHA256 = "b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03"
SOURCE_CELL = (112, 96)
SOURCE_PIVOT = (48, 88)
TARGET_PIVOT = (32, 60)
CROP_ORIGIN = (SOURCE_PIVOT[0] - TARGET_PIVOT[0], SOURCE_PIVOT[1] - TARGET_PIVOT[1])  # (16, 28)
SCHOOLS = ("murmillo", "thraex")
TRACKS = ("guardia", "correr", "tajo", "estocada", "bloqueo", "herido")
EXTENDED_TRACKS = ("tajo", "estocada")
STANDARD_CELL = (64, 64)
EXTENDED_CELL = (96, 64)
OUTPUT_ROOT = "art/gladiators/stage2"
MANIFEST_PATH = "data/stage2_atlases.json"


def sha256_bytes(data):
    return hashlib.sha256(data).hexdigest()


def cell_for(track):
    return EXTENDED_CELL if track in EXTENDED_TRACKS else STANDARD_CELL


def load_zip(path):
    raw = open(path, "rb").read()
    digest = sha256_bytes(raw)
    if digest != SOURCE_SHA256:
        raise SystemExit(
            "unexpected source package sha256: %s (expected %s)" % (digest, SOURCE_SHA256)
        )
    archive = zipfile.ZipFile(io.BytesIO(raw))
    meta = json.loads(archive.read("animaciones.json").decode("utf-8"))
    return archive, meta


def derive_school(archive, meta, school, out_root):
    cell_w, cell_h = meta["cell"]
    if (cell_w, cell_h) != SOURCE_CELL:
        raise SystemExit("unexpected source cell size %s" % ((cell_w, cell_h),))
    sheet_bytes = archive.read("hojas/%s.png" % school)
    sheet = Image.open(io.BytesIO(sheet_bytes)).convert("RGBA")
    sheet_w, sheet_h = sheet.size
    if sheet_w % cell_w or sheet_h % cell_h:
        raise SystemExit("sheet %s is not a whole number of cells: %dx%d" % (school, sheet_w, sheet_h))
    slots = sheet_w // cell_w
    ox, oy = CROP_ORIGIN
    tracks_manifest = {}
    for track in TRACKS:
        source = meta["schools"][school][track]
        row = int(source["row"])
        frames = int(source["frames"])
        durations = [int(value) for value in source["durations_ms"]]
        if len(durations) != frames:
            raise SystemExit("%s/%s: durations/frames mismatch" % (school, track))
        contact_frame = source.get("contact_frame")
        target_w, target_h = cell_for(track)
        if row * cell_h + cell_h > sheet_h:
            raise SystemExit("%s/%s: row out of sheet" % (school, track))
        strip = Image.new("RGBA", (frames * target_w, target_h), (0, 0, 0, 0))
        for index in range(frames):
            cell = sheet.crop((index * cell_w, row * cell_h, (index + 1) * cell_w, (row + 1) * cell_h))
            bbox = cell.split()[3].getbbox()
            if bbox is None:
                raise SystemExit("%s/%s: empty frame %d" % (school, track, index))
            x0, y0, x1, y1 = bbox
            if x0 < ox or y0 < oy or x1 > ox + target_w or y1 > oy + target_h:
                raise SystemExit(
                    "%s/%s frame %d bbox %s is clipped by %dx%d crop at %s"
                    % (school, track, index, bbox, target_w, target_h, (ox, oy))
                )
            strip.paste(cell.crop((ox, oy, ox + target_w, oy + target_h)), (index * target_w, 0))
        for index in range(frames, slots):
            cell = sheet.crop((index * cell_w, row * cell_h, (index + 1) * cell_w, (row + 1) * cell_h))
            if cell.split()[3].getbbox() is not None:
                raise SystemExit("%s/%s: unexpected pixels after declared frames at slot %d" % (school, track, index))
        relative_path = "%s/%s/%s.png" % (OUTPUT_ROOT, school, track)
        absolute_path = os.path.join(out_root, relative_path)
        os.makedirs(os.path.dirname(absolute_path), exist_ok=True)
        buffer = io.BytesIO()
        strip.save(buffer, format="PNG", optimize=False)
        png_bytes = buffer.getvalue()
        with open(absolute_path, "wb") as handle:
            handle.write(png_bytes)
        contact_time = sum(durations[: contact_frame + 1]) if contact_frame is not None else None
        tracks_manifest[track] = {
            "path": relative_path,
            "cell_px": [target_w, target_h],
            "pivot_px": list(TARGET_PIVOT),
            "frames": frames,
            "durations_ms": durations,
            "loop": bool(source.get("loop", False)),
            "contact_frame_zero_based": contact_frame,
            "contact_time_ms": contact_time,
            "total_ms": sum(durations),
            "source_row": row,
            "sha256": sha256_bytes(png_bytes),
        }
    return tracks_manifest


def attach_engine_targets(manifest, engine_data):
    grid = engine_data["grid"]
    manifest["engine_grid"] = {
        "target_cell_px": grid["target_cell_px"],
        "extended_attack_cell_px": grid["extended_attack_cell_px"],
        "pivot_px": grid["pivot_px"],
        "rescale": grid["rescale"],
        "arena_nearest_scale": grid["arena_nearest_scale"],
    }
    for school in SCHOOLS:
        engine_actions = engine_data["schools"][school]["actions"]
        for track, entry in manifest["schools"][school]["tracks"].items():
            engine = engine_actions.get(track)
            if not engine:
                continue
            engine_durations = [int(value) for value in engine["durations_ms"]]
            engine_total = sum(engine_durations)
            engine_contact_frame = engine.get("contact_frame_zero_based")
            engine_contact = sum(engine_durations[: engine_contact_frame + 1]) if engine_contact_frame is not None else None
            target = {
                "durations_ms": engine_durations,
                "total_ms": engine_total,
                "contact_frame_zero_based": engine_contact_frame,
                "contact_time_ms": engine_contact,
                "playback": "piecewise_time_warp",
            }
            if engine_contact is not None and entry["contact_time_ms"]:
                target["windup_scale"] = round(engine_contact / float(entry["contact_time_ms"]), 6)
                target["followthrough_scale"] = round(
                    (engine_total - engine_contact) / float(entry["total_ms"] - entry["contact_time_ms"]), 6
                )
            else:
                target["total_scale"] = round(engine_total / float(entry["total_ms"]), 6)
            entry["engine_target"] = target


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--zip", default=os.environ.get("BLOOD_LAUREL_STAGE2_ZIP", SOURCE_PACKAGE))
    parser.add_argument("--root", default=os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
    args = parser.parse_args()
    if not os.path.isfile(args.zip):
        raise SystemExit("source package not found: %s" % args.zip)
    archive, meta = load_zip(args.zip)
    engine_path = os.path.join(args.root, "data", "stage2_animations.json")
    engine_data = json.load(open(engine_path, encoding="utf-8"))
    manifest = {
        "schema_version": 1,
        "source": {
            "package": SOURCE_PACKAGE,
            "sha256": SOURCE_SHA256,
            "metadata": "animaciones.json",
            "cell_px": list(SOURCE_CELL),
            "pivot_px": list(SOURCE_PIVOT),
            "crop_origin_px": list(CROP_ORIGIN),
            "rescale": False,
            "note": "Crop only; frame order, durations and contact markers preserved from the source package.",
        },
        "derived": {
            "standard_cell_px": list(STANDARD_CELL),
            "extended_cell_px": list(EXTENDED_CELL),
            "pivot_px": list(TARGET_PIVOT),
            "extended_tracks": list(EXTENDED_TRACKS),
            "arena_nearest_scale": 2,
        },
        "schools": {},
    }
    for school in SCHOOLS:
        manifest["schools"][school] = {"tracks": derive_school(archive, meta, school, args.root)}
    attach_engine_targets(manifest, engine_data)
    manifest_path = os.path.join(args.root, MANIFEST_PATH)
    with open(manifest_path, "w", encoding="utf-8", newline="\n") as handle:
        json.dump(manifest, handle, indent=2, ensure_ascii=False)
        handle.write("\n")
    print("derived %d strips for %s -> %s" % (len(SCHOOLS) * len(TRACKS), ", ".join(SCHOOLS), MANIFEST_PATH))


if __name__ == "__main__":
    main()
