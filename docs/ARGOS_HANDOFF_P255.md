# P255 — Native single-beast school/weather matchup audit

**Date:** 2026-12-19  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p255-native-beast-matchup-audit`  
**Base:** P254 `8ae3c7a613599d142dce18d3f7b234fd1e0be2c1`.  
**Latest implementation/test checkpoint before documentation:** `ef59c55223e549aa2005d86f935a5428b72f5cde`.

## Purpose and scope

P255 measures the native **single gladiator versus one beast** Arena fight that P206 introduced. It does not claim to measure the legacy chained three-stage Beast Hunt card, its between-stage recovery, Medicus interactions or chained rewards/save settlement.

The matrix covers all 16 current native schools, the three authored beasts (Syrian Wolf, Numidian Lion and Old Lion), and seven authored climate states (clear plus rain, mud, wind, heat, snow and frost). It uses 100 paired seeds per school/beast/weather cell: 336 cells and 33,600 single-bout simulations.

## Baseline controls

- Level 1 native school stats, with no learned skills, injuries, bonds, armor, sidearm, house upgrades or Doctore bonuses.
- The first compatible `slot=weapon` item in catalogue equipment order, matching `main.gd::_default_weapon_for`; Bestiarius' target-only passive remains active through the normal native preparation path.
- Rome is held constant; each beast gets the current region-scaled profile, and fighter/beast climate modifiers are applied separately by their native systems.
- The same seed set (255000–255099) is reused across every cell to make comparisons paired and deterministic.
- Each bout is stepped in the real Godot `CombatSimulator` at 50 ms increments. The per-bout safety cap is 1,600 steps (80 simulated seconds). A cap hit is counted explicitly as a timeout/non-win, not silently treated as a loss; setup errors or missing samples invalidate the audit.
- Per-cell 95% Wilson intervals, remaining HP, damage taken/dealt, elapsed time, attacks/hits, guards, evasions and weather-slip counts are reported.

The result is an exploratory native one-bout matchup audit. With 100 samples per cell, intervals remain broad and are not a replacement for a later 2,000-seed chained-card audit.

## Implementation

- Added `tools/run_native_beast_matchup_audit.gd` to execute the 336-cell seeded matrix and write JSON and Markdown reports beneath `art/generated/beast-matchup-audit/`.
- Added `tests/native-beast-matchup-audit.test.cjs` to lock the coverage dimensions, starter-weapon profile, seed pairing, cap/timeout handling and CI artifact wiring.
- Added the P255 branch to Game CI and Godot Native CI; the native workflow invokes the audit and uploads the report even when diagnostic failures occur.
- The latest method explicitly retains timeouts as W-L-D-T outcomes. The matrix is only considered complete when all 33,600 match records are represented and setup failures are absent.

## Validation status

Exact-head Game CI and Godot Native CI are in progress for `ef59c55223e549aa2005d86f935a5428b72f5cde`:
- Game CI run [50455542291](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542291).
- Godot Native CI run [50455542278](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278).

An earlier Game CI run [50455093015](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455093015) ran before the Native workflow had been wired with the report step and failed one ordering-dependent contract. The subsequent exact-head rerun [50455188489](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455188489) passed all 784 tests on Ubuntu and Windows. The contract was then strengthened to check the final 80-second timeout policy; the newest exact-head run above is the acceptance run for that final contract.

**Do not mark P255 complete or cite matchup results until the latest native run finishes, the JSON/Markdown artifact is inspected, and the report confirms 336 cells and 33,600 matches.** Record per-cell timeouts, not just total win rates.

## Remaining work

1. Confirm latest exact-head Game CI and Godot Native CI results.
2. Inspect the downloaded JSON/Markdown artifact; verify expected dimensions, 100 samples per cell, deterministic check, timeout count and weather/species coverage.
3. Summarize the strongest/weakest native single-bout cells with their confidence intervals without blending them with legacy P8 chained Beast Hunt rates.
4. Keep Issue #14 open: the legacy three-stage card/recovery/reward migration, a larger seeded native matchup audit if required, and manual Arena Command playtesting remain outstanding.
5. Keep P252's owner-machine visual review and target-GPU frame-time validation open.

**Boundary:** P255 is read-only combat instrumentation and reporting. It changes no combat coefficients, class stats, beast profiles, save schema, recovery/rewards, P246/P252 contact timings, visual assets or `main`. No PR, merge, release, local-PC access or Prometheor use.