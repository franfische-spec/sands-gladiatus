# Roadmap — Blood & Laurel

## Design pillar — A living ludus with a distinct identity

Blood & Laurel must be more than a mechanically complete management simulator. Its visual and sensory identity is a core product pillar: the player should enjoy returning to the ludus and spending time there, even between arena events.

- [ ] Establish a coherent modern pixel-art art direction: grounded Roman atmosphere, expressive high-detail pixel characters and environments, readable silhouettes, nuanced color ramps, layered lighting, restrained ornament, and a memorable palette.
- [ ] Make the ludus feel inhabited: visible gladiators and staff, training, idle routines, recovery, social encounters, and small ambient moments.
- [ ] Give important people visual continuity through portraits, equipment, scars, age, reputation, and recognizable combat styles.
- [x] Make estate buildings feel like distinct physical places in a coherent courtyard, not only upgrade cards or isolated menus (first spatial map pass).
- [ ] Establish the modern pixel-art presentation: high-resolution layered sprites, expressive silhouettes, nuanced material ramps, readable animation, cool stone/marble, heraldic reds, garden greens, and restrained bronze accents.
- [ ] Build atmosphere through seasonal lighting, weather, ambient sound, music, and meaningful transitions between management and combat.
- [ ] Show the actual roster living in the courtyard: weapon practice, sparring, strength drills, footwork, instruction, rest, injury recovery, and social moments derived from each fighter's state.
- [ ] Give all four seasons distinct environmental art, vegetation, lighting, weather, and activity changes; make the campaign calendar advance by weeks rather than asking the player to click through individual days.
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
- [ ] Reconcile the 16 per-file SHA-256 mismatches at the source-import commit; classify each as an intentional later edit, path/content substitution, or unintended import divergence. Preserve the original archive snapshot and never overwrite later gameplay work just to force a hash match.
- [x] Add a strict, hash-verified importer and a GitHub workflow for the one-time source bootstrap.
- [x] Add automated post-import checks for Ubuntu/Windows and a Windows packaging job.
- [x] Upload the verified archive once to `project-source/Blood-and-Laurel-iteration-07.zip`.
- [x] Confirm the importer commits all 23 source files without overwriting repository documentation.
- [x] Confirm Ubuntu CI passes from the GitHub checkout.
- [x] Confirm Windows cross-platform tests pass from the GitHub checkout (64/64 on Windows runner).
- [x] Confirm the Windows workflow produced installer and portable artifacts (P7B run `47376293660`).
- [ ] Manually smoke-test browser startup, Electron launch, and Windows installer/portable launch; CI packaging alone is not runtime verification.

Tracking:
- [Verification report](docs/VERIFICATION-REPORT-2026-12-04.md)
- [Phase 02 relationship design](docs/PHASE-02-RELATIONSHIPS.md)
- [Arena combat formats](docs/ARENA-COMBAT-FORMATS.md)
- [SHA-256 manifest](docs/ITERATION-07-SHA256-MANIFEST.md)
- [One-time import instructions](docs/SOURCE-IMPORT.md)
- [Iteration 07 source provenance and hash reconciliation — issue #5 (keep open)](https://github.com/franfische-spec/sands-gladiatus/issues/5)
- [Combat balance investigation](https://github.com/franfische-spec/sands-gladiatus/issues/4)

## P1 — Core ludus gameplay
- [x] Replace the permanent arena format matrix with a compact weekly docket of three selectable fight invitations.
- [x] Add a distinct one-bout Pits engagement alongside multi-bout public arena cards and featured games.
- [x] Make event format, location, entry fee, purse and prestige part of each weekly invitation; expire unclaimed offers when the week advances.
- [x] Add a future-facing organiser milestone for hosting the ludus's own public games (design/UI placeholder only; not yet playable).
- [x] Audit the recruit → train → prepare → fight → recover → manage loop in the imported source.
- [x] Ensure combat results feed back into injuries, morale, reputation, and finances.
- [ ] Improve feedback and usability for the core management screens.
- [x] Replace day-by-day player advancement with one weekly turn that resolves seven daily simulation steps internally, retaining daily timestamps and weekly reports.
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
- [x] Audit existing scars, injury chronicle, and Doctore career before adding overlapping systems; preserve the existing bounded scar/chronicle and Doctore progression systems.
- [x] Add paid rehabilitation for chronic scars: the scar stays in the career record while its lasting attribute penalty can be treated; Medicus upgrades reduce cost.
- [x] Expand acute injuries beyond a generic recovery timer, with named wound types, severity, differentiated treatment, temporary combat effects, and delayed chronic-scar risk.
- [x] Add individualized mentorship milestones, instructor knowledge transfer, and school-specific technique teaching; keep transfers individual and reuse the existing cross-school loadout and skill-point cost.
- [x] Add irreversible veteran retirement with limited Senior Instructor, Veteran Medicus, and House Envoy roles, preserving career influence and post-arena contributions.
- [x] Expand freedom after retirement, release veteran posts when service ends, reward earned post-ludus influence, and unify arena, injury, mentorship, retirement, and freedom milestones in a persistent career chronicle.
- [x] Add later-life legacy encounters for freed champions and former veterans, with role-specific decisions, bounded return visits, and events recorded in their career chronicle.

## Cross-system progression — Skill trees, specializations, and balance

- [x] Audit the complete progression ecosystem: Lanista skills, all 15 fighting-school/class skill trees (75 nodes), individual gladiator techniques and passive abilities, Doctore/instructor specializations, weapon proficiencies, and cross-school mastery; document effect coverage, unlocks, progression pacing, and balance risks.
- [ ] Expand and deepen each tree with distinct identities, meaningful build paths, situational strengths, and trade-offs; avoid trees that are only linear stat increases or cosmetic choices.
- [ ] Review unlock levels, skill-point income, prerequisites, rank caps, and the opportunity cost of each choice across early, mid, and late campaigns.
- [ ] Balance synergies and counterweights between skills, attributes, equipment, weapon families, personality, bonds, arena formats, and team roles; no single build or school should dominate every encounter.
- [ ] Give mentorship and veteran instructors a clear role in teaching, preserving, or unlocking selected techniques without making existing class mastery and cross-school mastery redundant.
- [ ] Build a repeatable balance test matrix across all schools, representative builds, novice/veteran fighters, solo/team combat, multi-bout events, and long-running campaigns; track outliers and regression-test every tuning pass.

## P5 — Generational legacy and living world
- [ ] Persist school traditions, reputation, obligations, rivals, and historical records.
- [ ] Support succession and campaigns spanning centuries.
- [ ] Evolve rival schools, politics, economy, religion, and historical eras.
- [ ] Stress-test long simulations and save migration.

## P5A — Rival lanistae, competing houses, and property empire
- [x] Add four named rival lanistae with persistent house profiles, resources, reputations and fighter rosters.
- [x] Advance rivals weekly through training, arena results, sponsorship, injuries, recruitment and upkeep.
- [x] Connect unlocked rivals to featured invitations and persistent relationship consequences.
- [ ] Introduce named rival lanistae with distinct temperaments, ambitions, finances, reputations, fighting schools, family ties, and memories of the player's conduct.
- [ ] Simulate rival ludus activity between player turns: recruitment, training, injuries, arena results, financial pressures, expansion, decline, succession, and occasional closure.
- [ ] Allow rival owners to visit the player's ludus, issue invitations, request audiences, propose contracts, make offers, threaten, seek reconciliation, and react to public events.
- [ ] Build a persistent relationship model between houses: trust, respect, rivalry, debt, favors, fear, prestige, and political leverage.
- [ ] Support negotiations and agreements: recruitment transfers, fighter loans, shared events, equipment contracts, sponsorship, property trades, non-aggression pacts, alliances, and betrayals.
- [ ] Add a fictional intrigue layer with espionage, blackmail, bribery, sabotage, duels, and assassination attempts; every option must have discoverability, evidence, witnesses, legal/political repercussions, retaliation risk, and lasting memory.
- [ ] Let rival houses compete for arena dates, patrons, recruits, artisans, contracts, land, civic influence, and public favor; outcomes should be systemic rather than scripted victories.
- [ ] Build a multi-city property portfolio: purchase, sell, lease, inherit, repair, improve, and staff ludus compounds, villas, workshops, stables, warehouses, shops, and agricultural estates.
- [ ] Give cities distinct market profiles, arena prestige, law/customs, political groups, travel costs, local events, property yields, and rival-house presence.
- [ ] Make properties persistent strategic locations with staff, upkeep, income, condition, security, local contacts, capacity, and ownership history.
- [ ] Connect estates and rival houses to family succession, marriages, inheritance disputes, debts, and intergenerational reputation.
- Tracking: [Rival houses and property empire design](docs/DESIGN-RIVAL-HOUSES-AND-ESTATES.md)

## P6 — Living seasons, weather, and adaptive audio
- [x] Add a 52-week campaign calendar with 13 weeks per season; all seasonal transitions align with weekly turns, and `weekOfSeason` reports weeks 1–13 correctly.
- [x] Replace day-by-day player advancement with one weekly turn that resolves seven daily simulation steps internally.
- [x] Show the four-season cycle across the ludus, macellum and arena, including a season panel and regional seasonal banner.
- [x] Add deterministic weekly weather (clear, rain, mud, wind, heat, snow, frost), regional climate bends, forecast and readable briefings.
- [x] Integrate bounded weather effects into combat, ranged attacks, training and recovery; weather is fixed when an arena run begins.
- [x] Add a reproducible paired seeded weather-balance audit and CI matrix (six weather states, 1,500 trained-profile runs per school/mode, compared with clear skies).
- [x] Pass the six-weather seeded balance matrix: 1,500 trained-profile runs per school/mode/weather; mean absolute and worst-school changes stayed within 5 pp and 15 pp limits respectively.
- [ ] Playtest weather/season effects with varied equipment, cross-school mastery, campaign conditions and player-controlled combat before final sign-off.
- [ ] Playtest seasonal/weather visuals and behavior in browser and packaged Electron builds, including reduced-motion and narrow layouts.
- [x] Define a seasonal ambient direction for management and ludus scenes using original synthesized pads, plucks, bass and restrained vinyl-like texture.
- [x] Define a heavier combat identity with low percussion, layered harmonic tension and intensity driven by fighter health, injuries, boss presence and advantage.
- [x] Implement scene-aware fades between management, arena preparation, combat, victory and defeat, with saved enable/volume controls and tab-visibility suspension.
- [x] Generate the score locally with the Web Audio API; no third-party recordings, streamed tracks or external music assets are used.
- [ ] Playtest the procedural mix on browser and packaged Electron builds, with headphones/speakers, muted volume, system audio restrictions and repeated long sessions.
- [ ] Add dawn/day/evening/night musical variation if a persistent time-of-day clock is introduced to the campaign.
- Tracking: [Seasonal world, weather, and adaptive music issue](https://github.com/franfische-spec/sands-gladiatus/issues/6) · [P6 technical note](docs/P6-SEASONS-WEATHER.md)

## P7 — Social circuit, visitors, and Roman mediation
- [x] Add recurring visits from merchants, senators' emissaries, veterans, augurs, magistrates, rival lanistae, and civic patrons.
- [x] Bring the courtyard to life with deterministic daily routines derived from injuries, Doctore mentorship, reciprocal relationships, personality, motivations and weather; presentation does not alter training or combat simulation.
- [x] Expand courtyard life into a four-part daily timetable, facility/veteran-driven staff roles and optional player-directed orders for each simulated day; preserve the seven-day weekly turn. Staff are role-level abstractions, not persistent NPCs.
- Tracking: [Living courtyard technical note](docs/P7-LIVING-COURTYARD.md)
- [x] Give each visitor a Roman-themed concern with mutually exclusive mediation choices and meaningful economic, morale, renown, political-influence, mercy, loyalty, or training outcomes.
- [x] Make audiences time-limited, space visits across roughly one to two weeks, and preserve decisions/history through save/load.
- [ ] Expand visitors into persistent named contacts, patronage networks, rivalries, obligations, and recurring story arcs.
- [ ] Make rival lanista visits the entry point to a full house-to-house relationship system, with persistent history and follow-up consequences.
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

## P10 — Deep combat simulation and tactical mastery

This phase is a dedicated redesign-and-depth pass for the combat system itself. It is separate from P9's arsenal/forge expansion: new weapons matter, but the objective here is to make every exchange in the arena readable, consequential, tactically rich, and distinct between schools.

- [ ] Audit the full combat pipeline first: solo bouts, team rounds, ranged combat, unarmed/disarms, chariots, multi-bout campaigns, arena state, AI decisions, injuries, and save/load; identify duplicated rules and inconsistent outcomes.
- [ ] Deepen moment-to-moment tactics with meaningful tempo, initiative, stamina/fatigue, posture, guard commitment, recovery windows, distance management, feints, counters, grapples, takedowns, escapes, and weapon control.
- [ ] Give every school a coherent martial identity: preferred distance, rhythm, defensive doctrine, offensive openings, signature sequences, counters, weaknesses, and ways to adapt when disarmed or forced outside its comfort zone.
- [ ] Make weapons and armor interact through reach, weight, balance, speed, handling, penetration, protection, durability, and matchup-specific trade-offs; avoid a single universally optimal loadout.
- [ ] Expand combat AI from choosing isolated moves into reading situations: evaluate health, fatigue, range, equipment, enemy habits, ally positions, personality, training, and arena objectives; allow opponents to learn or adapt without hidden stat cheating.
- [ ] Deepen team tactics with formations, roles, coordinated openings, screening, flanking, target calls, protection of vulnerable allies, partner synergy, and counterplay against enemy formations.
- [ ] Connect wounds, pain, shock, bleeding where appropriate, stagger, disarm, morale, fear, surrender, and recovery to clear rules and tactical decisions; distinguish temporary combat states from persistent career injuries.
- [ ] Make arena conditions matter: footing, sand, mud, weather, light, obstacles, boundaries, crowd pressure, and regional arena layouts should create tactical variation rather than arbitrary stat modifiers.
- [ ] Expand encounter objectives and rules beyond defeating every opponent: survival, protection, capture/subdual, exhibition, timed trials, beasts, chariots, team challenges, and special crowd or patron conditions.
- [ ] Ensure referees, crowd, patrons, and the lanista's instructions can influence stakes and outcomes through legible rules, without taking control away from the player.
- [ ] Tie combat consequences into the wider simulation: equipment wear, treatment costs, career records, rivalries, bonds, renown, morale, reputation, and long-term fighter development.
- [ ] Make combat feedback exceptional: clear action telegraphs, readable combat log, distinct hit/guard/evade/disarm reactions, accessible status indicators, sound cues, and school-specific choreography.
- [ ] Keep observed combat and quick resolution on the same rules and result pipeline; presentation may be skipped, consequences and randomness must not be.
- [ ] Build a repeatable combat validation suite: matchup matrices across all schools and weapon families, novice/veteran builds, solo/team formats, arena conditions, AI archetypes, long bouts, edge cases, deterministic replays, and large-batch balance simulations.
- [ ] Tune the system against target pacing and fairness: reduce degenerate loops, runaway defensive stalls, dominant strategies, unavoidable burst damage, and outcomes decided by opaque randomness.

## P8 — Commercial readiness
- [ ] Accessibility, localization, performance, and UX polish.
- [ ] Verify Windows installer and portable builds on Windows runners.
- [ ] Add release automation, versioning, crash diagnostics, and player-facing documentation.
- [ ] Complete Steamworks, signing, store, and distribution requirements before public release claims.

- [x] Add a tactical chain-yank setup order that exposes linked opponents to a coordinated follow-up strike.


## Visual identity and presentation
- [x] Apply a first atmosphere pass to roster portraits and arena combat feedback: layered card depth, restrained idle presence, impact states, clearer battle log, keyboard focus, and reduced-motion handling (visual playtest still pending).
- [x] Apply a second interface pass: tactile navigation states, resource hover feedback, consistent control response, screen-entry motion, panel hierarchy, and reduced-motion fallbacks (browser playtest still pending).
- [x] Integrate the local Roman amphitheatre artwork into the estate hero and arena presentation.
- [x] Add deterministic identity-seeded pixel-art gladiator sprites, with school-specific silhouettes, colors, and ranged weapon profiles.
- [x] Show fighter sprites in the roster and team combatant cards; preserve the existing SVG renderer as a compatibility fallback.
- [x] Add school-colored portrait plates, subtle arena atmosphere, and restrained idle motion.
- [x] Include the sprite renderer in Electron desktop packaging and test its load order.
- [ ] Port the ZIP's bundled typefaces and full original sprite refinements once binary assets can be transferred intact.
- [x] Add deterministic four-pose breathing animation to arena pixel sprites, with identity-based phase offsets and static portrait fallbacks.
- [ ] Add hand-authored limb/weapon animation frames, richer arena crowd performance, and more expressive impact/defense reactions.
- [ ] Build a spatial ludus courtyard with visible facilities and ambient activity.

- [x] Render an authored shared arena floor for solo and team fights, with stable multi-lane positions, visible combatants, live health readouts, terrain, crowd, weather, and arena lighting.
- [x] Resolve actual distance and weapon reach in spatial encounters; opponents and player fighters can close, withdraw, circle, flank, and seek cover.
- [x] Give terrain and angles tactical meaning: colonnade cover reduces ranged damage, firm footing improves melee impact, loose sand disrupts attacks, and rear angles reward flanking.
- [x] Add opponent-specific combat memory and bounded tactical experience; fighters learn repeated patterns and adapt guard, feints, positioning, and range management.
- [ ] Add hand-authored articulated limb/weapon animation sets, more granular footwork and attack recoveries, plus browser/Electron playtesting of the full arena camera and movement.
- [x] Add action-specific arena pose cues for strikes, feints, techniques, shots, guarding and reloading, plus foot-dust on movement; retain reduced-motion fallbacks.
- [x] Carry all ten campaign arena identities into the tactical battlefield, including regional palette washes and distinct crowd/arch treatments where the venue supports them.
- [x] Add depth-aware stage scaling and target-facing sprite orientation so circling and rear-angle movement remain legible in the arena.
- [x] Deploy team sizes 1–5 in distinct mirrored lanes; compact four- and five-fighter rosters while preserving a dedicated central reserve slot in five-a-side formations.
