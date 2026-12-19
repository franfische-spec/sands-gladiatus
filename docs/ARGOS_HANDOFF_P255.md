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

## Validation — exact-head CI and artifact review

Final code/test checkpoint: `ef59c55223e549aa2005d86f935a5428b72f5cde` on `chatgpt/p255-native-beast-matchup-audit`.

- **Game CI [50455542291](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542291): success.** Ubuntu and Windows each passed **784/784** tests, zero failures.
- **Godot Native CI [50455542278](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278): success.** The job completed 54 successful steps, one optional diagnostics upload skipped, zero failures. Project import/parse, Node native contracts, boot, Allegro atlas validation, native data/save/combat tests, beast rules/controller, P254 mitigation regression and the P255 matrix all passed. It then completed native captures, Arena frame-budget profiling and Windows/Linux desktop exports.
- The P255 audit reported: `NATIVE BEAST MATCHUP AUDIT COMPLETE: cells=336 matches=33600 schools=16 beasts=3 weather=7 deterministic=true timeouts=0`.
- Downloaded and inspected JSON/Markdown artifact [17296801393](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17296801393). It contains all 336 cells with exactly 100 samples each, seeds 255000–255099, paired seed set, no setup failures and zero timeouts. JSON SHA-256: `614e7a12e7474af731df69339bdbde5541bf710c48d2c7b87c5c2bcf6b92cb40`.
- Exact pooled outcomes: **31,885 wins, 1,715 losses, 0 draws, 0 timeouts; 94.8958% win rate (94.90%)**. Pooled school rates: Retiarius 75.90% (1,594/2,100), Laquearius 83.57% (1,755/2,100), Murmillo 92.38% (1,940/2,100), Hoplomachus 93.86%, Provocator 95.48%, Secutor 96.05%, Thraex 97.24%, Bestiarius 98.48%, Dimachaerus 99.67%, Spartan 99.71%. Other school rates: Ballistarius 99.43%, Pugilist 99.33%, Sagittarius 97.76%, Samurai 97.48%, Norse Raider 96.81%, Scissor 95.19%.
- Pooled beast rates: Syrian Wolf 96.85%, Numidian Lion 95.29%, Old Lion 92.54%. Pooled weather rates span only 94.73% (rain) to 95.27% (mud), a 0.54 percentage-point range over 4,800 bouts per weather state.
- Weakest cells are Retiarius against the Numidian Lion/Old Lion, with 71–74% wins (cell n=100; Wilson intervals are in the report). This is a lead for native AI/weapon/cadence/progression review, not direct proof for raw-stat buffs. Do not normalize specialist schools to a single target win rate.
- Arena frame-budget artifact [17297051477](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17297051477): warmed 301-sample windows show p95/p99/max 16.67 ms and zero over-budget frames for 1v1, 3v3 and 5v5. Initial windows contain cold-start spikes (1v1 max 150.00 ms / 3 over-budget; 3v3 max 141.83 ms / 1; 5v5 max 149.91 ms / 7). CI uses Mesa llvmpipe, not the owner's GPU. Windows/Linux desktop builds were uploaded in artifact [17296862076](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17296862076).
- Updated [Issue #14](https://github.com/franfische-spec/sands-gladiatus/issues/14) with P255 results; the issue remains open for chained three-stage Beast Hunt recovery/Medicus/reward/save lifecycle and manual Arena Command playtesting.

The matrix is accepted for its stated baseline and single-bout scope. It is exploratory (100 samples/cell), level 1 and starter primary weapon only; it is not a full progression audit or multi-stage Beast Hunt clear-rate result. Legacy P8 percentages are not comparable.

## Remaining work

1. Review Retiarius/Laquearius one-bout performance through native AI decisions, weapon range/cadence, initial equipment and available progression before considering raw-stat changes.
2. Keep the legacy three-stage card, its intermission recovery/Medicus and reward/save lifecycle as a separate scoped migration task.
3. Complete manual Arena Command playtesting on the owner's Windows/Linux desktop, including guard, exposed, evasion, weather-slip and beast matchup behavior.
4. Keep P252's normal-scale owner-machine visual review and target-GPU frame-time validation open.

**Boundary:** P255 is read-only combat instrumentation and reporting. It changes no combat coefficients, class stats, beast profiles, save schema, recovery/rewards, P246/P252 contact timings, visual assets or `main`. No PR, merge, release, local-PC access or Prometheor use.