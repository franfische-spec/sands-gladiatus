# P253 — Iteration 07 source provenance reconciliation

**Date:** 2026-12-18  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p253-iteration07-provenance-audit`  
**Base:** P252 branch `a2edf64680b914f80d00b18c34e20e25f87d652f`.  
**Source import:** `9e5cd3b980a530505a7cf585cb6877539935fe97`.

## Purpose and result

P253 resolves the old source-import integrity question without modifying or restoring historical game files.

- Verified original archive `project-source/Blood-and-Laurel-iteration-07.zip` SHA-256: `24b60f4a20f13fd91ac954dd78bc276dd498db6b3e8ff88201d0146f11f85c01`.
- Verified all 23 archive entries against the manifest and ZIP's extracted bytes.
- Compared each entry with its mapped Git blob at the original source-import commit: **23/23 exact**.
- At the P253 baseline HEAD `e604adb5bcde17262912f12932998c16da1efe39`, 9/23 files remain byte-identical and 14/23 contain post-import committed changes. **Zero files were different at import.**
- The previous 7/23 exact and 16 mismatches claim is superseded; it did not compare the archive against the correct historical import blobs.
- Documented all 14 post-import changed paths and the two explicit path-preservation overrides. No source was overwritten or rolled back.

See [the provenance report](ITERATION-07-PROVENANCE-AUDIT.md) and [corrected SHA-256 manifest](ITERATION-07-SHA256-MANIFEST.md).

## Implementation

- Added `scripts/audit-iteration-07-provenance.py`, a read-only audit tool that loads the trusted importer manifest/overrides, verifies archive integrity and inventory, compares source-import/current blobs, and records per-file commit history.
- Added `.github/workflows/iteration-07-provenance-audit.yml` with read-only repository permissions and an uploaded JSON/Markdown audit artifact.
- Improved the report to include complete post-import path history (rather than only the last five commits), plus first/latest change metadata.
- Updated the retained archive README copy to explain its provenance and distinguish historical Electron/browser instructions from the current Godot runtime.
- Corrected `docs/ITERATION-07-SHA256-MANIFEST.md`, P0 status in `ROADMAP.md`, and `CHANGELOG.md`.
- Updated issue #5 to reflect that the byte-provenance portion is complete while keeping the separate legacy manual smoke tests open. No issue was closed.

## Validation

- Initial provenance workflow [50413794677](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50413794677) passed; artifact [17277904212](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50413794677/artifacts/17277904212) confirmed 23/23 exact at import and 9/23 exact at baseline HEAD.
- Final full-history exact-head workflow [50414663802](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50414663802) passed on `cda7152533c38f00bdcc3af895373e942908d737`; artifact [17279271515](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50414663802/artifacts/17279271515) contains audit schema v2 and complete per-file post-import history. The downloaded JSON was independently checked: 23/23 exact at import, 9/23 exact at audited HEAD, 14 changed after import, zero import divergences.
- No gameplay runtime files were modified. Godot/Game CI is not a substitute for this provenance workflow.

## Remaining work and boundaries

- Provenance reconciliation is complete; the issue remains open only for historical Electron/browser package manual smoke tests. These are not the canonical Godot 4.7.2 runtime.
- Current Godot Windows/Linux normal-scale owner-machine visual review and target-GPU performance profiling remain pending under P252.
- Do not alter current game source to force archive hash equality. Preserve original import history and current gameplay work.
- No PR, merge, release, `main` change, local-PC access or paid/credit-consuming work.

## Next actions

1. Keep the legacy Electron package smoke test and current Godot owner-hardware QA separate; do not close either without evidence.
2. Preserve this provenance branch as isolated until the owner explicitly authorizes any integration.

**Boundary:** read-only historical source verification and documentation only; no gameplay behavior, save schema, combat balance, renderer or current production runtime changes.
