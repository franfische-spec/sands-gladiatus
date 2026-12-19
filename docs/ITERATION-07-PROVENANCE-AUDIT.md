# P253 — Iteration 07 source provenance audit

**Date:** 2026-12-18  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p253-iteration07-provenance-audit`  
**Source-import commit:** `9e5cd3b980a530505a7cf585cb6877539935fe97`  
**Final history-complete audit HEAD:** `cda7152533c38f00bdcc3af895373e942908d737`

## Finding

The recovered Iteration 07 archive was imported correctly. P253 verified the original archive SHA-256, all 23 manifest entries and the corresponding Git blobs **byte-for-byte at the source-import commit: 23/23 exact**.

The old claim of 7 exact matches and 16 mismatches at import was incorrect. It conflated the source-import snapshot with later versions of files in the evolving repository. The audit used the exact import commit and the importer's explicit destination overrides, so later work is not misattributed to the initial import.

At the final history-complete P253 audit HEAD:

| Measure | Result |
|---|---:|
| Archive entries in manifest | 23/23 |
| Archive entries matching manifest/ZIP bytes | 23/23 |
| Mapped Git blobs matching at source-import commit | **23/23** |
| Mapped paths still byte-identical at final audit HEAD | 9/23 |
| Paths changed after import at final audit HEAD | 14/23 |
| Import-time mismatches found | **0** |

No source was restored, overwritten or rolled back by this audit.

## Path-preservation rules

The importer intentionally preserved two archive files under `docs/` rather than overwriting the modern project root:

| Archive path | Imported archive-preservation path | Current root path |
|---|---|---|
| `.github/workflows/windows-build.yml` | `docs/ITERATION-07-windows-build.yml` | Active `.github/workflows/windows-build.yml` is a later workflow, not the archive copy. |
| `README.md` | `docs/ITERATION-07-README.md` | Root `README.md` is the modern project guide. |

The archived README copy later received explanatory provenance text; the original README bytes remain in the ZIP and were exact at the import commit. The active root workflow and README are not expected to match the archive copies.

## Classification of post-import changes

All fourteen files that differ from their original bytes at baseline HEAD have a post-import history consistent with subsequent committed development:

| Path | Change classification |
|---|---|
| `game.js` | Gameplay and presentation development: identity profiles, continuous combat, team poses, arena effects, and chariot presentation. |
| `tests/mythology-integration.test.cjs` | Test evolution for continuous-combat actor tempo, autonomous action history and opponent-aware AI. |
| `tests/desktop-visual-packaging.test.cjs` | Test evolution for equipment visuals/previews and the explicit no-implicit-publish packaging guard. |
| `tests/core.test.cjs` | Expanded tests for combat schools, weapon compatibility, proficiency, skill progression and seasonal/weather behavior. |
| `tests/judgment.test.cjs` | Tests for retirement, injury treatment and save-migration/health preservation. |
| `style.css` | Visual evolution including school identity, pixel motion, arena presentation, impact effects and weather layers. |
| `assets/arena-colosseum.svg` | Revised original amphitheatre artwork for the continuous Arena stage. |
| `index.html` | Later renderer and campaign/UI script wiring. |
| `docs/COMBAT_BALANCE_AUDIT.md` | P8 seeded combat diagnostics methodology and result updates. |
| `docs/DEVELOPMENT_LOG.md` | Ongoing development record through later progression, combat, renderer and Stage 2 work. |
| `docs/ITERATION-07-README.md` | Provenance/status annotations on the preserved archive README copy; not a runtime source change. |
| `game-core.js` | Core evolution for fighter identity, relationships, progression, combat and weather systems. |
| `package.json` | Later package scripts/dependencies, visual QA tooling and publish-safety guard. |
| `scripts/combat-balance.cjs` | P6 weather support and P8 diagnostic/profile options. |

The audit artifact includes the exact hashes and post-import Git history for each mapped file. The classification above uses the path history plus reviewed representative commit diffs; it does not claim separate manual playtesting of every later feature.

## Verification implementation

- `scripts/audit-iteration-07-provenance.py` verifies ZIP SHA-256, manifest inventory, file sizes/hashes, import-commit blobs, current HEAD blobs and explicit path overrides. It is read-only with respect to project source files.
- `.github/workflows/iteration-07-provenance-audit.yml` runs the audit with read-only repository permissions and uploads JSON/Markdown reports.
- Initial workflow run [50413794677](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50413794677) passed and artifact [17277904212](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50413794677/artifacts/17277904212) established the 23/23 import result.
- The final history-complete exact-head workflow [50414663802](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50414663802) passed on `cda7152533c38f00bdcc3af895373e942908d737`; artifact [17279271515](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50414663802/artifacts/17279271515) includes schema v2, complete post-import history for every path, and first/latest change metadata.
- Downloaded and inspected the final JSON artifact. Independently asserted schema v2, complete histories, 23/23 exact at import, 9/23 exact at audited HEAD, 14 changed after import, and zero import-time divergences. The report counts 152 post-import commits on `game.js`, 129 on `game-core.js`, and 104 on `docs/DEVELOPMENT_LOG.md`.

## Remaining work

The original ZIP/import reconciliation is complete. The old Electron/browser runtime was the Iteration 07 baseline, not the current canonical production runtime. The project has since migrated to Godot 4.7.2.

- Legacy Electron/browser Windows installer and portable package smoke tests from the historical P7B build remain unperformed; keep this separate and do not call hosted packaging a manual launch test.
- Current Godot Windows/Linux normal-scale owner-machine playthrough and target-GPU p95 profiling remain open under P252. CI software-rendering results are not target-hardware certification.
- Do not close the remaining manual validation item solely because provenance is complete.
- Do not restore archive bytes over later gameplay work.
