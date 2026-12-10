# Design — Cross-System Progression, Specializations, and Balance

## Audit baseline

The original implementation baseline was **16 fighting schools and 80 nodes** (five per school). The deep specialization expansion now contains **350 unique school nodes** across the same 16 schools. Every school has one shared root and two mutually exclusive paths; both paths reach level 22, while seven schools have a level-24 capstone on both branches.

The current progression layers are:
- **Fighter school trees:** one skill point per fighter level; one root technique followed by a permanent choice between two school paths. Existing learned skill IDs and schoolPath are persistent save data and must remain stable.
- **Class mastery:** fighter levels advance a four-rank mastery tier, with rank IV beginning at level 10. Mastery is distinct from weapon proficiency and cross-school study.
- **Weapon proficiency:** weapon families progress through use and contribute to attack handling and the scaling of learned school techniques.
- **Cross-school study:** mastered schools can teach selected techniques to another fighter, using the existing manual/skill-point and mentorship foundations. This must remain a limited transfer of selected knowledge, not a second full tree.
- **Lanista disciplines:** eight management/command skills across command, influence, and household branches. Most currently provide passive percentage or flat bonuses.
- **Doctore specializations:** six rankable teaching skills affecting experience, drills, recovery, technique instruction, school matching, and morale.
- **Mentorship and veteran instructors:** persistent teaching relationships, milestones, transferred knowledge, and veteran service posts already exist and should be integrated rather than duplicated.

## What is working and should be preserved

- Skill unlocks validate school, fighter level, prerequisites, path commitment, and available skill points.
- A fighter commits to a path when learning its first branch skill; the existing schoolPath field records that commitment.
- Learned skills apply through classSkillBonuses, and class mastery scales their current effects.
- School trees are school-specific and cross-school learning is constrained by mastered schools and existing transfer rules.
- Lanista and Doctore skills have separate state and purchase flows.
- The four-rank class mastery milestone is already connected to house renown and mastered-school access.

## Current gaps

1. **The school trees end too early.** Once the fighter reaches level 6 and completes the chosen two-node branch, later levels offer no deeper school-tree choices. The 80 nodes are a useful foundation but not a complete long-campaign build.
2. **Too many nodes are static arithmetic.** Most bonuses are flat damage, defense, signature damage, healing, weakening, or accuracy. Few skills create a distinct tactical decision, conditional opening, defensive response, positioning advantage, or resource trade-off.
3. **Branches need sharper identities.** The two paths should create different rhythms and responses, not simply distribute similar stat bonuses.
4. **The cost of commitment is opaque.** The permanent path choice is meaningful, but the player needs to see the full path and its future strengths before spending the first branch point. A limited retraining route may be justified, but should cost time, denarii, and lost momentum.
5. **Progression pacing is not fully audited.** XP income, skill-point supply, prerequisites, fighter level, weapon mastery, mentorship, and cross-school study must be evaluated together.
6. **Lanista progression is narrow.** It should offer distinct leadership approaches: direct command, tactical planning, personnel management, finance, recruitment, patronage, and political leverage. Avoid making one branch improve every arena and economic outcome simultaneously.
7. **Doctore progression is mostly passive.** Instructors should have recognizable teaching doctrines and conditions for transferring knowledge, preparing teams, or improving school-specific practice.
8. **Balance is not yet matrix-driven.** We need comparable builds across all 16 schools, each path, representative weapon sets, experience levels, team formats, and weather/arena contexts.

## Expanded 350-node school-tree architecture

Preserve every original skill identifier, learned `fighter.skills` value, path commitment, and save meaning. The current catalogue is exactly 350 unique nodes:
- 16 shared foundations at level 2.
- Every school has two distinct, mutually exclusive paths with ten nodes apiece at levels 4, 6, 8, 10, 12, 14, 16, 18, 20, and 22.
- Seven schools have a level-24 capstone on **both** branches. This keeps the two paths equally deep within each school while holding the catalogue to 350 nodes; the other nine schools complete their path at level 22.
- Each branch has a recognizable martial doctrine, situational strengths, deliberate weaknesses, and multiple effects that change both attributes and how the fighter behaves in combat.
- A fighter commits to one path when learning its first branch node. The opposite path remains unavailable unless a future, deliberately costly retraining system is added.
- Every node description names its actual attribute and combat effects. The player can preview the entire branch and its requirements before committing.
- School packages must be distinct. Similar tactical roles are acceptable, but their triggers, counters, weapon synergy, and trade-offs differ.

Possible doctrine patterns include shield endurance versus counter-pressure; net control versus mobile harassment; measured duelling versus relentless pursuit; spear spacing versus formation anchoring; beast control versus tracking; heavy crossbow discipline versus mobile crew coordination; grappling control versus evasive boxing; and Spartan formation discipline versus counter-march pressure. These are examples, not mandatory labels.

## Reward curve by specialization depth

The deep nodes do not repeat the same +1 reward. Each successive tier combines stronger attribute gains with an increasingly potent package of combat effects:

| Node level | Attribute gain | Combat package scale | Additional doctrine effects |
|---:|---:|---:|---|
| 12 | +1 | 1.0× | Initial deep specialization |
| 14 | +1 | 1.2× | Stamina recovery |
| 16 | +1 | 1.4× | Initiative tempo and evasion |
| 18 | +2 | 1.6× | Pressure, parry and guard penetration |
| 20 | +2 | 1.8× | Riposte, critical chance and guard penetration |
| 22 | +3 | 2.1× | Balance damage and stamina efficiencies |
| 24 | +4 | 2.4× | Stronger direct damage, critical impact, recovery and reach |

Bonus sources are merged additively, so a tier effect never overwrites a matching effect from its school's package. Combat values remain subject to hard caps: for example, initiative, stamina efficiency, evasion, guard penetration, reach, critical chance, balance damage, and riposte damage cannot grow without limit. The matrix tests require each node's combined reward score to exceed the preceding tier in the same branch.

## Tactical passive-effect framework

A deeper tree should not consist only of adding more damage and defense. Add a small, bounded vocabulary of conditional combat modifiers only when a complete trigger, effect, counter, and UI explanation can be specified. Candidate categories:
- **Tempo:** a modest recovery discount after a specific successful action, or an initiative gain after a clean evade.
- **Stamina doctrine:** lower cost for a school-defining action, offset by a weakness such as slower recovery after a failed attempt.
- **Counter doctrine:** limited bonuses after a parry, evade, stagger, or enemy overcommitment; never trigger on every attack.
- **Control:** stronger balance/pressure effects against an exposed or retreating target, with clear resistance and duration limits.
- **Range and footwork:** improved approach, retreat, or ranged repositioning under specific conditions rather than a universal speed increase.
- **Weapon handling:** conditional bonuses for a matching family or loadout; avoid stacking with cross-school and proficiency bonuses without a cap.
- **Team doctrine:** modest screening, coordinated openings, or protection effects that only apply with a living ally in the relevant role/formation.

The first tactical modifiers should use simple, deterministic predicates and remain visible in combat feedback. Do not add hidden attribute multipliers or unbounded memory. A passive that triggers should be attributable in events/logs for QA.

## Lanista progression direction

Expand the existing three branches without replacing skill IDs:

### P229 first Household policy fork

- **House Steward** is the lean-provisioning route: its existing ranks reduce daily grain consumed by the active roster.
- **Yard Prefect** is the supervised-training route. After Quartermaster rank I and Lanista level 4, each rank reduces the specialist-facility training cycle by one session, with a hard four-session floor.
- Yard Prefect charges one additional food per trainee completing that week's supervised facility drill, per rank. A trainee does not progress when that extra provision cannot be paid; no hidden debt or free training is created.
- The two policies share the persistent `householdTrainingPolicy` exclusive-choice group. Once either is purchased, the other remains locked; no save migration rewrites a player's existing House Steward choice.
- The native UI must show the lock reason, the effect text must state both the benefit and cost, and tests must cover both choice directions, the training-cycle floor, affordability and legacy saves without Yard Prefect.
- This is a first integrated slice, not completion of the wider Lanista/personnel expansion. Further staff roles, recruitment/retention, Doctore teaching identity and broader progression balance remain open.

Continue the remaining leadership direction:
- **Command and battlefield doctrine:** orders, target calls, formation planning, tactical preparation, and command flexibility.
- **Household and personnel:** contracts, staff efficiency, food/storage resilience, recovery planning, recruitment and retention.
- **Influence and patronage:** better event opportunities, negotiated sponsorship, visitor outcomes, political audiences, and reputation management.

Trade-offs should be real. A lanista who dominates tactical command should not automatically receive the best market, staff, and political results. Add clear unlock thresholds and cap cumulative economic discounts/reward multipliers.

## Doctore specialization direction

Keep the Doctore as a person with one primary school and a teaching identity. Deepen the existing six skills through:
- Teaching style choices that trade breadth for school-specific depth.
- Focused weekly lesson plans (tempo, defense, weapon handling, formations, recovery) that consume instructor time.
- Better transfer of a limited number of techniques to a pupil when mentorship milestones and school mastery requirements are met.
- Veteran instructors who preserve knowledge, teach selected techniques, or prepare a team role.
- Clear capacity limits: the same instructor cannot personally specialize every fighter at once.

Avoid another generic training XP multiplier stack.

## Respecialization and player agency

A path choice should be informed and consequential:
- Preview all four future nodes on each branch before committing.
- Show the exact prerequisites, level gates, skill-point cost, mastery scaling, weapon compatibility, and tactical trigger.
- Consider a rare paid retraining service through a senior instructor, with a campaign-time cost, denarii fee, and partial loss of branch momentum. Never silently rewrite a fighter's career history.
- A fighter's personality, mentorship, background, and relationships may influence training opportunities, but should not silently override player-selected builds.

## Progression balance validation

Build a deterministic matrix with:
- All 16 schools and both paths.
- Novice, mid-career, and level-10+ builds.
- Minimal, typical, and optimized weapon proficiency.
- Representative matching and mismatching equipment.
- Solo duels, team encounters, chained pairs, chariots, and long multi-bout cards.
- Weather and footing variation.
- Mentor-supported and unsupported development.
- Equal campaign time and equal spending assumptions.

Track win rate, average fight duration, damage dealt/taken, stamina spent, knockdowns, parries, evasions, disarms, range control, recovery cost, and AI adaptability. Investigate matchup outliers instead of flattening every school toward identical performance. Ensure both paths have a meaningful reason to exist.

## Implementation sequence

1. Correct the inventory/count and document the baseline without changing existing skill identifiers.
2. [x] Extend all 16 schools to 350 nodes total with branch-specific effects and late-game rewards.
3. [x] Add a bounded conditional-modifier framework with deterministic tests and event/log attribution for tempo, stamina, evasion, parry/riposte, pressure, balance, guard penetration, reach, and criticals.
4. [x] Validate one-path commitment, all prerequisites, legacy paths, unique node IDs, and progressively stronger rewards at each deep tier.
5. Deepen Lanista and Doctore branches with distinct active choices and operational trade-offs.
6. Add a clear path preview and evaluate a costly respecialization service.
7. Build and run the repeatable progression/balance matrix; tune XP and skill point pacing only from those results.
8. Document migration, balance results, known outliers, and browser/Electron QA.

## Non-negotiable compatibility

- Preserve all existing skill IDs and learned fighter.skills values.
- Preserve current schoolPath and only infer it from old learned skills when safe and unambiguous.
- Keep masteredSchools, weapon proficiencies, cross-school discipline, mentorship, Doctore skills, and Lanista skills as separate systems.
- Migrate saves by adding new optional data only; never reset skill points or erase learned techniques.
- Every new mechanical effect must have bounded inputs, deterministic tests, and visible feedback.


## Native implementation checkpoint — P231 (2026-12-10)

The Godot runtime now has six rankable Doctore specializations with persistent skill ranks and explicit prerequisites:

- **Patient Teacher:** +2 daily training XP per rank for each assigned pupil.
- **Drillmaster:** +1 Technique on a deterministic focused-drill cadence (every third, second, or each drill by rank), without increasing the three-drill weekly allowance.
- **Conditioning:** +2 daily HP recovery per rank for assigned pupils on fed days.
- **Tactical Lessons:** +1 technique damage per rank for assigned pupils in combat.
- **Schoolmaster's Doctrine:** +2 additional daily training XP per rank for same-school pupils.
- **Inspiration:** +1 household morale per rank on fed days when at least one active pupil is assigned.

All effects are restricted to the Doctore's normalized pupil roster; recovery and morale bonuses do not fire when the household cannot provision food. The native Training Yard dossier exposes current ranks, point costs, prerequisites and purchase controls. Existing fighter skill IDs and the 350-node school catalogue remain unchanged.

**Next native slice:** port the existing 7/14/21-day mentorship and mastered-instructor technique-transfer flow into Godot. Transfer one foreign-school passive discipline only after a valid 21-day apprenticeship, once per pupil/school, with the teacher at mastery rank IV. Keep same-school apprenticeships distinct from foreign knowledge transfer and preserve career history, bond milestones and old-save defaults.


## Native implementation checkpoint — P232 (2026-12-10)

The Godot runtime now carries the 7/14/21-day Doctore apprenticeship progression. It advances once for each simulated campaign day, records each milestone once, and adds reciprocal teacher/pupil bond events every seven completed training days. A same-school apprenticeship completes after 21 days without creating a foreign transfer. A foreign school transfers once per pupil/school only after a 21-day apprenticeship with a living instructor who has reached level 10 and whose school is mastered by the house.

A completed foreign apprenticeship adds the taught school to that fighter's save state. The pupil may equip one passive discipline from a house-mastered or personally taught foreign school. Equipping or replacing costs one fighter skill point; clearing the borrowed discipline removes its bonus without refunding points. A saved foreign loadout is cleared during normalization when its school is neither mastered nor personally taught. The native Skill Tree panel shows apprenticeship progress, mastery wait state, foreign signature technique, passive options and the single active loadout.

Native combat recognizes a borrowed Sagittarius signature with a bow and a borrowed Ballistarius signature with a crossbow. Other passive effects merge with the pupil's native class skill bonuses. Existing school skill IDs, the 350-node catalogue and save schema version remain unchanged.

Exact-head Godot Native CI [48451190947](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48451190947) passed with 248/248 Node contracts, the dedicated native mentorship/Doctore/Lanista tests, Godot import/boot, Allegro atlas validation, review captures and Windows/Linux exports. The separate Game CI still reports nine paused human/gladiator visual-contract failures; no art or those assertions were modified.

**Follow-up design gate:** compare the available foreign passive choices with legacy foreign-school progression depth and prerequisites. Do not let the apprenticeship grant a level-24 capstone or an entire foreign tree by implication. A valid transfer must remain a bounded learning opportunity, separate from native school mastery.


### P232 legacy contract audit — weapon mastery scaling remains open

- The legacy foreign-school picker intentionally exposes the full passive catalogue from a foreign school once the school is mastered or taught. It allows one borrowed passive and charges one skill point for equipping/replacing it; it does not impose a second foreign-path/level gate. The native one-slot picker follows this contract.
- Legacy `classSkillBonuses` scales both native learned passives and the borrowed passive by `1 + combatMasteryRank(fighter, fighterSkillMasteryCategory(fighter)) × 0.1`. Combat proficiencies are seven separate values (sword, spear, bow, crossbow, dualWield, unarmed, disarm), each normalized to 0–100 and displayed as ten ranks.
- The current native Godot progression adds skill bonuses without that proficiency-based mastery multiplier. P233 should port the seven use-based proficiency tracks and apply one consistent, capped scale to both native and borrowed class passives. Keep Doctore Tactical Lessons separate/unscaled, as the legacy system does.
