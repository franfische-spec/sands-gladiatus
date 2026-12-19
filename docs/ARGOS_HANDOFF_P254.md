# P254 — Native beast defense mitigation

**Date:** 2026-12-18  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p254-native-beast-defense-mitigation`  
**Base:** P253 `8363a55b9b25a823be90366e4453db11f3d39a37`.  
**First implementation:** `8e789c899f890c07a417df9477d2b028f1a22c1b`.  
**Typed Godot correction:** `19d532cfe48a694957460983614ac4814b2f4e65`.

## Purpose and scope

P254 closes the native defense breakpoint carried forward from Issue #14 after P206 introduced a standalone single-beast challenge. The older P201 note that Beast Hunt was not implemented referred to the state before P206. The current Godot runtime has one fighter against one beast; the legacy three-stage Beast Hunt card, inter-stage recovery, and full chained reward/save lifecycle are still not ported.

The old JavaScript formula `floor(defense × 0.65)` erased some one-point defense upgrades. Defense 5 and 6 both produced effective defense 3. P254 changes only the native beast damage helper; it does not rewrite the legacy JavaScript implementation or import its historical 2,000-run matchup results.

## Implementation

- Added `BeastCombatRules.effective_beast_defense()`.
- Native effective defense is `floor(max(0, defense) × 0.65 + rollFraction)`, where `rollFraction` is the fractional part of the same uniformly distributed attack roll whose integer part supplies the existing 0–3 attack variance.
- This is unbiased stochastic rounding: expected effective defense remains exactly 65% of displayed defense. For any fixed fraction, effective defense never decreases when displayed defense increases; the minimum one-damage rule remains in place.
- Preserved the separate beast guard base, skill guard bonus, endurance contribution, weather evasion/slip, Bestiarius damage bonuses and beast identity rules. No class raw stats, beast strengths, between-stage recovery, rewards, save schema, team/FFA logic or P246/P252 contact timing changed.
- Updated the existing native attack assertions and added `tests/beast_defense_mitigation_native_test.gd`: fixed 5→6 breakpoint, guarded/unguarded monotonicity across defense 0–20 at multiple fixed roll fractions, 2,000 deterministic stratified fractions per defense to confirm the 65% expectation, clamped fractions and minimum damage.
- Added the P254 branch to Game CI and Godot Native CI, with the new native mitigation test wired into the Godot workflow.

## Validation and correction history

- First exact-head run on `8e789c899f890c07a417df9477d2b028f1a22c1b` surfaced a strict GDScript type-inference error for `roll_fraction`. It was corrected by explicitly typing the roll, fraction and effective-defense locals in `19d532cfe48a694957460983614ac4814b2f4e65`.
- Subsequent runs exposed stale P252-only continuity contracts plus two follow-up migration assertions; these were corrected without changing combat formulas. P252/P251 are preserved as historical handoffs and P253/P254 are now linked explicitly from the roadmap.
- Final exact-head commit: `1602e9ed06fe5b50e199ec13a4c485ff378b2614`.
- **Game CI [50420945040](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945040): success.** Ubuntu and Windows each passed **781/781** Node tests, zero failures.
- **Godot Native CI [50420945035](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945035): success.** Node native contracts passed **333/333**; the Godot boot smoke test, main native gameplay tests, beast rules/controller tests and the dedicated `beast_defense_mitigation_native_test.gd` all passed. The mitigation step reported `breakpoint=true monotonic=true expected65=true samples=2000`.
- Production pixel-atlas export and Allegro validation passed; Windows and Linux desktop exports completed and were uploaded in artifact [17282140499](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945035/artifacts/17282140499). Native beast Arena review images are in artifact [17282021669](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945035/artifacts/17282021669).
- Arena frame-budget artifact [17281626993](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945035/artifacts/17281626993): warmed 301-sample windows recorded p95/p99/max 16.67 ms and zero over-budget frames in 1v1, 3v3 and 5v5. Cold-start windows retain spikes (up to 150 ms); CI uses Mesa llvmpipe and is not owner target-GPU certification.
- Updated [Issue #14](https://github.com/franfische-spec/sands-gladiatus/issues/14) to distinguish P206's implemented standalone native beast encounter from the still-unported three-stage legacy card. The issue remains open for chained recovery/reward lifecycle, full school/weather matchup evidence and manual Arena playtest.

## Boundaries and remaining work

- P206's native one-fighter/one-beast challenge is implemented. The chained three-stage Beast Hunt, its 15% legacy base stage recovery, Medicus interactions, final purse/reward lifecycle and watched/quick-settled parity remain separate migration work.
- The historical 2,000-seed P8 rates describe the legacy JavaScript three-stage path only. No native chained 2,000-seed result is claimed here.
- Issue #14 stays open until the single-stage formula is covered by the full intended school/weather matchup audit, the chained event lifecycle is migrated or explicitly scoped, and manual Arena playtesting is completed.
- P252's normal-scale owner-machine visual review and target-GPU frame-time sign-off remain pending; software-rendered CI is not a hardware sign-off.
- No PR, merge, release, `main` change, local-PC access or Prometheor use.

## Next 1–3 actions

1. Build the native single-beast school/weather matchup audit across beast species, defensive schools and the six weather states, using identical seeds and loadouts.
2. Keep the legacy three-stage recovery/reward migration separate until the design and settlement parity are explicitly scoped.
3. Complete manual Arena Command playtesting on the owner's target desktop and retain the current branch until an integration decision.

**Boundary:** P254 is a focused native mitigation change only; preserve the separate legacy data snapshot, the 65% armor-bypass expectation, min-one damage, guard/weather and Bestiarius identity, P246/P252 contact timing, save schema, and all unrelated fight formats.
