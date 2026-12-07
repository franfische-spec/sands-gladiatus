## Native 5v5 arena capture and lane tests — 2026-12-07

- Expanded the deterministic capture utility to run the prior 3v3 and a new 5v5 grand melee in sequence, using ten catalog schools and distinct school-compatible weapons. The 5v5 image is saved as a separate review artifact.
- Added capture-time checks for impacts, three survivors per side, minimum horizontal spread, viewport size and nonblank image detail.
- Added a native 5v5 fixture that verifies stable lane identity and matching initial target choices across all five lanes for both sides.
- Inspected the resulting 5v5 frame: formations occupy five distinct initial sectors; after two casualties per side, lanes consolidate into a denser upper-left melee. The capture is useful for review, but more visual tuning is warranted.
- Full Godot 4.7.2/native, Node contracts, Allegro, atlas, 3v3/5v5/UI captures and Windows/Linux exports passed (run 47807115707; commit 4fa47e46).

## Team arena lane staging and live viewport — 2026-12-07

- Inspected deterministic 3v3 captures and found that symmetric x spawns plus distance-driven retargeting pulled all six actors into one central knot. Added stable team-lane identity, lane-aware target scoring and a stronger engagement-load penalty; manual orders and defeated-target replacement remain supported.
- Offset player and rival formations horizontally while preserving depth lanes. The 3v3 capture now spans multiple sand sectors instead of one central contact patch.
- During active combat, deployment folds, the start button disables, the arena grows to a 420px minimum, and the long roster health summary is hidden; the live status, event line and manual command panel remain visible. Result state restores deployment and detailed health.
- Added native assertions for lane-matched targeting on both sides and a capture-time minimum horizontal actor span of 160 units.
- Reviewed the refreshed 1440×810 arena and 1600×900 full-interface images. The new formation is more readable; school-specific animation, crowd/weapon/effect density and 5v5 scale still need further visual work.
- Full Godot 4.7.2/native, Allegro, atlas export/validation, screenshot and Windows/Linux build CI passed (run 47805740661).

## Native UI scroll layout repair — 2026-12-06

- Inspected the first full Godot UI captures and traced the empty skill-tree and market equipment shelves to the main view's non-expanding MarginContainer wrapper.
- Propagated the wrapped control's expand flags, retained the active skill-list reference, and made the market equipment content list expand within its ScrollContainer.
- Added capture-time assertions so future UI artifacts cannot pass with empty skill or equipment sections.
- The refreshed 1600×900 captures now show the Murmillo specialization list and compatible shop inventory. Full Godot/Allegro/atlas/Windows/Linux CI passed (run 47585426274).
- Arena review remains open: the management page compresses/clips the battle viewport, and 3v3 combatants still converge into a dense central cluster.

## Autonomous chain tactics — 2026-12-04

- Extended the continuous chained-pair system so autonomous combatants may choose a chain-yank setup when an unexposed enemy pair is in reach, allied support is present, tactical awareness is sufficient and stamina remains above the fatigue threshold.
- The choice is probabilistic and scales with intelligence, technique and discipline; it uses the same persistent exposure window and follow-up bonus as a player-issued chain yank.
- Added deterministic regression coverage for a rival-house AI creating a pair opening without a manual order.

## Inborn legacies, Grand Crucible, interface refinement and continuous combat — 2026-12-04

- Added two inherited birthright traits separate from fighting schools: Duelist (0.25% of ordinary recruit births) and the Titan (0.10% only after the central Titan is personally defeated).
- Added a sealed Spartan school to the class catalogue, with hoplite equipment, silhouette, passive, signature technique and progression tree. No ordinary recruit path or player unlock condition has been assigned yet.
- Added the one-time Grand Crucible: three player champions, two representatives from each of four rival houses and a central Titan enter as independent factions. The player must survive and personally deliver the Titan's final blow to earn the Titan-Slayer mark and unlock the Titan birthright.
- Added a Grand Crucible arena presentation with a central boss stage and separately grouped rival houses, plus a full-interface visual refinement across navigation, panels, cards, villa and arena.
- Added a continuous combat simulation for standard solo, team and FFA encounters. Each fighter accumulates initiative independently; cadence reflects agility, reflexes, technique, weapon burden, injury and fatigue.
- Added stamina expenditure/recovery, balance, pressure, persistent action intent, combo tempo, guard commitment, parries, evasion, stagger, disarms, range control and interruption windows. A successful attack can be repeated while the fighter can recover and maintain initiative; a clean parry or stagger can break that sequence.
- Wired automatic and manual combat to the same live simulation clock. Manual orders remain active while opponents and allies continue to act; the UI exposes stamina, pace, balance, recovery state and live range.
- Added core tests for faster/slower initiative, repeated attacks, exhaustion, parry interruption, distance closure, faction targeting and player attribution of the Titan's final blow.
- Chained and chariot formats intentionally retain their previous specialist resolver in this pass; their chain mechanics, vehicle handling, horse stamina and collision rules need a dedicated continuous-time migration.
- No browser/Electron visual QA has been claimed; the roadmap records the remaining visual, balance and save/load audits.
- Added a major special-event expansion roadmap with a content-quality standard: distinct mechanics, meaningful decisions, proportionate risks/rewards, lasting consequences, unique rewards and replayable seasonal arcs.

## Fighting-school choreography and crowd response — 2026-12-04

- Added active-school and opponent-school identity classes to solo arena scenes, plus school identity classes to allied and opposing team combatant cards.
- Added four presentation families: shield-led weight transfers (Murmillo, Secutor, Provocator, Bestiarius), agile cuts and low guards (Thraex, Dimachaerus, Laquearius, Samurai), long-reach drives (Hoplomachus, Retiarius, Sagittarius, Ballistarius), and heavy planted strikes (Scissor, Norse Raider, Pugilist).
- Preserved the existing equipment-specific weapon animation layer; the new movement describes the fighter's footwork and body mechanics rather than replacing weapon silhouettes.
- Added mirrored choreography for opposing solo and team combatants, along with compact team-card reactions for evasions and braced impacts.
- Updated crowd response priorities so clean evasions earn a cheer and critical/high-force exchanges create a stronger roar in solo and team bouts.
- Kept the pass presentation-only: combat resolution, damage values, RNG sequence, saves, progression, and bond rules are unchanged.
- Added regression coverage for school identity propagation, animation families, crowd reactions, mobile layout, and reduced-motion behavior.

## Live disarm orders in team combat — 2026-12-04

- Added a direct **DISARM** order to the multi-gladiator combat controls. The order uses the existing technique, agility, unarmed/disarm proficiency, and opponent strength/weapon proficiency contest rather than guaranteeing a strip.
- Armed class opponents now carry a class-appropriate weapon in the team resolver when an encounter template does not explicitly provide one. Successful disarms remove that weapon and persist on the enemy combatant through the active battle save.
- A disarmed opponent remains dangerous but suffers a modest strength reduction while fighting without their weapon. The battlefield card marks the state clearly.
- Each attempt develops both unarmed and disarm proficiency, including failed attempts, so the system rewards practice without requiring a successful strip every time.
- Added a regression test for a successful disarm, weapon removal, and proficiency progression. Automated CI was triggered for the implementation; results are being checked.

## Roman social circuit and recurring visitors — 2026-12-04

- Added a recurring social-visitor system to the ludus estate. A new audience is scheduled every 7–12 days, and each visitor remains available for three in-game days before departing.
- Added seven Roman-themed visitor archetypes: grain merchant, senator's emissary, retired centurion, augur, city magistrate/aedile, rival lanista, and wealthy civic patroness.
- Each visitor belongs to a social circle (merchants, senate, veterans, cult, civic authorities, arena rivals, or the urban plebs) and brings a distinct concern with two mutually exclusive mediation choices. Outcomes can change denarii, food, household morale, renown, political influence, mercy, gladiator loyalty, training experience, and standing with that circle.
- Added persistent social standing from -100 to +100 for all seven circles. Favorable standing improves later audiences with that circle through additional political influence; strained standing makes future dealings harder on household morale. Standing is visible in the estate panel and survives save/load.
- Choices validate visitor identity and affordability, apply effects once, record a dated outcome, and dismiss the active visitor. Ignored audiences expire and are recorded as missed opportunities.
- Added a visible audience panel to the estate screen, including the visitor's concern, time remaining, both choices, and recent dealings. Responsive styling is included.
- Added backward-compatible save normalization for the active visitor, visit schedule, hosted count, and bounded history.
- Added six regression tests for visit cadence/expiry, Roman visitor variety, choice validation/effects, save migration, estate UI, and persistent social standing.
- Verification: the initial visitor implementation passed **113/113 tests on Ubuntu**. The expanded social-standing implementation passed **114/114 tests on Ubuntu and 114/114 on Windows** on commit `6156da19e18ed10dd0051d29ac27868e2c2cdb28`.
- Next social layer: persistent contacts and factions, political office/stance-specific audiences, obligations, negotiation checks, and multi-visit story arcs.

## Live team arena integration — 2026-12-04
## Weekly arena programme — 2026-12-04
## Persistent rival houses — 2026-12-04

- Added four named rival ludus profiles across Pompeii, Capua, Ravenna and Alexandria, each with an owner, temperament, ambition, treasury, renown, morale, relationship, rivalry and five named gladiators.
- Added bounded legacy-safe save normalization and deterministic weekly simulation: arena results, training, sponsorship, injuries, supply costs and recruitment.
- Added a Rival Houses management screen and diplomacy actions to send an envoy or publicly provoke a house.
- Unlocked rivals can host the weekly featured invitation; their own gladiators become the actual opponents in solo and team combat. Fight outcomes are remembered by the rival.
- Rival lanista visits use named owners and change the same persistent relationship record.
- Added regression tests for identity, unlock progression, deterministic simulation, save normalization and rival-hosted invitations.



- Replaced the full-time 1v1–5v5 format matrix on the arena screen with a compact three-card weekly invitation docket.
- Added a distinct single-bout Pit fight, a three-bout public arena card and a two-bout patron-sponsored exhibition; higher-prestige invitations scale into the champion and regional circuits.
- Invitation data now determines the opponent format, bout series, city, entry fee, purse multiplier and prestige multiplier; accepted opportunities are consumed and unclaimed opportunities refresh on the next weekly turn.
- Team-size offers scale with renown and the healthy roster. Stable upgrades reduce invitation entry fees.
- Added a non-interactive future milestone for organising the ludus's own games. This is deliberately not presented as a finished feature.
- Added regression tests for offer count, Pit bout length, progression gates, city unlocks, entry-fee bounds and stable invitation IDs.


- Connected the existing multi-combatant resolver to the live arena without replacing the classic 1v1 flow.
- Added a format selector for the unique team-size pairings from 1v1 through 5v5, including asymmetric cards such as 5v4, 4v5, 2v3, and 3v2. Duplicate aliases are hidden from the selector; the classic duel remains selectable.
- Added exact-size gladiator lineup selection. Eligibility checks continue to exclude unavailable, wounded, fallen, freed, executed, and Doctore-assigned fighters.
- Added a playable team-bout screen with individual health, per-gladiator action orders, enemy target selection, autonomous actions for unassigned fighters, and automatic team rounds. Direct orders remain tied to the existing Arena Command lanista skill.
- Added team outcome integration: fighter XP, denarii, renown, lanista XP, shared-victory relationship events, persistent injuries, injury-history entries, scars, and fallen-gladiator consequences. Team deaths also trigger the existing partner-death bond event, honor remembrance, morale/renown loss, and a separate career loss record.
- Enemy lineups scale to larger team sizes by cycling the selected arena scenario's existing enemy templates while assigning unique combatant IDs. Later waves scale enemy health, strength, and defense.
- Added save/load normalization for active team battles, including lineups, enemy health, selected orders, target IDs, used signature techniques, and round counters. The original single-fighter run migration remains intact.
- Added responsive styling for format cards, lineup selection, the team battlefield, health states, action controls, and target selectors.
- Team formats now run through every bout in the selected arena scenario. Each wave brings a new enemy formation with gradually scaling health/strength/defense; surviving gladiators recover between bouts, while deaths and injuries persist. Individual win records and motivation progress count only the waves each gladiator actually participated in.
- Champion hunts now use a distinct tougher boss profile and three health-triggered phases: Bloodied Resolve at 65% health and Last Stand at 30%. Each phase increases strength/defense and persists through saves; the UI displays the current phase. Richer boss animations and manual in-game visual QA remain open.
- GitHub Actions passed **108/108 tests on Ubuntu and 108/108 on Windows** at commit `d9798f4776fc6f14e7a10619612b1bd0a181bcee`, including live-arena wiring, multi-bout progression, per-gladiator participation records, save normalization, casualty consequences, distinct boss profiles, and all three health-triggered boss phases. The hosted Windows desktop packaging job remains in progress.

## Seasonal world, weather, and adaptive audio backlog (2026-12-04)

- Added a dedicated roadmap phase for four visible seasons: spring, summer, autumn, and winter.
- Added weather design scope for rain, snow, heat, mud, and wind, with tactical effects that remain readable, balanced, and subordinate to gladiator/ludus gameplay.
- Recorded the proposed musical identity: seasonal ambient lofi for management and the ludus; a heavier, more aggressive, rhythmically driven combat counterpart with adaptive intensity layers.
- Added requirements for seamless transitions, audio accessibility/settings, and original or properly licensed music with documented provenance.
- Tracking issue: https://github.com/franfische-spec/sands-gladiatus/issues/6

# Development log

## Baseline audit — 2026-12-03

The supplied source snapshot contains the browser game, core rules module, stylesheet, Electron package manifest, a mythology rules module, and eight mythology unit tests. It did not contain the Electron main-process entry point referenced by `package.json`, and the packaged-file allowlist omitted the mythology module. The initial browser HTML also did not load that module.

### Work completed in this pass

- Added the mythology module to the browser load order and Electron packaged-file allowlist.
- Added a backward-compatible mythology state default and save normalization. Existing saves without mythology data receive a fresh neutral state.
- Connected training focus, arena victories, and fallen-gladiator remembrance to cult favor.
- Added cult favor and shrine status to the Improvements screen, with one offering per day and paid shrine upgrades.
- Connected active cult effects to daily recovery, training experience, grain upkeep, market prices, and combat discipline.
- Corrected the Thraex description and signature technique to use the curved sica and parmula rather than an inaccurate twin-blade description.
- Removed the default Colosseum reference from the opening chronicle and renamed Rome's arena epithet to avoid implying that every campaign begins after the Colosseum was built.
- Renamed the direct-control skill in player-facing text to Arena Command while retaining the existing internal save key `mindControl` for compatibility.
- Added a minimal Electron main process with context isolation, sandboxing, disabled Node integration, external navigation blocking, and a restrictive content security policy.
- Added core combat, progression, mythology integration, and packaging contract tests.

### Verification

- `node --check` passed for `game.js`, `game-core.js`, and `game-mythology.js`.
- `npm test`: 20 tests passed.
- A headless Chromium smoke test was attempted, but Chromium did not produce a DOM dump in this execution environment before timeout. Browser interaction is therefore not yet verified.
- `npm ls --depth=0` reports the declared Electron and electron-builder packages are not installed. Desktop launch and installer builds are not yet verified.

### Known limitations still open

- The mythological event and legendary-choice systems are not yet surfaced as playable event cards; cult favor, shrines, offerings, and active blessing/burden effects are integrated.
- Several divine effects are still design data without an implemented gameplay hook (for example injury risk, event luck, travel risk, and legacy effects).
- Family, marriage, children, adoption, succession, generational aging, and the 300+ year endless campaign are not implemented yet.
- The world simulation, rival ludus autonomy, deeper fighter personalities/relationships, expanded arena tactics, and historical era progression remain future work.
- No visual asset directory or icon assets were included in the supplied snapshot. The package configuration no longer points at a missing Windows icon.
- No automated test currently drives the complete UI through real mouse/keyboard input.


## Iteration 02 — Rare outsider recruits (2026-12-03)

### Design intent

Added a deliberately non-historical/alternate-fantasy encounter layer without replacing or polluting the ten standard Roman-era arena schools. These encounters are explicitly labeled as anachronistic in the game so players can enjoy the creative premise without mistaking it for a historical claim.

### Work completed

- Added two optional combat schools: Samurai and Norse Raider. They have distinct stat profiles, passive combat identities, signature technique resolution, visual sprite details, and three class-specific progression skills each.
- Added dedicated foreign weapons (a curved sword and a broad axe) and compatible equipment rules so the recruits participate in the existing market/loadout loop.
- Added a low-probability (3.5% per in-game day) wandering-caravan encounter. The offer persists until the player recruits the captive or declines the contract; it is not silently discarded on a save/load cycle.
- Added separate recruit/decline actions, distinct pricing (105–110 denarii), roster support, and a market card that clearly marks the encounter as fantasy/anachronistic.
- Kept the ordinary contract picker restricted to the ten standard schools, preventing empty recruit pools and preserving the base game’s Roman roster.
- Added deterministic encounter-roll tests and integration-contract tests.

### Verification

- `node --check game.js` passed.
- `node --check game-core.js` passed.
- `npm test`: 24 tests passed after the outsider skill-tree and equipment additions. The shared combat-bound tests also exercise the two new schools, and focused checks confirm their signature technique names, class-skill bonuses, and weapon compatibility.
- Full Electron/browser interaction remains unverified because the supplied environment does not have the declared desktop dependencies installed and the previous headless Chromium attempt did not complete.

### Design notes

The encounter chance is intentionally rare but not unique to the entire save: a later caravan can bring another outsider after the current offer is resolved. This allows these classes to appear in long endless campaigns without turning the regular recruit market into a fantasy roster. The next balancing pass should test their performance across all modes and review whether the foreign weapon offers appear too infrequently in the rotating smithy.

## Iteration 03 — Judgment, loyalty, and visual pass

- Added a dedicated Judgment view with five permanent decisions: reunite a gladiator with their family (55 denarii, recurring grain upkeep and modest villa labor income), grant freedom, pay a fair bonus, order torture, or order an execution.
- Added separate mercy/cruelty reputations and a judgment chronicle. These are not collapsed into a single good/evil meter.
- Fighters now persist loyalty, fear, family reunification, freedom, and execution status. Loyalty and fear modify combat-relevant attributes; released fighters leave the active roster but remain recorded, and executions are distinguished from arena deaths.
- Family households increase daily upkeep and contribute modest daily income, so compassion creates a continuing management obligation rather than a free bonus.
- Added an irreversible-action confirmation for execution and kept active arena participants protected from release/execution.
- Visual pass: improved layered backgrounds, panel depth, hover feedback, navigation states, and a dedicated Judgment presentation with distinct mercy/duty/cruelty treatments and responsive layouts.
- Save migration supplies defaults and bounds for the new fields.
- Automated coverage added for choice wiring, upkeep/economy, roster lifecycle, save compatibility, and loyalty/fear combat modifiers.

## Iteration 04 — Combat logic, class identity, and consequence ripple (2026-12-03)

### Combat and balance

- Fixed an autonomous combat stalemate: fighters now remember their previous move and cannot chain guard recovery indefinitely. The memory resets between bouts and is included in the deterministic combat harness.
- Added a seeded Monte Carlo harness with baseline, early-progression, and equipped profiles; it reports full-card clear rates, bouts won, remaining HP, and turn counts across all twelve schools and three modes.
- Rebalanced the Champion's Circuit recovery and veteran health, raised Beast Hunt threat and tuned its between-bout recovery, and retained partial armor value against beasts.
- Corrected class-rule mismatches: Murmillo defense and guard traits, Thraex strike bonus, Provocator guard recovery, Secutor pursuit timing/damage, and Secutor's previously unused maximum-health bonus.
- Tuned optional Samurai and Norse Raider stats/AI timing so they remain distinctive without the previous extreme imbalance.
- Reduced legacy weapon-training damage from +2 to +1 per level to curb early upgrade snowballing.
- Added a safe save migration for corrected class starting HP. Existing damage is not healed by the migration.

### Judgment and visual feedback

- Cruel actions now ripple to other active fighters. Confiscation, torture, and execution alter witnesses' loyalty and fear, creating household-level consequences rather than isolated target statistics.
- Judgment petitions display the selected gladiator's condition and family status alongside loyalty and fear.
- Added responsive styling for the expanded petition readout while preserving reduced-motion support.

### Verification

- `npm test`: 40 tests passed.
- JavaScript syntax checks passed for the game, core rules, mythology module, and balance harness.
- 1,000 deterministic runs per school/profile were completed for baseline, early progression, and equipped simulations. Full figures and caveats are recorded in `docs/COMBAT_BALANCE_AUDIT.md`.
- Electron and electron-builder remain declared but uninstalled in this workspace. The desktop app, installers, and browser-rendered UI have not been verified here.


## Iteration 05 — Arena scars and fighter career memory

- Added a persistent injury history to every fighter. Heavy blows are recorded with the campaign day and recovery consequence; the history is bounded to the latest 12 entries.
- Severe hits can leave one of five permanent scars (brow, knee, ribs, nerves/hand, or shield arm). Each scar has its own descriptive text and a small, relevant attribute penalty.
- Repeated scars affecting the same attribute do not stack their penalty. The roster surfaces scar names and exposes their descriptions on hover; scars persist in saves and are normalized for older saves.
- New recruits start without scars or injury history. Existing saves migrate without losing their current fighter data.
- Added deterministic core tests for scar chance, severity threshold, and non-stacking penalties.
- Verification: `npm test` passes 42/42. JavaScript syntax checks pass.
- Design note: this is intentionally a light first layer, not a full medical simulation. The next pass should connect injuries to medicus quality, rehabilitation, veteran mentoring, and personal career events without making every fighter progressively weaker.


## Iteration 06 — Barracks bonds and rivalries (2026-12-03)

### Social simulation

- Added persistent, reciprocal relationships between living gladiators. A barracks encounter can create a bond through shared instruction/respect or a clash during drills; the event is resolved from injected rolls so it is deterministic in tests.
- Relationship affinity moves in bounded increments and accumulates across repeated encounters. Strong positive bonds become friendships; strong negative bonds become rivalries. Each fighter stores up to eight active bonds, with event count and last interaction day.
- Friendships provide a small +1 discipline edge; rivalries impose -1 discipline. Multiple bonds do not stack the modifier, keeping social effects meaningful but bounded.
- Relationships are surfaced directly on roster cards, and bonds to fighters who have fallen, been freed, or otherwise left the active roster are removed from the active relationship list during daily simulation.
- Older saves receive an empty relationship list; recruits begin with no established bonds. Existing injury/scar histories remain intact.

### Verification

- Added deterministic tests for reciprocal bonds, friendship/rivalry discipline effects, inactive-partner cleanup, and repeated encounters reaching the rivalry threshold.
- `npm test`: 46/46 passed.
- JavaScript syntax checks passed. Browser/Electron interaction remains unverified because desktop dependencies are not installed in this environment.

### Design note

This is the first systemic layer of social life, not the final personality simulation. It deliberately avoids random daily chatter: only one possible encounter is evaluated per day, and relationship changes require repeated shared events. Future work should make arena pairings, shared victories, betrayals, mentoring, and moral decisions feed the same relationship model.

## Iteration 07 — Arena art direction and Windows desktop preparation (2026-12-03)

### Visual work

- Added an original, locally bundled vector amphitheatre backdrop (`assets/arena-colosseum.svg`) with layered stone tiers, arches, crowd silhouettes, dusk lighting, and sand-floor perspective. Rendered the SVG independently to verify that the asset is valid. This also fixes a previously dangling stylesheet reference to an arena asset that was absent from the source snapshot.
- Added a custom Blood & Laurel desktop emblem in PNG and multi-resolution ICO formats.
- Refined the visual hierarchy across the top bar, navigation, panels, cards, buttons, combatants, health meters, and arena scene; strengthened warm bronze lighting and shadow depth while retaining the existing Roman palette and SVG fighter silhouettes.
- Preserved responsive breakpoints and reduced-motion support. Added a local favicon and application description.

### Windows desktop packaging

- Added the previously missing `assets/**/*` directory to Electron Builder's packaged-file allowlist.
- Configured the custom Windows ICO for the executable, installer, and uninstaller.
- Added Windows AppUserModelId, application/window naming, desktop icon, fixed zoom, and load-failure logging in the Electron main process.
- Existing Windows targets remain x64 NSIS installer and portable executable. The project still builds from the same Electron entry point and retains sandboxing, context isolation, disabled Node integration, CSP, and external-navigation blocking.

### Verification status

- `npm test`: 50/50 passed, including four new desktop/asset/Windows-build contract tests. JavaScript syntax checks and independent SVG rendering passed. `npm ci` timed out twice in this environment; `npm run package:win` therefore could not start because `electron-builder` is not installed. The hosted Windows workflow and local batch builder are included but have not yet been run.
- This Linux environment cannot perform a true Windows-machine smoke test; any generated Windows installer must still be opened on the user's PC before claiming end-to-end Windows verification.
- Added `BUILD-WINDOWS.bat` for a one-step local Windows build (dependency install, tests, NSIS installer and portable EXE).
- Added a GitHub Actions Windows x64 workflow. Once this source is pushed to the repository, it can build both EXEs on a hosted Windows runner and attach them as a 30-day artifact, avoiding the need for a local Node/Electron toolchain just to produce the binaries.


## Phase 01 — Gladiator identity first slice (2026-12-04)

- Added deterministic, stable fighter profiles in the core rules module. Profiles store age, origin, social/legal background, prior experience, and recruitment day.
- Added nine bounded personality dimensions. Existing class attributes and legacy temperament labels provide small descriptive influences; personality does not grant direct combat-stat bonuses.
- Added two persistent motivations per gladiator from ten possible goals, with intensity, progress, status, priority, and start day.
- Integrated profile generation for starting fighters, standard recruits, and rare recruits. Legacy saves receive profiles during fighter normalization while valid saved profile data is retained.
- Added roster readouts for age, origin, primary motivation, and concise biography.
- Added deterministic generation, bounds, legacy normalization, malformed-data, and no-stat-inflation tests.
- Verification: `node --test tests/*.test.cjs` passes 61/61; `node --check game.js` and `node --check game-core.js` pass.
- Scope boundary: personality and motivation values are stored and displayed but do not yet influence training or combat. Event-driven evolution and behavior hooks are next; browser runtime and Windows packaging remain separately unverified.

- Added a 120-fighter same-school generation sample to verify that class-informed motivation pools still produce varied, deterministic individuals.

- Updated the roster card to surface the three strongest personality dimensions as a readable temperament summary.

- GitHub Actions on Ubuntu passed **62/62** tests on the imported checkout after the motivation-pool and roster temperament changes.


## Phase 01 — Personality gameplay integration (2026-12-04)

- Connected discipline and ambition to daily training effort with neutral legacy defaults and a strict ±10% ceiling; Doctore lesson XP remains additive.
- Connected courage/self-control, aggression/ambition, and patience/adaptability to autonomous guard, signature-technique, and feint preferences.
- Kept player-issued combat commands authoritative and avoided direct personality stat bonuses.
- Added regression tests for AI choice changes, missing personality defaults, and training effort bounds.
- GitHub Actions: **64/64 tests passed on Ubuntu and 64/64 on Windows** at commit bd268fbf91676f726462846010c370ef344be49f.
- Next: event-driven motivation progress and gradual personality evolution, followed by save/load fixtures and long-run simulations.


## Phase 01 — Motivation progression and gradual personality development (2026-12-04)

- Added event-driven motivation progress for arena outcomes, training, freedom, family reunification, rewards, care, and cruel judgments.
- Motivations progress only when a matching meaningful event occurs; completed goals remain recorded and are not randomly replaced.
- Added persistent development counters and gradual trait changes at accumulated milestones (14 training days, three victories, or three defeats).
- Added tests for motivation mapping, completion caps, development counter migration, and bounded personality evolution.
- Primary motivation progress is visible in the roster.
- GitHub Actions: **71/71 passed on Ubuntu and 71/71 on Windows** at commit 9d6011b7f0a0803f1d9353b995e147b806231326.
- Next: long-run save/load fixtures, historical background variety, and browser UI inspection before closing Phase 01.

- Added a 500-day development stress test verifying bounded personality, completed motivation state, and profile normalization round-trip.
- GitHub Actions: **72/72 passed on Ubuntu and 72/72 on Windows** at commit ca7b6d48e5709b883f0d2be17a1f734c955c61af.


## Phase 02 — Relationship audit and first personality hook (2026-12-04)

- Audited the existing reciprocal bond system: stable partner IDs, bounded affinity, acquaintance/friend/rival classification, last interaction day, event count, inactive-partner cleanup, and an eight-bond cap.
- Confirmed existing friendship/rivalry already influences discipline by +1/-1 at the relevant affinity thresholds; loyalty and fear remain separate household-wide relationships.
- Connected average sociability and self-control to the chance that a barracks encounter becomes respect or conflict, clamped to a bounded 58–86% positive range. The existing affinity scale, event frequency, and persistence rules remain unchanged.
- Added a deterministic regression test for high- and low-sociability pairs.
- GitHub Actions passed **75/75 tests on Ubuntu and 75/75 on Windows** at commit 836ee2931fbe12c3e77855d1afc368da6367f0c5.
- Next: extend the same bond record with trust, respect, resentment, admiration, and obligation without duplicating affinity-based rivalry, loyalty, or fear.


## P1 — Core ludus loop audit (2026-12-04)

- Audited recruitment, daily training, equipment, arena entry, autonomous/manual combat, bout rewards, recovery, injuries/scars, judgment, and household management.
- Confirmed bout victories feed denarii, renown, fighter/lanista XP, and between-bout recovery; incoming blows feed injury days and permanent scars; fallen gladiators affect household morale and renown.
- Fixed the fallen-fighter career record so victories earned earlier in the same run are preserved alongside the death.
- Core loop audit and combat consequence wiring are checked off; usability/feedback improvements to the management screens remain open.

## Phase 02 — Persistent relationship dimensions and mentorship (2026-12-04)

- Extended existing reciprocal bonds with bounded trust, respect, resentment, admiration, and obligation; rivalry remains affinity/kind, and loyalty/fear remain separate household relationships.
- Added a data-driven event vocabulary and reciprocal event application with six-entry provenance history. Legacy bond normalization derives safe neutral values while preserving identity and affinity.
- Weekly Doctore instruction now creates a mentorship event between teacher and student, recording gradual trust, respect, admiration, and obligation. Roster cards expose trust and respect.
- Added deterministic tests for legacy migration, reciprocal event outcomes, malformed history, household-stat isolation, and the training-loop hook.
- Latest commit at time of writing: 3ecb20f6051d5e28b38bbde29287a9741d5f0a1d. Ubuntu/Windows CI has been triggered; its outcome is pending.
- Remaining Phase 02 work: connect arena/judgment event sources, contextual morale/combat effects, richer history UI, and long-run/save-load stress coverage.

- Follow-up: trusted, respected active bonds now provide +4% daily training effort; severe distrust/resentment applies -4%. Legacy/inactive-partner ties remain neutral. Added deterministic tests and wired the modifier into the daily training loop.


## Phase 02 — Contextual relationship effects (2026-12-04)

- Added bounded relationship dimensions and compact event history to existing reciprocal bonds; old saves preserve partner IDs, affinity, and friend/rival classification while receiving safe defaults.
- Connected weekly Doctore mentorship to trust, respect, admiration, and obligation; roster cards now show trust and respect.
- Added a small training-effort effect for active bonds: +4% for strong trust/respect and -4% for severe distrust/resentment. Legacy or inactive-partner bonds remain neutral.
- Added deterministic tests for migration, reciprocity, bounded event history, household loyalty/fear isolation, mentorship, and contextual training.
- GitHub Actions: **82/82 tests passed on Ubuntu and 82/82 on Windows** at the current implementation revision.
- Remaining: expand bond-driven morale and combat effects beyond the first shared-victory/partner-death/team-coordination hooks; add a richer personal relationship-history UI; run long-term reciprocal-bond and real save/load stress tests.


## Arena format foundation and relationship consequences (2026-12-04)

- Respect and resentment now affect discipline in addition to affinity-based friendship/rivalry.
- When a gladiator falls, surviving bonded partners receive a reciprocal partner-death relationship event; earlier arena victories remain in the fallen fighter's career record.
- Added data-driven arena formats for 1v1, 2v2, 3v3, 5v5, and 3v1 champion hunts, plus a team validator that rejects invalid sizes, duplicates, dead/wounded/fallen/freed/executed fighters, and optionally the assigned Doctore.
- The arena format definitions are a foundation only; team combat is not yet integrated into the live arena loop.
- GitHub Actions passed **91/91 tests on Ubuntu and 91/91 on Windows**. Windows installer/portable packaging is running at run 47260608733.


## Expanded arena catalogue and visible ludus construction (2026-12-04)

- Expanded the data-driven arena catalogue to every side pairing from 1v1 through 5v5, including asymmetric matchups such as 5v4, 4v5, 2v3, 3v2, 4v1, and 1v4.
- Added bounded custom match definitions up to 8 combatants per side, including explicit single-opponent boss cards.
- Strengthened team roster validation: exact team sizes, unique participants, living/healthy fighters only, and exclusion of the assigned Doctore.
- Added four functional estate facilities: Thermae (+2 daily recovery HP per level), expanded barracks (+2 roster capacity per level), communal kitchen (+2 food portions per day per level), and stables (arena entry fee reduced by 1 denarius per level, minimum 2).
- Added legacy-save defaults and normalization for new facility levels.
- The Estate screen now displays all facilities as illustrated building cards with current levels, effects, and direct expansion actions; the management screen also shows building artwork and effect summaries.
- GitHub Actions: **95/95 tests passed on Ubuntu and 95/95 on Windows** at commit `a65484398bfdcce006785b3466caa77885edabed`. Windows packaging for that exact revision is still running at workflow run 47261058197.
- Important remaining gap: the live arena still uses the original 1v1 resolver. Team lineup UI, simultaneous team rounds, target selection, allied/enemy AI, boss phases, per-fighter consequences, and team save/load are not yet implemented. The expanded format catalogue is not being presented as playable combat.
- Visual validation note: source-level UI and responsive CSS changes are committed; no manual in-game screenshot/browser visual QA has been performed in this pass.

- Follow-up engine foundation: added a pure team-round resolver for multiple individual fighters and opponents, including explicit target selection, autonomous actions, guarding, signature techniques, retaliation, per-fighter damage records, win/loss outcomes, and a small trust-based partner coordination bonus. Tests for these new paths are running in CI; this resolver is not yet wired into the live arena UI/state machine.

- Verification update: the team-round resolver passed **98/98 tests on Ubuntu and 98/98 on Windows** at commit `6de808c044a66a0b5584050de73d548aeff4a9a7`. The follow-up boundary assertions for facility caps also passed **98/98 on Ubuntu and 98/98 on Windows** at commit `839363150739381399404e6b0a8be049d6d18b33`.


## Unarmed discipline integration (2026-12-04)

- Empty-hand attacks now scale with learned unarmed proficiency: each 20 points grants +1 damage, up to +5 at mastery.
- Team combat now records unarmed practice whenever a fighter attacks without a primary or secondary weapon, rather than limiting proficiency growth to the Pugilist class.
- Added regression coverage for proficiency-based damage and live practice gain.
- This is a foundation for a fuller grappling, clinch, counter, and disarm move set; those mechanics are not yet implemented.


## Weapon mastery now affects attack output (2026-12-04)

- Sword, spear, bow, crossbow and unarmed proficiency now grant +1 attack damage per 20 mastery, up to +5 at 100.
- Valid paired-weapon specialists (Dimachaerus and Samurai) gain +1 additional damage per 25 dual-wield mastery when their offhand weapon is validly equipped.
- Classified the trident, hasta and venabulum as spear weapons so their attacks train and benefit from spear mastery.
- Added regression tests for all five weapon disciplines and paired-weapon mastery.
- This does not yet implement ranged ammunition, distance bands, reload turns, or projectile-specific effects; those remain separate combat-system work.


## Ten-rank combat mastery (2026-12-04)

- Combat proficiency remains saved on a 0–100 scale for backward compatibility, now displayed conceptually as ten mastery ranks (one rank per ten points).
- Matching weapon mastery adds up to +10 direct attack damage at rank 10; dual-wield mastery likewise reaches +10 for eligible paired-weapon specialists.
- Learned class-skill effects scale with the fighter's matching weapon mastery, up to +100% at full mastery, so attributes, learned techniques and practiced weapon discipline all contribute.
- Existing saves migrate without data loss; legacy proficiency values retain their meaning.


## Arena weapon recovery and special team cards (2026-12-04)

- Team bouts now support weapons thrown from the crowd; these enter the battlefield as recoverable loot.
- Primary and secondary weapons carried by fallen opponents and allied gladiators are dropped into the arena. Fighters can spend an action to pick up a compatible weapon, and the recovered loadout persists on the gladiator.
- Added the Chain Gang card: paired fighters are physically linked, so damage can pull their partner into the impact.
- Added Chariot Clash: mounted teams gain a charge bonus on every third round.
- The new cards use the existing team combat resolver and save the arena's loose-weapon state between rounds. Existing cards retain their normal rules.
- Automated regression coverage added for weapon drops, pickup, linked damage and chariot charges. Visual/browser QA remains pending.


## Combat-system corrections (2026-12-04)

- Signature-technique skill bonuses now apply once per technique; mastery scaling no longer duplicates the learned technique-damage bonus.
- Chariot charges now trigger on rounds 3, 6, 9, and so on, matching the stated cadence.
- Fallen fighters drop both equipped weapon slots, allowing secondary weapons to be recovered as well as primary arms.
- Regression tests cover the single-application mastery bonus, offhand weapon drops, and third-round chariot charge timing.


## Chain tactics and chariot cadence validation (2026-12-04)

- Corrected both player-side and opponent-side chariot charge triggers to the same third-round cadence (rounds 3, 6, 9...). The earlier implementation had inconsistent conditions in the combat log and incoming impact path.
- Added a cooldown regression assertion proving that round 2 does not trigger a charge, and coverage for both teams' charge messages.
- Chain Gang pairs now gain +2 damage when both linked allies attack the same opponent in sequence during a round; the combat log calls out the coordinated strike. The existing chain-spill danger remains active.
- Added regression coverage for coordinated pair attacks. Automated CI is running for this revision; results are not yet confirmed.


## Tactical linked-chain control (2026-12-04)

- Added a manual **Yank Chain** order to the Chain Gang team card.
- The action spends the gladiator's turn to pull a linked enemy pair off balance; the next allied strike against either exposed opponent gains +2 damage.
- The opening is consumed by the first follow-up hit, so players must coordinate order and target selection rather than receiving a passive damage bonus.
- The order is only accepted for the chained arena variant; ordinary bouts retain their existing action set.
- Added a regression test for setup, exposure, and follow-up damage. Game CI passed on the test commit; the final guard-only commit is queued for CI.


## Chariot driving and collision simulation (2026-12-04)

- Replaced the old passive third-round damage modifier with persistent chariot state for both sides: frame integrity, horse stamina, handling, speed, overturn status, disabled status, and a designated driver.
- The player driver can steer to improve handling, charge to build speed and collide with the opposing cart, brake to reduce speed and recover stamina, or right an overturned chariot.
- The opposing driver makes simple tactical decisions: charges on the third-round cadence when able, steers when handling is poor, and otherwise conserves momentum and stamina.
- Collisions damage vehicle integrity and the opposing driver; high-speed, low-control impacts can overturn a cart and throw its driver. Overturn and collision damage enters the existing combat damage/injury pipeline.
- Vehicle condition is shown during Chariot Clash. A disabled cart no longer charges; combat continues on foot.
- This is the first simulation layer, not the final chariot feature: dedicated horse attributes, crew roles, terrain, reins/formation animations, and richer collision physics remain future work.
- Added regression coverage for driver commands, momentum, stamina, collisions, driver damage, and overturn recovery.

- Follow-up validation: Game CI passed on both Ubuntu and Windows runners (128 tests). A correction to the chariot impact attribution test is included in the subsequent validation run; Windows packaging will be rechecked after that run.
- The opposing cart now reassigns its driver identity between campaign bouts while preserving vehicle wear and horse fatigue. An exhausted team cannot force a charge; the failed order is reported and the horses recover slightly.

## Individual horse teams (2026-12-04)

- Chariot state now generates a deterministic two-horse team for each side. Each horse has endurance, speed, strength, and temperament; the pair also has a bond score.
- The team's averaged traits affect acceleration, stamina cost, impact force, handling loss, and overturn risk. The profile is stored in the persistent chariot state, so it remains stable through campaign bouts and save/load.
- The combat UI now exposes each horse's traits and the team's bond, making the chariot's strengths and weaknesses legible rather than hiding them in modifiers.
- Regression coverage checks deterministic generation and valid trait ranges.

## Crew roles and arena track conditions (2026-12-04)

- Chariot pairs now identify a driver and a support crew member. The support role is derived from the crew member's equipment and class: archer, shield-guard, or spotter.
- Shield-guards improve steering control and reduce overturn risk; spotters provide a smaller safety assist; archers add pressure during a collision run.
- Each chariot event receives a deterministic track surface: packed, deep, rutted, or damp sand. Grip, firmness, and ruts modify acceleration, stamina cost, impact, handling, and overturn risk.
- Track and crew details are shown in the combat HUD. The surface and horse team remain part of the saved chariot state across bouts.
- Tests cover stable track generation and crew assignment.


## Ranged combat foundation (2026-12-04)

- Added finite ammunition to bows and crossbows. Bows begin with six arrows and can fire each round; crossbows begin with four bolts, hit harder, and require a separate reload action after each shot.
- Ammunition and crossbow loaded state persist on the gladiator between team-combat rounds and are normalized when loading a save.
- Added four readable range bands: close, engaged, long, and extreme. Bows can fire from close through long range; crossbows can fire from close through extreme range, with a stronger hit and slower reload. Bow damage gains a modest perception-based precision bonus; heavy crossbow bolts ignore two points of armor.
- Melee fighters must advance before striking at distance. Fighters can retreat to create a ranged opening; opponents close distance when they can.
- The team arena HUD exposes ammunition, range, fire/reload, advance, and retreat orders.
- Added regression coverage for ammunition persistence, crossbow cadence, range limits, melee approach, retreat windows, and save migration.


## Visual identity integration (2026-12-04)

- The ZIP's local Colosseum SVG artwork was already present in the active repository; wired it into the estate hero and arena scene without replacing the current interface.
- Added `game-sprites.js`, a deterministic pixel-art renderer adapted to the active codebase. Fighter appearance is seeded by identity and fighting school, so portraits remain stable between renders.
- Added distinct school palettes and equipment silhouettes, including bow and crossbow profiles for Sagittarius and Ballistarius.
- Integrated sprites into the roster, single-fight scenes, and team-combatant cards. Existing SVG fighter art remains as a fallback if the renderer is unavailable.
- Added school-colored portrait plates, restrained idle motion, arena dust/lighting treatment, and responsive combat-card art.
- Added the renderer to Electron's packaged file list and regression checks for script order, ranged-school sprite kits, and local arena art.
- The ZIP's font binaries and original full-resolution sprite module have not been copied byte-for-byte yet; this pass is a compatible port of the visual direction, not a wholesale replacement of the live game files.


## Ludus courtyard visual pass (2026-12-04)

- Added a bird's-eye estate composition above the existing facility upgrade cards. The map lays out the eight service buildings around a central palaestra and reads live facility levels from the current save.
- Built the map from responsive CSS and semantic game markup so it does not add image dependencies or alter save data.
- Added distinct architectural silhouettes for the granary, kitchen, baths, armory, medicus, barracks, Doctore quarters, and stables; the kitchen hearth has a restrained glow and two training silhouettes animate in the yard.
- Kept the original facility cards and their purchase actions intact beneath the map. The spatial view is an additional layer of place-making, not a replacement for management controls.
- Added regression coverage for all facility definitions, dynamic levels, responsive map styling, and ambient courtyard motion.

## Art-direction clarification (2026-12-04)

- Corrected the visual target: Blood & Laurel should use modern, detailed pixel art, not a deliberately retro 16-bit console treatment.
- Keep crisp pixel clusters and readable silhouettes while allowing richer material texture, nuanced color ramps, layered environments, atmospheric lighting, particles, and expressive animation.
- The overly rigid square-edge/checkerboard styling experiment was not adopted as the new baseline.
- Future visual work will prioritize consistent character-to-environment scale, a readable play plane, rich but controlled environmental detail, and lighting that adds depth without obscuring the pixel work.


## Campaign direction — founding inheritance, rival lanistae, and multi-city estates (2026-12-04)
- Recorded the intended opening: the player names the protagonist, inherits a modest legacy, and chooses to buy a neglected ludus rather than begin as an established magnate.
- Defined rival lanistae as persistent characters who own progressing houses, remember the player's actions, visit the estate, negotiate, compete, ally, feud, and can rise or fall independently.
- Added the future house-to-house diplomacy and intrigue layer: contracts, loans, transfers, sponsorship, alliances, debts, espionage, blackmail, bribery, sabotage, duels, and fictional assassination attempts, all with evidence, discovery, retaliation, and legal/political consequences.
- Added a multi-city property portfolio spanning ludus compounds, villas, workshops, stables, warehouses, trading businesses, and agricultural estates. Cities must have distinct markets, laws/customs, arena prestige, travel costs, patrons, and rival houses.
- Defined weekly campaign cadence as seven internal daily simulation steps followed by a meaningful weekly report, instead of asking the player to advance one day at a time.
- Updated the visual pillar wording to modern pixel art; the former roadmap wording that said 16-bit was inconsistent with the requested art direction.
- Design specification: `docs/DESIGN-RIVAL-HOUSES-AND-ESTATES.md`.


## Weekly campaign cadence and four-season calendar — 2026-12-04
- Replaced the player-facing day advance with a **Close the Week** action. One turn simulates seven in-world days internally, preserving daily training, recovery, injuries, morale, upkeep, market refresh, social bonds and visitor scheduling.
- The weekly report totals recovery and training XP; the chronicle retains individual day-level events and timestamps.
- Added a 52-week campaign year: 13 weeks each for spring, summer, autumn and winter. Seasonal transitions align exactly with weekly turns; one campaign year is 364 simulated days.
- Weather is deterministic per week and season. Current season and weather are exposed on the app shell for future environmental presentation.
- Extended visitor windows so an audience remains available for a complete player-facing week; old saves receive a safe minimum window.
- Added tests for weekly boundaries, season alignment, year rollover, deterministic weather, weekly advancement, seven-day simulation and visitor expiry.


## Weekly chronicle refinement — 2026-12-04
- Removed repetitive end-of-day diary entries from each weekly turn. The chronicle keeps meaningful events and one weekly closing entry, so routine messages do not overwhelm its short history.
- Updated the social-visitor regression test for the longer audience window required by weekly player turns.


## 2026-12-04 — Equipment has a visible identity
- Replaced the 84×88 placeholder-like sprite renderer with a 128×160 modern pixel-art renderer and a layered character construction.
- Every actual equipment ID now resolves to a unique visual profile: weapon types and silhouettes, off-hand sidearms, galea versus padded cap, scale cuirass versus linen protection, bronze pauldron versus padded mantle, leather versus reinforced pteruges, greaves versus wraps, and scutum versus parmula.
- Rare and uncommon equipment use different metal trims and inlays. Weapon and armour upgrade ranks now add visible workmanship details.
- Preserved identity-seeded skin/hair variation and school-based silhouettes; wounded and rival states remain supported.
- Roster loadout slots now expose rarity and explicitly identify that equipped items are visible on the fighter.
- Rebalanced the interface from a near-monochrome brown wash toward cool stone, navy/slate panels, richer school colours, and visible rarity accents.
- Added a local courtyard illustration background for the estate and hero presentation.
- Added regression tests for exact item-to-appearance mapping and visual equipment variants.


## 2026-12-04 — Expanded armory and item previews
- Expanded the equipment catalogue from 28 to 55 entries with 27 new weapons, helmets, torso pieces, arm guards, hip armour, greaves and shields.
- Added meaningful stat trade-offs: short/composite bows favour mobility, the yew war bow and windlass arbalest favour power, reinforced linen trades some protection for agility, mail and muscle cuirasses provide heavier coverage, and the new shields split between speed and defence.
- Each new equipment ID maps to a dedicated visual identity. The renderer draws visibly different silhouettes/material treatments for the new weapon, helmet, cuirass, shoulder, waist, leg and shield variants.
- Added a live gladiator loadout preview to each smithy offer so the player can inspect the candidate item on the selected fighter before buying.
- Rotating regional market stock now has the larger armory pool to draw from.
- Updated the CI regression expectations for the modern bow/crossbow renderer, and added catalogue-to-visual mapping, compatibility, stat and market-preview tests.


## P8 — Autonomous combat diagnostics (2026-12-04)

- Began the investigation into extreme school win-rate spreads in House Trial, Champion's Circuit, and Beast Hunt before making further raw-stat balance changes.
- Expanded the deterministic audit to report move selection, signature-technique frequency, effective damage by action, guard mitigation, applied healing sources, enemy evasions/weather slips, weakening, bout-stage attrition, deaths, and 100-turn unresolved bouts.
- Added a schema-level deterministic regression test and a dedicated GitHub Actions workflow that runs 2,000 seeded baseline and early-progression simulations and archives text/JSON artifacts.
- The new workflow output is the source of truth for P8; earlier clear-rate tables remain explicitly marked as historical until refreshed from the imported repository.


## P8 audit profile correction (2026-12-04)

- The first P8 instrumented artifact used an unarmed fixture. Code review found this did not match new recruits, which receive a class-specific starting weapon via the game's `baseGear` helper; it also left Sagittarius bow-damage and Ballistarius crossbow-damage skill bonuses inactive.
- Corrected the audit to use each school's actual starting weapon, without armor items or upgrades, for the authoritative baseline and early-progression reports. The unarmed profile remains selectable for controlled intrinsic comparisons.
- Reduced CI audit duplication: each 2,000-seed profile now runs once and its JSON telemetry artifact is archived.
- Single-fighter arena modes still use the strike/feint/guard/technique action path. Team combat's ranged range-band and finite-ammunition model is separate and is not claimed as covered by the single-fighter audit.


## P8 — corrected starter-weapon results (2026-12-04)

- Completed the authoritative P8 baseline and level-2 early-progression audit at 2,000 deterministic seeds per school, using each school's actual base-game starting weapon and no armor items or upgrades.
- House Trial cleared at 100% for all 15 schools. Champion's Circuit ranged from 18.6% (Sagittarius) to 100% (multiple schools) at level 1; Beast Hunt ranged from 14.4% (Murmillo) to 100% (multiple schools).
- The first P8 artifact used an unarmed fixture and is not the authoritative balance baseline. The harness now uses the same starting-weapon selection as the game's new-recruit `baseGear` helper. The unarmed switch remains available for controlled comparison.
- Murmillo's Beast Hunt failure is concentrated in the third beast: both level 1 and level 2 clear only 14.4%. Its level-2 +1 defense skill does not cross the beast effective-defense floor breakpoint (floor(5 × 0.65) and floor(6 × 0.65) both equal 3).
- Sagittarius remains the main Circuit outlier (18.6% level 1; 49.5% level 2). The single-fighter arena action path does not use the team-round range-band/ammunition logic; its default bow is present, but solo bouts remain a strike/feint/guard/technique duel.
- Ballistarius reaches 99.9–100% in the two later modes with its default crossbow. The solo path applies its weapon damage without the team-round ranged reload/range model, so this is a strong candidate for a mode/engine integration issue rather than proof that raw stats are correct.
- No fighter stats or arena enemy values were changed as part of P8. Follow-up balancing should wait until the single-combat ranged path and beast damage/recovery breakpoint have been addressed or explicitly accepted as design constraints.


## P8 telemetry transparency (2026-12-04)

- Added the eligible class-skill IDs to the JSON report and a regression test verifying Sagittarius' `sagittarius-quick-nock` is paired with its bow and Ballistarius' `ballistarius-heavy-bolt` with its crossbow at level 2.
- This makes the standardized loadout/skill pairing explicit in each artifact, instead of asking reviewers to infer it from the profile or source.


## Visual atmosphere pass 02 — 2026-12-04

- Added a restrained material/depth pass to the shell, navigation, panels, hero, roster cards, portraits and combat presentation.
- Added a warmer arena light wash and subtle sand-floor texture while preserving the existing regional stage renderer, animated crowd and combat choreography.
- Improved hover/press feedback, visible keyboard focus and reduced-motion handling.
- Kept the pass presentation-only: no combat, economy, save schema or simulation rules were changed.
- Added CSS regression checks for arena preservation, focus visibility and reduced-motion support.
- Browser/Electron visual verification remains outstanding; the changes are isolated on feat/visual-atmosphere-pass-02 pending CI and review.


## Team arena visual pass — 2026-12-04

- Added a spatial arena floor to multi-gladiator bouts, including perspective lines, a warmer sand plane and a low-contrast crowd/environment layer.
- Separated the visual treatment of the ludus and opposing line while preserving the actual fighter sprites, class equipment, hit/evade/strike states and command controls.
- Enlarged team fighter portrait stages and gave allied/opposing groups distinct material lighting, health bars and action-control feedback.
- Added regression checks for layer order, team identity, responsive layout and reduced-motion behavior.
- This remains a presentation-only pass; team combat resolution, target selection and AI behavior are unchanged.


## Living courtyard atmosphere pass 03 — 2026-12-04

- Gave the eight ludus facilities more individual roof materials and architectural silhouettes, while preserving the existing facility level and upgrade UI.
- Added a stone water trough and a visible weapon rack to the central training yard, positioned beneath the live fighter sprites so the play space stays readable.
- Improved contact shadows under the active courtyard fighters to give the existing routine-specific poses more grounding.
- Extended the estate's existing seasonal palette to the compound walls and added distinct visual treatments for mud, wind, heat, and frost; the established rain and snow overlays remain intact.
- Added regression coverage for the new props, roof differentiation, weather families, reduced-motion behavior, and the existing daily routine sprites.
- Presentation-only change: no combat, campaign, economy, progression, or save-state rules were altered. Browser/Electron visual verification remains a separate manual QA item.


## Combat arena atmosphere pass — 2026-12-04

- Added a scene atmosphere layer to solo bouts: regional light shafts, a perspective ground glaze, airborne dust, and short sand-grit bursts synchronized to the existing strike, technique, feint, guard, evade, and fall animation classes.
- Added extra impact shards for ordinary, critical, blocked, and evaded hits; existing damage values, hit timing, and combat resolution remain untouched.
- Added the same light/ground/dust language to team battles. The environment reacts to the existing striking, hit, and evading combatant classes, while cards remain above the environmental overlays.
- Added regional lighting direction for Capua, Carthage, and Alexandria; chariot and chained variants receive distinct ground/trail treatments.
- Preserved pointer transparency, responsive sizing, and reduced-motion fallbacks. The implementation adds presentation markup and CSS only; no simulation state, save schema, or combat resolver was changed.
- Added regression coverage for solo/team atmosphere markup, action-driven visual selectors, critical/block/evade impact variants, regional treatments, and reduced motion.
- Browser/Electron visual timing inspection remains outstanding.


## Continuous combat integration hardening — 2026-12-04

- Corrected the team command validator so the visible **ADVANCE** and **RETREAT** intents are accepted by the team handler and remain usable in the specialist round resolver.
- Added a deterministic core regression asserting that a valid manually selected team target is honored rather than replaced by autonomous retargeting.
- Fixed Grand Crucible save restoration: the format's nine opponents (eight house fighters plus the Titan) are retained instead of truncating the roster to eight and discarding the active run.
- Normalized saved team orders against known combat intents and active fighter/enemy IDs. Preserve chain-yank and chariot steering/charge/brake/righting commands, and restore the specialist resolver from the saved combat format.
- Added the fatal solo-fall career summary and defeat progression event. A voluntary early withdrawal no longer increments defeat progression when the run is intentionally closed without recording a loss.
- Chained and chariot team cards display live fighter stamina/pace/balance from the continuous engine; chariot horse stamina, handling, speed and cart integrity remain separate vehicle telemetry.
- Added integration checks for save restoration, specialist resolver routing, command validation, target persistence, fatal career records, and honest tempo presentation. GitHub Actions was triggered for the updated PR head; final results are pending.


## Chained pairs enter continuous combat — 2026-12-04

- Migrated chained team encounters from the alternating round resolver to the same short-frame initiative clock used by ordinary team bouts. Chariot driver actions were subsequently migrated to the same clock in the dedicated vehicle pass below.
- Preserved each linked pair as a persistent relationship across frames. A chain-yank is now a timed setup action that disrupts both linked opponents' balance and recovery; the next allied strike against either member consumes the opening for +2 damage.
- Preserved partner coordination: when one fighter attacks a target, their linked partner can follow against that same target for a +2 synchronized-strike bonus within the coordination window.
- Preserved the chain's spill effect in continuous time: a successful melee impact also transfers 20% of its damage to the target's living partner, with its own damage, balance, pressure, fall and career consequences.
- Stored chain exposure, partner target memory and the continuous simulation clock in the run's combat tempo state so the mechanic survives arbitrary frame boundaries and save/load.
- Replaced the chained encounter's manual "resolve maneuver" step with persistent live orders and exposed live stamina/pace/balance indicators. Chariot encounters later received the same persistent command flow and independent driver initiative.
- Added reduced-motion-safe battlefield reactions for chain-yanked and chain-dragged combatants, plus deterministic tests for pair exposure, setup actions, linked damage spill and coordinated follow-up attacks.
- The chariot-specific follow-up was completed in the subsequent continuous vehicle pass: driver initiative, handling, horse stamina, track grip/ruts, collision damage, overturn risk, crew roles and righting/recovery maneuvers now run on the live clock.


## Chariot drivers enter continuous combat — 2026-12-04

- Migrated chariot team encounters from the alternating round resolver to the shared short-frame initiative clock. Each driver accumulates their own readiness and issues steer, charge, brake or right-chariot maneuvers while every other combatant continues to act.
- Preserved vehicle-specific state across frames: cart integrity, horse stamina and team traits, handling, speed, track grip/firmness/ruts, crew support role, overturned/disabled state and driver identity.
- Preserved the original charge calculations and consequences: horse-stat and terrain-dependent acceleration/stamina cost, handling loss, vehicle collision damage, driver impact damage, overturn risk, crew safety modifiers and the 4 HP cost of righting a cart.
- Added passive cart coasting, horse stamina recovery and handling recovery between driver actions. A driver can continue fighting on foot if their cart is disabled; a fallen driver is replaced by a living crew member.
- Connected chariot state through the application frame call and saveable run state. The arena now shows live fighter tempo beside separate horse/cart telemetry, and exposes only valid driver maneuvers for the current vehicle state.
- Added distinct, reduced-motion-safe reactions for chariot driving, collision and overturn events. Added deterministic tests for continuous charging/collision consequences and righting an overturned cart.
- Both chained and chariot team formats now use persistent commands on the continuous combat clock; the old round resolver remains available for compatibility but is no longer the active team-combat path for those formats.
- CI is triggered for the updated PR head. Automated results and browser/Electron visual QA remain unverified at this log entry.


## Chariot save continuity and driver succession — 2026-12-04

- Hardened save restoration for active chariot encounters. Missing vehicle state is rebuilt deterministically from the saved lineups; saved cart, horse, crew and track values are bounded and normalized.
- Restored driver and support identities only when they belong to the active lineup. Invalid or missing drivers are replaced with a valid formation member; invalid track IDs fall back to the deterministic venue track.
- Added deterministic regression coverage for a fallen driver's crew member taking the reins, spent horses refusing a charge and recovering stamina, chariot-state reconstruction during save restoration, and vehicle wear/horse fatigue/track identity persisting across consecutive frames.
- Removed phantom spotter/shield support bonuses when no living support fighter remains; save restoration now keeps `supportRole` null when the support seat is empty.
- Chained and chariot team battles now both run through persistent continuous-time commands. The specialist round resolver remains only as a compatibility path; automated CI and manual browser/Electron verification are still pending.


## Estate development and household legacy design — 2026-12-04

- Added a broad estate-development design for three distinct layers: the working ludus, the lanista's private/social villa, and the productive grounds. The catalogue covers martial training, care, housing, craft, animals, logistics, administration, security, commerce, residence, culture and land production.
- Defined optional specialization identities and trade-offs around land, construction, materials, staff, wages, upkeep, seasonality and construction time. Existing facility IDs and their current effects must remain compatible during implementation.
- Kept the public arena separate from the estate map: the ludus/villa view focuses on the enclosed compound, villa, grounds and only the structures actually built.
- Added family and legacy design: household/foster bonds versus formal adoption, the gladiator's wishes and status, adoptive succession and family history, differentiated rewards and champion honors, and an optional Hall of Champions.
- The Hall of Champions is designed to commemorate both living and fallen champions through individually commissioned statues, busts, plaques and inscriptions tied to actual career records. Its footprint and every monument should appear physically in the estate only after construction/commissioning.
- Added corresponding design and implementation tasks to the roadmap. This is a design milestone; these new estate, adoption, reward and memorial systems are not yet implemented in gameplay.

## Persistent opponent learning — 2026-12-04

- Integrated with the current continuous-combat learning layer rather than replacing it. AI-controlled fighters already maintain bounded per-opponent move histories and repeated-action streaks inside the persistent combat tempo state.
- Completed observation coverage for defensive and non-attack actions as well as attacks: guard, advance, retreat, chain-yank, reload, shoot, disarm and chariot maneuvers are now recorded for opposing fighters.
- The existing adaptive selector uses tactical awareness, intelligence and adaptability to answer repeated guard, strike, feint and technique patterns. It does not grant hidden attribute bonuses.
- Added deterministic regression cases for a rival learning repeated strikes and guarding on a later initiative, and for a rival learning repeated guards and answering with a technique.
- GitHub Actions was triggered for the updated pull-request head. These tests remain queued/in progress until the workflow reports a result; no pass is claimed here.


## 350-node school specialization expansion — 2026-12-04

- Expanded the original 80-node baseline into exactly 350 unique nodes across all 16 fighting schools, preserving all existing skill IDs and schoolPath compatibility.
- Each school retains its shared level-2 foundation and two mutually exclusive paths. Both paths now continue through level 22; seven schools have level-24 capstones on both branches so neither path is disadvantaged within its own school.
- Added a rising reward curve to every deep tier: attribute gains rise from +1 to +4 and combat-package scaling rises from 1.0× to 2.4×. Later tiers also add more complementary effects rather than overwriting earlier package values.
- Deep packages include initiative tempo, stamina efficiency and recovery, technique efficiency, parry, riposte, evasion, balance damage, pressure, guard penetration, reach, critical chance and impact, as well as school/weapon-specific outputs.
- Connected the effect channels to continuous combat: initiative accumulation, stamina recovery and attack costs, signature costs, melee reach, evasion, parry odds, riposte damage, balance/pressure impact, guard reduction, and critical outcomes. Autonomous AI uses doctrine effects when choosing defensive and signature actions.
- Added a distinct school-riposte event, damage attribution, combatant reaction class, and reduced-motion-safe animation.
- Updated the skill-tree UI to report learned-node progress against the complete catalogue and group nodes by specialization path.
- Added tests for all 350 unique IDs, both-path symmetry within a school, prerequisite chains, legacy path inference, supported effect keys, monotonically stronger deep rewards, live school ripostes, and initiative changes. GitHub Actions still needs to confirm these tests; no CI pass is claimed until the latest head reports green.
