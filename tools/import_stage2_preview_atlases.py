#!/usr/bin/env python3
"""Verify the curated Stage 2 preview against its parent source and emit a runtime frame-selection manifest.

P250 does not duplicate image assets: PixelFighter reuses the full P249 strips and
selects the curated source-frame indices in this manifest. The importer refuses
unrecognised preview/parent archives and compares every curated RGBA frame against
its translated crop from the parent sprite sheet before writing the manifest.
"""
from __future__ import annotations
import argparse
import hashlib
import io
import json
import zipfile
from pathlib import Path
from PIL import Image

PREVIEW_SHA256 = "f16e57189e7651ec1d22f2f33e31ed6016a62b196a60150c2626821054e5af98"
PREVIEW_MANIFEST_SHA256 = "041c21733d78d3453cbbaa16617464123cc02ba5be43826535f1081877ddb0d1"
PARENT_SHA256 = "b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03"
SCHOOLS = ("murmillo", "thraex")
TRACKS = ("guardia", "correr", "tajo", "estocada", "bloqueo", "herido")
EXPECTED = {
    "guardia": ([110] * 6, True, None, (64, 64)),
    "correr": ([70] * 8, True, None, (64, 64)),
    "tajo": ([60, 70, 80, 35, 35, 60, 60, 70], False, 4, (96, 64)),
    "estocada": ([60, 70, 90, 30, 50, 70, 60, 60], False, 4, (96, 64)),
    "bloqueo": ([40, 60, 70, 80], False, 0, (64, 64)),
    "herido": ([40, 70, 80, 80, 90], False, None, (64, 64)),
}
TRANSLATION = (16, 28)


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview", required=True, help="blood_laurel_stage2_preview.zip")
    parser.add_argument("--parent", required=True, help="blood-laurel-sprites.zip")
    parser.add_argument("--root", required=True, help="repository root")
    args = parser.parse_args()

    preview_bytes = Path(args.preview).read_bytes()
    parent_bytes = Path(args.parent).read_bytes()
    if sha256(preview_bytes) != PREVIEW_SHA256:
        raise SystemExit("Preview ZIP SHA-256 mismatch")
    if sha256(parent_bytes) != PARENT_SHA256:
        raise SystemExit("Parent sprite archive SHA-256 mismatch")

    with zipfile.ZipFile(io.BytesIO(preview_bytes)) as preview_zip, zipfile.ZipFile(io.BytesIO(parent_bytes)) as parent_zip:
        prefix = "blood_laurel_stage2_preview/"
        readme = preview_zip.read(prefix + "README.txt").decode("utf-8")
        expected_source_note = "Fuente: hojas PNG y animaciones.json entregados en blood-laurel-sprites.zip."
        if expected_source_note not in readme:
            raise SystemExit("Preview provenance statement has changed")
        preview_manifest_bytes = preview_zip.read(prefix + "stage2_manifest.json")
        if sha256(preview_manifest_bytes) != PREVIEW_MANIFEST_SHA256:
            raise SystemExit("Preview manifest SHA-256 mismatch")
        preview_manifest = json.loads(preview_manifest_bytes)
        parent_manifest = json.loads(parent_zip.read("animaciones.json"))
        source_cell_w, source_cell_h = map(int, parent_manifest["cell"])
        if (source_cell_w, source_cell_h) != (112, 96) or parent_manifest["pivot"] != [48, 88]:
            raise SystemExit("Parent source grid/pivot changed")
        target_grid = preview_manifest["target_grid"]
        if target_grid["default_cell"] != [64, 64] or target_grid["extended_attack_cell"] != [96, 64] or target_grid["pivot"] != [32, 60]:
            raise SystemExit("Preview target grid/pivot changed")

        schools_out = {}
        compared = 0
        for school in SCHOOLS:
            sheet = Image.open(io.BytesIO(parent_zip.read(f"hojas/{school}.png"))).convert("RGBA")
            tracks_out = {}
            for track in TRACKS:
                expected_durations, expected_loop, expected_contact, expected_cell = EXPECTED[track]
                preview_track = preview_manifest["schools"][school][track]
                source_track = parent_manifest["schools"][school][track]
                cell = tuple(map(int, preview_track["target_canvas"]))
                selected = list(map(int, preview_track["source_selected_indices_zero_based"]))
                if cell != expected_cell:
                    raise SystemExit(f"{school}/{track}: unexpected preview cell {cell}")
                action = preview_manifest["actions"][track]
                durations = [int(value) for value in action["durations"]]
                if durations != expected_durations or bool(action["loop"]) != expected_loop or action.get("contact_frame") != expected_contact:
                    raise SystemExit(f"{school}/{track}: preview timing mismatch")
                source_count = int(source_track["frames"])
                if int(preview_track["source_frame_count"]) != source_count or len(selected) != len(durations) or selected != sorted(set(selected)):
                    raise SystemExit(f"{school}/{track}: invalid curated source-frame selection")
                source_row = int(source_track["row"])
                rgba_strip = bytearray()
                for out_index, source_index in enumerate(selected):
                    if source_index < 0 or source_index >= source_count:
                        raise SystemExit(f"{school}/{track}: selected source index out of bounds")
                    preview_frame_bytes = preview_zip.read(f"{prefix}frames/{school}/{track}_{out_index:02d}.png")
                    with Image.open(io.BytesIO(preview_frame_bytes)) as opened:
                        preview_frame = opened.convert("RGBA")
                    if preview_frame.size != cell or preview_frame.getchannel("A").getbbox() is None:
                        raise SystemExit(f"{school}/{track}/{out_index}: invalid preview frame")
                    x = source_index * source_cell_w + TRANSLATION[0]
                    y = source_row * source_cell_h + TRANSLATION[1]
                    parent_frame = sheet.crop((x, y, x + cell[0], y + cell[1]))
                    if parent_frame.tobytes() != preview_frame.tobytes():
                        raise SystemExit(f"{school}/{track}/{out_index}: preview differs from parent crop")
                    rgba_strip.extend(preview_frame.tobytes())
                    compared += 1
                contact_time = sum(durations[:expected_contact + 1]) if expected_contact is not None else None
                tracks_out[track] = {
                    "path": f"art/gladiators/stage2/{school}/{track}.png",
                    "cell_px": list(cell),
                    "pivot_px": [32, 60],
                    "frames": len(selected),
                    "source_frame_count": source_count,
                    "source_row": source_row,
                    "selected_source_indices_zero_based": selected,
                    "durations_ms": durations,
                    "loop": expected_loop,
                    "contact_frame_zero_based": expected_contact,
                    "contact_time_ms": contact_time,
                    "total_ms": sum(durations),
                    "strip_rgba_sha256": sha256(bytes(rgba_strip)),
                    "engine_target": {
                        "durations_ms": durations,
                        "total_ms": sum(durations),
                        "contact_frame_zero_based": expected_contact,
                        "contact_time_ms": contact_time,
                        "playback": "direct",
                        "total_scale": 1.0,
                    },
                }
            schools_out[school] = {"tracks": tracks_out}

    if compared != 78:
        raise SystemExit(f"Expected exactly 78 curated frames, compared {compared}")

    output = {
        "schema_version": 3,
        "source": {
            "package": "blood_laurel_stage2_preview.zip",
            "sha256": PREVIEW_SHA256,
            "manifest_sha256": PREVIEW_MANIFEST_SHA256,
            "parent_package": "blood-laurel-sprites.zip",
            "parent_sha256": PARENT_SHA256,
            "parent_metadata": "animaciones.json",
            "source_grid": {"cell": [112, 96], "pivot": [48, 88], "facing": "right"},
            "target_grid": target_grid,
            "reframe": preview_manifest["reframe"],
            "pixel_match": {"compared_frames": compared, "exact_rgba_matches": compared, "translation_px": [-16, -28]},
            "note": "P250 reuses the full P249 strips and selects exact curated preview frame indices. Pixel matching is byte-exact; owner visual approval remains pending.",
        },
        "derived": {
            "standard_cell_px": [64, 64],
            "extended_cell_px": [96, 64],
            "pivot_px": [32, 60],
            "extended_tracks": ["tajo", "estocada"],
            "arena_nearest_scale": 2,
            "playback": "direct",
            "runtime_assets": "reuse_p249_full_strips_with_curated_frame_indices",
        },
        "engine_grid": {
            "target_cell_px": [64, 64],
            "extended_attack_cell_px": [96, 64],
            "pivot_px": [32, 60],
            "rescale": False,
            "arena_nearest_scale": 2,
        },
        "schools": schools_out,
        "known_gaps": preview_manifest.get("known_gaps", []),
    }
    destination = Path(args.root) / "data/stage2_atlases.json"
    destination.write_text(json.dumps(output, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"verified {compared}/78 curated frames; wrote {destination}")


if __name__ == "__main__":
    main()
