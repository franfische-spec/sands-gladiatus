# Skill progression and specialization audit

**Repository snapshot:** `main` at `d0ebd3c0938a0ccd053ecd05e69c3d04ef511e09` (audit baseline before the stat-passive correction in this commit).

## Inventory

| System | Current scope | Unlock / progression |
|---|---:|---|
| Lanista | 8 abilities, 21 total ranks | Starts with 1 point; gains 1 point per level; 3 XP per simulated campaign day, plus event rewards |
| Fighting schools | 16 trees, 350 nodes | 1 shared root at level 2 plus two mutually exclusive 10-node paths through level 22; seven schools offer symmetrical level-24 capstones; 1 point per fighter level |
| Doctore | 6 specializations, 18 total ranks | 1 point per teaching level; teaching XP scales with active pupil count |
| Weapon proficiency | 8 categories, 10 ranks each | Up to 100 proficiency per category; relevant combat use grants bounded gains |
| Cross-school discipline | 1 foreign signature + 1 selected passive per fighter | School mastery at Technique Rank IV (fighter level 10); individual Doctore transfer after 21 teaching days; one skill point to equip |

The 16 school IDs are Murmillo, Retiarius, Thraex, Secutor, Dimachaerus, Hoplomachus, Provocator, Bestiarius, Laquearius, Scissor, Samurai, Norse Raider, Sagittarius, Ballistarius, Pugilist, and Spartan.

## Effect coverage

The 350 school nodes now combine the original effects below with the extended attribute and combat-doctrine channels:

- Combat output: `damage`, weapon-family-specific `bowDamage`, `crossbowDamage`, and `unarmedDamage`, `techniqueDamage`, `beastDamage`, `weaken`, and `disarm`.
- Defence and sustain: `defense`, `guardBonus`, and `healing`.
- Character attributes: `perception` and `reflexes`.

The audit found that the shared bonus accumulator handled the first eight effects but omitted `perception` and `reflexes`. This made Sagittarius's **Keen Eye** and Ballistarius's **Steady Stock** inert: neither attribute was raised in combat calculations, so the promised passive had no effect on evasion or tactical awareness. This commit adds both attributes to the accumulator, applies them through `statValue`, and includes them in the roster's effective-stat display. Regression tests cover both native and borrowed passives and assert that every declared tree effect has a consumer path.

Other class passives are routed through the existing shared accumulator and consumed by the attack, signature-technique, defence, guard, healing, weakening, beast-damage, or disarm calculations.

## Progression structure and current risks

1. **School trees now form a long-term specialization system.** Each school has one shared foundation at level 2, then two distinct paths that branch at level 4 and continue through levels 22. Seven schools have a level-24 capstone on both paths. The first advanced purchase commits the gladiator to that path; the other path is locked. Existing saves infer the committed path from already learned nodes, preserving previously purchased skills.
2. **Doctore experience scales sharply with roster size.** The daily award now starts at 2 XP and rises by 1 for every four pupils after the first, capped at 4 XP for the 12-place roster (plus at most 1 XP from an exceptional retired instructor). Because each weekly turn simulates seven days, the full 18-rank Doctore tree takes about 65 weekly turns at eleven pupils, 52 with a high-influence veteran instructor, or 129 with one or two pupils, before event bonuses. The Lanista earns 21 baseline XP per weekly turn, requiring about 86 weekly turns for 18 levels. This gives a large school a clear teaching advantage without making Doctore mastery arrive multiple times faster than Lanista progression.
3. **Patient Teacher and Schoolmaster intentionally retain distinct XP roles.** Patient Teacher adds daily XP to every pupil, while Schoolmaster adds it only to pupils in the instructor's own school. Tactical Lessons has now been separated from this XP loop: each rank adds +1 signature-technique damage to active pupils while the Doctore is assigned. This effect does not apply to the Doctore themself and does not scale with weapon proficiency.
4. **Drillmaster's flat middle rank has been corrected.** Rank I practices every two days and provides a precision bonus every third practice session; Rank II keeps the two-day cadence but grants precision every second session; Rank III practices daily and retains the every-second-session precision bonus. A persisted session counter keeps milestones stable across saves, while attribute gains remain capped at 30.
5. **Weapon proficiency and school passives are coupled globally.** The class-skill scaler uses the fighter's active weapon mastery category for native and borrowed passives; paired-weapon Samurai/Dimachaerus builds now resolve to Dual Wield for this passive scaler while direct weapon damage continues to use the primary-weapon category plus its separate Dual Wield bonus. Disarm proficiency remains a direct action-specific chance bonus. Build tests should decide whether each passive is weapon-bound, school-bound, or universally trained.
6. **Cross-school mastery is a strong hybrid loadout.** A fighter keeps their native class but gains one borrowed signature technique and one selected passive. Personal teaching from a master Doctore provides access sooner/individually; house mastery remains a separate shared unlock. This is coherent and should stay the foundation, but each borrowed passive needs explicit compatibility and balance validation.

## Recommended next implementation sequence

1. Expand each school into at least two differentiated training paths with prerequisites and meaningful opportunity costs.
2. Rework Patient Teacher, Tactical Lessons, and Drillmaster so every rank has a distinct, measurable purpose.
3. Simulate progression over 52-, 104-, and 260-week campaigns with small, medium, and full rosters; compare skill-point availability and time-to-mastery for Lanista, Doctore, and fighters.
4. Build a school/weapon compatibility matrix for native and borrowed passives, including ranged, dual-wield, unarmed, and disarm.
5. Balance the resulting builds across solo, team, multi-bout, and long-running campaigns before adding more power.

## Validation added by this audit

- Native Sagittarius and Ballistarius stat passives now change their actual combat attributes and evasion.
- Borrowed Perception/Reflex passives follow the same effective-stat route as native passives.
- A data-driven regression test ensures every effect key declared in all 15 skill trees exists in the shared bonus accumulator.


The repeatable matrix test covers all 16 native schools, all 350 nodes, and all 5,250 valid combinations of native school × foreign school × borrowed passive. It also checks maximum-rank Doctore effect channels, native attack/technique outputs, defence, evasion, and the facility-based daily fighter XP ceiling.


## Lanista progression — connected branches

The Lanista tree now has three entry disciplines and connected follow-up choices:

- **Command:** Arena Command is the root; Arena Tactician and Field Commander require it, and Field Medic requires Field Commander I.
- **Influence:** Patron Network is the root; Voice of the Crowd requires Patron Network I.
- **Household:** Clever Quartermaster is the root; House Steward requires Quartermaster I.

These are purchase prerequisites in addition to the existing Lanista-level gates. The same pure unlock resolver controls both the page and purchase handler, so a disabled UI node cannot be purchased by bypassing the interface. Missing prerequisites are shown in the relevant skill card.

Legacy campaign ranks are normalized and retained as before. The new prerequisite rules apply to future rank investments; they do not remove skills from existing saves or reset their point totals.


## Doctore progression — connected specializations

The Doctore's six disciplines now form three short paths, each with a foundational skill and an advanced specialization:

- **Teaching:** Patient Teacher → Schoolmaster.
- **Combat instruction:** Drillmaster → Tactical Lessons.
- **Physical care:** Conditioning → Inspiration.

The unlock helper is shared by the Training Yard's skill display and the purchase action. Existing saved ranks remain normalized and are not revoked; new ranks in an advanced specialization require its foundational rank.


Weapon-family passives now have distinct effect channels. Bow, crossbow, and unarmed-specialist nodes are applied only when the fighter's active weapon belongs to that family. A borrowed ranged/unarmed passive therefore remains dormant until the recipient uses compatible equipment; it does not grant a universal damage increase. The native sling family has its own eighth ten-rank proficiency track; missing historical values normalize to zero, and sling attacks use the generic damage channel rather than borrowing bow/crossbow-only passive bonuses.


## Deep specialization expansion — 2026-12-04

The school progression is now expanded from the original 80-node baseline to exactly **350 unique nodes across 16 schools**. The original node IDs and skill-save values are preserved. Each school has a shared root and two mutually exclusive long-form branches. Seven schools have level-24 capstones on both branches; the other nine complete their paths at level 22.

Deep rewards increase with depth instead of repeating static +1 effects. The level-12 through level-24 tiers raise the attribute reward from +1 up to +4 and scale the school's combat package from 1.0× to 2.4×. Later tiers add more channels, including initiative cadence, stamina economy, parry, riposte, evasion, pressure, balance disruption, guard penetration, reach, and critical impact. These values are bounded in the combat formulas.

The live combat engine consumes those effects in continuous initiative, stamina regeneration and costs, melee range, evasion, parry odds, riposte damage, pressure, balance damage, guard mitigation, and critical chance/damage. The AI's defensive and signature-technique decisions also account for its school doctrine. A successful trained riposte creates a distinct combat event and arena reaction.

The progression tests validate 350 unique IDs, branch prerequisites and mutual exclusion, save-compatible paths, support for every effect key, and strictly increasing deep-node reward scores along every branch. Combat regression tests cover live parry/riposte and tempo changes. CI results are recorded separately and must be green before this expansion is treated as fully verified.
