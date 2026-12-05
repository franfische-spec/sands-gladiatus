# Changelog

## 2026-12-05 — Unified 32×40 pixel combat renderer
- Replaced the active five-school atlas shortcut and six-frame fractional-angle fallback with a shared 32×40 hand-authored raster compositor.
- Added 24 integer-offset pose compositions, organized into three-frame clips for idle, attack, feint, technique, guard, hit, dodge and fall.
- Layered school-specific helmets, chest armor, shields and weapon silhouettes for all ten gladiator schools; added dedicated segmented, scale, leather, padded, manica and arm-guard protection maps, with greave coverage tuned by school. Equipment slots override the matching visual layer.
- Routed solo and team combat, sparring previews, roster sprites and the 1,500-entry archive through the same renderer.
- Added regression tests for discrete pixel dimensions, integer-only pose offsets, 1×1 raster painting, school differentiation, equipment overrides and packaged desktop integration.
- Browser/Electron visual inspection remains pending; automated source tests cannot replace checking the rendered silhouettes and timing.


## Unreleased

### P6 — Living seasons and weather
- Added a deterministic seven-state weekly weather model derived from the 52-week seasonal calendar, including regional climate adjustments and mud caused by consecutive spring/autumn rain.
- Corrected the calendar's `weekOfSeason` value to count weeks 1–13 within the active season.
- Added bounded weather effects for footing, evasion and ranged drift, plus weekly training/recovery modifiers and facility countermeasures.
- Fixed each arena run's weather at entry and kept weather combat tags transient for save compatibility.
- Added seasonal/weekly weather presentation to the ludus, macellum, arena docket and combat views, including forecasts and reduced-motion-aware CSS layers.
- Added deterministic weather and season regression tests, and a `--weather=<id>` option to the combat-balance audit.
- Added a paired seeded weather-balance runner and a six-weather GitHub Actions matrix. All six weather states passed 1,500 trained-profile runs per school/mode against clear skies; mean absolute and worst-school deltas stayed within 5 pp and 15 pp limits.
- Added an original local Web Audio soundtrack engine: four seasonal harmony profiles, ambient pads/plucks and low-level texture, with combat bass/percussion layers that respond to danger, wounds, boss encounters and advantage.
- Added smooth scene transitions for management, arena preparation, active combat, victory and defeat; playback is opt-in, volume is saved locally, and audio pauses when the app is hidden.
- Added audio regression tests and documented that no third-party recordings, streamed music or external audio services are used.
- Packaged/browser listening tests and additional user playtesting remain pending.


### P7 — Living courtyard
- Added a four-part dawn/morning/afternoon/evening timetable with visible household staff roles driven by built facilities and veteran appointments.
- Added a seven-day Lanista agenda: supervised drills grant +15% daily training XP, recovery watch adds +3 HP recovery, and household supper grants +5 morale for 2 additional food portions when stores allow; planned orders reset after the weekly turn.
- Added legacy-save normalization for seven daily orders, deterministic core helpers, responsive schedule/agenda presentation and regression tests. The weekly campaign turn still resolves all seven days internally.
- Added deterministic courtyard routines for recovering fighters, Doctore demonstrations, mentorship lessons, trusted partner drills, rival sparring, disciplined forms, weapon practice, personal challenges and fundamentals.
- The courtyard activity snapshot derives from current health/injuries, reciprocal bond dimensions, mentorship, personality, active motivations and weekly weather; it does not mutate campaign records or consume simulation RNG.
- Added a household routine ledger beneath the estate map, contextual locations for weather and care, and reduced-motion-aware activity cues using existing fighter sprites.
- Added regression tests and a technical note; visual/browser/Electron playtesting remains pending.

### Added
- Implemented the first Phase 01 gladiator identity slice: deterministic persistent profiles, nine bounded personality dimensions, two motivations, concise biography, and roster presentation. Existing and legacy saves are normalized without duplicating loyalty, fear, bonds, scars, or mentorship.
- Recovered and inspected the Iteration 07 source archive; documented its 23-file inventory and test baseline.
- Added a SHA-256 manifest for the archive and all 23 extracted files to make the pending repository import verifiable.
- Added a strict importer that checks the archive hash, every extracted file hash, expected inventory, safe paths, and overwrite conflicts.
- Added a GitHub workflow that imports the archive after a one-time upload, runs cross-platform tests, and builds Windows installer/portable artifacts.
- Added a verification report covering regression tests, static checks, deterministic combat audit results, and current environment limitations.
- Added architecture notes, save-compatibility rules, a playtest plan, and a release checklist.
- Added contribution guidance, a security policy, issue/PR templates, and a generated-artifact-focused `.gitignore`.
- Added cross-platform Node test CI, Windows installer/portable build automation, and Dependabot monitoring.
- Refined Phase 01 to reuse existing loyalty, fear, relationship, scar, chronicle, and Doctore systems rather than duplicating them.
- Opened [source import blocker #5](https://github.com/franfische-spec/sands-gladiatus/issues/5) and [combat balance investigation #4](https://github.com/franfische-spec/sands-gladiatus/issues/4).

### Verified
- GitHub source-import workflow committed the verified Iteration 07 source and 23 extracted files to `main`.
- Imported-checkout Ubuntu CI passed dependency installation, JavaScript syntax checks, the regression suite, and deterministic combat audit.
- Phase 01 identity slice: `node --test tests/*.test.cjs` passed 61/61 locally; changed JavaScript files passed `node --check`.
- Extracted Iteration 07 Node test suite: **50 passed, 0 failed** (2026-12-04).
- JavaScript syntax checks passed for all game modules, desktop entry, scripts, and tests.
- `package.json` and `package-lock.json` parsed successfully.
- Existing Windows workflow parsed as YAML.
- Seeded combat audit produced identical output on two consecutive runs.
- Importer logic was exercised locally: all 23 archive files passed hash/inventory checks; a second run correctly made no changes; conflicting root README/workflow files were preserved.
- Tests and syntax checks ran against the recovered archive, not against a clean GitHub checkout.

### Findings requiring action
- Advanced arena balance is highly uneven in the level-1/no-equipment autonomous smoke test; see the verification report and issue #4.
- Electron runtime and Windows packages remain unverified until the hosted Windows job runs.

### Still pending
- Confirm Windows cross-platform tests and inspect Windows installer/portable artifacts.
- Verify browser and Electron runtime behavior.
- Extend Phase 01 with event-driven motivation progress, gradual personality evolution, and carefully bounded training/combat hooks.

## Iteration 07 (recovered local baseline)
- Initial visual polish and responsive UI improvements.
- Electron desktop security configuration and Windows NSIS/portable packaging configuration.
- GitHub Actions Windows build workflow.
- Core combat, judgment, relationships, mythology, and desktop packaging/security tests.
- Fixed Windows packaging to use `--publish never`, preventing electron-builder from requiring a release token when the workflow only needs build artifacts.

- Gladiator roster cards now surface the three strongest personality dimensions as a concise temperament readout.

- GitHub Actions verification: **62/62 tests passed on Ubuntu** after the latest identity and packaging changes.


## 2026-12-04 — Personality gameplay hooks

- Personality now influences daily training effort and autonomous combat preferences without granting raw combat-stat bonuses.
- Added regression coverage; Ubuntu and Windows CI passed 64/64 tests on commit bd268fbf91676f726462846010c370ef344be49f.
- Hosted Windows installer packaging succeeded on the preceding identity/UI build; the new gameplay-hook commit is queued for a fresh package verification.


## 2026-12-04 — Event-driven gladiator development

- Motivations now respond to arena outcomes, training, freedom, family, rewards, medical care, and moral judgments.
- Personality changes gradually after accumulated milestones; development counters persist through profile normalization.
- Added tests for event mapping, motivation completion, legacy counter repair, and trait bounds.
- Ubuntu and Windows CI passed **71/71** tests on commit 9d6011b7f0a0803f1d9353b995e147b806231326.
- The Windows x64 installer/portable build for this gameplay revision is running separately.

- Added a 500-day gladiator development stress test; progression counters, personality, and motivation state survive normalization.
- Ubuntu and Windows CI passed **72/72** tests on commit ca7b6d48e5709b883f0d2be17a1f734c955c61af.


## 2026-12-04 — Phase 02 relationship foundation

- Existing reciprocal friendship/rivalry encounters now respond to gladiator sociability and self-control while retaining the current bond model and discipline effects.
- The relationship audit and design are recorded in docs/PHASE-02-RELATIONSHIPS.md.
- Ubuntu and Windows CI passed **75/75** tests on commit 836ee2931fbe12c3e77855d1afc368da6367f0c5.


## 2026-12-04 — Relationship system foundation

- Extended reciprocal gladiator bonds with trust, respect, resentment, admiration, obligation, and recent event history while preserving affinity-based friendship/rivalry and legacy save compatibility.
- Sustained Doctore instruction now creates mentorship bonds; strong/strained active bonds modestly influence daily training effort.
- Ubuntu and Windows CI passed **82/82** tests on the current implementation revision.
- Windows x64 packaging for this relationship revision is running.


## 2026-12-04 — Arena format foundation

- Added data-driven definitions for 1v1, 2v2, 3v3, 5v5, and 3v1 champion formats.
- Added exact-size team validation, eligibility filtering, duplicate prevention, dead/wounded fighter rejection, and optional Doctore exclusion.
- Added relationship consequences for partner death and respect/resentment-based discipline.
- Ubuntu and Windows CI passed **91/91** tests; Windows desktop packaging is running.


## 2026-12-04 — Side-profile character overhaul
- Replaced combat-facing character art with a true side-profile renderer; opposing gladiators face one another across the arena.
- Added a paginated 1,500-entry procedural character archive covering gladiators, civilians, soldiers and political figures.
- Added modern pixel-art silhouettes, profile helmets, weapons, shields, tunics, togas and equipment overlays.
- Included the renderer and archive in desktop packaging.


## Combat animation pass
- Added a continuously shifting side-profile guard stance for both fighters between exchanges, with opposing footwork directions so the duel reads as two combatants measuring distance.
- Increased the visible combatant scale and grounded the sprites with arena shadows.
- Added a short directional blade-trail flash on strikes and techniques, plus reduced-motion handling.
- Extended combat animation regression coverage for the new stance and impact choreography.
- CI is being rerun on the latest main commit; Windows packaging is also in progress.


## 2026-12-04 — Articulated gladiator animation
- Added separately articulated arm/weapon and lead-leg poses for idle, attacks, techniques, guard, impact, dodge and fall.
- Connected pose rendering to the actual duel animation state and team combat damage/evasion records.
- Added sprite-level team attack, hit, dodge and fall choreography; expanded regression coverage.


## 2026-12-04 — Six-frame gladiator action sequences
- Generated six-frame sprite strips on demand for idle, guard, strike, technique, impact, dodge and fall states.
- Connected animation sheets to single duels and team combat, retaining static images outside active combat to keep the interface light.
- Enemy animation is mirrored so both opponents face one another; reduced-motion settings remain respected.


## 2026-12-04 — Arena preview and team fall animation
- Activated looping idle sprite strips in the arena-selection sparring preview so players can see the new art in-game before entering a bout.
- Team combat now selects the proper fall strip when a fighter reaches zero HP.


## 2026-12-04 — Dedicated feint animation
- Added a separate six-frame feint pose sequence, distinct from a direct strike and signature technique.
- Wired the single-combat feint action to its own frame animation and extended the renderer tests.


## 2026-12-04 — Spatial team battlefield
- Added a full-width shared arena stage for team bouts, with individual side-profile sprites, health strips, and persistent fallen positions.
- Enemy stage position and visible distance label now respond to the combat simulation's live range bands.
- Kept tactical action controls and detailed status readouts in the roster cards beneath the battlefield.


## 2026-12-04 — Formation movement cues
- Preserve resolved player orders and reflect advance/retreat in the spatial team arena after a round resolves.
- Add explicit stage labels for forward movement and falling back.
- Expand the visual roadmap to track remaining continuous movement, weapon-specific action frames and arena interactions.


## 2026-12-04 — Detailed character art and fluid combat motion
- Added a transparent five-school Roman side-profile atlas with detailed armor, helmets, shields, weapons and distinct silhouettes.
- Routed Murmillo, Thraex, Retiarius, Secutor and Hoplomachus through the detailed atlas in combat and roster presentation; the 1,500-entry archive now uses the new art for those schools too.
- Added fluid continuous guard, attack, feint, signature-technique, impact, dodge and fall choreography, plus separate approach/recoil movement in team bouts.
- Added desktop packaging and renderer tests for the atlas dimensions, mapped classes and gallery usage.


## 2026-12-05 — Visual milestone 0.2.2
- Ship the detailed five-school transparent gladiator atlas in the browser and Electron packages.
- Use the atlas in live arena scenes, fighter presentation and the character archive.
- Add continuous attack, feint, technique, impact, dodge, fall, team approach and recoil motion.


## 2026-12-05 — Ten school combat identities and exchange timing
- Extended premium profile presentation to ten supported gladiator schools, with five additional weapon overlays and individual technique choreography.
- Added double-cut, crescent sweep, beast-hunter lunge and lasso-cast animation arcs.
- Team exchanges now sequence fighter action animations by their resolved damage-event order and hold the interface briefly while the exchange plays.
- Preserved the five authored base silhouettes; additional school mappings are clearly tracked as stylized variants until dedicated character cells are added.


## 2026-12-05 — Visual combat milestone 0.2.3
- Add five additional weapon styles and class-specific animation cues on the premium gladiator atlas.
- Sequence team exchange reactions by resolved hit order and lock commands during the 760 ms visual exchange.
- Connect guard, feint and signature-technique poses in team combat, not just attack, hit and dodge.
- Keep the five extra schools explicitly documented as weapon-style variants sharing the nearest authored base silhouette until dedicated atlas cells are commissioned.


## 2026-12-05 — Arena atmosphere and independent footwork
- Add phase-offset idle footwork to each team fighter so formations do not move in sync.
- Add drifting sunlight/heat shimmer and sand, plus brief camera shake and a dust burst when the team exchange records a hit.
- Add weapon identity cues for all ten supported school styles and expose the variant treatments in the character archive.
- Keep all looping atmospheric and footwork motion disabled under reduced-motion settings.


## 2026-12-05 — Authored colosseum environment
- Add a standalone 640×240 WebP colosseum panorama to the packaged assets.
- Use the same deep arena environment in single duels and team bouts while keeping characters and HUD as live game elements.
- Retain separate foreground lighting, torch, crowd, sand and impact layers above the panorama.
