# P256 — Native Retiarius/Laquearius action identity gap

**Date:** 2026-12-19  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p256-native-beast-specialist-diagnostics`  
**Base:** P255 `115da03e64173fe8f05e62c28eb02c4f3ddd5c9e`.

## Purpose

P256 investigates the weakest P255 native single-bout school results without changing class stats or combat coefficients. The P255 matrix reported Retiarius 75.90% (1,594/2,100) and Laquearius 83.57% (1,755/2,100), compared with Murmillo 92.38% (1,940/2,100). The source review finds a substantial native action-port gap affecting both specialist schools.

## Verified source findings

### The catalogue preserves feint identity

- Retiarius: `Openings` passive, `feintBonus: 3`, signature `Entangling Net`; starting trident is a spear, damage 1 and agility +1.
- Laquearius: `Snare craft` passive (feints weaken opponents), `feintBonus: 2`, signature `Noose and Draw`; starting sica is generic melee, damage 2 and agility +1.
- Both are very similar at level 1: strength 3, technique 7, defense 2, agility 7, reflexes 7; max HP 38/37 respectively.

### The Godot actor does not receive these class fields

`scripts/game_database.gd::make_fighter()` copies the school's stats and `techniqueName`, but not its `passive`, `feintBonus`, `attackBonus`, `defenseBonus` or `guardBonus` fields. P255's native audit helper uses that actor constructor and supplies the weapon family/damage, but it does not reintroduce the missing class feint/passive fields.

### The native simulator has no feint or melee signature action

- `scripts/combat_simulator.gd::set_actor_order()` only accepts `autonomous`, `advance`, `retreat`, `guard`, `hold`, `sidearm`, `ranged`, `reload` and `signature`. It rejects `feint` and `technique` as invalid orders.
- The native `CombatSimulator` (`scripts/combat_simulator.gd`) source currently has no feint resolution at all. Its autonomous `_advance_actor()` path proceeds to generic `_perform_attack()`; that function applies the ordinary strength/technique/weapon damage equation and profile scaling, without consuming school `feintBonus` or passive data.
- The ranged `signature` order handles ranged school signatures; it is not a melee technique selector and does not implement Entangling Net or Noose and Draw.

### Legacy design confirms these are intended school mechanics

`game-core.js` still provides the old reference behavior: `playerDamage(..., 'feint', ...)` adds the school's `feintBonus`; `chooseAutonomousMove()` compares feint against strike and selects feint when the class has a bonus or it has higher expected value; `techniqueResult()` defines Retiarius' Entangling Net with `weaken = 3 + mastery` and Laquearius' Noose and Draw with `weaken = 4 + mastery`. This is design evidence only: do not copy the legacy damage formula blindly into the continuous Godot simulator.

## Starting weapon trade-off already present in Godot

| Profile | Retiarius (spear) | Laquearius (generic melee) |
|---|---:|---:|
| Minimum engagement range | 42 | 35 |
| Maximum reach | 82 | 58 |
| Base interval | 1.15 s | 1.02 s |
| Profile stamina cost | 11.5 | 9.0 |
| Damage scale | 1.12 | 1.00 |

Using agility 7, the existing `interval - agility × 0.032` formula yields pre-fatigue cooldown values of approximately 0.926 s and 0.796 s. The current `profile stamina cost + strength × 0.22` formula yields 12.16 and 9.66 before skill efficiency. The generic native attack formula gives approximately 7.504 and 7.70 pre-variance base damage respectively, using the P255 audit actor's weapon damage values. These are formula-derived comparisons, before fatigue, defensive resolution, random variance and timing jitter; they are not observed battle averages.

**P255 fixture limitation:** the audit helper chooses the primary compatible weapon and applies its type/damage, but does not model the whole gear-stat application pipeline (for example the listed +1 agility modifier on both weapons). This should be included in a future equipment-profile audit.

## Conclusion

The native P255 numbers are valid measurements of the current Godot one-bout implementation, but they omit intended Retiarius/Laquearius feint/control identity. This omission is a concrete source-level migration gap and a plausible contributor to their weak results; it has not yet been quantified as a counterfactual. The Retiarius also pays more stamina and cooldown for reach, while its base strike damage is close to Laquearius. Do not buff raw strength/technique or alter damage coefficients before the missing actions are ported and measured.

## Recommended next implementation

1. Add actor-side school passive/feint data from a dedicated immutable class profile; avoid scattering raw catalogue lookups through the combat loop.
2. Add native `feint` and melee signature/technique resolution with native continuous timing, stamina, cooldown, animation/event telemetry and Beast guard/evasion routing.
3. Preserve distinct effects: Retiarius' +3 feint damage and Entangling Net weaken; Laquearius' feint/control weaken and Noose and Draw signature. Do not apply these to unrelated classes.
4. Implement the autonomous selector over strike/feint/signature using expected damage, opponent defense/telegraph, stamina and learned action patterns. Keep manual order validation in sync.
5. Add deterministic tests for actor data transfer, manual orders, action cadence/cost, damage, weaken duration and target routing against human and beast enemies.
6. Re-run the P255 matrix on the same seed set and exact baseline, then add progression/equipment profiles. Preserve the pre-port P255 report as an immutable before result.

## Validation

This P256 checkpoint is a read-only diagnostic, source-contract tests and CI wiring only. It has no gameplay runtime or balance changes. Exact-head Game CI and Godot Native CI results are recorded in this handoff after completion. The first CI pass exposed stale historical handoff assertions (they still expected P254 to be newest) and a source-contract assertion that named a class constructor not used by the audit script; those assertions are being corrected. Do not claim CI is green until the final exact-head rerun completes.

## Boundaries and remaining work

- Issue #14 remains open for the native specialist feint/action port, three-stage Beast Hunt migration/recovery/Medicus/rewards/save lifecycle and manual Arena Command playtesting.
- P252's normal-scale owner-machine visual review and target-GPU performance sign-off remain open.
- No raw school stats, combat coefficients, beast profiles, save schema, P246/P252 contact times, animation assets or production runtime code changed.
- No PR, merge, release, `main` change, local-PC access or Prometheor use.

## Next 1–3 actions

1. Complete exact-head Game CI on Ubuntu/Windows and Godot Native CI for this source diagnostic.
2. Review the evidence with issue #14, keeping the gameplay change separate and scope-bounded.
3. Only after the owner agrees to implement the native feint/signature port, modify the runtime and compare a post-port audit against the immutable P255 baseline.

**Boundary:** diagnostic and source-contract work only; no production gameplay or balance changes.

## Follow-up verification — 2026-12-22

This section supersedes the earlier pending-validation wording above.

- Final P256 code/test HEAD: `0d04dc2aaca012ad7b62f5772b126a73f40a5a24` on `chatgpt/p256-native-beast-specialist-diagnostics`.
- Exact-head Game CI [51207176694](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51207176694): **success** on Ubuntu and Windows.
- Exact-head Godot Native CI [51207184099](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51207184099): **success**, 54 successful steps, zero failures; one optional diagnostics upload skipped. It completed the native single-beast school/weather audit, pixel-art tests, Arena captures, frame-budget profile and Windows/Linux desktop exports.
- Native school/weather report artifact: [17609263934](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51207184099/artifacts/17609263934). Stage 2 track/contact, arena frame-budget, pixel atlas and desktop-build artifacts were also uploaded by that exact run.
- The final source/test validation required only continuity/source-contract corrections and an optional-report upload guard; no combat runtime, weapon values, raw stats, save schema or balance coefficients changed.
- P256 remains a verified read-only diagnostic. The next separate implementation lane is P257 primary weapon attribute modifiers; P256's feint/signature port remains unimplemented and separate.

