## P42 — Restrained native arena crowd ambience (2026-12-05)
- Added subtle spectator bobbing and sparse raised-arm cheers to the native Godot amphitheatre audience. Movement is staggered by spectator and seating tier to avoid synchronized, mechanical motion.
- Ambient redraw is capped at 12 Hz when reduced motion is disabled; crowd bobbing and cheers stop under the reduced-motion setting.
- Added `tests/native-arena-crowd-motion.test.cjs` for deterministic rhythm, sparse cheer density, redraw cadence and reduced-motion guards.
- Updated `CHANGELOG.md` and `ROADMAP.md`.
- Implementation is committed on `migration/godot-4-runtime`; CI for this exact revision and in-game visual capture are still pending. Do not claim artistic sign-off until the native arena is inspected at normal play scale.
- No combat rules, fighter stats, save schema, simulation cadence or equipment values changed.

## P40 — Hand-authored 32 × 40 pixel-art gladiators (2026-12-05)
- The prior 64 × 80 rasterized-vector experiment is superseded. The active renderer composes discrete pixel templates on a 32 × 40 logical grid, fits the figure to a 32-pixel-tall contact-anchored silhouette, and enlarges to 128 × 160 with nearest-neighbour sampling (exact 4×). Titan uses a second nearest-neighbour pixel-space enlargement.
- Characters are assembled from independent body/skin, tunic, helmet, armour, shield, weapon, off-hand and wound layers. The Laquearius lasso also has its own pixel loop. All 16 schools have their own helmet/armour/shield/weapon combination; equipped catalogue items override the relevant layer.
- Materials use three-tone ramps plus a dark contour. The active sprite painter contains no polygon paths, Bezier curves, gradients or smoothing.
- The 24-frame atlas uses 24 explicit pose descriptors. Feet, stance, torso, shield and weapon positions move in whole logical pixels. Weapon families have different blade, spear, trident, axe, bow, crossbow and unarmed tracks.
- Existing `render`, `renderSequence`, `KITS`, equipment resolver and browser/CommonJS exports remain compatible with `game.js`.
- Source-contract tests cover the new bitmap layers and discrete atlas. Browser/Electron captures are still required before artistic sign-off.
- No battle formulas, hitboxes, stats, fighter attributes, save data, AI, equipment values or simulation timing changed.

## P39 — Domina-inspired pixel-art gladiator pass (2026-12-05)
- Replaced smooth 3×/2× vector-style drawing with an actual 64 × 80 raster surface. The existing procedural geometry is painted at half logical scale, then enlarged to the original still/atlas dimensions using nearest-neighbour sampling; this creates true block pixels rather than relying on a CSS filter.
- Changed school cloth/light/metal palettes to a muted Roman range while preserving class-specific silhouette, helmets, shields, weapons, gear overlays and identity-seeded variation.
- Applied `image-rendering: pixelated` consistently to production portraits, the animated atlas and the local visual QA gallery. Cache keys are versioned so an existing renderer cache cannot serve the old smooth sprites.
- Tests now verify the 64 × 80 raster pass and nearest-neighbour sampling. Runtime Electron/browser captures have not been performed in this environment; treat the implementation as code-complete, not artistically signed off, until those views are inspected.
- No combat formulas, hitboxes, stats, fighter attributes, save data, AI, animation frame count or equipment values changed.

## P38.4 — Correct stale jaw-coordinate assertion
- The previous cross-platform CI failure was isolated to a source-contract test still expecting the old fixed jaw point `79,49`. The renderer correctly uses `79+faceStyle.jaw` after P38.2.
- Updated the assertion to the new seed-driven contour. All other 416 tests in the failed run passed; no runtime or gameplay source change was needed for this correction.
- Await fresh CI for this exact commit before marking the visual code contract green.

## P38.3 — Preserve expression through facial finish
- A legacy P34 detail overlay was painting the same brow and mouth curves after the new face archetype. It now follows each face's brow slope and mouth shape, so later shading no longer flattens the identity expression.
- Updated regression tests to assert that the overlay reads the archetype parameters.

## P38.2 — Adult head proportions and jaw variation
- Reduced face width/height profiles to bring the head closer to adult gladiator proportions instead of an oversized cartoon head. Expanded jaw variation with a seed-specific contour control.
- Added regression assertions for the new size range and jaw parameter. Face identity remains stable by fighter seed.
- Visual QA in a real Electron session remains required; if the head reads too small under any helmet, tune class-specific helmet fit without undoing adult body proportions.

## P38.1 — Tunic taper and helmet eye expression
- Follow-up source inspection caught two presentation gaps: the base tunic still had a rectangular waist, and closed helmets covered most of the newly varied eye expression.
- The tunic's outer and inner shapes now narrow sharply at the belt and flare at the shoulders. Closed/covered helmets receive subtle seed-driven eye-window accents using the selected face archetype.
- Added source-contract checks for the tunic taper and helmet gaze. No gameplay or save data changed. Runtime visual review remains outstanding.

## P38 — Athletic gladiator identity and facial expression (2026-12-05)
- The user identified a core art-direction defect: gladiators shared nearly identical expressions and read as wide, crude cartoon figures rather than trained arena fighters.
- `game-sprites.js` now selects one of six deterministic athletic physique profiles per fighter identity. Torso, legs and waist taper are varied; the build class only modestly influences upper-body width, and every profile remains athletic rather than obese/barrel-shaped.
- Added six face archetypes with distinct jaw/face proportions, brow angles, eyelids, pupils, nose bridges and mouth shapes. Added five hair and beard silhouette variants per fighter seed.
- Reduced the broad, dark polygon outline weight and rounded line caps/joins to soften the comic-like appearance while preserving equipment/class silhouettes and existing high-resolution shading passes.
- QA gallery now labels the control as fighter identity and describes its actual coverage. Source-contract tests check the identity profiles, facial expressions, hair/beard variety and tapered anatomy.
- No battle formulas, stats, saved fighter data, progression or equipment data were changed. Appearance remains deterministic from the existing fighter seed, so established identities retain consistent looks.
- **Validation limitation:** source edits and test assertions were prepared; Node/Electron visual runtime has not yet been executed in this environment. Inspect all 16 schools at actual roster and arena scale, especially head/helmet overlap, facial features at normal zoom, leg/greave alignment and weapon grip before treating this as artistically signed off.

# Argos continuation checkpoint — 2026-12-05 (P36 articulated movement pass)

**Latest implementation:** P36 on `feat/household-legacy-adoption-honors-07`. The production canvas renderer now exports a cached 24-frame sprite atlas for every gladiator school and the game uses it for live sprites throughout roster, estate, training and arena views. Each frame blends stance, leg drive, torso lean, attack/recovery, evasion, weapon and shield movement; thrust, heavy, ranged and unarmed schools receive distinct attack mechanics. Lean builds use a faster cadence than heavy builds.

**Lighting and grounding:** the old single flat ground ellipse is replaced by a soft stance-shifting radial contact shadow. Sprite materials now receive a warm upper-left key light, cool far-side falloff and a subtle rim catch, while preserving the existing 3× still-render path and using a 2× atlas optimized for on-screen animation. No combat stats, damage, AI logic, equipment values, hitboxes or simulation timing were changed.

**Accessibility and safeguards:** the 24-frame loop is CSS-stepped at a heavy/lean-specific cadence, uses a bounded 64-entry cache, and is stopped when reduced motion is requested. The `visual-qa.html` gallery now previews the same animated production atlas for all 16 schools and allows pose offsets, stage contrast, scale and appearance-seed comparisons. Automated source regression tests cover the five articulated channels, four weapon families, lighting/shadow passes, production renderer hookup and animated QA gallery.

**Manual QA remains outstanding:** no browser/Electron screenshots or live frame captures were available in this session. Run the production gallery and capture roster plus Rome/coastal/eastern arena scenes at desktop and compact widths before declaring the new animation visually approved. Check feet and contact shadows, hand/weapon alignment, mirrored enemy facing, and overlap at full team scale. Automated tests alone do not prove the sequence looks correct in-game.

# Argos continuation checkpoint — 2026-12-05 (graphics pass P34)

**Latest implementation:** P34 facial identity and helmet finish added to `game-sprites.js` on `feat/household-legacy-adoption-honors-07`. The face pass now includes seeded moustache/goatee/braided-beard variants for exposed-head fighters. The pass adds brow/eyelid/nose/cheek/mouth planes, seeded micro skin marks, distinct marks for Spartan/Samurai/Norse Raider/Pugilist identities, and fine crown/crest/visor highlights for default helmets. It leaves logical geometry, fighter proportions, equipment stats and combat rules unchanged. Regression tests added to `tests/sprite-render-quality.test.cjs`; see P34 in `ROADMAP.md`.

**P35 body-build silhouette pass:** the previously unused `kit.build` classification now drives matched torso/chest/shoulder width and a smaller leg-width distinction. Heavy builds are 4% broader across the torso; lean builds are 4% narrower. Height and vertical contact plane stay unchanged. Regression coverage is in `tests/sprite-render-quality.test.cjs`; visual alignment still needs browser/Electron capture QA.

# Argos continuation checkpoint — 2026-12-05 (CI refresh)

**Current verified head:** `3caae870a88be609f3dc02800ff999f1592d4af5` on `feat/household-legacy-adoption-honors-07`, still stacked on PR #24. Do not merge PR #25 ahead of its parent.

All four workflows for this exact head completed successfully:
- Game CI: [run 47465510960](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47465510960) — success.
- Windows desktop build: [run 47465510904](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47465510904) — success, including packaging.
- Combat diagnostics: [run 47465511117](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47465511117) — success.
- Weather balance audit: [run 47465510898](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47465510898) — success.

P32 anatomy detail and the P31 selector-test correction are included in this head. The current graphic implementation has high-resolution 3× sprite rasterization, five premium base silhouettes mapped to ten school identities, articulated pose rendering, weapon-specific effects, regional arena palettes, and spatial solo/team/chained/chariot staging.

**New P33 tool:** `visual-qa.html` is now available at the repository root and included in desktop packages. It renders all 16 school silhouettes with the production sprite renderer, lets the reviewer compare idle/strike/riposte/parry/evade/hit/guard poses, and switches among sand/slate/linen stages. It also includes six deterministic appearance seeds per school and a 420 ms pose-cycle player with pause, manual-selection stop, reduced-motion guard and page-exit cleanup. Open it locally at `http://localhost:8000/visual-qa.html` after running `python -m http.server 8000`. Regression coverage: `tests/visual-qa.test.cjs`.

**P34 visual status:** facial planes, skin details, four school-specific facial identities, seeded facial-hair variants, and default-helmet surface detailing are implemented with source-level regression coverage. The current CI run for the newest sprite/test commit is still pending.

**Important limitation:** no browser/Electron screenshot or frame-capture QA has been performed in this session. Automated CI is green, but it does not establish that the characters look good at actual play scale. Do not claim manual visual QA or make speculative angle/scale changes without captures.

## Immediate graphics-first sequence
1. Perform hands-on browser and packaged Electron capture at desktop and compact widths: roster, training yard, solo, team, chained and chariot scenes; include Rome, a coastal region and an eastern region.
2. Inspect anatomy line weight, foot contact, knee/greave alignment, weapon-to-hand contact, sprite overlap, floor depth, dust scale and contact burst placement.
3. Make one measured visual correction pass from those captures, preserving reduced-motion behavior and deterministic rendering; add regression coverage for each corrected layer.
4. Only after the visual pass, resume broader gameplay/estate roadmap work. Keep all changes on this active branch and update this handoff plus ROADMAP after each milestone.

---

# Argos handoff — Blood & Laurel

# Argos continuation checkpoint — 2026-12-05

**This section is the current source of truth for a fresh chat/session. Read it before making changes.**

- Repository: https://github.com/franfische-spec/sands-gladiatus
- Active working branch: `feat/household-legacy-adoption-honors-07`
- Latest implementation/test commit: `ce2e13f8fc19109fbe2aafd1db3f633031756e78` (fixes the enemy-token CSS test matcher after the P31 selector correction; P32 anatomy-detail code is included).
- Latest anatomy implementation commit: `14acb60017b50bc9c4354ffc71d3039c56ec4f8b`.
- Latest roadmap commit: `613cf3447dd36d9c2e4f0c4f9033fb0ce22ed677`.
- Current working PR: [PR #25 — Household adoption, champion honours and Hall of Champions](https://github.com/franfische-spec/sands-gladiatus/pull/25)
- PR #25 is **open, unmerged, and based on PR #24's branch** `feat/birthright-titan-ffa-events-06`. Keep PR #24 as the integration prerequisite; do not merge PR #25 out of order.
- Push all meaningful implementation, tests, roadmap and handoff updates to the active branch. Do not leave work only in a chat response. After every milestone, update `ROADMAP.md` and this handoff.

## CI status

The P31 test run failed on both platforms because the new selector regression assertion omitted the space between the enemy token container and its child `.fighter-sprite`. The CSS was correct; the test expectation was not. Corrected in `ce2e13f...`.

Fresh workflows have been queued for the corrected head:

- [Game CI #47465470409](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47465470409).
- [Windows desktop build #47465470363](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47465470363).
- [Combat diagnostics #47465470359](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47465470359).
- [Weather balance audit #47465470413](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47465470413).

Also inspect the earlier P32 run [Game CI #47465318506](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47465318506) and Windows package build [#47465318677](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47465318677), which may complete with the same code but the old failed P31 test matcher. Do not report current CI as passed until the new runs conclude.

P29 Game CI had previously passed on both Ubuntu and Windows. P30 had a clean Game CI run on both platforms before the P31 selector/test update.

## Visual work included in this checkpoint

- **P21–P22:** live individual fighters on the amphitheatre floor, spatial movement linked to continuous engagement range, chain tethers, two-horse chariot rigs, and both chariot crew members shown riding the same carriage.
- **P23 — High-definition gladiators:** 384×480 sprite output from 128×160 logical geometry (3× raster), 3× portrait crops, smooth display sampling, and deterministic clipped material-light/grain pass. This improves raster finish but is not a replacement for true 3D or hand-painted art.
- **P24 — Regional arenas:** all ten playable regions have distinct sky/sand/floor/light palettes; solo and team layouts share the selected region palette.
- **P25 — Weapon choreography:** live combat classes drive blade arcs, spear thrusts, bow/crossbow projectile trails, pugilist impact rings, and hit/parry flashes.
- **P26 — Articulated combat poses:** deterministic rendered poses for strike, riposte, parry, evade, hit/recoil and guard. Weapon arm, weapon and shield are transformed independently. Live events select poses for both sides in solo and team combat, including linked fights and chariot riders.
- **P27 — Weapon-aware full-body motion:** upper torso leans into attacks, ripostes, parries, dodges, recoil and guard. Thrusting, heavy, ranged and unarmed weapons receive different arm/weapon/body motion profiles; identifiers are normalized so built-in classes and camel-case catalogue weapons use the proper family.
- **P28 — Lower-body stance:** a hip-pivot stance transform adds a counter-lean to attacks and defensive reactions. Both skin/foot shapes and equipped greaves share the same transform while waist cloth and pteruges remain anchored.
- **P29 — Contact shadows and footwork:** layered dust wakes and foot scuffs respond to team attack/dodge/impact events and solo attacker/defender animations. Opposing fighters trail dust in the opposite direction. Contact shadow remains separate; reduced-motion users do not receive the extra animation.
- **P30 — Localized contact effects:** fighters that actually receive a hit/recoil show a warm radial burst; a clean parry shows a cooler steel flash and expanding ring. Effects sit on the fighter's own arena layer, are omitted for unrelated/idle fighters and respect reduced-motion settings.
- **P31 — Enemy-side team weapon FX orientation:** corrected five selectors to match the real `team-arena-token-enemy` markup class. Rival tint and reversed blade/thrust/projectile/pugilist trail treatments now target the actual opposing token.
- **P32 — Exposed anatomy detail:** added deterministic low-amplitude contours for deltoid, biceps, triceps and forearm tendons, plus cheek/jaw/nose planes. The strokes stay on the exposed skin regions and do not enlarge or change fighter proportions.
- All P26–P32 changes are deterministic and presentation-only; no damage, AI, combat timing, or equipment stats are changed. Regression coverage lives in `tests/combat-articulated-poses.test.cjs`, `tests/team-arena-stage-visual.test.cjs`, `tests/combat-weapon-fx-visual.test.cjs`, and `tests/sprite-render-quality.test.cjs`.

## Repository hygiene note

A one-off `create_file` call accidentally created `tests/combat-footwork-visual.test.cjs` on the default branch instead of the PR branch. It was immediately deleted from `main` in commit `13729c3e0ba9f13cb6e2363bd9c2a3a973148f0f`. Equivalent test coverage is retained in the existing `tests/team-arena-stage-visual.test.cjs`. Verify this file remains absent from `main` if checking branch hygiene.

## Immediate next work

1. Verify Game CI, Windows desktop build, combat diagnostics and weather balance for corrected commit `ce2e13f...`; fix any test or packaging regression and push the fix.
2. **Manual visual QA is still outstanding.** Launch browser and packaged Electron builds, capture desktop and compact screenshots/clips, and inspect roster portraits, solo fights, team fights, chained matches and chariots. Do not claim this has been done until it actually has.
3. Tune dust scale/placement, contact burst placement, skin contour weight, foot contact, knee/greave alignment, torso pivots and weapon contact points using real captures. The player's priority remains substantially better-looking, fluid, legible combat—not another batch of progression systems.
4. Continue committing to `feat/household-legacy-adoption-honors-07`. Keep PR #25 stacked on PR #24 unless the parent branch is integrated and the dependency is deliberately resolved.

## Fresh-session startup instructions

Read `docs/ARGOS_HANDOFF.md` and `ROADMAP.md`, verify PR #25's actual current head and workflow status on GitHub, then continue from the remote branch above. Do not ask the user to restate established visual priorities or repeat details already recorded here.

---


Last checkpoint: 2026-12-04 (UTC)
Repository: `franfische-spec/sands-gladiatus`

## Source of truth and working order

- Active implementation branch: `feat/household-legacy-adoption-honors-07`
- Latest verified source/test head before the current visual slice: `998d60f45894902886394a8ee22abbe24237abba` (relationship-driven daily household morale; all four CI workflows passed).
- PR #24 — [Birthright legacies, Grand Crucible and continuous combat](https://github.com/franfische-spec/sands-gladiatus/pull/24): open, based on `main`, head `feat/birthright-titan-ffa-events-06`.
- PR #25 — [Household adoption, champion honours and Hall of Champions](https://github.com/franfische-spec/sands-gladiatus/pull/25): open, based on PR #24's branch `feat/birthright-titan-ffa-events-06`. This is deliberately stacked.
- Integration order: land/resolve PR #24 before PR #25. Do not retarget or merge the child branch out of order; verify the parent state again before integration.
- The chat is not the project record. Update this file and `ROADMAP.md` at each meaningful milestone and before ending a work session.

## Earlier verified CI baseline (before relationship UI/combat follow-ups)

For head `2ed65c011cc841c19ba4e877a733f9fbb72e01ce`:

- [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47432474398): success. Ubuntu and Windows test jobs both completed successfully, including syntax checks and game tests.
- [Windows desktop build](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47432474381): success. Tests, installer/portable executable build, and artifact upload all completed successfully.
- Earlier failures on commits `1edebb19` and `a39a7116` were superseded by the passing head above. The initial failure was a legacy-state shape assertion; the compatibility test was updated.
- CI/package success is not a substitute for manual browser/Electron launch, installer execution, visual QA, or multi-save migration testing.

## Implemented in the current stacked slice (PR #25)

### Household / adoption
- Save-safe `legacy.family` records and fighter `adoptedFamily` normalization.
- Active gladiators may accept a household/foster-son bond without changing legal status or arena career.
- Formal adoption is reserved for freed fighters.
- Acceptance gate uses bounded willingness: loyalty minus 0.6 × fear, minimum 55; adoption is unavailable while an arena run is active.
- Accepted ties enter the household chronicle and fighter career history.

### Champion honours
- Proven champion threshold: at least 3 wins, level 8, or retirement influence 65.
- One-time rewards: personal purse (30 denarii), laurel (60 denarii), retirement fund (100 denarii).
- Rewards are intentionally not combat-stat buffs; reward actions exclude fallen/executed fighters.

### Hall of Champions
- Optional build: 100 renown + 300 denarii.
- Separate monument commissions: plaque 45, bust 110, statue 240 denarii.
- Memorial snapshots preserve fighter ID/name/school/record/type/inscription/fate/day, including living and fallen champions.
- Built hall appears as a landmark on the estate map.

### Files changed in PR #25
- `game.js`: state defaults, save normalization, household/legacy rendering, adoption/reward/hall actions.
- `style.css`: responsive household, honours, memorial and estate landmark presentation.
- `tests/household-legacy.test.cjs`: source-level regression tests.
- `tests/legacy-visitors.test.cjs`: legacy state shape assertion updated for new fields.
- `ROADMAP.md`: implementation slice and remaining design work.


### Relationship history UI — latest incremental milestone
- The roster now has a compact, collapsible relationship-history panel for each gladiator.
- It displays the five existing bond dimensions (trust, respect, resentment, admiration, obligation) and up to four most recent event records for each of the three strongest active-roster bonds.
- Event labels are human-readable; the existing bond data model and affinity classification remain unchanged.
- Updated `style.css`, `tests/household-legacy.test.cjs`, `ROADMAP.md`, and `docs/PHASE-02-RELATIONSHIPS.md`.
- Latest commit: `b7bc0d84cdb85c52a6a82cfb246c76a8cd1522e6`.
- CI for this new UI commit is queued as runs [47433746810](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47433746810) (Game CI) and [47433746770](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47433746770) (Windows desktop build). Earlier commits in the same rapid sequence also triggered runs; validate the latest head before declaring this milestone green.


### Grand Crucible relationship accounting fix
- Corrected the Titan victory path to award shared-victory relationship changes once for every distinct survivor pair, using the same nested-pair logic as the other team victory path.
- Removed the previous per-fighter “first other ally” lookup, which could duplicate a pair's event, omit other pairs in teams larger than two, and attempt a self-pair event when no ally existed.
- Added `tests/grand-crucible-relationships.test.cjs` to guard the distinct-pair behavior.
- Latest source/test commit: `03c4df891a356de91bcb1b9613eaf393216ed87c`. Latest verification for source/test head `38e4e6990ecf7e2d3b1389448ce3c3966217abbe`: Game CI Ubuntu passed **351/351** tests; Windows syntax and game-test steps also passed. The Game CI Windows job is completing cleanup. The separate Windows desktop build has passed its game-test step; installer/portable packaging is still in progress. The first regression-test attempt selected an earlier Titan-status assignment and failed its branch-scoping assertion; the selector now targets the final occurrence and Ubuntu confirms the corrected test passes.


### Relationship-driven continuous combat — new implementation slice
- Added `bondCombatSupportBonus` as a pure, bounded calculation. It requires reciprocal bonds, average trust and respect of at least 65, and average resentment below 60.
- During continuous combat, a fighter can exploit an opening only when a living ally from the same faction recently attacked the same target (within four simulation seconds). The assist adds at most two damage and emits a `bond-assist` event plus a combat log line.
- High admiration improves the normal follow-up; high obligation can create the same clutch follow-up when the partner is badly wounded. The effect applies to player and AI factions, not only the player's roster.
- The prior-target marker and simulation clock are carried in combat tempo state; stale openings expire after four seconds.
- Added `tests/bond-combat-support.test.cjs` for reciprocity, thresholds, wounded-partner obligation, live integration, no free bonus from merely having a friend, and expiry.
- Commits: `e18ad545` (initial mechanic), `76289590` (all factions), `4cff6ba6` (opening expiry), `d693bdd4` (tests), `25f6ed5f` (stale-opening regression test), `90367617` (syntax correction), `00022192` (require reciprocal trust/respect and worst-side resentment), `7f097786` (correct stale-clock test setup), `f73d47bc` (only a landed hit can create an assist opening; evasion clears it), `1922dec6` (autonomous allies follow trusted recent target focus), `f89d0cec` (AI target-coordination regression test), `631a87ab` (consume each pressure opening once), `40491390` (one-use regression test).
- The first all-faction refactor left a dangling ternary; CI caught it and `90367617` corrected it.
- The next CI pass exposed two test expectation issues: reciprocal resentment is now conservatively gated by the worse of the two sides, and the stale-opening test now advances the simulation clock beyond the four-second window. These corrections are in `00022192` and `7f097786`.
- Latest source/test head: `40491390df74e61395e648542b812713698d6a0e`. Fresh Game CI, combat diagnostics, weather audit and Windows packaging are required before this slice can be marked green. The latest queued workflow batch for the prior source head must not be treated as validation for this one-use opening commit.

## Parent PR #24 scope (must remain intact)

- Continuous time-step combat across standard solo/team, chained-pair, chariot and free-for-all encounters; persistent manual action intents; initiative, speed, stamina, balance, recovery, range, parries, evasion, stagger, disarms and combo/pressure behavior.
- Birthright traits, rare recruit rolls, sealed Spartan school, Grand Crucible and Titan final-blow unlock.
- Parent PR CI at head `29656a911369e4d1e4f9557994248907c2d6b94f`: Game CI, combat diagnostics, weather balance audit and Windows desktop build passed in run set `474312243xx`.
- PR #24 remains open; do not assume merge based on a populated `merge_commit_sha` field. Check `merged_at`/state directly.

### Cross-platform test correction — latest checkpoint
- Windows desktop build for `aa04f48f68494258bc351ffad253c96362dcc9de` failed in the test phase, before packaging. The failing test was `team target selection remains attached to the fighter order and is honored by the engine`.
- Root cause: a stale source assertion expected `const target = ...`, while the continuous resolver correctly declares `let target = ...` because it may replace the target with a trusted ally's recent focus. The implementation behavior was not the failing assertion; the test's expected declaration was stale.
- Corrected only the assertion in `tests/team-arena-integration.test.cjs` to match the mutable target binding. Commit: `ab840d5d1fa8b61bb622483db99e5187e1077c9f`.
- Previous Windows run: [47435641181](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47435641181) — 357/358 tests passed; installer/portable packaging skipped after the test failure.
- Fresh validation for corrected code head `ab840d5d1fa8b61bb622483db99e5187e1077c9f`: Game CI Ubuntu syntax + tests passed; Windows syntax + tests passed. The separate Windows installer/portable build is still running, and artifact upload has not started. Combat diagnostics are still running; weather audit remains queued. Runs: [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47436049643), [Windows build](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47436049796), [Combat diagnostics](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47436049881), [Weather audit](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47436049841). Do not mark the full validation batch green until all four complete.

## Immediate next actions

1. Continue on `feat/household-legacy-adoption-honors-07` unless parent integration changes the branch plan.
2. Review PR #25 logic for save migration edge cases, household consent and memorial eligibility; add behavioral tests where feasible (current new tests are source-level).
3. Add real campaign save/load fixtures and manually exercise adoption, rewards and memorials in the UI.
4. Expand relationship history and bond-driven morale/combat effects, building on existing trust/respect/resentment/admiration/obligation records rather than creating a duplicate relationship system.
5. Then deepen household family-tree/succession, relatives' and rival houses' reactions, motivation-specific rewards, patron-sponsored memorials, curated wings and annual remembrance.
6. Resume the wider roadmap: 350-node progression architecture across 16 schools, specializations and cross-system balance; dynamic continuous combat AI evolution; estate inhabitants and visual identity.
7. Keep every feature save-safe, bounded, deterministic where possible, and covered by regression tests. Update this handoff and roadmap with each material change.

## Guardrails / unresolved validation

- PR #25 is a stacked child of PR #24. Integration ordering matters.
- CI for latest head `ab840d5d1fa8b61bb622483db99e5187e1077c9f` is pending; do not mark the current slice green until Game CI, combat diagnostics, weather audit and Windows packaging complete.
- No manual runtime/visual QA has been claimed.
- Current adoption threshold and reward/build/monument costs are first playable tuning values, not final balance.
- Existing source-level tests do not replace full serialized campaign fixtures.
- Do not mark planned follow-ups complete until implemented and verified in the repository.


## Latest verification checkpoint — 2026-12-04, 22:38 UTC
- Source/test head `998d60f45894902886394a8ee22abbe24237abba`: Game CI [47439284595](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47439284595) passed on Ubuntu and Windows; both platforms passed **365/365 tests**.
- Windows desktop build [47439284611](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47439284611) passed: tests, NSIS installer, portable executable, and artifact upload.
- Weather balance audit [47439284600](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47439284600) passed all six weather scenarios.
- Combat diagnostics [47439284628](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47439284628) passed baseline and early-progression audits and uploaded deterministic reports.
- PR #24 remains open and unmerged on `main`; PR #25 remains open and unmerged, stacked on PR #24. No merge or retarget has been performed.

## New visual priority
- User explicitly asked to prioritize visible graphical progress, not only systemic mechanics. Treat the game's first impression and art direction as a top-level priority.
- This P18 slice delivers an original Roman panorama in the Estate hero, live roster sprites staged in the scene, and an illustrated compound plan. Facility state remains bound to the save.
- After the Estate slice, extend the same standard to roster, training and arena screens. Browser/Electron visual QA remains required; do not claim screenshots or manual playtesting that were not performed.
- Branch/PR order remains unchanged: resolve PR #24 before integrating PR #25; do not merge autonomously.


## Visual presentation follow-up — roster and training
- On top of the P18 Estate work, roster cards are expanded to larger live pixel sprites and archive portraits retain retired/fallen fighter identity. Training adds a live tableau from the current courtyard routine data.
- This is presentation only and does not change progression, daily scheduling or combat rules.
- P18 Game CI on commit 74ec5683 passed **369/369** tests on Ubuntu and **369/369** on Windows; the remaining build and simulation audits were still running when this note was created.


## Template interpolation correction
- The roster/training/estate visual markup had escaped `${...}` expressions after insertion, which would have rendered literal placeholders instead of live names/classes/sprites.
- Removed the 27 unintended escapes in commit following `aff4140`.
- Added a regression test to `tests/estate-visual-presentation.test.cjs` so future visual template work cannot ship with escaped placeholders.

- The training screen now uses its own `assets/training-yard.svg` environment; this avoids reusing the Estate hero as the training background.


## Visual progression checkpoint — 2026-12-04
- Latest branch head before this documentation checkpoint: `50cb99ecd5d9b8db25d5e6d3a72c59e85b5778d1`.
- The P18/P19 visual slice replaces the old gradient-only Estate hero with an original Roman panorama and the CSS-only property map with a locally bundled illustrated plan. Actual roster fighters are staged from the day's existing courtyard routine.
- Roster cards now use larger live sprites and retain portraits for veterans and memorial entries. The Training Yard has its own illustrated palaestra backdrop (`assets/training-yard.svg`) and stages up to three real fighters from `resolveCourtyardRoutines`.
- New artwork is self-contained local SVG; Electron already packages `assets/**/*`. No new simulation, save fields, economy, XP or combat rules were introduced.
- Visual regression coverage checks asset integrity, no remote content, responsive styling, reduced motion, live sprite integration, no escaped template placeholders and the dedicated training-yard environment.
- PR #25 remains open and unmerged; PR #24 remains the required parent integration. Current PR #25 head: `50cb99ecd5d9b8db25d5e6d3a72c59e85b5778d1`, base: `feat/birthright-titan-ffa-events-06`.
- Workflow state for this exact code head at checkpoint: `Windows desktop build` in_progress (47444891628); `Weather balance audit` in_progress (47444891512); `Combat diagnostics` in_progress (47444891547); `Game CI` completed / success (47444891526).
- Last complete test/build/audit batch on code head `32253ba8d60b3395064036edef424b7a08df56d4`: Game CI=success (47444113077); Combat diagnostics=success (47444113174); Weather balance audit=success (47444113052); Windows desktop build=success (47444113092).
- Manual browser/Electron visual QA and screenshot review remain outstanding. Do not claim that layout has been visually inspected until it has.
- Next visual target: apply the same environment/character-art quality to the continuous arena scene, with region-specific art, larger live fighter staging and visible movement/impact cues. Keep battle simulation rules unchanged unless a separately tested gameplay issue requires a fix.


## Arena visual follow-up
- Added the P20 amphitheatre scene to solo continuous combat, with a local SVG backdrop and improved fighter-silhouette/label contrast. No resolver, AI, tempo or balance code changed.
- The scene targets the existing `arena-scene fight-scene` markup. Team, chained and chariot layouts still need their own visual QA and possibly dedicated composition passes.


## P21 visual milestone — spatial team arena staging (2026-12-05)
- Corrected the visual priority: team encounters no longer present only two columns of character cards. The battlefield now uses the local Roman amphitheatre panorama as a full arena floor.
- Each player and opponent receives an individual large sprite stage token with nameplate, health, current combat state and range indicator.
- Horizontal stage placement is derived from the same pairwise engagement distance stored by the continuous combat resolver. When range changes on a render, CSS eases each fighter across the sand; this is presentation tied to the current simulation state, not a second movement simulation.
- Existing strike, hit, evade, parry and fallen event classes now animate the staged fighter. Direct orders and detailed telemetry remain available in the tactical roster below the arena instead of dominating the battlefield.
- Grand Crucible opponents are staged around the central Titan. Chained and chariot variants reuse the same spatial stage and still require focused visual playtesting.
- Solo duels now use the same live range data to ease both full-size fighters toward or away from one another, with opposing low-amplitude footwork and a visible CLOSE/ENGAGED/LONG/EXTREME range label. Strike/feint/guard/technique choreography remains layered on top of that positional movement.
- Chained-pair scene: the stage now draws visible metal tethers between sequentially registered partners on each side. The line uses the live same-target position helper and switches to a taut/brighter treatment during the resolver's saved exposed-pair window; chain-yank/spill classes animate the linked token.
- Chariot scene: each cart's actual driver token now carries one two-horse rig illustration with harness, carriage body, turning wheel, dust wake and mirrored opponent orientation. Pace scales gait/wheel motion; the live label exposes horse stamina and frame integrity; persistent overturn/disabled and current impact/driving event classes affect the rig.
- The crew support fighter is rendered as the second rider on that same carriage, with their own identity-seeded sprite, health readout and hit/evasion reaction; the separate walking token is suppressed so the same person is not visually detached from the cart.
- The first P22 CI run exposed a stale source-level assertion expecting the old stage markup. The test was updated to include the chain/track overlays; a fresh full validation batch is queued for the updated crew-rider head.
- Chariot track lanes/ruts and chained-floor markings differentiate these combat variants while preserving the continuous resolver and its save fields.
- Source/test head for this P22 slice: df50c39a11e45cd6f5f8af2051d5c067bf674c45. Automated validation is triggered for this head; browser/Electron visual inspection remains outstanding and must not be claimed.
- Latest implementation head after this follow-up: `cbdc9c18cd515881373f1c43206e8bd32bd5cd60`. Fresh Game CI, Windows installer/portable packaging, combat diagnostics and weather audit are queued for this exact head (runs `47459085292`, `47459085223`, `47459085252`, `47459085257`).
- The amphitheatre illustration now includes a visible repeating arch motif on the seating tiers; this also restores the artwork contract expected by desktop visual packaging tests.
- No manual browser/Electron screenshot QA is claimed yet. CI is required before this milestone can be called verified.


## P23 — High-definition fighter rendering
- The fighter canvas now exports at 3× source resolution (384×480 for the full figure) while retaining the same 128×160 logical drawing space and visual proportions.
- Portrait crops are also generated at 3×. CSS no longer forces pixelated/crisp-edge enlargement; it uses smooth image sampling.
- A clipped, deterministic material-light/grain finish improves surface depth without modifying class identity, equipment data, combat timing, or simulation.
- Automated source-contract coverage was added in `tests/sprite-render-quality.test.cjs`. Browser/Electron visual inspection remains a required follow-up; the code change alone is not evidence of visual QA.


## P24 — Regional arena atmosphere
- All ten region identifiers now map to independent sky/sand/floor/light palettes in CSS.
- The team battlefield floor and ambient lighting consume those same region tokens. This closes the gap where solo fights looked region-tinted while team fights shared a generic sand/sky treatment.
- Pompeii, Ravenna, Nemausus, Tarraco, Antioch and Pergamum also receive dedicated light direction/intensity treatments in both battle layouts.
- This is presentation-only. No region economy, difficulty, combat or weather values were changed. Visual inspection for every region remains outstanding.


## P25 — Weapon-specific combat choreography
- Existing continuous-combat state classes now trigger visible weapon motion overlays: blade arcs, spear thrusts, bow/crossbow projectile streaks, pugilist impact rings and target hit/parry flashes.
- Attacker direction is mirrored for the opposing side. The same effects are used in solo and team scenes, and reduced-motion preferences disable the new motion.
- No combat formulas, event cadence, damage, range, or AI behavior changed. The new visual contract is in `tests/combat-weapon-fx-visual.test.cjs`; actual in-game visual inspection remains outstanding.


## Argos continuation — Godot migration (2026-12-05)
- User decision: use Godot instead of Electron for Blood & Laurel.
- Migration branch: `migration/godot-4-runtime`, cut from `feat/household-legacy-adoption-honors-07` to preserve the current gameplay work and avoid disturbing stacked PR order.
- Added `project.godot`, `scenes/main.tscn`, `scripts/main.gd`, and `docs/GODOT-MIGRATION.md`. This is a native Godot 4.x boot foundation, not a completed game port.
- Electron remains temporarily in the legacy branch as a compatibility/reference implementation. Do not remove Electron dependencies until gameplay, save compatibility, native UI, exports, and QA have been verified in Godot.
- Preserve the 350-node skill catalogue, all 16 schools, continuous real-time combat, adoption/household legacy, honours/Hall of Champions, relationships, injuries, mentorship, retirement, rivals, estate, weather, and chariot systems.
- Next: validate the Godot project with an actual Godot 4.x executable; establish save fixtures and a native pixel-sprite renderer/QA scene; then port pure domain modules with deterministic parity tests before replacing gameplay screens.
- Environment limitation: this migration step used repository file operations only; Godot editor/runtime was not available for execution here. Do not claim the scene was launched or visually tested.


## Argos handoff — verified Godot and Allegro migration slice (2026-12-05)

- Active migration branch: `migration/godot-4-runtime`; source gameplay branch remains unchanged.
- Engine: Godot 4.7.2 stable. Allegro 5.2.11.3 is a standalone developer-side pixel atlas inspector, not a second production renderer.
- CI run [47539633992](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47539633992) succeeded end-to-end: headless import/boot, GDScript tests, Allegro compile and image self-test, Godot sprite atlas export, Allegro atlas validation, artifact upload.
- Atlas contract verified: 768×640 RGBA PNG; 32×40 frame cells; 24 poses × 16 schools = 384 cells; Allegro counted 97 RGBA colours, 142,338 opaque pixels and 349,182 transparent pixels.
- Generated artifact name: `blood-and-laurel-godot-pixel-atlas`; artifact ID `15941166434` in run 47539633992.
- Native code includes: campaign save/load and safe recovery; old JSON payload backup/import; 16 schools/350 skill nodes and purchase UI; exact 32×40 sprite-template renderer and 24-pose atlas; roster/training/yard/arena sprite staging; continuous 1v1 combat; weekly calendar/weather/training/recovery/provisions; facility upgrades, market goods, consumables, compatible equipment; adoption, champion honours, Hall and individual memorials.
- Current branch still retains the legacy JavaScript/Electron source as a reference/compatibility layer. Do not delete or unpackage it until parity, save conversion and native builds are verified.
- Known parity backlog: multi-combatant/team/FFA/chained/chariot/horse physics/multi-bout/boss phases; full rival-house simulation; politics/judgment; mythology actions/events; mentorship and expanded bond effects; full estate plot/building/staff/upkeep; complete adaptive soundtrack and full settings; full save semantic parity for every legacy key.
- Visual status: Godot now uses the exact authored source pixel templates and native integer-scale sprites across the first main screens. CI verifies image generation and atlas structure; manual visual QA at real display scale remains outstanding and no artistic sign-off is claimed.
- Authoritative migration plan and status: `docs/GODOT-MIGRATION.md`. Update this handoff and ROADMAP on every substantial milestone.


## Argos — native continuous team-combat increment (2026-12-05)

- Scope: GDScript combat domain only, isolated on `migration/godot-4-runtime`; the live JavaScript resolver and gameplay formulas are untouched.
- Adds validated pairs, 3v3, 5v5, 3v1 champion, generated team and custom team entry points.
- Adds per-fighter autonomous target choice, 2D approach/retreat, independent action clocks and deterministic seeded tests.
- The existing arena UI still displays a single duel. Do not call team combat presentation complete until the team roster picker, multi-actor staging and per-fighter feedback are integrated and visually reviewed.
- Chained bouts, chariots/horse crews, FFA, multi-bout cards, full ranged cadence and source-resolver parity remain pending. New CI result must be attached to this handoff before this increment is called verified.


## Argos handoff — rival simulation and native desktop export verified (2026-12-05)

- Latest verified CI code head: `7db4debab4adfc5006400752487d8c2230ccb0b4` on `migration/godot-4-runtime`.
- GitHub Actions run [47540365264](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47540365264) completed with success for all steps, including Godot 4.7.2 import/boot, Allegro compile and bitmap self-test, Godot native tests, 384-cell atlas export and inspection, Windows release export, Linux x86_64 release export, and artifact uploads.
- Published workflow artifacts: `blood-and-laurel-godot-pixel-atlas` (ID `15941366197`) and `blood-and-laurel-godot-desktop` (ID `15940998425`). Both were unexpired at checkpoint; run page links above.
- Godot pixel atlas: 768×640, 32×40 cells, 24 frames per school × 16 schools = 384 cells. Allegro measured 97 RGBA colours, 142,338 opaque pixels and 349,182 transparent pixels. Its separate 64×40 self-test passed 2-cell layout and alpha checks.
- Native rival-house simulation now loads the original four starting houses; resolves a deterministic weekly action per rival; updates finance, roster training/recovery, wins/losses/injury, patron sponsorship, supplies and recruiting; stores an idempotent last-simulated week; and appears in a Rival Houses overview.
- Current parity boundary remains unchanged: only the first native 1v1 arena combat mode is ported. Team/FFA/chained/chariot/horse physics/multi-bout/champion phases, full rivals diplomacy, politics/election/judgment, mythology event interactions, full mentorship/bond systems, complete estate construction/staff/upkeep, adaptive soundtrack and full settings parity remain in the backlog.
- Manual GUI/play QA is still outstanding. The CI proves parsable project, headless boot, native regression tests and successful Windows/Linux export; it does not prove the Windows EXE or Linux binary has been opened and played by a human.
- Electron and the old browser assets remain untouched as the compatibility/reference path. Remove only after remaining parity, save migration and manual QA are complete.


## P41 — Native team-combat domain verified (2026-12-05)

- Code head: `33ee896bbc4ae96c1fe1b81083dd4d7016254c85`.
- Verified by [Godot Native CI run 47540682218](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47540682218), all steps successful:
  - Godot 4.7.2 import/script parse and headless boot
  - native data/save/combat/pixel tests including team scenarios
  - Allegro build and bitmap/alpha self-test
  - 768×640, 384-cell sprite atlas export and Allegro validation
  - Windows Desktop and Linux/X11 release exports and uploads
- Artifacts: atlas `15941550721`; desktop package `15940449654`.
- P41 is a domain milestone, not playable multi-team presentation. The arena UI still renders one fighter per side. P42 must add dynamic actor sprites, positions, shadows, target-specific events, accessible roster selection and correct result persistence.
- Full chained/chariot/horse/FFA combat, source-resolver parity and manual desktop play QA are still pending.


## P46 — Dynamic team-entrant visual identity (2026-12-05)
- Fixed a confirmed renderer integration gap: the team update path creates newly observed actors through _ensure_team_sprite with an empty dictionary, which previously configured those actors with no visual catalogue.
- setup_team_fighters now stores a deep copy of the active sprite catalogue. _ensure_team_sprite falls back to that retained catalogue for late entrants and refreshes the snapshot when a non-empty catalogue is explicitly supplied.
- This keeps school stance, body build, weapon family and equipment material lookup consistent for reinforcements/late participants; no combat resolver, timing or balance values changed.
- Added tests/native-arena-late-entrant-visuals.test.cjs for catalogue retention, fallback and refresh.
- CI and live visual inspection are pending; do not mark this slice verified until the Godot/Allegro/desktop workflow completes and the late-entry sprites are reviewed at runtime.


## P47 — Locomotion cadence correction (2026-12-05)
- Review found the authored four-frame approach/retreat gait was played at 0.16–0.22× base cadence (roughly 4–6 fps), visibly conflicting with the requested fluid combat feel.
- Raised stance multipliers to mobile 0.70, hunter 0.68, pressing 0.66, square/default 0.65, bladed 0.63, compact 0.62, wide 0.60 and ranged 0.58. Existing physique base rates remain 22.5–26.5 fps, yielding roughly 13–19 fps.
- Strike/riposte weapon-family cadence, attack timing, authored 32×40 poses and combat resolver are unchanged.
- Updated tests/native-locomotion-cycle.test.cjs and tests/godot_native_test.gd. CI/runtime visual verification pending.


## P48 — 60 FPS runtime target (2026-12-05)
- Set the Godot runtime presentation cap to 60 FPS and the fixed physics tick rate to 60 Hz.
- Kept the authored 32×40 nearest-neighbour sprite poses and stance/physique gait cadence distinct from the engine presentation rate; 60 Hz rendering does not magically create 60 unique hand-authored poses.
- Corrected the locomotion native test timestep from 0.25 s to 0.08 s. The former could complete an entire four-frame loop and return to its initial cursor, falsely reporting that no animation advanced.
- Added Node and Godot contracts for both 60 FPS settings. Hardware-dependent sustained frame-time performance and visual smoothness still require packaged-runtime profiling.


## P49 — 60 FPS floor: frame pacing and idle viewport cost (2026-12-05)
- Explicitly enable VSync alongside the 60 FPS presentation cap and 60 Hz fixed physics tick.
- Fighter portrait/preview SubViewports now update only while visible when animated, and render exactly once when configured as static. This removes continuous off-screen/static viewport rendering from non-animated previews.
- Fixed the Node source-contract assertion to match the corrected Godot gait-test diagnostic. The earlier CI failure was an outdated expected message, not a runtime parser or renderer regression.
- Acceptance budget: p95 frame time <= 16.67 ms in supported desktop builds for 1v1 and full team bouts; verify with a rendered desktop profile. Headless CI validates logic/contracts but cannot certify GPU frame pacing.


## P50 — Arena frame-budget telemetry (2026-12-05)
- Added a debug-build-only arena frame-time sampler. It reports five-second windows with sample count, p95/p99/max frame interval and frames exceeding 16.67 ms.
- Added deterministic native tests for percentile selection and over-budget counting, plus Node source-contract coverage and CI inclusion.
- This is the first in-game measurement hook for desktop playtests. Headless CI cannot validate GPU/VSync throughput; use the emitted ARENA_FRAME_BUDGET lines from actual Windows/Linux gameplay to identify bottlenecks before tuning.


## P51 — Eight-pose authored footwork (2026-12-05)
- Expanded forward locomotion from four to eight discrete 32×40 poses and retreat from four to eight, inserting hand-authored whole-pixel in-between footfalls.
- Kept the 24 combat-pose atlas unchanged; movement textures occupy indices 24–39 and are selected by their own looping tracks.
- Updated the Godot pixel tests and locomotion review atlas exporter to verify adjacent gait frames actually change lower-body pixels. No interpolation or filtering was introduced.
- Runtime visual review remains required after CI exports the new movement atlas.


## P52 — Native face and armour pixel finishing (2026-12-05)
- Added visible face details (eyes, brow, nose and deterministic facial-hair/mark variations) only to open-faced, hooded and open-helmet profiles.
- Added small material-specific finishing passes: plate rivets/ridge, scale highlights, mail glints and leather/hide seams. All marks remain discrete pixels on the existing 32×40 grid.
- Added native face-pixel assertions and a Node source contract; CI now includes the new detail test.


## P53 — Dedicated hit, stagger and knockdown poses (2026-12-05)
- Added six additional 32×40 authored impact compositions separate from the 24-frame combat atlas and 16 movement frames.
- Hit, stagger and fallen phases now select dedicated recoil, balance-loss and collapse tracks rather than reusing generic recovery frames.
- Added a six-pose impact review atlas for all 16 schools, validated by Allegro in CI.


## P54 — Native pixel weapon trails (2026-12-05)
- Added facing-aware, nearest-neighbour weapon trail strokes to the Godot fighter node during strike and riposte frames.
- Separate silhouettes for curved blades, long thrusts, heavy committed swings, rapid dual cuts and ranged projectiles.
- Trails are drawn from integer-rounded points, no antialiasing, and only during the active attack window.
- Added native tests for weapon-family selection and Node contracts; CI includes the new test.


## P55 — Authored footfall dust (2026-12-05)
- Added tiny sand scuffs only on the authored contact beats of forward and retreat gait cycles.
- Dust anchors mirror with fighter facing and reverse their wake direction when backpedaling; guard/idle states emit none.
- Kept particles as integer-aligned 1×1 and 2×1 native pixel marks with low alpha.
- Added native direction/contact assertions and CI source contracts.


## P56 — Summer Engine design workflow prepared (2026-12-05)
- Researched Summer Engine's official integration model: Godot-compatible engine, separate hosted asset/design connector, and local editor MCP.
- Kept Godot 4.7.2 as the canonical runtime and documented Summer as an optional design/asset companion, not a project fork or runtime replacement.
- Added a production intake path and provenance manifest template for prompts, Summer asset IDs, returned usage terms and SHA-256.
- First planned reference studies: arena environment, sixteen school identities, combat choreography and material/prop language.
- No Summer connector is available in this session yet, and no Summer assets have been generated. Credit-consuming generation stays approval-gated.


### Summer connector handoff
- For direct asset/design work in ChatGPT, add `https://mcp.summerengine.com/chatgpt` from Settings → Connectors → custom connector (when available), then complete Summer sign-in.
- The current session does not expose Summer tools yet. Do not claim a connector call until it appears in the tool set.
- Credit-consuming generations require a proposed asset batch and explicit user approval; no publishing or billing changes.


## P57 — OpenCode, Ziva and GDAI MCP integration (2026-12-05)
- Added root AGENTS.md as shared project policy for OpenCode and Ziva.
- Added opencode.json with visual-review, combat-playtest and regression commands, plus a disabled-by-default GDAI MCP server entry using the documented uv run workflow.
- Added a Ziva visual-direction skill and slash-command prompts for arena review, combat playtest and approved concept batches.
- Added docs/EDITOR_AGENT_INTEGRATION.md with setup and role boundaries.
- Gitignored local Ziva/GDAI addon folders and GDAI project config; excluded both agent addons and local GDAI config from Windows/Linux production exports.
- External tools are not installed or connected by this repository commit. User-side installation, login and MCP handshake are still required.


## P58 — Impact-weighted combat reactions (2026-12-05)
- ArenaStage now resolves event actor IDs to the correct solo or team PixelFighter and applies reaction emphasis on hit, stagger and parry events.
- PixelFighter scales its facing-aware recoil target: ordinary hit < stagger, with a separate parry emphasis. A new combat phase resets the emphasis so it cannot leak into later actions.
- Added native Godot assertions for increasing hit/stagger displacement and a Node contract for solo/team event routing.
- Do not claim visual polish complete until rendered arena captures have been reviewed; CI only verifies code contracts and native displacement behaviour.


## P59 — Target-anchored impact effects (2026-12-05)
- Solo impact particles now anchor to the affected fighter's local arena position, with distinct torso, stagger and fallen offsets. Team impacts continue using the team actor position resolver.
- Parry ownership is corrected: source is defender (parry emphasis); target is attacker (stagger emphasis).
- CI source contract covers the solo anchor and parry ownership. Rendered capture review still required.

## P60 — Team target distribution (2026-12-05)
- Autonomous target scoring now applies a capped soft penalty based on living allies already committed to a candidate. The purpose is to reduce accidental dogpiling while retaining tactical focus on close, vulnerable or pressured opponents.
- Explicit manual target orders still bypass autonomous scoring. Free-for-all load accounting is restricted to the actor's own faction.
- Added native Godot regressions for equal-distance 2v2 target distribution and free-for-all faction-safe load accounting, plus a Node contract wired into CI.
- Visual tuning is intentionally open until 3v3/5v5 rendered captures are inspected; do not treat source tests as proof of visual quality.

## P61 — Combat pose readability (2026-12-05)
- Revised combat descriptors 6–13 in both `templates.frames` and `poseFrames` to make the wind-up more coiled, the strike more committed, and the follow-through visibly separate.
- The change remains integer-only on the 32×40 sprite grid. Combat atlas indices remain unchanged; weapon family tracks still choose their existing frame sequences.
- Added native Godot checks for upper-body and lower-body rendered differences, arm extension, rear-foot drive and descriptor parity, plus a Node contract in CI.

- Standard sword strikes now include authored follow-through frames 13–14 and use a 0.32s strike window, matching the eight-frame track at the fighter's base animation cadence. Spear, heavy, dual and ranged profiles retain their specialist tracks/timings.
- Standard sword: 0.32s / eight-frame track; spear thrust: 0.36s. The longer spear window preserves its slower, committed reach after extending the standard sword's follow-through.
- Cestus/unarmed attacks retain a fast six-pose strike and six-pose return-punch sequence at the rapid strike cadence, matching their 0.22s timing profile rather than borrowing the longer sword animation.
- Required next check: examine the regenerated all-school atlas and runtime captures for clipping/readability across shields, heavy weapons, thrust weapons and 3v3/5v5 encounters. Source tests alone do not certify final art quality.

## P62 — Damage-aware impact reactions (2026-12-05)
- The combat attack resolver now sends actual hit damage, target max HP, critical state, weapon type and ranged flag through the event helper. Optional detail fields are merged without changing existing event callers.
- Arena event routing forwards damage/max HP/critical data to the affected fighter. Pixel recoil uses a capped severity factor based on 1.0 + damage/max_hp × 0.8, clamped to 1.0–1.25; criticals have a minimum severity factor of 1.18. Existing hit/stagger/parry base values remain 1.18/1.32/1.12.
- No damage, chance, armor, stamina or combat-result formulas were changed. Native tests verify damage-scaled recoil and event metadata retention; visual review of heavier/critical reactions remains pending.

## P63 — Damage-weighted impact particles (2026-12-05)
- Arena impact spawns now accept damage, max HP and critical state, carried from the combat event payload at both solo and team contact anchors.
- Hit/stagger/fall particle count, speed and integer pixel size scale with impact severity (capped); critical hit particles retain explicit metadata and draw an ivory-gold diagonal cross flash. Parry particles keep their own unchanged deflection profile.
- Existing calls with default parameters preserve the established 9/7/6/12 base hit/parry/stagger/fall counts; reduced-motion still suppresses all spawns.
- Native test asserts light, heavy and critical hit bursts grow in emphasis; Node contract checks the event→arena→particle handoff. Full CI passed in run 47578532537; rendered density review in 3v3/5v5 remains open.
- Live arena impact particles are capped at 240 entries; at capacity, the oldest effect is dropped before a new particle is appended, bounding crowded exchanges.

## P64 — Team movement spacing (2026-12-05)
- The actor movement step now blends existing target/retreat direction with deterministic local separation. The force checks living actors, uses faction membership in free-for-all and team side otherwise, applies a 46px preferred ally gap versus 26px opponent gap, and caps the steering vector at 0.85.
- When another fighter blocks the heading, the separation vector adds a deterministic lateral sidestep. Movement remains normalized toward the requested direction; no attack, target-selection, damage or stamina formulas change.
- Native 2v2 test starts two allies at the same position and verifies separation, lane change and continued progress toward the assigned opponent. A Node contract is wired into CI.
- The same 2v2 fixture verifies that a retreat command still increases distance from the target after separation steering; free-for-all tests distinguish same-faction allies from rival factions.
- Native tests also verify free-for-all separation only treats the same faction as allied spacing partners; nearby rival factions use the smaller opponent gap.
- Rendered 3v3/5v5 review remains required to tune spacing and avoid lane jitter.
- Full Godot 4.7.2, Allegro, atlas export/validation and Windows/Linux build CI passed on commit 95f5116d (run 47579051502). Rendered 3v3/5v5 lane stability review remains open.

## P65 — Directional impact recoil (2026-12-05)
- Arena event dispatch computes the incoming vector as target sprite position minus source sprite position and passes it into the affected PixelFighter. For parries, the defender's parry emphasis stays unchanged while the attacking target receives the defender-to-attacker recoil vector.
- PixelFighter stores the normalized impact direction, clears it on phase changes/configuration, and overrides the direction (not magnitude) of hit/stagger/evade pose motion. Existing facing-based behavior remains the fallback when no usable vector is available.
- Existing damage severity, critical scaling, hit/stagger baselines, and combat outcomes are unchanged. Native test verifies a vertical/lateral hit creates a correspondingly directed recoil; Node contract verifies the arena→fighter handoff.
- Rendered angled/rear-hit review remains pending.

## P66 — Directional impact spark fan (2026-12-05)
- Arena impact spawning accepts an optional direction vector and forwards it from the same attacker-to-target positions used by P65 recoil. For hit/stagger/fall, normalized direction centers a deterministic 1.9-radian fan and starts particles close to the contact point. Directionless callers keep their original radial offset; parry keeps the existing clash pattern.
- Damage-based scale, critical flash, reduced-motion behavior, and the 240-particle budget are retained.
- Full Godot 4.7.2 import/native tests, Allegro pipeline, Godot atlas export/Allegro validation and Windows/Linux builds passed in CI run 47579700028. Runtime visual review of 3v3/5v5 sparks remains open.
- Native test sums normalized particle velocities for a rightward impact and asserts the average fan remains strongly rightward; Node contract verifies dispatch, fan angle and contact offset. Rendered 3v3/5v5 effect-density review remains open.

## P67 — Close-range team footwork (2026-12-05)
- Melee engagement now invokes a small lateral spacing adjustment while within current weapon maximum reach. It projects local separation pressure onto the axis perpendicular to the target direction, moving teammates shoulder-to-shoulder rather than directly away from the target.
- Candidate offsets are ignored when they would exceed weapon maximum reach + 6px. The adjustment does not alter target selection, attack timing, cooldown, stamina, damage or outcomes.
- Native 2v2 fixture overlaps two allies at 45px from their shared target, advances one actor with cooldown active, and asserts lateral displacement while remaining within weapon reach. Node contract is wired into CI.
- Rendered 3v3/5v5 review remains necessary before tuning the offset factor.
- Full Godot 4.7.2 import/native tests, Allegro, Godot atlas export/validation and Windows/Linux builds passed in CI run 47579807172 (commit be566395). Rendered 3v3/5v5 footwork review remains open.

## P68 — Rear-attack openings (2026-12-05)
- The rear-attack helper compares the attacker's horizontal side to the defender's facing; a rear-side attack returns 0.06, frontal/degenerate alignment returns 0.0. The comparison mirrors for left- and right-facing defenders.
- The attack resolver adds this 6 percentage-point bonus to hit chance and multiplies a guarded defender's parry chance by 0.65. Hit metadata records rearAttack; no direct damage bonus, critical multiplier change, stamina or cooldown change is applied.
- Native test asserts front-facing neutrality plus rear-attack detection in both facing directions. The new native-flanking test checks chance/parry wiring and is wired into the Godot workflow.
- Full Godot 4.7.2 import/native tests, Allegro pipeline, atlas export/validation and Windows/Linux builds passed in CI run 47580041274 (commit 91c9b69d). Long-run 3v3/5v5 balance sampling remains open.
- Full Godot import/parse, native tests, Allegro pipeline, atlas export/validation and Windows/Linux builds passed in CI run 47580041274 (commit 91c9b69d). Long-run 3v3/5v5 balance sampling remains open.
- Before balance tuning, run deterministic long 3v3/5v5 simulations and compare rear-attack frequency, hits landed and parry rates against a baseline.

## P69 — Weapon-weighted impact response (2026-12-05)
- Hit/stagger/fall payloads now carry weaponType, base weaponDamage and ranged; parry events carry the same attacker weapon metadata so the parried fighter's recoil remains weapon-aware. Arena event dispatch forwards those values into PixelFighter.
- Visual recoil scale is 0.72 for ranged, 0.80 for unarmed, 0.96 for spear, 1.08 for base weaponDamage >=4 and 1.14 for >=5; otherwise 1.0. These multiply the existing damage/maxHP severity and critical factor. Parry defender emphasis remains its own 1.12 profile.
- Native regression checks heavy, unarmed and projectile impulse ordering at equal damage plus event metadata retention. Node contract checks simulator→event→arena→fighter routing. Combat damage, hit chance, stamina, cooldown and attack timing are not changed.
- The same Node test verifies `_prepare_combat_fighter` maps the equipped catalog item's damage modifier and weaponType into the fighter record. Catalog fixtures cover heavy hammer/axe, spear, unarmed cestus, bow and crossbow categories. Full Godot native tests, Allegro, atlas export/validation and Windows/Linux desktop exports passed in CI run 47580714804 (commit 3d612c39).
- Capture-based review across heavy weapons, spears, fists, bows and crossbows remains required.

## P70 — Weapon-specific impact spark signatures (2026-12-05)
- Arena spawn helpers now accept weaponType, base weaponDamage and ranged. The event router passes actual equipped weapon metadata through solo/team hit, stagger and fall effect spawning.
- Directional spark signatures: heavy 5+ damage spreads 2.35 radians / 1.22 force scale; 4 damage spreads 2.15 / 1.14; standard sword remains 1.9 / 1.0; unarmed 1.10 / 0.80; spear 0.95 / 1.05; ranged 0.82 / 0.72. Damage impactScale multiplies weapon spark force. Parry pattern deliberately remains independent.
- Native test measures first-to-last particle angular span and first-particle speed for sword, heavy, spear, unarmed and ranged impacts; Node contracts verify every profile and metadata route.
- Full Godot 4.7.2 import/native suite, Allegro pipeline, production atlas export/validation, atlas artifact upload and Windows/Linux desktop builds passed in CI run 47581288303. Capture-based 3v3/5v5 spark-density review remains open.
- Capture review is still required to judge effect density in full 3v3/5v5 scenes; code-level comparisons are not a substitute for rendered review.

## P71 — Reproducible native 3v3 arena capture (2026-12-05)
- Added `tools/capture_team_combat_review.gd`, a fixed-seed Godot SceneTree tool. It loads the actual GameDatabase, creates 3v3 fighters from six schools, equips gladius/trident/sica versus spatha/hasta/axe, starts the production `CombatSimulator.start_team_bout(..., "triple_melee")` path and renders `ArenaStage` for up to 140 frames (7 seconds of deterministic simulation) before saving a 1440×810 PNG.
- The capture checks image dimensions and varied pixel samples to reject blank output. Workflow installs Xvfb and Mesa software GL, runs Godot with the project's GL Compatibility renderer and uploads `art/generated/arena-combat-review-3v3.png` as `blood-and-laurel-native-3v3-arena-review`. It also fails unless the seeded fight emits at least one hit/stagger/parry/fall event, so a static roster pose cannot pass as a combat capture. It additionally requires at least two living fighters on each side to avoid capturing only the terminal pile-up.
- Added `tests/native-team-arena-capture.test.cjs` to verify fixed seed, production simulator/renderer usage, capture validation and CI artifact wiring.
- First CI run must prove the headless runner can produce a valid rendered screenshot. Do not claim visual review complete until the artifact is downloaded and inspected; no 60 FPS performance claim is implied.


## P71 CI correction — 2026-12-05
- The first P71 CI attempt on `925ef44` stopped in `tests/native-team-arena-capture.test.cjs`: its output regex expected `impacts` immediately followed by `varied_samples`, but the capture tool correctly emits `alive=players:enemies` between those fields.
- This is a stale source-contract matcher, not a Godot parse/runtime or renderer failure. The workflow skipped downstream native tests, Allegro, atlas export/validation, screenshot upload and Windows/Linux exports because the Node contract step failed.
- Corrected the matcher to allow intermediate telemetry while still requiring both metrics. The capture source and combat behavior are unchanged. Await CI for the correction before claiming P71 or the current desktop builds complete.
