#!/usr/bin/env python3
"""Safely import the verified Iteration 07 archive without overwriting repo docs."""
from __future__ import annotations

import hashlib
import sys
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "project-source" / "Blood-and-Laurel-iteration-07.zip"
EXPECTED_ARCHIVE_SHA256 = "24b60f4a20f13fd91ac954dd78bc276dd498db6b3e8ff88201d0146f11f85c01"
ARCHIVE_ROOT = "Blood-and-Laurel-work"

EXPECTED_FILES = {
    "game.js": ("7e63eabd0a4d607b3c0d6539786f108bc8e31627649d44b144bdf026ab2f367b", 125397),
    "tests/mythology-integration.test.cjs": ("c69b63ff2770e97871920738697a2854a8ca210d27455478f5a6aaa55b4b2499", 3449),
    "tests/desktop-visual-packaging.test.cjs": ("ca17a0c209f6c618d4c7061145a0c91dde26e120b2ceb54a0057235ddd7ea013", 2230),
    "tests/mythology.test.cjs": ("6dec9109d9fbd58c5c556c6dd990cbdac3025217368b01aa238baea8ba6e55cc", 2790),
    "tests/core.test.cjs": ("59241c763f22c0b32ca5916357bbfeaf89d91bf5c2d35660722b2b6fa29d1d71", 12831),
    "tests/judgment.test.cjs": ("ac5ee46d9d3008a3662bf224f2ec35d2d21bffd7120159cd92efb0c120c073d2", 3434),
    "style.css": ("c8dd9fc2dcb7aa7c78707233a50538219e38d4a63b44a347f5070beef212a089", 70560),
    ".github/workflows/windows-build.yml": ("2092fb5fbe14f4cb44d70fffa92e15f9e1e56eeb0eca25a14a9f7002aa496ff8", 905),
    "assets/blood-and-laurel.png": ("572534f3cc0c5972e14e3e724e90c0488f62279bebc91fd10fd74dbb837f669b", 12127),
    "assets/blood-and-laurel.ico": ("7b3352b8072115d2431523d9ce3be1ae686602c76433115a06ad84f652792fe4", 78921),
    "assets/arena-colosseum.svg": ("61ec9213553902699671164bd354f5a331cabc117ef656116adc85cc4dd33f52", 3388),
    "BUILD-WINDOWS.bat": ("541c685822faf29062097e2f174c0931dd5c2372fe2c80a9230a888da85bd039", 1019),
    "index.html": ("b391109f18ada99b57ce63c1e8941ddfe43c8e8ca1dfcc56b4bc36735a10e6dc", 3557),
    "docs/COMBAT_BALANCE_AUDIT.md": ("77bb570fdddf28df512cdd8c1d5a336de3e10a008858dba862de1eab244fcffd", 5174),
    "docs/DEVELOPMENT_LOG.md": ("5245097fc01c6fbbdc5cf46f76ccfc1d4984ca8483f6fd9aea058d0755e5a8c0", 14760),
    "docs/MYTHOLOGY_AND_LEGENDS.md": ("be681df4783e2fc44fea3baa09b728d33c59bc161bfe3bedc8c6de334a7dfc2e", 8203),
    "package-lock.json": ("8a3aec3e21b14ff28baaf5c76756bc5fc3b13790bf4d7c708c19fb572f8b2da3", 130685),
    "README.md": ("a998d5e236040fc35d98dc21594b3c19f6a377b01f890c264aaa6a5a9b06228c", 8638),
    "game-mythology.js": ("5b096bf0bca99d96a8fedf76d32c1f9a0607b739d374b0444356412809bd578d", 23067),
    "game-core.js": ("0ed5f052d2f716e0bd40f3f960f2af781c4a685e6de680a5a530c663cac936e2", 54494),
    "package.json": ("d16804a9abdee21bb3fd0b7aed38a2421f552f433d9009f9826f3a9fc7a74f15", 1997),
    "scripts/combat-balance.cjs": ("a7cd88d9fa6ec54f25c667a5ed8467412d1bb96c2ff2e2c2c226f485577c5cbc", 5207),
    "desktop/main.cjs": ("3c8c3798d388ea33aa988ea1ffcf5aa87e04032dc91f6fe05c194b2c2a0ce679", 2349),
}

# Keep the repository's improved root README and active Windows workflow intact.
DESTINATION_OVERRIDES = {
    "README.md": "docs/ITERATION-07-README.md",
    ".github/workflows/windows-build.yml": "docs/ITERATION-07-windows-build.yml",
}


def fail(message: str) -> None:
    print(f"IMPORT FAILED: {message}", file=sys.stderr)
    raise SystemExit(1)


def main() -> None:
    if not ARCHIVE.is_file():
        fail(f"Archive not found: {ARCHIVE.relative_to(ROOT)}")

    archive_bytes = ARCHIVE.read_bytes()
    archive_hash = hashlib.sha256(archive_bytes).hexdigest()
    if archive_hash != EXPECTED_ARCHIVE_SHA256:
        fail(f"Archive SHA-256 mismatch: {archive_hash}")

    staged: dict[str, bytes] = {}
    try:
        with zipfile.ZipFile(ARCHIVE) as zf:
            for info in zf.infolist():
                if info.is_dir():
                    continue
                member = PurePosixPath(info.filename)
                if member.is_absolute() or ".." in member.parts or not member.parts:
                    fail(f"Unsafe archive path: {info.filename}")
                if member.parts[0] != ARCHIVE_ROOT or len(member.parts) < 2:
                    fail(f"Unexpected archive root: {info.filename}")
                relative = PurePosixPath(*member.parts[1:]).as_posix()
                if relative in staged:
                    fail(f"Duplicate archive path: {relative}")
                staged[relative] = zf.read(info)
    except zipfile.BadZipFile as exc:
        fail(f"Invalid ZIP archive: {exc}")

    if set(staged) != set(EXPECTED_FILES):
        missing = sorted(set(EXPECTED_FILES) - set(staged))
        unexpected = sorted(set(staged) - set(EXPECTED_FILES))
        fail(f"File inventory mismatch; missing={missing}; unexpected={unexpected}")

    imported = 0
    unchanged = 0
    for relative, data in staged.items():
        expected_hash, expected_size = EXPECTED_FILES[relative]
        actual_hash = hashlib.sha256(data).hexdigest()
        if len(data) != expected_size or actual_hash != expected_hash:
            fail(f"File integrity mismatch: {relative}")

        destination_relative = DESTINATION_OVERRIDES.get(relative, relative)
        destination = ROOT / destination_relative
        if destination.exists():
            if destination.read_bytes() != data:
                fail(f"Refusing to overwrite existing file: {destination_relative}")
            unchanged += 1
            continue

        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_bytes(data)
        imported += 1
        print(f"Imported {destination_relative}")

    print(f"Verified {len(staged)} archive files; imported {imported}; already identical {unchanged}.")
    print("The original README and Windows workflow were preserved under docs/.")


if __name__ == "__main__":
    main()
