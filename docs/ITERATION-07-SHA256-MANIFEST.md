# Iteration 07 source integrity manifest

Archive: `Blood-and-Laurel-iteration-07(3).zip`
Archive SHA-256: `24b60f4a20f13fd91ac954dd78bc276dd498db6b3e8ff88201d0146f11f85c01`
Archive size: 228,914 bytes
File count: 23

The following hashes are SHA-256 of each extracted file's exact bytes. Paths are relative to the archive's `Blood-and-Laurel-work/` directory. Use this manifest to verify the eventual GitHub import.

| SHA-256 | Bytes | Path |
|---|---:|---|
| `7e63eabd0a4d607b3c0d6539786f108bc8e31627649d44b144bdf026ab2f367b` | 125397 | `game.js` |
| `c69b63ff2770e97871920738697a2854a8ca210d27455478f5a6aaa55b4b2499` | 3449 | `tests/mythology-integration.test.cjs` |
| `ca17a0c209f6c618d4c7061145a0c91dde26e120b2ceb54a0057235ddd7ea013` | 2230 | `tests/desktop-visual-packaging.test.cjs` |
| `6dec9109d9fbd58c5c556c6dd990cbdac3025217368b01aa238baea8ba6e55cc` | 2790 | `tests/mythology.test.cjs` |
| `59241c763f22c0b32ca5916357bbfeaf89d91bf5c2d35660722b2b6fa29d1d71` | 12831 | `tests/core.test.cjs` |
| `ac5ee46d9d3008a3662bf224f2ec35d2d21bffd7120159cd92efb0c120c073d2` | 3434 | `tests/judgment.test.cjs` |
| `c8dd9fc2dcb7aa7c78707233a50538219e38d4a63b44a347f5070beef212a089` | 70560 | `style.css` |
| `2092fb5fbe14f4cb44d70fffa92e15f9e1e56eeb0eca25a14a9f7002aa496ff8` | 905 | `.github/workflows/windows-build.yml` |
| `572534f3cc0c5972e14e3e724e90c0488f62279bebc91fd10fd74dbb837f669b` | 12127 | `assets/blood-and-laurel.png` |
| `7b3352b8072115d2431523d9ce3be1ae686602c76433115a06ad84f652792fe4` | 78921 | `assets/blood-and-laurel.ico` |
| `61ec9213553902699671164bd354f5a331cabc117ef656116adc85cc4dd33f52` | 3388 | `assets/arena-colosseum.svg` |
| `541c685822faf29062097e2f174c0931dd5c2372fe2c80a9230a888da85bd039` | 1019 | `BUILD-WINDOWS.bat` |
| `b391109f18ada99b57ce63c1e8941ddfe43c8e8ca1dfcc56b4bc36735a10e6dc` | 3557 | `index.html` |
| `77bb570fdddf28df512cdd8c1d5a336de3e10a008858dba862de1eab244fcffd` | 5174 | `docs/COMBAT_BALANCE_AUDIT.md` |
| `5245097fc01c6fbbdc5cf46f76ccfc1d4984ca8483f6fd9aea058d0755e5a8c0` | 14760 | `docs/DEVELOPMENT_LOG.md` |
| `be681df4783e2fc44fea3baa09b728d33c59bc161bfe3bedc8c6de334a7dfc2e` | 8203 | `docs/MYTHOLOGY_AND_LEGENDS.md` |
| `8a3aec3e21b14ff28baaf5c76756bc5fc3b13790bf4d7c708c19fb572f8b2da3` | 130685 | `package-lock.json` |
| `a998d5e236040fc35d98dc21594b3c19f6a377b01f890c264aaa6a5a9b06228c` | 8638 | `README.md` |
| `5b096bf0bca99d96a8fedf76d32c1f9a0607b739d374b0444356412809bd578d` | 23067 | `game-mythology.js` |
| `0ed5f052d2f716e0bd40f3f960f2af781c4a685e6de680a5a530c663cac936e2` | 54494 | `game-core.js` |
| `d16804a9abdee21bb3fd0b7aed38a2421f552f433d9009f9826f3a9fc7a74f15` | 1997 | `package.json` |
| `a7cd88d9fa6ec54f25c667a5ed8467412d1bb96c2ff2e2c2c226f485577c5cbc` | 5207 | `scripts/combat-balance.cjs` |
| `3c8c3798d388ea33aa988ea1ffcf5aa87e04032dc91f6fe05c194b2c2a0ce679` | 2349 | `desktop/main.cjs` |


## GitHub import comparison (2026-12-04)

The source-import commit is `9e5cd3b980a530505a7cf585cb6877539935fe97` (`import: restore verified Iteration 07 game source`). Every one of the 23 manifest paths was retrievable at that commit. A byte-level SHA-256 comparison of the fetched Git blobs against the archive hashes above produced **7 matches and 16 mismatches**.

The exact matches are:

- `game.js`
- `tests/mythology-integration.test.cjs`
- `tests/desktop-visual-packaging.test.cjs`
- `tests/mythology.test.cjs`
- `tests/core.test.cjs`
- `tests/judgment.test.cjs`
- `style.css`

The following paths differ from the original archive hashes and require reconciliation:

- `.github/workflows/windows-build.yml`
- `assets/blood-and-laurel.png`
- `assets/blood-and-laurel.ico`
- `assets/arena-colosseum.svg`
- `BUILD-WINDOWS.bat`
- `index.html`
- `docs/COMBAT_BALANCE_AUDIT.md`
- `docs/DEVELOPMENT_LOG.md`
- `docs/MYTHOLOGY_AND_LEGENDS.md`
- `package-lock.json`
- `README.md`
- `game-mythology.js`
- `game-core.js`
- `package.json`
- `scripts/combat-balance.cjs`
- `desktop/main.cjs`

Do not blindly restore those bytes over the current game: later P4–P8 work intentionally changed several source files. The follow-up is to classify every mismatch as an intentional edit, path/content substitution, or unintended import divergence, and preserve the original archive snapshot where necessary. In particular, the current root `README.md` is not byte-identical to the archive file at the expected path.

This comparison supersedes the older statement below that the hashes were only a future reference. The archive hashes in the table remain unchanged and continue to represent the recovered ZIP, not the evolving `main` branch.

## Verification status

- The archive SHA-256 and all 23 per-file hashes were calculated from the recovered ZIP.
- The extracted test suite passes 50/50.
- All JavaScript/CommonJS syntax checks pass.
- The import commit exists, but the comparison above shows the imported files are not all byte-identical to this archive snapshot. Do not describe the 23 files as fully hash-verified until all 16 mismatches are explained.
