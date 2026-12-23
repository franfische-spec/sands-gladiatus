# P256 — Native Retiarius/Laquearius action identity gap

**Date:** 2026-12-19  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p256-native-beast-specialist-diagnostics`  
**Base:** P255 single-beast audit branch `115da03e64173fe8f05e62c28eb02c4f3ddd5c9e`.

## Executive finding

The P255 native single-bout audit measured Retiarius and Laquearius without a core part of their authored school identity. The catalogue declares Retiarius' **Openings** passive (+3 feint damage) and Laquearius' **Snare craft** passive (feints weaken opponents); it also supplies a `feintBonus` and a unique signature technique for each school. However:

1. `GameDatabase.make_fighter()` copies the school's stats and `techniqueName`, but does not transfer the school `passive`, `feintBonus`, or other native combat-class passive fields into the fighter actor.
2. `CombatSimulator` contains no feint action implementation. `set_actor_order()` rejects `feint` and `technique`; its accepted orders are autonomous/advance/retreat/guard/hold and the solo ranged controls. The autonomous melee path always reaches generic `_perform_attack()`; there is no Retiarius/Laquearius-specific signature or feint resolution.
3. The current native `_perform_attack()` applies the generic strength/technique/weapon damage equation and generic profile scaling, but never reads `feintBonus` or `passive`. The Laquearius weaken effect and Retiarius feint damage effect therefore cannot occur in the native one-beast path.

This is a verified source-level migration gap, not a proof that it explains the entire P255 win-rate gap. Do not compensate by raising raw stats. Do not buff raw strength/technique or alter damage coefficients; restore and test the missing intended actions/effects first, then re-run a controlled matrix.

## Catalogue identity and native starting weapon

| School | Level-1 key stats | Authored passive | Passive field | Starting weapon | Weapon modifiers |
|---|---|---|---:|---|---|
| Retiarius | STR 3 / TEC 7 / DEF 2 / AGI 7 / REF 7 / HP 38 | Openings: feints deal +3 damage | `feintBonus: 3` | Barbed trident (`trident`, spear) | damage +1, agility +1 |
| Laquearius | STR 3 / TEC 7 / DEF 2 / AGI 7 / REF 7 / HP 37 | Snare craft: feints weaken opponents | `feintBonus: 2` | Curved sica (`sica`, default melee family) | damage +2, agility +1 |
| Murmillo (comparison) | STR 6 / TEC 3 / DEF 4 / AGI 3 / REF 4 / HP 46 | Shield discipline: +1 defense and stronger guards | defense +1, guard bonus +1, guard healing +1 | Balanced gladius | damage +2 |
| Secutor (comparison) | STR 6 / TEC 4 / DEF 4 / AGI 3 / REF 4 / HP 50 | Unyielding: +1 defense and +2 maximum health | attack +1, defense +1, max HP +2 | Balanced gladius | damage +2 |

Retiarius and Laquearius share nearly identical primary physical stats. Their starting weapon trade-off is already present in the native spear profile, but their distinguishing feint/control identity is not.

## Native weapon profile trade-off

`CombatSimulator._weapon_profile()` currently gives Retiarius the spear profile because its class ID is explicitly included in the spear branch:

| Native profile | Retiarius (spear) | Laquearius (generic melee) |
|---|---:|---:|
| Minimum engagement range | 42 | 35 |
| Maximum reach | 82 | 58 |
| Base attack interval | 1.15 s | 1.02 s |
| Stamina cost before strength surcharge | 11.5 | 9.0 |
| Damage scale | 1.12 | 1.00 |

With their current level-1 agility 7, the native cooldown formula `interval - agility × 0.032` gives pre-fatigue attack intervals of approximately **0.926 s** for Retiarius and **0.796 s** for Laquearius. Their stamina formula `profileCost + strength × 0.22` gives approximately **12.16** versus **9.66** per attack before skill efficiency. These are formula-derived values before the runtime fatigue multiplier and timing jitter, not averages measured from P255.

Using the current generic native attack equation and the weapon damage values placed on the actors by the P255 audit helper, the unmitigated pre-variance base damage is approximately **7.50** for Retiarius (`damageScale 1.12`, weapon damage 1) and **7.70** for Laquearius (scale 1.0, weapon damage 2). Thus Retiarius pays a slower, higher-stamina attack cadence for reach, while Laquearius has a faster baseline attack. That alone is a plausible trade-off; it does not replace their missing feint/control passives.

**P255 fixture limitation:** the audit chooses the first compatible primary weapon and applies its weapon type and damage to the actor; it does not model the full gear-stat pipeline (for example, the +1 agility modifier listed on both starting weapons). This limitation should be included in the follow-up controlled equipment audit, not silently treated as an in-game loadout certification.

## Legacy design reference

The legacy `game-core.js` still expresses the intended mechanics:

- `playerDamage(..., 'feint', ...)` uses a distinct technique-led feint damage formula and adds `combatClass.feintBonus`.
- `chooseAutonomousMove()` compares feint versus strike and prefers feints when the school has a feint bonus or the feint estimate is better; it also reacts to repeated opponent patterns.
- `techniqueResult()` maps Retiarius to **Entangling Net**, adding a weaken effect, and Laquearius to **Noose and Draw**, adding a stronger weaken effect.

These are design references for the port, not an instruction to copy the legacy damage formula wholesale into Godot. The native continuous combat system needs a deliberate action resolution that respects its cooldown/stamina timing, beast telegraph/guard/evasion path, animation/event telemetry and manual Arena control.

## Recommended next implementation boundary

1. Add first-class native `feint` and signature/technique action support for the specialist schools, including explicit actor-side school passive data from `GameDatabase.make_fighter()` or a dedicated immutable school profile.
2. Preserve the Retiarius distinction (low-cost, technique-led feint with +3 damage and its Entangling Net weaken effect) and Laquearius distinction (feint/control action that weakens the target); do not grant either effect to human/beast targets incorrectly or merge the two school identities.
3. Add native manual-order validation and an AI selector that compares strike, feint and signature using actual native expected value, stamina, cooldown, opponent defense/telegraph and tactical context. Keep action cadence continuous, not turn-based.
4. Add deterministic native tests for action reach, stamina cost, cooldown, damage, weaken duration/strength, target routing, manual order rejection/acceptance and seeded autonomous decision distributions. Test both human and beast matchups.
5. After the port is complete, re-run the P255 336-cell school/beast/weather matrix on identical seeds and the same starter-profile rules. Keep the old P255 report immutable as the pre-port baseline.

## Scope and status

P256 is a read-only source/contract diagnostic. No class stat, starting weapon, combat coefficient, save field, runtime behavior or production art is changed in this checkpoint. The finding is ready for a separate bounded native action-port implementation; raw-stat balance changes should remain deferred until a post-port comparison is available.

Owner-side Windows/Linux Arena playtesting remains separate. P252 target-machine visual/GPU sign-off remains open. Issue #14 remains open for chained three-stage Beast Hunt migration, native specialist action parity and manual Arena validation.

**Boundary:** diagnostic and regression contracts only. No PR, merge, release or `main` change.