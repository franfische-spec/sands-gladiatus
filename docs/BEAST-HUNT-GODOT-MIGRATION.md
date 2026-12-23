# Beast Hunt — Godot migration contract

**Status: P265 — native solo three-stage card implemented.** The first playable native slice supports one fighter across the three legacy beasts, with fixed stage snapshots, persistent bout/RNG checkpoints, inter-stage recovery, Medicus care and reward settlement. Team card parity and the chained balance audit remain open. This document separates the authoritative legacy rules from the current Godot runtime and defines the safe migration boundary. P202 documented the pre-port state; it is not the current status. P206 added one region-scaled beast encounter. The chained three-stage event, inter-stage recovery and final card settlement remain a separate migration task.

## 1. Legacy event definition

The authoritative source is `game-core.js`, mode `beasts`:

| Field | Legacy value |
|---|---:|
| Mode ID | `beasts` |
| Unlock | 160 house renown |
| Ordered stages | 3 |
| Base between-stage recovery | 15% of max HP |
| Mode reward multiplier | 1.6× |
| Mode renown multiplier | 1.5× |
| Champion purse | 85 denarii |

The encounter order and unscaled Roman baseline are fixed:

| Stage | Beast | Presentation/style | HP | Strength | Defence |
|---:|---|---|---:|---:|---:|
| 1 | Syrian Wolf | Starved arena beast | 28 | 6 | 1 |
| 2 | Numidian Lion | Full-grown lion | 36 | 7 | 2 |
| 3 | The Old Lion | Arena terror | 46 | 8 | 2 |

Every profile carries `beast: true`. The data is not a roster of gladiators: beasts have no school/class, equipment, weapon proficiency, bonds, career history or recruit identity.

## 2. Legacy combat rules to preserve as the baseline

### Encounter construction

`LudusCore.createEnemy(modeId, index, regionId)` reads the ordered mode profile, then applies regional scaling:

- `hp = round(baseHp × region.enemyHealth)`
- `strength = round(baseStrength × region.enemyStrength)`
- Defence is not region-scaled by this helper.
- The resulting `maxHp` equals the region-adjusted HP.
- Region rival naming can replace the display name, but must not remove the beast identity flag.

`game-world.js` then applies the frozen arena weather. Its weather modifier selection has a dedicated beast row, separate from generic opponent and heavy/light gladiator rows. Preserve this path; do not turn beasts into ordinary classed gladiators to reuse the normal class weather profile.

### Beast attacks and armour interaction

The legacy `LudusCore.enemyDamage()` rule is:

```text
roll             = clamp(floor(randomRoll), 0, 3)
effectiveDefence = floor(gladiatorDefence × 0.65)   // beast attack
guardValue       = guarding ? 1 + guardBonus : 0
beastBonus       = 1
damage           = max(1, beastStrength + roll + beastBonus
                           - effectiveDefence - guardValue)
```

`resolveEnemyAttack()` first checks the fighter's weather evasion chance; a successful evasion deals zero. Otherwise it adds the existing guarded-endurance contribution, calls the beast damage rule, and applies the weather slip rule. The `floor(defense × 0.65)` equation above records the legacy baseline only. P254 replaces the floor dead zone in the native one-beast attack path with unbiased stochastic rounding using the fractional part of the same uniform attack roll: `floor(max(0, defense) × 0.65 + rollFraction)`. The expected effective defense remains exactly 65% and is monotonic for each fixed fraction. Guard/endurance, evasion/slip and minimum-one damage are preserved. This focused formula correction does not port the chained stage/recovery/reward lifecycle or validate legacy P8 matchup percentages in Godot.

### Gladiator anti-beast identity

The legacy rules contain three distinct Bestiarius advantages which must not be collapsed into one undocumented multiplier:

- The Bestiarius class passive contributes `beastBonus: 3` to player damage against a beast.
- The level-gated `Beast Lore` skill contributes `beastDamage: 2` through the normal class-skill bonus path.
- `Beast-Slayer Lunge` adds `3 + mastery` to its technique damage and a further `4` when its target has `beast: true`.

The general player-damage path also applies weapon/equipment, mastery, class, skill and tactical-pierce effects. Port the target-specific additions at the same point in that pipeline; do not grant them against human opponents.

### Stage/run behavior

The legacy event is a sequential three-stage card. A run tracks the current stage, completed wins, selected fighter or team, region/weather snapshot, manual/autonomous control and the accepted opportunity/reward multipliers. On a cleared stage it advances to the next indexed profile; a dead fighter or unresolved safety-capped stage must not silently skip forward. The deterministic P8 harness uses a 100-turn per-stage cap and stops the run when a stage times out.

The legacy single-fighter and team paths do not have identical inter-stage settlement:

- The single-fighter live path grants the normal per-bout rewards/XP and an immediate +4 HP after a victory, then applies the mode's percentage recovery when the player advances to the next stage.
- The team path grants per-bout rewards/XP to surviving participants, then applies percentage recovery to each surviving participant at the intermission; it does not use the same +4 HP per-win step.
- The P8 diagnostic harness models +4 post-bout HP and then percentage recovery. It is an autonomous balance fixture, not a complete authority for every live team-flow branch.

This difference is recorded, not resolved here. A native design must choose one player-readable rule and preserve it consistently across watched and quick-resolved combat.

## 3. Legacy recovery and reward equations

The legacy helper is:

`healing = ceil(maxHp × min(0.5, mode.recovery + medicusLevel × 0.05))`

For Beast Hunt this means a 15% base, +5 percentage points per Medicus level, capped at 50%. The live legacy flow applies this at the stage transition. This is the approval-gated decision: amount, timing, whether the player can choose treatment/rest, and how acute injuries/salves/ammunition interact must be explicitly approved before native implementation.

For traceability, legacy per-stage rewards use:

```text
denarii = round((8 + stageWinNumber × 5) × 1.6 × region.reward
                × (1 + patronage × 0.05) × (1 + crowdFavor)
                × max(0.5, 1 + politics.arenaReward))

renown = round((10 + stageWinNumber × 3) × 1.5 × region.reward
               × (1 + oratory × 0.05) × (1 + crowdFavor)
               × max(0.5, 1 + politics.arenaReward + politics.renownReward))
```

After all three stages, the legacy champion purse is `round(85 × region.reward × (1 + patronage × 0.05) × (1 + crowdFavor) × opportunityRewardMultiplier)`. The final renown award is based on `35 × 1.5 × region.reward × (1 + oratory × 0.05) × (1 + crowdFavor) × opportunityRenownMultiplier`. Team formats add their format reward multiplier. These are legacy reference equations; the Godot one-bout reward helper is different and must not be mixed into this event without a deliberate adapter and regression coverage.

## 4. Native Godot baseline after P206 and P265

Verified in the current branch:

- `GameDatabase` loads `data/catalog.json`, `world.json`, `mythology.json`, `sprites.json`, `audio.json` and `rivals.json`. The native catalogue contains the Bestiarius school/passive, but no arena-mode/Beast-Hunt encounter catalogue.
- P206 added a dedicated beast actor kind, beast movement/attack profile and beast-specific armour-bypass branch. `CombatSimulator.start_beast_encounter()` runs one fighter versus one beast as a standalone bout; P254 later corrected the native defense quantization.
- `main.gd` retains the standalone `BEGIN BOUT` path and P206 single-beast challenge. P265 adds the separate one-fighter, three-stage card selector/controller, intermission, recovery and card reward settlement. Team cards and full legacy opportunity/political/patronage/crowd settlement remain open.
- P203-P206 introduced classless beast identity, dedicated deterministic beast rules and the standalone controller. P265 composes that controller into the solo card without introducing a second combat engine. P8 legacy chained clear rates remain distinct from P255/P257 native one-bout results.

## 5. Portable work versus approval-gated work

Can be ported and tested independently of an inter-stage recovery decision:

1. A data-only, versioned encounter catalogue with stable mode/stage/beast IDs and the three baseline profiles above.
2. A first-class `beast` combatant type, separated from fighter identity/equipment, with deterministic movement/attack parameters and its own event metadata.
3. The baseline beast damage/guard/weather rule and Bestiarius target bonuses, exposed as pure deterministic combat rules with boundary tests.
4. Region and weather adaptation, stable stage telemetry and a seeded single-stage matchup harness.
5. Read-only event/stage briefing and combat-report presentation after the event contract is approved.

Owner approval for the first solo chained card was received on 2026-12-23 and P265 implements that slice. The following remain outside the current solo port:

- Team card lifecycle, per-member stage transition/casualty/recovery and watched/quick team settlement parity.
- Additional field-rest/treatment and political/patronage/crowd reward choices beyond the implemented solo salve and base legacy reward multipliers.
- Any paid re-arm or new inventory purchase mechanic; the solo card carries remaining ammo/loaded state and uses existing fallback without inventing free refills.
- A full deterministic chained school/weather clear-rate matrix and owner-machine rendered playthrough.

The first solo slice was explicitly approved by the owner on 2026-12-23. The remaining team/economy extensions must be kept distinct and covered by their own tests before being represented as complete.

## 6. Validation still required for remaining parity and balance work

- Exact data tests for unlock renown, stage order, names, base HP/strength/defence, beast flag and mode multipliers.
- Region tests for adjusted HP/strength, unchanged baseline defence, and the retained beast marker.
- Table-driven beast damage tests across defence 0–12, rolls 0–3, guard on/off, guard bonus, endurance contribution, evasion and weather slip. Assert the unmodified legacy formula before proposing Issue #14 tuning; any approved replacement must be monotonic and avoid invulnerability/rounding exploits.
- Player-damage tests for the Bestiarius passive, Beast Lore and Beast-Slayer Lunge against beast and human targets, plus non-specialist control schools.
- Stage-order, defeat, timeout, quick-resolution parity and per-stage telemetry tests.
- After recovery is approved: inter-stage HP/injury/salve/ammo persistence, exactly-once rewards, save/resume, old-save defaults and withdrawal/failure tests.
- Re-run the P8 2,000-seed baseline and early profiles, all 15 schools, exact starting weapons, stage telemetry, then the six-weather matrix. Keep autonomous results separate from manual Arena Command tests; do not tune all schools toward identical clear rates.
- Manual Windows/Linux desktop playtest remains a separate gate. No screenshot, visual review or p95 60 FPS claim is implied by this document.

## 7. Migration decision

**P202 deliverable:** this contract and its source-contract regression.
**P203 progress:** the versioned three-beast data catalogue, classless beast identity normalizer, regional HP/strength scaling, legacy beast defence/guard/slip rule helpers, Bestiarius target/technique bonuses and dedicated beast-weather selection now exist as native primitives. Generic gladiator bout/FFA constructors reject beast actors rather than running them through an incorrect human combat profile. No event selector, stage controller, recovery, reward settlement, save lifecycle, balance tuning, arena UI or art has been added. The full chained-stage lifecycle remains blocked on owner-approved recovery/economy rules.


## 8. P204 — isolated movement and attack cadence contract

The versioned data catalogue is now schema version 2. Each beast carries a separate, data-driven movement and attack profile. These are **new native tuning baselines**, not values recovered from the legacy JavaScript game; they do not alter legacy HP, strength, defence, armour, guard, weather or Bestiarius formulas.

| Beast | Movement identity | Speed (px/s) | Preferred range | Attack reach | Attack identity | Interval | Wind-up | Recovery |
|---|---|---:|---:|---:|---|---:|---:|---:|
| Syrian Wolf | Fast pursuit | 82 | 30 | 40 | Pounce | 0.94 s | 0.16 s | 0.28 s |
| Numidian Lion | Measured stalk | 64 | 38 | 48 | Maul | 1.20 s | 0.28 s | 0.38 s |
| The Old Lion | Heavy approach | 50 | 44 | 58 | Heavy lunge | 1.52 s | 0.42 s | 0.56 s |

The pure BeastCombatRules helpers validate and expose these profiles, calculate a deterministic movement distance for a bounded integration step (maximum 0.20 s, matching CombatSimulator), and report whether an attack is in reach and its cooldown is ready. They do not choose targets, move an actor, roll damage, emit events, or run a battle. Regional scaling changes HP/strength only and preserves the movement/cadence profile.

These values are a first differentiation contract for future single-stage creature-controller work. They must be measured in a dedicated deterministic matchup harness before being treated as final balance. No Beast Hunt stage controller, event lifecycle, recovery, reward settlement, save state, combat UI, damage tuning or character art is part of P204. The chained-card recovery/economy owner-approval gate remains unchanged.


## 9. P205 — single-stage encounter controller

P205 adds a dedicated `CombatSimulator.start_beast_encounter()` path for exactly one eligible gladiator and one normalized beast. It is not a chained card and is not wired into the campaign economy or persistent save lifecycle.

- The gladiator is prepared through the existing combat actor path and attacks using the established weapon/range/stamina/skill pipeline, including Bestiarius target bonuses.
- The beast retains its classless identity and uses its species-specific P204 movement profile to pursue. Its P204 attack profile drives a visible telegraph, wind-up, reach check, attack resolution and recovery.
- Beast attacks are resolved through `BeastCombatRules.resolve_beast_attack()`: weather evasion is checked first, then the legacy 0.65 armour-bypass/guard/endurance equation, then the existing weather-slip floor reduction. Beasts do not use gladiator weapon-parry rules.
- The battle advances through the same deterministic `CombatSimulator.step()` clock as ordinary combat. Seeded regression tests compare both sides' health and creature movement, require a telegraph and a bounded terminal result, and reject unavailable fighters. Generic duel/team/FFA constructors continue rejecting beast actors.

**Explicit exclusions:** no three-stage card, stage transitions, healing/recovery, Medicus or salve consumption, ammunition/re-arm ledger, reward/purse settlement, save-schema or resume behavior, Arena UI, Issue #14 retuning or character-art changes. The chained-card economy/recovery gate remains closed pending owner approval. P205 first validates the standalone encounter engine; presentation and campaign integration are later work.


### P205 verification and integration status

PR #28 is merged into `migration/godot-4-runtime` as `0ba13d5538a7a2eb9d37dd538b7a24f773a7086a`. Exact-head Godot Native CI run 48344429581 passed all 36 executable steps on feature head `e8f7c0fc49dae429f7a234cb526feab0f8f81a98`, including the dedicated single-beast native runtime test and Windows/Linux exports. The post-merge run 48344985696 is the final integration check on the merge commit.

The controller is engine-complete for a single encounter but is not exposed in the Arena UI yet. The next integration presents one creature and one fighter, then routes the result through established single-bout settlement. It must not silently become a three-stage card or introduce the legacy 1.6× rewards / 1.5× renown, intermission healing, Medicus/salve/ammunition settlement, champion purse, or chained-run persistence. Those remain gated by explicit owner approval.


## 10. P206 — standalone Arena encounter and creature presentation

P206 exposes the P205 controller through the native Arena as a separate one-creature challenge. It uses the existing 160-renown event gate, a selectable wolf/lion/old-lion profile and one selected eligible gladiator. If the roster list does not contain exactly one selected fighter, the flow auto-selects one eligible member. Beast HP/strength use the selected region multipliers; defence remains unchanged. The frozen arena weather is resolved once and its dedicated beast slip/evasion row is passed to the controller.

On completion, only the gladiator is processed as a campaign participant. The result uses the normal single-bout reward/XP, injury, career, morale, save and battle-report pipeline. It does not grant legacy Beast Hunt custom reward/renown multipliers or champion purse.

The presentation uses original 32×40 classless animal sprites for the wolf, Numidian Lion and Old Lion, with dedicated animal locomotion/attack/reaction tracks and muzzle-anchored impact contacts. No human fighter renderer/art data is changed.

**Still excluded:** the sequential three-stage card, inter-stage recovery, Medicus/salve/ammunition carry, custom Beast Hunt rewards, champion purse and chained-run save/resume. These remain approval-gated.


### P206 verification and integration status

PR [#29](https://github.com/franfische-spec/sands-gladiatus/pull/29) merged into `migration/godot-4-runtime` as `b66d1f7bc844a87af413a2b29d41883885340c51`. Exact PR-head Godot Native CI run [48348730698](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48348730698) passed the added native beast visual/ArenaStage test and the complete active native workflow, including Godot 4.7.2 import/boot, atlas validation, captures and Windows/Linux exports. The two P206 Node source-contract tests passed on both Ubuntu and Windows.

The parallel Game CI [48348730615](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48348730615) retains the same legacy human-art/source-contract failures seen on P205 (10 Ubuntu, 19 Windows); P206's own new Node tests passed. A dedicated, visually reviewed Beast Challenge screenshot has **not** yet been produced. The native test checks the 32×40 rendered images and two-actor ArenaStage setup, but is not a screenshot/visual QA sign-off. Post-merge exact-head Godot Native CI run [48349677112](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48349677112) was pending at the time of this checkpoint.

All P206 chained-card, recovery, Medicus/salve/ammunition, custom reward/purse and save/resume behavior remains excluded pending explicit owner approval. Human/gladiator art remains under the P193 pause.


### P207 — reproducible in-Arena visual evidence (pending)

Added a deterministic showcase script that runs the actual P205 beast encounter controller and renders its actors through the production `ArenaStage`. For each of the three animals it waits until the first telegraphed attack, captures a 1440×810 still, and builds a six-sample image strip. The harness validates the staged actor count, nonblank rendered arena, output dimensions and visible frame-to-frame motion.

Godot Native CI run [48350949969](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48350949969) is the exact-head check and was in progress at this update. No successful artifact production or manual visual review is claimed yet. This capture harness does not modify human/gladiator art or implement approval-gated chained Beast Hunt economy/recovery/save behavior.


### P207 — exact-head success and screenshot review

Godot Native CI [48350949969](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48350949969) completed successfully on the P207 code commit. The capture/upload steps passed and created artifact `16308603047` (`blood-and-laurel-beast-arena-review`). The six files (three 1440×810 stills and three six-frame strips) were downloaded and opened. They are screenshots of the production `ArenaStage` rendered by Godot with one Bestiarius and one animal actor, not synthetic mockups. The wolf, Numidian Lion and Old Lion are individually readable; the two lion profiles would benefit from a stronger visual distinction at normal Arena scale. This suggests a beast-only P208 visual pass.

The P207 full Native workflow also passed the existing native tests, Allegro atlas checks, capture pipeline and Windows/Linux desktop exports. It did not validate manual desktop play or 60 FPS performance. Human/gladiator art remains paused under P193, and the owner-approval gate for chained Beast Hunt economy/recovery/save behavior remains unchanged.


### P208 — Old Lion visual distinction (validation pending)

The Old Lion renderer branch now uses a colder weathered fur palette, a wider and taller mane with more tufts, a heavier body/jowl, visible scar/worn-muzzle accents and a stronger attack lunge. The Numidian Lion renderer stays unchanged. The native visual test enforces greater silhouette difference and a larger opaque footprint for the Old Lion. Exact-head run [48352137587](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48352137587) passed project import/parse/boot and Node source contracts but had not yet reached the native beast visual test at the time of this note. Re-run on pinned runner and inspect fresh Arena screenshots before acceptance.

### P209 — Native CI runner stability

Pin the native workflow to `ubuntu-24.04` after `ubuntu-latest` on Ubuntu 26.04 failed to resolve its existing CMake/Allegro build packages in run [48351729041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48351729041). This pin changes CI infrastructure only; the production engine remains Godot 4.7.2. Validation pending.


### P208/P209 — verification complete

P208 strengthens the Old Lion species-specific rendering and visual regression. The Old Lion now has a more desaturated/weathered palette, a larger/broader and heavier mane, increased body mass, a lower jowl, age/scar accents and a stronger attack lunge. Numidian Lion rendering was not changed.

Exact branch-head Godot Native CI [48352652774](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48352652774) passed all 39 steps using the pinned Ubuntu 24.04 image. The expanded native test asserts a larger Old Lion opaque footprint and a stronger silhouette difference from the Numidian Lion. The actual Arena stills and six-frame strips in artifact `16307169324` were downloaded and visually reviewed. The two species are visibly more distinct at the Arena camera scale, and both animation strips retain visible changes.

P209 pins the native CI environment to Ubuntu 24.04 after package resolution failed on the moving `ubuntu-latest` image. The pinned run successfully built/tested Allegro, validated the atlas, completed the native suite and screenshot captures, and exported Windows/Linux desktop builds. Manual playtesting and 60 FPS profiling remain separate gates; all human/gladiator art and owner-approval boundaries remain unchanged.


### P210 — species-specific gait and attack motion (pending)

The beast movement animation now reads movement speed from the normalized creature profile: the Syrian Wolf's 82-speed pursuit produces the fastest sprite cadence, the Numidian Lion's 64-speed stalking is intermediate, and the Old Lion's 50-speed heavy lunge is slowest. Locomotion and retreat poses are species-specific, and the Old Lion holds planted approach/attack frames to convey weight. Native tests enforce cadence ordering and the Old Lion's held gait/lunge; Node contracts cover the renderer paths. Validate with exact-head Ubuntu 24.04 Godot Native CI and inspect the newly generated six Arena review images before acceptance.


P211 presentation follow-up (2026-12-09): the standalone Beast Challenge panel reads its renown gate from the normalized beast data, previews single-bout win/defeat payouts from the same shared reward path as settlement, and uses beast-specific outcome and event-log messaging. The disabled action explains the renown shortfall or missing eligible gladiator. Rebased exact-descendant Native CI [48355185517](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48355185517) passed 39/39 steps. No reward multipliers or chained-stage rules were changed.

### P254/P255 — native single-beast mitigation and matchup evidence (2026-12-19)

P254 removed the native beast defense-floor dead zones using unbiased stochastic rounding while preserving 65% expected effective armor mitigation, guard/endurance/weather and Bestiarius bonuses, and minimum-one damage.

P255 completed the current single-bout native matchup audit. Exact-head Game CI [50455542291](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542291) passed 784/784 tests on Ubuntu and Windows; Godot Native CI [50455542278](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278) passed 54 steps, one optional diagnostic upload skipped, zero failed. The report artifact [17296801393](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17296801393) contains 336 cells (16 schools × 3 beasts × 7 weather states), 100 paired seeds per cell, 33,600 bouts and zero timeouts. Totals: 31,885 wins, 1,715 losses, 0 draws (94.90%).

This is evidence for the current one-fighter/one-beast native controller only. It does not port or evaluate the legacy three-stage Beast Hunt card, inter-stage recovery, Medicus, final purse/reward, ammunition or save/resume lifecycle. Do not replace the owner-approval gate for that separate migration with these single-bout percentages. Retiarius and Laquearius are clear follow-up candidates for checking native AI, starting weapon range/cadence and progression before any raw-stat adjustment. Manual Arena Command playtesting remains required; Mesa CI and software-rendered images do not substitute for owner-machine validation.


## P265 migration checkpoint

P265 implements the first native solo Beast Hunt card. It is a **one fighter** sequence; team cards are not included in this slice. The active card preserves each stage's deterministic seed and the **exact RNG state** with the battle snapshot, so a saved fight can resume consistently. The card applies the legacy base recovery and Medicus recovery, allows an existing salve at intermission, and settles partial stage rewards plus the completion-only purse.

The owner-machine playthrough remains pending, as does the full chained school/weather clear-rate matrix. P255/P257 remain standalone one-beast results and must not be interpreted as a three-stage card clear rate. See `docs/ARGOS_HANDOFF_P265.md` for the implementation scope and current CI results.
