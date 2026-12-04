# Roadmap — Blood & Laurel

## Design pillar — A living ludus with a distinct identity

Blood & Laurel must be more than a mechanically complete management simulator. Its visual and sensory identity is a core product pillar: the player should enjoy returning to the ludus and spending time there, even between arena events.

- [ ] Establish a coherent modern pixel-art art direction: grounded Roman atmosphere, expressive high-detail pixel characters and environments, readable silhouettes, nuanced color ramps, layered lighting, restrained ornament, and a memorable palette.
- [ ] Make the ludus feel inhabited: visible gladiators and staff, training, idle routines, recovery, social encounters, and small ambient moments.
- [ ] Give important people visual continuity through portraits, equipment, scars, age, reputation, and recognizable combat styles.
- [x] Make estate buildings feel like distinct physical places in a coherent courtyard, not only upgrade cards or isolated menus (first spatial map pass).
- [x] Lock the first-pass courtyard art direction to a 16-bit presentation: compact earth/bronze palette, stepped silhouettes, hard pixel shadows, and crisp tile patterns.
- [ ] Build atmosphere through seasonal lighting, weather, ambient sound, music, and meaningful transitions between management and combat.
- [ ] Preserve usability: visual richness must support clear information, responsive layouts, accessibility, and fast navigation.
- [ ] Create memorable systemic moments through relationships, rivalries, injuries, victories, deaths, veteran returns, and inherited equipment.
- [ ] Integrate the uploaded visual-overhaul work carefully, porting compatible assets and presentation changes onto current `main` without replacing newer gameplay code.

This pillar is not a final polish pass. Visual identity, atmosphere, and moment-to-moment charm should be developed alongside the simulation systems and validated throughout production.

## P0 — Establish a reproducible playable baseline
- [x] Recover and inventory the Iteration 07 archive (23 files).
- [x] Run the archive's existing tests: 50 passed, 0 failed.
- [x] Run syntax checks for all JavaScript/CommonJS files and validate package manifests.
- [x] Run the deterministic combat-balance smoke audit twice and record the baseline.
- [x] Record archive and per-file SHA-256 hashes for integrity verification.
- [x] Add a strict, hash-verified importer and a GitHub workflow for the one-time source bootstrap.
- [x] Add automated post-import checks for Ubuntu/Windows and a Windows packaging job.
- [x] Upload the verified archive once to `project-source/Blood-and-Laurel-iteration-07.zip`.
- [x] Confirm the importer commits all 23 source files without overwriting repository documentation.
- [x] Confirm Ubuntu CI passes from the GitHub checkout.
- [x] Confirm Windows cross-platform tests pass from the GitHub checkout (64/64 on Windows runner).
- [ ] Inspect the Windows installer and portable executable artifacts.

Tracking:
- [Verification report](docs/VERIFICATION-REPORT-2026-12-04.md)
- [Phase 02 relationship design](docs/PHASE-02-RELATIONSHIPS.md)
- [Arena combat formats](docs/ARENA-COMBAT-FORMATS.md)
- [SHA-256 manifest](docs/ITERATION-07-SHA256-MANIFEST.md)
- [One-time import instructions](docs/SOURCE-IMPORT.md)
- [Source import blocker](https://github.com/franfische-spec/sands-gladiatus/issues/5)
- [Combat balance investigation](https://github.com/franfische-spec/sands-gladiatus/issues/4)

## P1 — Core ludus gameplay
- [x] Audit the recruit → train → prepare → fight → recover → manage loop in the imported source.
- [x] Ensure combat results feed back into injuries, morale, reputation, and finances.
- [ ] Improve feedback and usability for the core management screens.
- [x] Extend team arena cards into multi-bout campaigns with between-bout recovery, scaling enemy waves, and per-gladiator participation records.
- [x] Add three-stage champion encounters with health-triggered phases, escalating strength/defense, and persistent phase state.
- [x] Add data-driven arena format definitions for every pairing from 1v1 to 5v5, including uneven sides and custom formats up to 8v8.
- [x] Add exact team-roster validation and eligibility checks in `game-core.js`.
- [x] Add visible estate building cards and four functional facilities: thermae, expanded barracks, communal kitchen, and stables.
- [x] Build a pure multi-combatant round resolver with per-fighter actions, targeting, guard, special techniques, enemy retaliation, outcomes, and trusted-partner coordination.
- [x] Integrate live team selection, per-gladiator target selection, autonomous ally/enemy actions, round resolution, casualties, injuries/scars, shared-victory bonds, rewards, and team save/load.
- [x] Add the first persistent chariot simulation layer: vehicle integrity, horse stamina, handling, speed, driver orders (steer, charge, brake, recover), collisions, overturns, driver impact damage, and disabled-cart states.
- [x] Add deterministic individual horse profiles with endurance, speed, strength, temperament, and team bond; these traits now influence charge stamina, acceleration, impact, handling, and overturn risk.
- [x] Add driver/support crew roles (archer, shield-guard, spotter) and deterministic track surfaces (packed, deep, rutted, damp sand) that modify acceleration, stamina, impact, handling, and overturn risk.
- [ ] Add an optional **Skip Fight / Quick Resolution** flow: resolve the encounter without watching each combat turn, using the same combat rules and RNG/result pipeline, then show a concise battle report with casualties, injuries, rewards, and notable events. Skipping presentation must not make outcomes consequence-free; preserve the normal fight as the default.

## P2 — Gladiator identity (Phase 01)
- [x] Inspect current fighter data model and save format.
- [x] Add persistent identity, background, personality traits, and motivations compatibly (initial profile layer).
- [x] Connect bounded personality effects to daily training effort and autonomous combat choices (courage, aggression, patience, adaptability).
- [x] Add gradual, event-driven personality change with bounded rates.
- [x] Add deterministic generation, bounds, malformed-data, and legacy normalization tests.
- [x] Present age, origin, primary motivation, and biography in the roster UI.
- [ ] Add real campaign save/load fixtures.
- [x] Add a 500-day long-run evolution stress test.

## P3 — Relationships and shared history (Phase 02)
- [x] Audit existing friendship/rivalry behavior and decide what needs extension.
- [x] Model trust, respect, resentment, admiration, and obligation on the existing bond record; keep rivalry represented by affinity/kind.
- [x] Record bounded recent event provenance and reciprocal relationship changes.
- [x] Connect sustained Doctore mentorship to trust, respect, admiration, and obligation; expose trust/respect in the roster.
- [x] Let trusted or strained active bonds modestly influence daily training effort.
- [x] Connect bonds to shared arena victories and partner deaths; trusted active partners coordinate in team combat, while a death affects bonded survivors and household morale.
- [ ] Expand bond-driven morale and combat effects beyond these first arena hooks, and add a richer personal relationship-history UI.

## P4 — Injuries, mastery, mentorship, and retirement
- [ ] Audit existing scars, injury chronicle, and Doctore career before adding overlapping systems.
- [ ] Expand injuries with recovery, chronic effects, and treatment where gaps exist.
- [ ] Add techniques, specialties, instructors, and knowledge transfer.
- [ ] Support retirement, freedom, veteran roles, and post-ludus influence.

## P5 — Generational legacy and living world
- [ ] Persist school traditions, reputation, obligations, rivals, and historical records.
- [ ] Support succession and campaigns spanning centuries.
- [ ] Evolve rival schools, politics, economy, religion, and historical eras.
- [ ] Stress-test long simulations and save migration.

## P6 — Living seasons, weather, and adaptive audio
- [ ] Add a visible four-season cycle (spring, summer, autumn, winter) to the campaign calendar and ludus/city/arena presentation.
- [ ] Design weather states (rain, snow, heat, mud, wind) with readable, balanced tactical consequences.
- [ ] Add weather-aware arena presentation and encounters, including snow, rain, and mud.
- [ ] Define a seasonal ambient-lofi direction for management and ludus scenes.
- [ ] Define a heavier, more aggressive combat music identity with adaptive intensity layers.
- [ ] Implement seamless music state transitions, accessibility controls, and audio settings.
- [ ] Ensure all music is original or properly licensed; document provenance and usage rights.
- Tracking: [Seasonal world, weather, and adaptive music issue](https://github.com/franfische-spec/sands-gladiatus/issues/6)

## P7 — Social circuit, visitors, and Roman mediation
- [x] Add recurring visits from merchants, senators' emissaries, veterans, augurs, magistrates, rival lanistae, and civic patrons.
- [x] Give each visitor a Roman-themed concern with mutually exclusive mediation choices and meaningful economic, morale, renown, political-influence, mercy, loyalty, or training outcomes.
- [x] Make audiences time-limited, space visits across roughly one to two weeks, and preserve decisions/history through save/load.
- [ ] Expand visitors into persistent named contacts, patronage networks, rivalries, obligations, and recurring story arcs.
- [ ] Connect political stances and office rank to unique visitor opportunities and consequences.
- [ ] Add visitor-specific follow-up events, negotiation checks, and long-term reputation with social groups.

## P9 — Arsenal, combat disciplines, and forge progression
- [x] Add arena weapon drops, crowd-thrown weapons, pickup actions, and persistent recovered equipment.
- [ ] Expand weapon families and armor tiers, including historical and deliberately anachronistic equipment.
- [ ] Expand ranged schools with additional projectile effects, ammunition variants, and specialized techniques.
- [x] Differentiate bow precision through perception and crossbow armor penetration through heavy bolts.
- [x] Add tactical close/engaged/long/extreme range bands, bow and crossbow effective ranges, melee approach, and retreat windows.
- [x] Add finite arrow/bolt ammunition, bow firing, and a deliberate crossbow reload turn; persist ammunition between team-combat rounds and expose fire/reload controls in the arena HUD.
- [x] Support secondary sidearms for ranged fighters (short swords, daggers and parrying blades).
- [x] Add dual-wield loadouts and Dimachaerus/Samurai mastery progression.
- [x] Add persistent per-fighter weapon proficiencies that improve through relevant use, with ten mastery ranks and bounded live-combat gains.
- [x] Add unarmed combat proficiency and deterministic disarm attempts; grapples and counters remain open.
- [x] Connect disarmed/fallen weapons to arena state so compatible weapons can be recovered and used by either side; persist recovered loadouts.
- [ ] Expand the forge into repair, upgrade, crafting, material and master-smith systems.
- [ ] Integrate equipment tiers, quality, wear, provenance and legacy weapon histories with the economy and generational system.

## P8 — Commercial readiness
- [ ] Accessibility, localization, performance, and UX polish.
- [ ] Verify Windows installer and portable builds on Windows runners.
- [ ] Add release automation, versioning, crash diagnostics, and player-facing documentation.
- [ ] Complete Steamworks, signing, store, and distribution requirements before public release claims.

- [x] Add a tactical chain-yank setup order that exposes linked opponents to a coordinated follow-up strike.


## Visual identity and presentation
- [x] Integrate the local Roman amphitheatre artwork into the estate hero and arena presentation.
- [x] Add deterministic identity-seeded pixel-art gladiator sprites, with school-specific silhouettes, colors, and ranged weapon profiles.
- [x] Show fighter sprites in the roster and team combatant cards; preserve the existing SVG renderer as a compatibility fallback.
- [x] Add school-colored portrait plates, subtle arena atmosphere, and restrained idle motion.
- [x] Include the sprite renderer in Electron desktop packaging and test its load order.
- [ ] Port the ZIP's bundled typefaces and full original sprite refinements once binary assets can be transferred intact.
- [ ] Add animated arena crowd, spectators, environmental details, and more expressive combat hit/defense reactions.
- [ ] Build a spatial ludus courtyard with visible facilities and ambient activity.
