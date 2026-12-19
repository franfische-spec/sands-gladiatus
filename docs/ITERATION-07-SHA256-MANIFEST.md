# Iteration 07 source integrity manifest

Archive: `Blood-and-Laurel-iteration-07(3).zip`
Archive SHA-256: `24b60f4a20f13fd91ac954dd78bc276dd498db6b3e8ff88201d0146f11f85c01`
Archive size: 228,914 bytes
File count: 23

The following hashes are SHA-256 of each extracted file's exact bytes. Paths are relative to the archive's `Blood-and-Laurel-work/` directory. The P253 provenance audit verifies these bytes against the source-import commit and later repository history.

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


## GitHub import comparison — corrected by P253 (2026-12-18)

The source-import commit is `9e5cd3b980a530505a7cf585cb6877539935fe97` (`import: restore verified Iteration 07 game source`). The read-only P253 audit compared the exact bytes inside the recovered ZIP against the Git blobs at that commit, using the two explicit destination overrides in `scripts/import-iteration-07.py`.

**Result: all 23/23 files were imported byte-for-byte correctly.** The previously recorded claim of 7 exact matches and 16 mismatches at the import commit was incorrect and is superseded. The old comparison treated later versions/current paths as though they were the original import blobs. P253 resolves that ambiguity by reading the exact import commit and the original archive separately.

At the final history-complete P253 audit HEAD `cda7152533c38f00bdcc3af895373e942908d737`:

- **23/23** archive entries match this manifest and the ZIP's internal bytes.
- **23/23** mapped repository files match the archive exactly at the source-import commit.
- **9/23** still match the archive byte-for-byte at current HEAD.
- **14/23** differ at current HEAD because committed work changed them after import. The audit found **zero** files that were already different at import.
- No source file was restored or overwritten by the audit.

The importer's deliberate destination overrides are:

| Archive path | Preserved import path | Current root path |
|---|---|---|
| `.github/workflows/windows-build.yml` | `docs/ITERATION-07-windows-build.yml` | The active `.github/workflows/windows-build.yml` is a separate, evolved workflow. |
| `README.md` | `docs/ITERATION-07-README.md` | The root `README.md` is the modern project guide, not the archived README. |

### Classification of the 14 post-import changes

| Archived path | Classification supported by repository history |
|---|---|
| `game.js` | Intentional gameplay and presentation evolution: fighter identity, continuous/team combat integration, arena motion, weapon/contact effects and chariot staging. |
| `tests/mythology-integration.test.cjs` | Regression updates for continuous-combat actor tempo, action history and opponent-aware AI behavior. |
| `tests/desktop-visual-packaging.test.cjs` | Regression updates for equipment previews, changed gear rendering and the explicit `--publish never` packaging guard. |
| `tests/core.test.cjs` | Expanded coverage for additional schools, weapon compatibility, proficiency, skill trees and seasonal/weather mechanics. |
| `tests/judgment.test.cjs` | Coverage updates for retirement, injury treatment and save migration/health preservation. |
| `style.css` | Intentional visual evolution: school identity, pixel animation, arena staging, hit/parry effects, weather and presentation layers. |
| `assets/arena-colosseum.svg` | Revised original amphitheatre scene art for the continuous Arena presentation. |
| `index.html` | Loads the later sprite renderer and evolved campaign/UI modules; it is no longer the original archive entry point. |
| `docs/COMBAT_BALANCE_AUDIT.md` | Expanded and corrected P8 seeded combat diagnostics methodology and results. |
| `docs/DEVELOPMENT_LOG.md` | Ongoing implementation record, including later progression, combat, renderer and Stage 2 milestones. |
| `README.md` (preserved as `docs/ITERATION-07-README.md`) | Documentation-only provenance/status annotations to the retained archive README copy; the original raw bytes remain in the ZIP. |
| `game-core.js` | Intentional core evolution: fighter identity, relationships, progression, combat rules and weather-related systems. |
| `package.json` | Later development/package scripts and dependencies, including the no-implicit-publish guard and visual QA tooling. |
| `scripts/combat-balance.cjs` | P6 deterministic weather scenarios and P8 instrumentation/profile options added to the original audit tool. |

This classification is based on the post-import commit history and inspected representative diffs; the JSON audit artifact retains the complete per-file commit history and both exact hashes. It is a provenance classification, not a claim that every later gameplay feature has independent manual playtest approval.

### Verification and remaining scope

- Original archive SHA-256: `24b60f4a20f13fd91ac954dd78bc276dd498db6b3e8ff88201d0146f11f85c01`.
- Original ZIP inventory and every per-file hash: verified by the audit script against the importer contract.
- Source-import commit: `9e5cd3b980a530505a7cf585cb6877539935fe97`.
- P253 final history-complete audit HEAD: `cda7152533c38f00bdcc3af895373e942908d737`.
- Initial audit workflow: [run 50413794677](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50413794677), success; artifact [17277904212](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50413794677/artifacts/17277904212).
- Final schema-v2 audit workflow: [run 50414663802](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50414663802), success; complete-history artifact [17279271515](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50414663802/artifacts/17279271515). Artifact contents were downloaded and independently checked.

The historical Electron/browser package instructions and their manual launch checks are not the current canonical runtime. The production project is now Godot 4.7.2. Hosted packaging evidence is not an owner-machine launch or visual playtest; retain those manual checks as a separate open item. Do not roll current files back to archive bytes and do not close the remaining runtime-smoke issue on the strength of hash verification alone.
