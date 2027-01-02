# Roadmap — Blood & Laurel

## Design pillar — A living ludus with a distinct identity

- [ ] P285 navigation and dossier presentation: ten 9x9 pixel navigation icons, grouped separators, active section highlighting, larger Stage 2 dossier portraits and whole-number skill-point display. Isolated on `claude/menus-visual`; exact-head CI and normal-scale Windows review pending.

- [x] P267 native gladiator helmet readability: add a restrained two-tone pixel glint to rigid metal helmets on the original 32×40 grid; regenerate and inspect the fighter atlas while preserving hood, pose and atlas behavior.
- [x] P268 arena fighter scale: raise 3v3 gladiators from 4× to 5× nearest-neighbour scale while preserving 3× 5v5 spacing, 6× solo combat and grounded foot placement.
- [x] P269 3v3 lane-depth readability: increase screen-space lane separation for 5× fighters while preserving 5v5 projection and exact foot contact.
- [x] P270 arena status clarity: keep health/stamina plates from overlapping in clustered fights, with a subtle team-colored connector when a plate moves.
- [x] P271 status plate connector visibility: draw the shifted-plate connector after all plates so later plates in a stack cannot paint over it; add a native placement regression for the nearest-clear-row logic.
- [x] P272 native combat impact feedback: weapon-weighted hitstop, clean-hit flash, one-frame contact smear and ballistic damage labels; exact-head CI and GTX 1080 re-verification passed.
- [x] P273 gladiator body-model pass: add sixteen school-authored shoulder/pelvis/leg/torso profiles while preserving 32×40 geometry, four physique profiles, equipment layers and approved pose IDs. Exact-head Game/Godot Native CI passed; OpenCode approved the visual atlas and 1v1/3v3/5v5 captures on the GTX 1080. Physique deltas within each school remain a small art follow-up.
- [x] P274 integration P271→P272→P273: sequentially consolidate the verified arena overlay, impact-feedback and school-specific gladiator model branches. Exact-head CI and integrated GTX 1080 review passed on `ff7b8dafcc7e11ec2af4f91d2bcd12fa47069a68`; branch remains isolated from `main`.
- [ ] P275 physique readability: make lean/athletic/stocky/heavy anatomy visibly distinct across all sixteen schools while preserving school identity, equipment layers, weapon grips, grounded feet and all 24 approved poses. Exact-head CI and GTX 1080 visual review pending.
- [x] P276 full-track physique readability: all 16 schools × 24 pose frames × 6 physique pairs pass the 80-pixel body-region threshold; Laquearius lean/athletic pose distinction corrected without moving grips, feet or frame IDs. Exact-head Game CI passed 824/824 on Ubuntu and Windows; Godot Native CI passed all 58 required steps, including atlas/Allegro, Arena captures, sustained performance profile and Windows/Linux exports. Hosted performance used Mesa llvmpipe (p95 16.67 ms); manual GTX 1080 visual/performance review remains pending. Verified code SHA: `53e0b4f8f530773c0519f559c33b3511120b0c23`.
- [x] P277 arena physique readability: enforce per-physique silhouette floors after school offsets so lean/athletic/stocky/heavy keep a readable width progression at real arena scale; lower the shoulder-width floor from 8 to 7 px; strengthen the Laquearius lean/athletic pair and add all-school native/Node progression guards. Local Godot 4.7.2 verification passed (Node 828/828, atlas SHA `ed714265...`, native suite exit 0, GPU arena captures exit 0). Exact-head Game CI `52598387460` and Godot Native CI `52598387513` passed on `b84f3309f5e4f53cddda701169f6719f413d3539`; owner GTX 1080 visual and sustained frame-budget review passed on the same code (stable p95/p99/max 16.67 ms, 0 frames over budget in 1v1/3v3/5v5). P277 is approved for the integration decision and remains isolated from `main`.
- [ ] P278 combat articulation weight transfer: at gait stride extremes only the swinging leg gains profile foot lift/knee bend while the planted support foot and knee keep authored ground contact, so mobile/hunter approach and retreat settle onto the support leg instead of floating 1 px; preserve all pose IDs, grips, pivots, armor layers and P277 silhouettes. Local Godot 4.7.2 verification passed (Node 832/832, native suite exit 0, physique/attack/recovery atlas hashes unchanged, GTX 1080 arena captures exit 0). Exact-head Game CI `52818885470` and Godot Native CI `52818885509` passed on `5a8d965579ba0b3898685502e9d90ca476b6f1bf`.
- [ ] P279 impact gore flecks: deterministic blood flecks on the struck torso in the six authored impact poses only (hit frames draw three, stagger two, knockdown one, existing blood palette), drawn after silhouette fitting so scaling cannot merge them; preserve pose IDs, grips, pivots, P278 gait transfer and P277 silhouettes across all sixteen schools. Local Godot 4.7.2 verification passed (native suite exit 0, impact atlas gore delta +2/+1/+1 in all 96 cells, other atlas hashes unchanged, GTX 1080 arena captures exit 0). Exact-head Game CI `52820921560` and Godot Native CI `52820921559` passed on `883e5ed02b912c8aecf6ad95fd009d775cb0b176`.
- [ ] P280 slimmer proportions and wider arena: slimmer bodies (base profiles and physique floors one step lower, rendered clamps torso 5..11 / waist 4..10 / leg 3..7 / shoulder floor 6), a smaller head (crown row removed, helmet one row shorter, chin anchoring preserved) and fighters one integer display step smaller (solo 5x, 3v3 4x, 5v5 2x) in the same arena frame; P277 progression shape, grips, P278 gait transfer, P279 impact flecks and school identity preserved. Local Godot 4.7.2 verification passed (native suite exit 0, relevant Node contracts 47/47, GTX 1080 arena captures exit 0). Exact-head Game CI `52824785126` and Godot Native CI `52824785174` passed on `b24d31b6d0cc4827fd32d6e1b443a1797a1e2f38`.
- [ ] P281 lethal-hit violence and living arena: larger animated crowd and four flickering torches with warm glow, stronger sun/sand contrast with wall shadow and vignette, camera shake + impact flash and directional blood jets on heavy/critical hits (presentation only, no rule/cadence change), escalated impact gore spray with a severed forearm on fall frames, and display scales restored to solo 6x / 3v3 5x / 5v5 3x for legibility (P280 slim bodies/head kept). Local Godot 4.7.2 verification passed (native suite exit 0, GTX 1080 arena captures exit 0, impact atlas gore delta uniform). Exact-head Game CI `52829507971` and Godot Native CI `52829507640` passed on `c8ede53ec853878b99ea4facea22e1fd0450ca7a`.
- [ ] P282 severed forearm and gut wound visibility: fall frames draw a larger severed forearm on the ground beside the fighter (6 px, red cut end) and an exposed gut wound cluster at the waist, on top of the P281 spray; presentation only, no rules/cadence change. Local Godot 4.7.2 verification passed (native suite exit 0, impact atlas changed only in fall frames, GTX 1080 arena captures exit 0). Exact-head Game CI `52956430470` and Godot Native CI `52956430469` passed on `dfe8453e7b702633ab0dad0370625e98539e9347`.

> Continuity checkpoint: [Argos handoff](docs/ARGOS_HANDOFF.md) — active branches/PRs, verified CI, implementation state and next actions.
>
> Continuity rule: preserve the historical docs/ARGOS_HANDOFF.md as an append-only record; the newest dated implementation checkpoint belongs in a numbered supplement linked below.
>
> **P259 historical handoff supplement:** [docs/ARGOS_HANDOFF_P259.md](docs/ARGOS_HANDOFF_P259.md).
> **P260 historical handoff supplement:** [docs/ARGOS_HANDOFF_P260.md](docs/ARGOS_HANDOFF_P260.md).
> **P262 historical handoff supplement:** [docs/ARGOS_HANDOFF_P262.md](docs/ARGOS_HANDOFF_P262.md).
> **P263 historical handoff supplement:** [docs/ARGOS_HANDOFF_P263.md](docs/ARGOS_HANDOFF_P263.md).
> **P264 historical handoff supplement:** [docs/ARGOS_HANDOFF_P264.md](docs/ARGOS_HANDOFF_P264.md).
> **P266 historical handoff supplement:** [docs/ARGOS_HANDOFF_P266.md](docs/ARGOS_HANDOFF_P266.md).
> **P267 historical handoff supplement:** [docs/ARGOS_HANDOFF_P267.md](docs/ARGOS_HANDOFF_P267.md).
> **P268 historical handoff supplement:** [docs/ARGOS_HANDOFF_P268.md](docs/ARGOS_HANDOFF_P268.md).
> **P269 historical handoff supplement:** [docs/ARGOS_HANDOFF_P269.md](docs/ARGOS_HANDOFF_P269.md).
> **P270 historical handoff supplement:** [docs/ARGOS_HANDOFF_P270.md](docs/ARGOS_HANDOFF_P270.md).
> **P271 historical handoff supplement:** [docs/ARGOS_HANDOFF_P271.md](docs/ARGOS_HANDOFF_P271.md).
> **P272 historical handoff supplement:** [docs/ARGOS_HANDOFF_P272.md](docs/ARGOS_HANDOFF_P272.md).
> **P273 historical handoff supplement:** [docs/ARGOS_HANDOFF_P273.md](docs/ARGOS_HANDOFF_P273.md).
> **P274 historical handoff supplement:** [docs/ARGOS_HANDOFF_P274.md](docs/ARGOS_HANDOFF_P274.md).
> **P275 historical handoff supplement:** [docs/ARGOS_HANDOFF_P275.md](docs/ARGOS_HANDOFF_P275.md).
> **P276 historical handoff supplement:** [docs/ARGOS_HANDOFF_P276.md](docs/ARGOS_HANDOFF_P276.md).
> **P277 historical handoff supplement:** [docs/ARGOS_HANDOFF_P277.md](docs/ARGOS_HANDOFF_P277.md).
> **P278 historical handoff supplement:** [docs/ARGOS_HANDOFF_P278.md](docs/ARGOS_HANDOFF_P278.md).
> **P279 historical handoff supplement:** [docs/ARGOS_HANDOFF_P279.md](docs/ARGOS_HANDOFF_P279.md).
> **P280 historical handoff supplement:** [docs/ARGOS_HANDOFF_P280.md](docs/ARGOS_HANDOFF_P280.md).
> **P281 historical handoff supplement:** [docs/ARGOS_HANDOFF_P281.md](docs/ARGOS_HANDOFF_P281.md).
> **P282 historical handoff supplement:** [docs/ARGOS_HANDOFF_P282.md](docs/ARGOS_HANDOFF_P282.md).
> **Latest handoff supplement:** [docs/ARGOS_HANDOFF_P285.md](docs/ARGOS_HANDOFF_P285.md).

Blood & Laurel must be more than a mechanically complete management simulator. Its visual and sensory identity is a core product pillar: the player should enjoy returning to the ludus and spending time there, even between arena events.

- [ ] Bring the full game's visual identity substantially closer to Domina: grounded Roman pixel-art atmosphere, bold readable character silhouettes, restrained earthy/stone/iron palette, compact purposeful interfaces, coherent menu/ludus/roster/market/skill-tree framing, dramatic but legible arena staging and restrained combat effects. Keep every asset and composition original.
- [ ] Make the ludus feel inhabited: visible gladiators and staff, training, idle routines, recovery, social encounters, and small ambient moments.
- [x] P183/P184 first anatomy and school-identity pass: refine all sixteen 32×40 side-facing body profiles across lean/athletic/stocky/heavy physiques; compact the head and footwear; add school-specific helmets, shields, mantles, weapons and asymmetric gear silhouettes; keep the class cues visible through the 24-pose base track.
- [x] Protect recognizability with native rendered-image regressions: every school body profile differs for all four physiques; every class signature survives all 24 poses; standalone signature masks differ pairwise by at least 16 pixels and complete black silhouettes differ pairwise by at least 40 pixels.
- [x] P185 knockdown refinement: the terminal hit/fall frame settles both feet and legs on the floor, and all six hit/stagger/knockdown poses remain visibly distinct across all sixteen schools and four physiques; verified by exact-commit Godot Native CI run `48146549971` (native tests, Allegro atlas validation, 1v1/3v3/5v5 and UI captures, Windows/Linux exports). Manual launch and frame-time profiling remain open.
- [x] P186 articulated weapon arm: anchor the shoulder to the ribcage and author 24 pose-specific elbow offsets so the upper arm and forearm bend independently while the wrist remains connected to the exact weapon grip/contact point; validated by fixed-shoulder/fixed-wrist native pixel regression and exact-commit CI `48150065540`. Visual quality remains an iterative pass, not final art approval.
- [x] P187 physique- and weapon-family-specific arm shaping: articulated arm width now scales across 3–5 whole pixels by recruit physique; spear/trident, bow, heavy and rapid weapon families apply distinct elbow-line biases while preserving the exact wrist/grip/contact anchor. Native regressions cover the three widths and all weapon bias families; exact-commit CI `48151433675` passed. Visual direction remains iterative, not final art approval.
- [x] P187 physique- and weapon-family-specific arm shaping: articulated arm width now scales across 3–5 whole pixels by recruit physique; spear/trident, bow, heavy and rapid weapon families apply distinct elbow-line biases while preserving the exact wrist/grip/contact anchor. Native regressions cover the three widths and all weapon bias families; exact-commit CI `48151433675` passed. Visual direction remains iterative, not final art approval.
- [x] P188 shield-side anatomy: connect the far shoulder through a pose-authored elbow to the shield's inner grip, layering the forearm over the shield face while keeping the grip, weapon-side arm and 24-frame atlas indices fixed. Native render regressions check scutum/parmula/hoplon grip anchors, visible elbow articulation and no weapon-arm movement; exact-commit CI `48167703162` passed. Atlas reviewed at 8× nearest-neighbour; live combat review and final art approval remain open.
- [x] P189 school-specific forearm protection: added sixteen distinct 32×40 bracer/manica/wrap families with whole-pixel bands along the weapon forearm while preserving the weapon wrist/contact anchor. Native pixel regressions prove visibility for Murmillo, Retiarius, Sagittarius, Pugilist and Spartan; the Cestus wraps sit nearer the elbow so the fist does not cover them. Exact-head CI `48172862446` passed (172 Node contracts, all native suites, Allegro/atlas validation, captures and Windows/Linux exports). Reviewed all sixteen school rows at 8× nearest-neighbour and selected arm-guard schools at 24×; atlas-level review only, not final art approval.
- [ ] Continue the art pass across every approach/retreat/strike/recoil/fall track: make joints, shoulder/elbow layering, knees, weapon grips and impact silhouettes more natural; refine school-specific armour and anatomy from enlarged runtime captures. P183–P189 are incremental renderer refinements, not final art approval.
- [ ] Give important people visual continuity through portraits, equipment, scars, age, reputation, and recognizable combat styles.
- [x] Make estate buildings feel like distinct physical places in a coherent courtyard, not only upgrade cards or isolated menus (first spatial map pass).
- [ ] Establish native-resolution layered pixel art on deliberate low-resolution grids (including the 32×40 fighter pipeline), displayed with integer nearest-neighbour scaling: expressive silhouettes, nuanced limited material ramps, readable animation, cool stone/marble, heraldic reds, garden greens and restrained bronze accents.
- [ ] Build atmosphere through seasonal lighting, weather, ambient sound, music, and meaningful transitions between management and combat.
- [x] Add restrained native arena crowd motion: staggered pixel-scale spectator movement, sparse cheers, bounded ambient redraw cadence, and reduced-motion support.
- [x] P234 Arena performance split: cache stable sky/city/seating/track/sand in a one-shot SubViewport; render the spectator/arcade/banner/torch layer independently at 12 Hz while fighters and combat effects remain live. Exact-head Godot Native CI [49464500264](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500264) passed 47/47 steps; exact-head Game CI [49464500234](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500234) passes 695/704 on both OS, with only the nine owner-paused anatomy/physique contracts remaining.
- [x] Capture and review the native 1440×810 Arena at 1v1/3v3/5v5 and six-frame 3v3 motion strip. Stable p95/p99 are 16.67 ms for all three fight sizes in the second 11-second CI window; this is Mesa llvmpipe software-render evidence, not target-GPU approval.
- [ ] Run a manual Windows/Linux desktop playthrough and verify p95 on the owner's target GPU; CI exports and software rendering are not a hardware sign-off.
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
- [x] P253 provenance audit: verified all 23/23 archive file hashes and byte-for-byte matches at source-import commit `9e5cd3b980a530505a7cf585cb6877539935fe97`. The earlier 7-match/16-mismatch claim was based on the wrong comparison point and is superseded. Classified the 14 files changed after import; no import divergence was found. See [Iteration 07 provenance report](docs/ITERATION-07-PROVENANCE-AUDIT.md) and [corrected SHA-256 manifest](docs/ITERATION-07-SHA256-MANIFEST.md).
- [x] Add a strict, hash-verified importer and a GitHub workflow for the one-time source bootstrap.
- [x] Add automated post-import checks for Ubuntu/Windows and a Windows packaging job.
- [x] Upload the verified archive once to `project-source/Blood-and-Laurel-iteration-07.zip`.
- [x] Confirm the importer commits all 23 source files without overwriting repository documentation.
- [x] Confirm Ubuntu CI passes from the GitHub checkout.
- [x] Confirm Windows cross-platform tests pass from the GitHub checkout (64/64 on Windows runner).
- [x] Confirm the Windows workflow produced installer and portable artifacts (P7B run `47376293660`).
- [ ] Historical Iteration 07 Electron/browser installer and portable launch smoke tests remain unperformed. Keep separate from the current Godot 4.7.2 owner-machine playthrough and target-GPU profiling; hosted build artifacts are not manual runtime verification.

Tracking:
- [Verification report](docs/VERIFICATION-REPORT-2026-12-04.md)
- [Phase 02 relationship design](docs/PHASE-02-RELATIONSHIPS.md)
- [Arena combat formats](docs/ARENA-COMBAT-FORMATS.md)
- [SHA-256 manifest](docs/ITERATION-07-SHA256-MANIFEST.md)
- [One-time import instructions](docs/SOURCE-IMPORT.md)
- [Iteration 07 source provenance and hash reconciliation — issue #5 (keep open)](https://github.com/franfische-spec/sands-gladiatus/issues/5)
- [Combat balance investigation](https://github.com/franfische-spec/sands-gladiatus/issues/4)

## Estate development — Ludus, villa, and grounds

- [x] P266 visual scale correction: default Godot window matches the authored 1600×900 viewport so the yard, fighters and interface retain their intended desktop readability; owner-machine rendered review and startup-size contract passed. Smaller-display review remains open (see [P265 handoff](docs/ARGOS_HANDOFF_P265.md)).

- [x] Expand the estate design beyond the current core facilities into optional martial, care, housing, craft, animal, logistics, administration, security, commercial, residential, cultural, and productive-land branches.
- [x] Separate the working ludus, the lanista's private/social villa, and the surrounding productive grounds as distinct development layers; keep the public arena entirely separate from the estate map.
- [x] Define specialization identities, visible construction rules, land/staff/upkeep trade-offs, contextual unlocks, and a staged first playable slice.
- [ ] Build a data-driven facility catalog and save-safe estate state while preserving all existing upgrade IDs and effects.
- [ ] Add optional construction projects, land parcels, footprint previews, staffing, materials, upkeep, repairs, and weekly operation.
- [ ] Add the first playable optional facilities across martial training, care, craft, villa/social, and productive-ground categories.
- [x] Record the requested optional estate additions in the design specification: gladiators' sanctuary, architect's office/works yard, player-assigned private chambers, a physical Hall of Champions, Palus posts, log carries, footwork lanes and shield-wall stations.
- [ ] Implement those additions as visible, save-safe, buildable facilities with assignments, capacity, staffing, material/upkeep costs, progression and contextual events.
- [ ] Render built and upgraded structures as physical changes to the ludus/villa map; unbuilt facilities must not appear.
- [ ] Connect villa and estate development to visitors, patrons, household events, rival houses, and long-term legacy without duplicating fighter skill-tree progression.
- Tracking: [Ludus, villa, and optional estate development design](docs/DESIGN-LUDUS-VILLA-EXPANSIONS.md)

## Household legacy — adoption, rewards, and the Hall of Champions

**First playable slice added on `feat/household-legacy-adoption-honors-07`:**
- [x] Persist adoptive household ties separately from formal adoption; active gladiators can accept a household/foster-son bond without losing legal status or arena career, while formal adoption is reserved for freed fighters.
- [x] Gate adoption on a bounded trust-versus-fear willingness check, record accepted ties in the household chronicle and fighter career history, and migrate old saves safely.
- [x] Add one-time champion honours: a personal purse, a laurel title, and a protected retirement fund. Rewards require a proven career and do not inflate combat stats.
- [x] Add an optional Hall of Champions landmark, unlocked at 100 renown and 300 denarii, with separately commissioned plaques, busts, or statues for eligible living and fallen champions.
- [x] Preserve monument inscriptions, fighter identity, school, record, fate, commission type, and day in save data; show the built hall on the estate map.

The remaining items below are still planned: richer family-tree and succession UI, explicit reactions from relatives and rival houses, motivation-specific reward preferences, patron sponsorship, multi-wing curation, annual remembrance, and more detailed memorial visits.

- [x] Define adoption as a persistent family/legacy decision: distinguish household or foster bonds from formal adoption, account for the gladiator's wishes and status, and preserve their identity and career.
- [x] Define meaningful rewards for gladiators and greater honors for champions, including material rewards, privileges, titles, freedom/manumission, retirement support, and household recognition—with costs and social consequences.
- [x] Design an optional physical Hall of Champions that commemorates living and fallen champions with individually commissioned statues, busts, plaques, inscriptions, and curated memorial wings.
- [ ] Implement save-safe household/family relationships and a family chronicle, including consent, adoptive ties, succession implications, and reactions from existing relatives and houses.
- [ ] Implement a reward and honors framework driven by meaningful career achievements, personal motivations, service, and campaign context; avoid repetitive reward farming and combat-stat inflation.
- [ ] Add the optional Hall of Champions as a buildable estate landmark with staged construction, costs/materials, placement, and persistent memorial records.
- [ ] Allow the player to commission and curate monuments for qualified living champions and fallen champions; preserve retired/deceased fighter records beyond the active roster.
- [ ] Connect adoption, honors, and memorial visits to household routines, visitors, relationships, annual remembrance, and long-term legacy events.
- Tracking: [Ludus, villa, adoption, honors, and memorial development design](docs/DESIGN-LUDUS-VILLA-EXPANSIONS.md)

## P1 — Core ludus gameplay

> **Godot migration status (2026-12-08):** the completed multi-bout/card bullets below describe the imported legacy baseline. The current Godot Arena still runs one bout per `BEGIN BOUT`; the native chained-card lifecycle, intermission and save-safe resource ledger are not yet ported. See [Godot-native chained arena cards](docs/ARENA-CHAINED-CARDS-DESIGN.md).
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
- [x] Add visible estate building cards and four functional facilities: thermae, expanded barracks, communal kitchen, and stables. The Stables are entered from the Ludus via a dedicated `VISIT THE STABLES` button and render as their own screen.
- [x] Build a pure multi-combatant round resolver with per-fighter actions, targeting, guard, special techniques, enemy retaliation, outcomes, and trusted-partner coordination.
- [x] Integrate live team selection, per-gladiator target selection, autonomous ally/enemy actions, round resolution, casualties, injuries/scars, shared-victory bonds, rewards, and team save/load.
- [x] Add the first persistent chariot simulation layer: vehicle integrity, horse stamina, handling, speed, driver orders (steer, charge, brake, recover), collisions, overturns, driver impact damage, and disabled-cart states.
- [x] Add deterministic individual horse profiles with endurance, speed, strength, temperament, and team bond; these traits now influence charge stamina, acceleration, impact, handling, and overturn risk.
- [x] Add driver/support crew roles (archer, shield-guard, spotter) and deterministic track surfaces (packed, deep, rutted, damp sand) that modify acceleration, stamina, impact, handling, and overturn risk.
- [x] Add an optional **Skip Fight / Quick Resolution** flow: resolve the encounter without watching each combat turn, using the same combat rules and RNG/result pipeline, then show a concise battle report with casualties, injuries, rewards, and notable events. Skipping presentation must not make outcomes consequence-free; preserve the normal fight as the default.
  - Godot uses the same 0.05 s live simulation step for watched and skipped bouts and the normal result pipeline. The read-only report lists fighter HP changes, opponents down, rewards, morale, falls and rival events. P199/P200 now persist native deaths, nonfatal injuries, recovery and career consequences for the current one-bout flow; chained-card intermission and its save-safe resource ledger remain separate work.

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
- [x] Connect bonds to shared arena victories and rescue interventions; trusted active partners coordinate in team combat and record successful protection events.
- [x] P199: persist native arena death outcomes and reciprocal partner-death history exactly once; verified by Godot Native CI run 48190514492.
- [x] Expand bond-driven morale and combat effects beyond the first arena hooks: real paired drills create reciprocal respect; trusted/strained active ties modestly shape weekly training effort and household atmosphere; continuous combat uses reciprocal bonds for rescue priority and coordinated focus; team victories and rescue events persist in personal histories.
- [x] Add a richer personal relationship-history UI showing trust, respect, resentment, admiration, obligation, and recent event provenance.

## P4 — Injuries, mastery, mentorship, and retirement
- [x] Audit existing scars, injury chronicle, and Doctore career before adding overlapping systems; preserve the existing bounded scar/chronicle and Doctore progression systems.
- [x] Add paid rehabilitation for chronic scars: the scar stays in the career record while its lasting attribute penalty can be treated; Medicus upgrades reduce cost.
- [x] Expand acute injuries beyond a generic recovery timer, with named wound types, severity, differentiated treatment, temporary combat effects, and delayed chronic-scar risk in the legacy runtime.
- [x] P200: port the full acute-injury lifecycle into Godot: nonfatal-hit creation, repeated-trauma merge, affected-stat penalties, daily recovery, Medicus treatment, severe-trauma scar creation, scar rehabilitation, salve interaction and backward-compatible save normalization. Exact-head CI `48194254851` passed all 35 executed steps, including the dedicated injury suite, Allegro/atlas validation, UI/arena captures and Windows/Linux exports.
- [x] Add individualized mentorship milestones, instructor knowledge transfer, and school-specific technique teaching; keep transfers individual and reuse the existing cross-school loadout and skill-point cost.
- [x] Add irreversible veteran retirement with limited Senior Instructor, Veteran Medicus, and House Envoy roles, preserving career influence and post-arena contributions.
- [x] Expand freedom after retirement, release veteran posts when service ends, reward earned post-ludus influence, and unify arena, injury, mentorship, retirement, and freedom milestones in a persistent career chronicle.
- [x] Add later-life legacy encounters for freed champions and former veterans, with role-specific decisions, bounded return visits, and events recorded in their career chronicle.

## Cross-system progression — Skill trees, specializations, and balance

- [x] Audit the complete progression ecosystem: Lanista skills, all 16 fighting-school/class skill trees, individual gladiator techniques and passive abilities, Doctore/instructor specializations, weapon proficiencies, and cross-school mastery; document effect coverage, unlocks, progression pacing, and balance risks. The original 80-node inventory has since been expanded to 350 school nodes.
- [x] Expand and deepen each tree with distinct identities, meaningful build paths, situational strengths, trade-offs, and deeper combat doctrines; keep both specialization paths viable.
- [x] Correct the tree inventory: 16 schools existed at the 80-node baseline; the progression expansion now contains exactly 350 unique nodes.
- [x] Extend all 16 schools while preserving every original node ID and save value: one level-2 foundation, two long specialization paths through levels 22, and symmetrical level-24 capstones in seven schools.
- [x] Introduce a bounded deterministic vocabulary of school passives that change tempo, stamina costs/recovery, parry, riposte, evasion, pressure, balance damage, guard penetration, reach, criticals, and weapon-family output; preserve caps and event/log feedback.
- [x] P228: port the eight existing Lanista disciplines into native Godot command, household, and influence branches with save-safe progression, prerequisites, XP/points, a native UI, and live campaign effects; exact-head Native CI [48437570204](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48437570204) passed.
- [x] P229: add the first mutually exclusive Household policy fork: House Steward preserves grain, while Yard Prefect shortens specialist-facility training in exchange for per-trainee weekly food upkeep; unpaid drills do not progress. Exact-head Native CI [48437570204](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48437570204) passed.
- [ ] Expand Lanista beyond the legacy eight with deeper personnel roles, recruitment/retention, and further mutually meaningful strategic trade-offs.
- [x] P230 first native Doctore teaching slice: appoint living or retired Instructor-role teachers; add Itinerant Master/Schoolmaster identities, capacity-limited pupils, five weekly lesson plans, bounded attribute/morale/recovery effects, teaching XP, save compatibility and Training Yard UI. Exact-head Godot Native CI [48441409488](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48441409488) passed.
- [ ] Extend Doctore specializations with mentorship-driven technique transfer, deeper school-specific teaching and additional instructor skills; preserve existing mentorship bonds and fighter skill IDs.
- [ ] Preview complete specialization paths and future node costs before commitment; evaluate a costly, limited retraining option that preserves career history.
- [ ] Add repeatable progression-balance simulations across all 16 schools, both paths, novice/mid/late builds, weapons, combat formats, weather, and mentorship states.
- [x] Expand the school catalogue to exactly 350 unique nodes across all 16 schools: 16 shared roots, two 10-node paths per school, and 14 level-24 capstones distributed symmetrically across seven schools.
- [x] Make rewards improve at every deeper specialization tier: attribute gains rise from +1 to +4, package scaling rises from 1.0× to 2.4×, and later tiers combine additional combat effects rather than replacing earlier bonuses.
- [x] Connect the new passive channels to live combat behavior, autonomous AI decisions, and visible riposte reactions; all 350 nodes are covered by deterministic structure/effect tests.
- Tracking: [Cross-system progression expansion and balance design](docs/DESIGN-CROSS-SYSTEM-PROGRESSION-EXPANSION.md)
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
- [x] Persist native arena deaths exactly once: zero-HP fighters become fallen, receive permanent career-history entries, affect house morale/renown once, and notify bonded companions through reciprocal partner-death history; save/load and duplicate-settlement regressions added ([CI 48190514492](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48190514492)).
- [ ] Port multi-bout arena cards to Godot with a persistent active-card save lifecycle, exactly-once bout settlement, player-directed intermission recovery and ranged-ammunition continuity; see [native chained-card design](docs/ARENA-CHAINED-CARDS-DESIGN.md).
- [x] Add dual-wield loadouts and Dimachaerus/Samurai mastery progression.
- [x] Add persistent per-fighter weapon proficiencies that improve through relevant use, with ten mastery ranks and bounded live-combat gains.
- [x] Add unarmed combat proficiency and deterministic disarm attempts; grapples and counters remain open.
- [x] Connect disarmed/fallen weapons to arena state so compatible weapons can be recovered and used by either side; persist recovered loadouts.
- [ ] Expand the forge into repair, upgrade, crafting, material and master-smith systems.
- [ ] Integrate equipment tiers, quality, wear, provenance and legacy weapon histories with the economy and generational system.

- [x] P201: re-audit legacy P8 issues #4, #13 and #14 against Godot 4. The solo ranged cadence gap from #13 is implemented by native P195/P196 (range bands, ammunition/reload, sidearm fallback, weather drift and school signatures); automated CI passes, with manual desktop review still open. The #14 Beast Hunt defense-floor finding is legacy-only because Beast Hunt is not yet in the Godot runtime; no native defense tuning was made. Issues #4/#13/#14 remain open with their migration status documented.
- [x] P202: document the exact legacy Beast Hunt mode, ordered beast profiles, regional/weather scaling, beast-specific damage/guard rules, Bestiarius bonuses, reward formulas and the single/team recovery discrepancy. CI run 48206396329 passed on the exact source head with all tests, captures, atlas validation and desktop exports. No recovery or chained-card lifecycle was implemented; owner approval remains required.
- [x] P203: add the versioned three-beast data catalogue and deterministic native beast identity/damage/guard/weather/Bestiarius rule primitives, while rejecting beasts from generic gladiator combat until a dedicated encounter controller exists. No event stages, rewards, save lifecycle, recovery, balance tuning or art are implemented. Exact-head Godot Native CI run 48207730290 passed all 36 executable steps; diagnostics upload skipped with zero failures. Windows/Linux exports, atlas validation and required captures succeeded.
- [x] P204: add schema-2, data-driven movement and attack profiles for the Syrian Wolf, Numidian Lion and Old Lion, with pure profile validation, bounded movement-step distance, attack reach/cooldown readiness and malformed-profile rejection tests. Exact-head Godot Native CI run 48341346947 passed all 36 executable steps on implementation commit 20cca97b58784eca6816b2ea37d1557151bbad29; Windows/Linux exports, atlas validation and arena/Ludus/UI captures succeeded. These are initial native tuning baselines, not legacy values; no live creature controller, event lifecycle, recovery, rewards, save state, damage tuning or art was added.
- [x] P205: implement the deterministic single-fighter/single-beast Godot encounter controller using P204 movement/cadence and P203 beast rules. Includes telegraphed creature attacks, wind-up/recovery, reach, guard, weather evasion/slip, standard fighter combat behavior and seeded native regressions. Merged via PR #28 at 0ba13d5538a7a2eb9d37dd538b7a24f773a7086a. Exact-head Godot Native CI run 48344429581 passed all 36 executable steps including the dedicated single-beast test, captures, atlas/Allegro validation and Windows/Linux exports. No chained card, special rewards, recovery, save lifecycle, Arena UI or character art was added.
- [x] P206: expose a standalone Beast Hunt challenge in the native Arena, with a 160-renown gate, one eligible gladiator against one region-scaled creature, dedicated beast weather, standard one-bout settlement, and original 32×40 wolf/lion/old-lion sprites. PR #29 merged as `b66d1f7bc844a87af413a2b29d41883885340c51`; exact PR-head Godot Native CI run [48348730698](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48348730698) passed, including the native beast visual/ArenaStage test, Godot 4.7.2 import/boot, atlas validation, captures and Windows/Linux exports. Chained stages, custom rewards, inter-stage recovery and chained-run save lifecycle remain owner-approval gated.
- [x] P254: corrected native single-beast defense-floor dead zones with unbiased stochastic rounding while retaining 65% expected armor bypass, minimum-one damage, guard/endurance/weather and Bestiarius bonuses. Deterministic native tests cover the 5→6 breakpoint, monotonicity across defense 0–20 and 2,000 stratified samples per defense. Exact-head Game CI [50420945040](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945040) passed all 781 tests on Ubuntu and Windows; Godot Native CI [50420945035](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945035) passed all 333 Node contracts, native gameplay tests, the new mitigation regression, atlas validation and Windows/Linux exports. The legacy three-stage Beast Hunt/recovery/reward lifecycle, complete native school/weather matchup matrix and manual Arena playtest remain open; legacy P8 results are not native evidence.
- [x] P255: completed the native single-bout audit across 16 schools × 3 beast species × 7 weather states, 100 paired seeds per cell (33,600 matches). Exact-head Game CI [50455542291](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542291) passed 784/784 tests on Ubuntu/Windows; Godot Native CI [50455542278](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278) passed all 54 required steps (one optional diagnostics upload skipped, zero failures), including the 336-cell audit, report upload, frame-budget profile and Windows/Linux exports. Outcomes: 31,885 wins, 1,715 losses, 0 draws/timeouts (94.90%). Retiarius 75.9%, Laquearius 83.6%, Murmillo 92.4%; Old Lion remains the hardest beast at 92.5% gladiator wins. Treat these as exploratory single-bout level-1 results, not legacy three-stage P8 rates or a reason for immediate raw-stat changes. The three-stage card/recovery/rewards and manual Arena playtest remain open.
- [x] P256 diagnostic: confirmed that the native Retiarius and Laquearius actor/controller path omits their catalogue feint passives and melee signature actions. `GameDatabase.make_fighter()` retains `techniqueName` but does not transfer `passive`/`feintBonus`; `CombatSimulator` contains no feint action and rejects `feint`/`technique` manual orders. Native spear-vs-melee profiles also trade reach for slower cadence and higher stamina costs. Source evidence and derived profile math are recorded in `docs/NATIVE-SPECIALIST-ACTION-GAP-AUDIT.md`; source-contract regression added. This completes diagnosis only: no runtime/stat/coefficients changed. A separate native feint/signature action port is required before raw-stat balance changes.
- [x] P207: export deterministic in-Arena review captures for the Syrian Wolf, Numidian Lion and Old Lion. Capture the actual Godot-rendered one-fighter/one-beast encounter at the first creature telegraph, plus six-frame motion strips; enforce dimensions, nonblank output, staged actor count and visible motion, then inspect the uploaded artifact before approving animal visual quality. Exact-head Godot Native CI [48350949969](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48350949969) passed, and artifact `16308603047` contains all six 1440×810 stills/animation strips; the three stills and all three strips were opened and visually reviewed. This does not alter delegated gladiator art or the owner-approval gate for chained Beast Hunt economy/recovery.

## P10 — Deep combat simulation and tactical mastery

This phase is a dedicated redesign-and-depth pass for the combat system itself. It is separate from P9's arsenal/forge expansion: new weapons matter, but the objective here is to make every exchange in the arena readable, consequential, tactically rich, and distinct between schools.

- [ ] Audit the full combat pipeline first: solo bouts, team rounds, ranged combat, unarmed/disarms, chariots, multi-bout campaigns, arena state, AI decisions, injuries, and save/load; identify duplicated rules and inconsistent outcomes.
- [ ] Deepen moment-to-moment tactics with meaningful tempo, initiative, stamina/fatigue, posture, guard commitment, recovery windows, distance management, feints, counters, grapples, takedowns, escapes, and weapon control.
- [ ] Give every school a coherent martial identity: preferred distance, rhythm, defensive doctrine, offensive openings, signature sequences, counters, weaknesses, and ways to adapt when disarmed or forced outside its comfort zone.
- [ ] Make weapons and armor interact through reach, weight, balance, speed, handling, penetration, protection, durability, and matchup-specific trade-offs; avoid a single universally optimal loadout.
- [ ] Expand combat AI from choosing isolated moves into reading situations: evaluate health, fatigue, range, equipment, enemy habits, ally positions, personality, training, and arena objectives; allow opponents to learn or adapt without hidden stat cheating.
- [x] Add the first bounded, save-persistent opponent-action memory: combatants observe opposing move patterns and streaks across frames, including attacks, guards, movement, ranged actions, disarms and chariot maneuvers; tactically capable fighters counter repeated guard/strike/feint/technique habits without hidden stat changes.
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
- [x] Integrate the local Roman amphitheatre artwork into the estate hero and arena presentation.
- [x] Add deterministic identity-seeded pixel-art gladiator sprites, with school-specific silhouettes, colors, and ranged weapon profiles.
- [x] Show fighter sprites in the roster and team combatant cards; preserve the existing SVG renderer as a compatibility fallback.
- [x] Add school-colored portrait plates, subtle arena atmosphere, and restrained idle motion.
- [x] Include the sprite renderer in Electron desktop packaging and test its load order.
- [x] Differentiate courtyard building roofs, add readable training-yard props, and extend seasonal/weather ambience across the grounds.
- [ ] Validate courtyard lighting and weather overlays in browser and packaged Electron at desktop and narrow widths.
- [ ] Port the ZIP's bundled typefaces and full original sprite refinements once binary assets can be transferred intact.
- [ ] Add animated arena crowd, spectators, environmental details, and more expressive combat hit/defense reactions.
- [x] Build a spatial ludus courtyard with visible facilities and ambient activity.


## P11 — Visual atmosphere pass 02
- [x] Add a layered material treatment to the application shell, navigation, panels, portraits and management cards without changing gameplay state.
- [x] Deepen the solo arena stage with a warm sand-light pass, subtle ground texture and stronger character separation.
- [x] Add tactile hover/press feedback and a consistent high-visibility keyboard focus treatment.
- [x] Preserve reduced-motion behavior for the new transitions and card movement.
- [ ] Extend the same visual language to every regional arena, team formation and chariot scene after browser playtesting.
- [ ] Validate the full presentation in browser and packaged Electron at desktop, compact and narrow widths.

- [x] Give multi-gladiator bouts a layered arena floor, perspective lines, regional light and a clear separation between arena background and combatant cards.
- [x] Improve allied/opposing fighter portrait stages, impact feedback, action controls and mobile layout for team encounters.


## P13 — Combat arena atmosphere and action readability
- [x] Add localized light shafts, a perspective ground glaze, and low-contrast airborne dust to solo combat scenes.
- [x] Make strike, technique, feint, guard, evasion, fall, and critical/block/evade feedback react through distinct scene and impact treatments.
- [x] Extend the same atmosphere to team encounters, with regional light direction and hit/strike/evasion feedback driven by the existing combatant state classes.
- [x] Give chariot and chained encounters their own track/ground treatment without changing their combat rules.
- [x] Keep all added effects decorative, pointer-transparent, responsive, and compatible with reduced-motion settings.
- [ ] Manually inspect action timing and visual layering in browser and packaged Electron, including narrow layouts and every arena region.


## P14 — Fighting-school choreography and crowd response
- [x] Carry active and opposing school identities into solo arena scenes and team combatant cards.
- [x] Give shield, agile, reach/ranged, and heavy schools distinct attack body mechanics while preserving each weapon's existing choreography.
- [x] Add school-specific team-card strike, evasion, and bracing reactions that remain readable at compact card scale.
- [x] Make the crowd acknowledge clean evasions and forceful exchanges in both solo and team combat.
- [x] Preserve responsive and reduced-motion behavior; all changes remain presentation-only.
- [ ] Validate the new animation timing and visual overlap in browser and packaged Electron across every arena region.



## P15 — Inborn legacies, the Grand Crucible and sealed schools
- [x] Separate birthright traits from fighting schools so a gladiator can be a Duelist or Titan and still belong to any martial school.
- [x] Add the Duelist birthright at a 0.25% ordinary-recruit birth chance, improving intelligence, technique, perception, reflexes and agility.
- [x] Keep the Titan birthright unavailable until the central Titan is personally slain in the all-house Grand Crucible; only then may it appear in future contracts at 0.10%.
- [x] Add the one-time Grand Crucible: three of the player's champions, two representatives from each of four rival houses, and a central Titan, all fighting as independent factions.
- [x] Give the Crucible lasting house consequences, a Titan-Slayer career record, and a reward proportionate to the event's exceptional risk.
- [x] Add the Spartan as a special sealed school, with a distinct hoplite identity, equipment profile and skill tree. Its player unlock conditions remain intentionally undecided.
- [ ] Validate the Grand Crucible's balance, event pacing and rival-house aftermath across multiple long campaign saves.

## P16 — Cohesive ludus, villa and arena presentation
- [x] Refine the global navigation, top bar, headings, panels, buttons, cards, focus treatment and responsive spacing into one visual language.
- [x] Improve the villa map, courtyard, facility cards and the contrast between the working household and arena-facing surfaces.
- [x] Give birthright legacies and sealed-school identity a clear visual treatment without replacing existing school and equipment silhouettes.
- [x] Present the Grand Crucible as a distinct centrepiece event and give its multi-faction battlefield a central Titan stage and grouped rival houses.
- [ ] Complete browser and packaged Electron visual QA at desktop, tablet and narrow mobile widths; inspect every region and every facility level.

## P17 — Continuous combat, tempo and visible interruption
- [x] Introduce a continuous time-step combat engine for standard solo bouts, ordinary team battles and the Grand Crucible; combatants accumulate independent initiative and recovery rather than alternating by side.
- [x] Make action cadence respond to agility, reflexes, technique, injury, equipment burden, weapon weight, stamina, balance and pressure.
- [x] Add persistent combat intent so a fighter can maintain an attack, guard, feint, advance or retreat while the rest of the arena continues to act.
- [x] Add stamina costs, fatigue, recovery windows, combo tempo, balance loss, stagger, evasion, guard commitment, parries, disarms and live engagement distance.
- [x] Feed discrete events into scene choreography, crowd reactions, damage feedback and fighter/enemy combat-state displays.
- [x] Add deterministic core coverage for speed differences, repeated attacks, exhaustion, parry interruption, movement range, faction targeting and Titan final-blow attribution.
- [x] Preserve the full nine-opponent Grand Crucible lineup on save restoration and normalize persistent solo/team orders, target IDs, and chained/chariot specialist actions.
- [x] Honor manually selected team targets and allow the displayed advance/retreat intents to reach the resolver.
- [x] Keep fatal falls in the career record while treating voluntary withdrawal as distinct from a recorded defeat.
- [x] Keep fighter stamina/pace indicators on the continuous clock while exposing horse stamina, handling, integrity, speed, track and crew state as separate chariot telemetry.
- [x] Migrate chained pair encounters to continuous time, preserving chain-yank exposure, partner coordination, linked damage spill, balance disruption and persistent pair state.
- [x] Migrate chariot drivers to independent continuous initiative while preserving horse handling, stamina, track grip/ruts, collision damage, overturn risk, crew roles, and recovery/righting maneuvers.
- [x] Add reciprocal bond-driven coordination to continuous combat: a recent allied attack on the same target can create a capped +1/+2 follow-up bonus; autonomous fighters also prioritize a trusted ally's recent target. Both behaviors are gated by reciprocal trust/respect and low resentment, with admiration/obligation influencing clutch support, a four-second expiry and one-use opening consumption.
- [ ] Audit weapon wear, guard fatigue, knockdowns, grapples, surrender, morale and bond-driven combat reactions against the continuous simulation.
- [ ] Balance simulation pacing, stamina recovery and AI intent across all sixteen schools, equipment weights, weather and team sizes.
- [ ] Verify save/load continuity at arbitrary mid-exchange moments, including orders, stamina, initiative, balance, distance and combat event history.
- [ ] Complete manual visual QA in browser and packaged Electron; verify that every impact, interruption, disarm, stagger and fall remains readable at different frame rates and reduced-motion settings.

## Special event catalogue — major content expansion
The goal is a broad, replayable calendar of exceptional spectacles, not a handful of renamed arena cards. Each event must feel mechanically and narratively distinct, and its cost, risk and rewards must be calibrated to its actual challenge.

- [ ] Build a data-driven event framework with event identity, host/faction, venue, entry conditions, time window, lineup rules, special modifiers, stages, branching decisions, failure consequences and reward tables.
- [ ] Expand the catalogue across distinct families: faction rivalries, multi-house melees, survival gauntlets, elite champion hunts, beast trials, chariot circuits, chained pair contests, ranged exhibitions, night fights, weather trials, regional festivals, patron-sponsored spectacles and rare legendary encounters.
- [ ] Give each event signature rules and readable arena conditions: changing range, limited visibility, terrain hazards, rotating weapons, fatigue pressure, shifting alliances, environmental threats or unique boss phases.
- [ ] Introduce event-specific decisions before and during the challenge: choose a lineup, accept a handicap, protect a partner, target a rival, spend supplies, adapt to changing conditions or pursue an optional objective.
- [ ] Scale entry fees and difficulty to the offered purse; high-risk events must offer meaningful compensation, while failure must have proportionate consequences for injuries, equipment, morale, rival standing and careers.
- [ ] Create rare rewards beyond currency and renown: named equipment, unique cosmetic marks, titles, school knowledge, birthright clues, permanent rival-house changes, political influence, patrons and historical records.
- [ ] Add event chains and seasonal arcs where one result changes later invitations, rival lineups, venue conditions, available patrons and event rewards.
- [ ] Ensure each event has authored identity, clear player-facing rules, distinct AI behavior, at least one meaningful tactical decision, a unique consequence/reward hook and automated coverage before release.
- [ ] Maintain event diversity and replayability through seeded rotations, regional schedules, rarity tiers, rematches and legendary one-time milestones.


### Validation follow-up — 2026-12-04
- Windows CI exposed one stale source assertion in `tests/team-arena-integration.test.cjs`: the continuous resolver now uses a mutable `let target` so bonded focus can replace the default target. Updated the assertion to match the actual resolver declaration (commit `ab840d5d1fa8b61bb622483db99e5187e1077c9f`).
- The failed Windows run had 357/358 tests passing; packaging did not run because the test step failed. Fresh CI on the corrected head is still required.


### Relationship-driven household morale — 2026-12-04
- [x] Feed reciprocal bond health into the daily barracks atmosphere: two or more strong trust/respect ties can add +1 household morale; two or more severe, reciprocal grievances can remove 1.
- [x] Require active, non-retired partners and reciprocal records; neutral legacy bonds and one isolated friendship/rivalry remain neutral.
- [x] Compare supportive and strained pairs, and cap the entire daily effect at ±1 so relationship count cannot create runaway morale swings.
- [x] Add deterministic core tests for thresholds, reciprocity, inactive partners, mixed social climates and the daily cap.
- [x] Connect companion-assisted Medicus care to the actual salve-use decision: a player-selected existing reciprocal partner can attend an injured gladiator, recording `medicus_care` for both; solo treatment creates no relationship event.
- [x] Connect fair champion honours to the real player award action: equal reward kind, same in-game day and an existing active reciprocal bond are required; one pair can record at most one fair-reward relationship event per day.
- [ ] Connect drill-conflict/betrayal choices to their real native decision sources; event primitives alone are not enough. Formal partner death remains gated on persistent native death resolution.


## P18 — Illustrated estate and visible world presentation
- [x] Replace the home-screen text-gradient hero with an original Roman ludus vista, actual roster sprites, and current routine labels.
- [x] Replace the CSS-only facility blocks and grid-paper surface with a locally bundled illustrated estate plan, service buildings, paths, bath pool, gardens and central palaestra.
- [x] Preserve live facility identity and levels as readable overlays; keep central-yard sprites bound to the current roster.
- [x] Expose season and weather as presentation states on the hero scene without changing campaign or combat rules.
- [x] Keep the artwork self-contained, locally bundled for Electron, responsive, and compatible with reduced-motion settings.
- [ ] Capture and inspect the new estate screen in browser and packaged Electron at desktop, tablet and compact widths; tune sprite scale, scene composition and contrast after visual playtesting.
- [ ] Extend this illustrated presentation language to the gladiator roster, training yard and arena with larger character art, scene-specific backgrounds and more visible action staging.
- [ ] Replace remaining text-first management views with visual environments without obscuring their management information.


### P19 — Roster and training visual identity
- [x] Expand active roster portraits into full-height school-specific character stages with equipment silhouettes, identity labels, condition state and rank.
- [x] Preserve the same fighter portrait across veteran retirement and memorial cards so campaign history remains visually legible.
- [x] Add a training-yard scene banner populated from the existing deterministic daily courtyard routines and actual pupil sprites.
- [x] Keep training, roster, career and progression rules unchanged; this is presentation bound to current fighter data.
- [ ] Inspect card art and stage overlays in browser/Electron at narrow, medium and wide layouts; tune portrait framing and text contrast.
- [ ] Continue with illustrated arena-region environments and larger continuous-combat staging.

- [x] Give the training-yard stage its own illustrated palaestra environment rather than reusing the Estate panorama.


## P20 — Amphitheatre combat staging
- [x] Add a purpose-built Roman amphitheatre environment behind the existing continuous solo-combat scene: tiered seating, crowd, vomitoria, standards, gates and sand ring.
- [x] Improve fighter silhouette contrast and text readability without changing action timing, range, stamina or AI.
- [ ] Extend the environment treatment to team/chained/chariot battle layouts and regional arenas.
- [ ] Browser/Electron visual QA for sprite overlap, action readability, frame-rate variation and compact screens remains outstanding.


## P21 — Spatial team-combat presentation
- [x] Stage every living team combatant as an individual fighter on the illustrated amphitheatre floor, with school sprite, nameplate, live health and combat state.
- [x] Derive fighter spacing from the continuous resolver's pairwise engagement distances; use eased positional transitions so approach and retreat follow the actual combat range rather than a turn-based card animation.
- [x] Drive lunge, impact, evasion, parry and fallen reactions from the existing combat event classes without changing combat resolution, frame cadence, damage or AI.
- [x] Move detailed orders and per-fighter controls into a separate tactical roster beneath the arena stage; keep the combat field visually dominant.
- [x] Arrange the Grand Crucible fighters around the central Titan in the same spatial scene.
- [x] Apply the same range-driven positional easing to solo duels: both fighters close or widen the gap from the continuous engagement distance, with alternating idle footwork and a live range readout.
- [ ] Inspect normal teams, chained pairs, chariots and the Grand Crucible in browser and packaged Electron; tune sprite scale, overlap, floor depth, and compact layouts after visual playtesting.

## P22 — Chained and chariot battlefield identity
- [x] Draw each chained pair's physical tether between the live arena tokens, using the same pair registration and current target positioning as the continuous combat scene.
- [x] Tighten and brighten the tether during the resolver's exposed-pair window; animate the linked fighters when a chain-yank/spill event is shown.
- [x] Stage a two-horse Roman chariot rig behind each active driver, with visible harness, carriage frame, rotating wheel, galloping horse motion, dust wake, and mirrored opposing orientation.
- [x] Bind chariot pace, horse stamina, frame integrity, driving, impact and overturn presentation to the existing chariot state and combat event markers.
- [x] Render the support gladiator as the second rider on the same cart, retaining that rider's identity, health, school sprite and combat reactions while removing the misleading separate on-foot stage token.
- [x] Add track-lane/rut atmosphere for chariot layouts and maintain responsive/reduced-motion behavior.
- [ ] Inspect both variants in browser and packaged Electron; tune horse/body overlap, tether endpoints, scale, dust and turning/overturn readability after visual playtesting.


## P23 — High-definition gladiator rendering
- [x] Raise the fighter renderer from 128×160 to a 3× raster output while preserving its logical canvas and all established sprite proportions.
- [x] Replace pixel-enlargement sampling with smooth display rendering and high-resolution portrait crops.
- [x] Add a clipped material-light pass and deterministic fine surface grain to improve metal, leather and cloth readability without flattening the fighter silhouette.
- [x] Preserve identity/loadout determinism, equipment-specific silhouettes, combat state hooks and all simulation rules.
- [ ] Inspect the new sprite finish in roster cards, solo combat, team combat, chained pairs and chariot riders at desktop and compact widths; tune the lighting/grain against actual gameplay screenshots.


## P24 — Regional arena atmosphere
- [x] Give all ten playable circuits a distinct sky, sand, floor and reflected-light palette.
- [x] Feed the selected region palette into both solo arenas and team battlefields rather than leaving team combat on one generic floor.
- [x] Extend dedicated light placement/tint treatments to Pompeii, Ravenna, Nemausus, Tarraco, Antioch and Pergamum.
- [x] Keep regional atmosphere presentation-only; combat resolution, enemy balance, rewards and weather rules remain unchanged.
- [ ] Inspect every regional arena in solo and team combat at desktop and compact widths; tune contrast against the high-definition fighter sprites.


## P25 — Weapon-specific combat choreography
- [x] Add visible blade-sweep trails for cutting attacks using the existing striker event classes.
- [x] Add thrust streaks for spear/hunting-weapon schools, projectile streaks for bow/crossbow schools, and concentrated impact rings for pugilists.
- [x] Flash the receiving fighter on live hit/parry events and mirror effects for the opposing side.
- [x] Respect reduced-motion settings and preserve existing combat event timing, damage and target resolution.
- [ ] Inspect effects against real solo/team combat clips; tune direction, scale and overlap for each weapon silhouette.


## P26 — Event-driven articulated gladiator poses
- [x] Add deterministic canvas pose variants for strike, riposte, parry, evade, hit/recoil and guard, rotating the weapon arm, weapon and shield independently instead of relying only on whole-body sprite movement.
- [x] Select poses from the current continuous-combat event classes for both factions in team battles, chained bouts, chariot riders and Grand Crucible encounters.
- [x] Apply the same event-driven pose selection to both fighters in solo duels.
- [x] Include pose identity in the renderer cache key so each fighter/loadout/pose combination is stable and can be reused without changing combat state.
- [x] Preserve all damage, timing, stamina, AI and equipment rules; this milestone changes presentation only.
- [ ] Browser/Electron visual QA for pose alignment, clipping and weapon-specific silhouettes remains outstanding; tune angles after inspecting actual combat captures.


## P27 — Weapon-aware full-body combat poses
- [x] Add a restrained upper-body lean to attack, riposte, parry, dodge, recoil and guard poses.
- [x] Differentiate thrusting weapons, heavy axes/maces, ranged weapons and unarmed strikes with distinct arm, weapon and torso motion profiles.
- [x] Normalize built-in and camel-case catalogue weapon identifiers so class-default northern axes, spears, bows and fists resolve to the correct motion family.
- [x] Keep the fighter's seed, class silhouette, equipment appearance and pose deterministic; preserve all combat formulas, action cadence and AI.
- [x] Add regression coverage for torso pivot and weapon-family motion profiles.
- [ ] Tune torso pivots, shoulder/weapon contact points and class-specific profiles using actual browser/Electron screenshots; manual visual QA remains outstanding.


## P28 — Lower-body stance and planted footwork
- [x] Add a hip-pivot stance change to attack, riposte, guard, parry, evade and recoil frames so the lower body counters the upper-body lean.
- [x] Apply the same deterministic stance transform to the exposed leg anatomy and its equipped greaves, while keeping waist cloth and pteruges anchored.
- [x] Add regression coverage for strike/evade leg angles and weapon-family stance adjustments.
- [ ] Validate foot contact and knee/greave alignment with browser/Electron captures; tune after visual QA.


## P29 — Contact shadows, sand wakes and footwork readability
- [x] Add a separate ground-contact dust layer beneath team combatants; keep the fighter silhouette and contact shadow on their own layers.
- [x] Drive directional sand wakes from live attack, dodge and impact classes, reversing the trail direction for opposing fighters.
- [x] Add matching solo-duel foot contact cues for attacker drive and defender skid/recoil.
- [x] Respect the reduced-motion preference and add regression coverage to the existing team arena visual test suite.
- [ ] Inspect dust scale, floor alignment and layering in real browser/Electron combat captures; manual visual QA remains outstanding.


## P30 — Localized hit and parry contact bursts
- [x] Add a short localized contact flash for fighters that actually received a hit/recoil or landed a clean parry in team combat.
- [x] Distinguish warm impact sparks from cool steel-on-steel parry flashes, with a compact radial burst and expanding ring.
- [x] Keep the effect in the token's own visual layer so it follows the fighter across the arena without shifting layout.
- [x] Omit the effect for idle/attacking-only fighters and respect reduced-motion settings.
- [x] Add regression coverage for event gating, distinct visual treatments and effect timing.
- [ ] Verify burst placement against different sprite sizes and Titan/chariot overlays using real combat captures; manual visual QA remains outstanding.


## P31 — Correct enemy-side team weapon FX orientation
- [x] Align enemy-token CSS selectors with the actual `team-arena-token-enemy` class emitted by the arena markup.
- [x] Restore enemy-side tint and reverse slash arcs for melee, thrust, projectile and pugilist weapon families in team combat.
- [x] Add regression coverage that rejects the obsolete `.team-arena-token.enemy` selector and verifies the actual enemy token class.
- [ ] Visually inspect trail direction against real left/right-facing class silhouettes in browser/Electron captures.


## P32 — Exposed anatomy and skin material detail
- [x] Add fine deltoid, biceps, triceps and forearm tendon contours to exposed shield and weapon arms.
- [x] Add restrained cheek, jaw and nose-plane contours to faces visible beneath open or partially open helmets.
- [x] Keep detail strokes clipped to the underlying anatomical shapes, deterministic, subtle at native arena size and independent of fighter scale.
- [x] Add source-level regression coverage to the existing high-resolution sprite test suite.
- [ ] Inspect detail visibility and line weight at roster, duel, team and Titan sizes using real screenshots; manual visual QA remains outstanding.


## P33 — Capture-led visual QA and correction pass
- [x] Add `visual-qa.html`, a local inspection gallery that renders all 16 authored school identities through the production sprite renderer, with seven live poses, three contrast stages, school filtering and sprite-scale comparison; include it in desktop packages.
- [x] Add an optional 420 ms pose-cycle player with an explicit pause control; manual pose selection stops playback, reduced-motion settings prevent autoplay, and playback is stopped when the page is left.
- [x] Add six deterministic appearance seeds per school so skin tones, hair, facial-hair details and seed-based identity variation can be inspected without changing gameplay data.
- [ ] Capture browser and packaged Electron scenes at wide desktop and compact widths: roster, training yard, solo, team, chained, chariot and Grand Crucible.
- [ ] Inspect at least Rome, one coastal arena and one eastern arena; compare fighter scale, floor depth, background contrast and crowd layering.
- [ ] Measure and correct exposed-skin contour weight, weapon/hand contact, shoulder and hip pivots, knee/greave alignment, planted feet, dust wakes and localized hit/parry bursts from real captures.
- [ ] Verify left/right-facing weapon FX, chained tether placement, chariot horse/cart overlap, fallen-fighter readability and nameplate/health-bar legibility.
- [ ] Recheck reduced-motion settings, animation speed controls, deterministic sprite output, narrow layouts and Electron asset packaging.
- [ ] Add regression tests for every corrected visual layer and record the before/after captures in the visual QA report.



## P34 — Facial identity and helmet finish
- [x] Add layered brow, eyelid, nose, cheek and mouth planes at the existing 3× sprite render scale without changing head or body proportions.
- [x] Add seeded skin-detail marks so the same fighter/loadout remains visually deterministic.
- [x] Give Spartan, Samurai, Norse Raider and Pugilist faces restrained school-specific identity marks.
- [x] Add deterministic moustache, goatee and braided-beard variants for exposed-head fighters, layered beneath headgear.
- [x] Add crest, visor and crown material strokes to default Roman, northern and alternate-fantasy helmets while preserving equipped-head-item silhouettes.
- [x] Add source-level regression tests for facial planes, school marks and helmet families.
- [ ] Inspect the new face detail at native roster, solo, team and Titan sizes in browser/Electron captures; reduce line weight wherever it competes with eyes, helmet edges or combat effects.


## P35 — Distinct school body builds
- [x] Connect the existing heavy/lean school archetype to actual rendered torso and limb silhouette widths.
- [x] Widen heavy-school torsos and matching chest/shoulder armour by a restrained 4%; narrow lean-school builds by the same amount.
- [x] Apply a smaller leg-width distinction while preserving character height, foot baseline and arena contact plane.
- [x] Keep the same body-build transform across exposed anatomy and equipped armour so the silhouette does not split at the chest.
- [x] Add regression coverage for both build profiles and verify the transform does not scale the vertical axis.
- [ ] Inspect heavy/lean overlap, shield clearance, weapon-hand alignment and greave contact in browser/Electron captures at roster, solo and team sizes.


## P36 — Articulated gladiator movement, directional light and contact shadows
- [x] Add a deterministic 24-frame movement atlas generated from the production canvas renderer for all 16 gladiator schools.
- [x] Animate the full articulated pose as one sequence: leg drive, torso weight transfer, weapon-arm follow-through, weapon arc and shield counterbalance.
- [x] Differentiate thrust, heavy-swing, ranged and unarmed choreography while preserving equipment and school silhouettes.
- [x] Use faster, lighter movement timing for lean builds and a heavier cadence for heavy builds; 24 frames give the animation a 20–26 fps cadence depending on the build.
- [x] Replace the flat foot shadow with a soft radial contact shadow that shifts with the stance; add warm key light, far-side falloff and restrained rim lighting across sprite materials.
- [x] Keep the atlas deterministic, cache-bounded, high-resolution and disabled under reduced-motion preferences.
- [x] Add source-level regression coverage for every motion channel, weapon family, lighting layer and production renderer integration.
- [x] Upgrade `visual-qa.html` to preview the real 24-frame production atlas for all 16 schools, with the same cadence and reduced-motion behavior as the game.
- [ ] Capture browser and packaged Electron combat scenes to inspect the full sequence at native roster, solo, team, chained, chariot and Titan scales; automated source tests do not replace visual inspection.


## P38 — Athletic gladiator identity and facial expression
- Reworked the procedural fighter renderer around six identity-seeded athletic physiques. Profiles vary torso, leg and waist proportions while preserving muscular shoulders and a visible taper; none broaden the abdomen into a barrel silhouette.
- Individual faces now select among six expression/jaw archetypes with distinct brow angles, eyelids, pupils, nose bridges and mouth shapes. Hair and beard silhouettes also vary from the fighter's persistent visual seed.
- Softened the heavy polygon outlines with round joins/caps and narrower strokes to move the art away from a childlike sticker/cartoon read. School-specific armor, helmets and weapons remain authoritative.
- Added source-contract regression coverage and updated `visual-qa.html` to inspect multiple identity seeds. This improves deterministic variety in the existing renderer; it does not yet replace the procedural art with hand-painted character assets or prove in-game appearance without runtime capture.
- No combat stats, body attributes, saves or progression data changed.

- Follow-up after source review: tapered the base tunic itself (not only its underlay/armor transforms) and preserved seed-specific gaze through closed helmet eye windows.

- Additional proportion pass: adult-scale heads now sit smaller against the torso; identity profiles also alter jaw width so expression differences are not limited to eyebrow movement.

- Expression finishing pass: the earlier facial-detail overlay now follows each identity's brow and mouth parameters rather than reintroducing a shared neutral/frown line.

- CI follow-up: corrected one stale source-contract assertion that still expected the pre-P38 fixed jaw coordinates. Production JavaScript syntax was clean; the failure was confined to the test expecting the old geometry.


## P39 — Domina-inspired pixel-art gladiator pass
- [x] Replace smooth, high-resolution vector-style sprite rasterization with a real 64 × 80 pixel-art drawing surface, then upscale with nearest-neighbour sampling for stills and the 24-frame motion atlas.
- [x] Shift school cloth and metal accents toward a restrained Roman palette: weathered reds, iron blues, olive greens, bronze, leather and stone rather than candy-bright fills.
- [x] Keep each school's helmet, shield, weapon family, armour equipment and seeded fighter identity intact; the reference informs readability and rendering language, not copied character art.
- [x] Update production CSS and the visual QA gallery to preserve pixel clusters at roster, duel, team and arena sizes.
- [x] Add source-level regression coverage for the low-resolution raster pass, nearest-neighbour upscaling and production rendering rules.
- [ ] Capture and inspect actual browser/Electron screenshots at roster, solo, team and Grand Crucible scales; automated tests cannot confirm the final artistic read or tune the pixel grid by eye.
- Combat simulation, statistics, saves, AI, equipment definitions and animation cadence remain unchanged.


## P40 — Hand-authored 32 × 40 gladiator pixel sprites
- [x] Replace rasterized-vector drawing with discrete pixel maps on a true 32 × 40 logical grid, fit the fighter to a 32-pixel contact-anchored silhouette, then enlarge exactly 4× with nearest-neighbour sampling.
- [x] Compose fighters from independent body/skin, tunic, helmet, armour, shield, weapon and wound layers.
- [x] Give all 16 schools their own helmet, armour, shield and weapon template combinations while preserving shared equipment-catalogue overrides.
- [x] Use three-tone ramps and a separate dark contour for skin, cloth, metal, leather and hair; remove vector paths, gradients and smoothing from the active sprite painter.
- [x] Replace interpolated body motion with 24 discrete pose compositions using integer foot, stance, shield and weapon offsets, plus weapon-family-specific tracks.
- [x] Update visual QA and source-contract tests for the 32 × 40 master grid.
- [ ] Inspect actual browser/Electron captures at roster, solo, team, chained, chariot and Grand Crucible scales; tune pixels, silhouettes, hand grips and school readability from screenshots.
- No combat formulas, attributes, AI, saves, equipment values or simulation timing changed.


## Engine migration — Godot 4 (2026-12-05)
- [x] Decide Godot 4.x as the target runtime; Electron is no longer the intended shipping runtime.
- [x] Create isolated branch `migration/godot-4-runtime` from the active gameplay branch so migration work does not disrupt stacked gameplay PRs.
- [x] Add a native Godot project configuration, boot scene, and migration architecture/compatibility plan.
- [x] Install/run Godot 4.7.2 through hosted CI; validate import, headless boot, native regression tests, Allegro atlas inspection and Windows/Linux release exports. Manual desktop launch/visual QA remains open.
- [ ] Port save/data contracts and deterministic domain systems with parity fixtures before replacing the existing gameplay implementation.
- [ ] Port continuous combat and all 16 school visual identities, then management screens and estate systems.
- [ ] Validate save migration, feature parity, Windows/Linux exports, and runtime QA before removing Electron dependencies or packaging.
- Tracking: `docs/GODOT-MIGRATION.md`.


## Godot 4 native migration checkpoint — 2026-12-05

The migration branch now has a Godot 4.7.2 native project, an executable native management/arena slice, original pixel-template rendering, campaign persistence, a growing set of ported game systems and an Allegro development-time atlas inspection tool. This is a verified incremental port, not yet full gameplay parity.

- [x] Establish the Godot 4.7.2 native project, boot scene, native data loader, campaign store and Control-based management navigation.
- [x] Extract the current 16-school/350-node/equipment/market/facility/combat-format/world/mythology/audio catalogues into native JSON resources.
- [x] Port the exact 32×40 school pixel templates, original 24 pose descriptors and equipment material layers into a Godot Image/ImageTexture renderer.
- [x] Add reusable animated fighter presentation to the arena, roster, training view and ludus courtyard.
- [x] Add native continuous 1v1 combat, skill purchases/passives, weekly calendar/weather, facility upgrades, market/consumables/equipment purchases, and the first adoption/honours/Hall of Champions actions.
- [x] Preserve legacy JSON save payloads and backups; prevent damaged saves from being silently overwritten.
- [x] Add the Allegro Pixel Atlas Lab as a development utility and use it to validate a Godot-exported 768×640 atlas (16 schools × 24 frames).
- [x] Verify headless Godot import/boot, native tests, Allegro build/self-test, atlas export and Allegro atlas inspection in CI run [47539633992](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47539633992).
- [ ] Port remaining full combat variants (multi-faction FFA/chained bouts/chariots/horse physics/multi-bout/champion phases), politics/judgment, mythology events, deeper relationships/mentorship, complete estate construction and adaptive soundtrack.
- [ ] Complete semantic save parity for all legacy fields with real legacy fixtures; the untouched source payload is preserved until each remaining data area has a native owner.
- [ ] Perform manual visual/play QA and validate native Windows/Linux/macOS exports before removing Electron dependencies.

Tracking: `docs/GODOT-MIGRATION.md`.


## P41 — Native Godot continuous team-combat foundation
- [x] Preserve the existing native 1v1 entry point and add validated team rosters for pairs, 3v3, 5v5 and 3v1 champion bouts.
- [x] Add generated 1–5 per-side and custom 1–8 per-side format parsing without changing the legacy JavaScript resolver.
- [x] Give each fighter an independent initiative/action clock and autonomous living-target selection.
- [x] Move fighters in two-dimensional arena coordinates while preserving the existing stamina, balance, cooldown and attack phases.
- [x] Add seeded fixtures for team outcomes, positions, lane shifts, invalid/duplicate/unavailable fighters and unsupported special variants.
- [x] Pass Godot Native CI run [47540682218](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47540682218) on code head `33ee896bbc4ae96c1fe1b81083dd4d7016254c85`, including Windows/Linux release exports.
- [x] Connect native roster/team selection to the arena UI and stage every actor with readable HUD/target state (completed in P42).
- [ ] Port chained bouts, chariot and horse/crew physics, multi-faction free-for-all, signature actions and bonds.
- [ ] Compare native outcomes against the source resolver using deterministic parity fixtures; do not rebalance during the port.

Tracking: `docs/GODOT-MIGRATION.md`.


### Godot rival-house and export milestone — 2026-12-05
- [x] Port persistent four-house starting data from the original game into `data/rivals.json`.
- [x] Add deterministic weekly rival-house simulation: income/upkeep, training/recovery, bouts, injuries, patron sponsorship, supply pressure, recruiting and renown-based unlock state.
- [x] Integrate rival simulation with the weekly campaign transition and add a native Rival Houses overview.
- [x] Add regression tests for deterministic output, weekly idempotence, finance bounds and roster bounds.
- [x] Add Godot Windows Desktop and Linux/X11 export presets and verify both release exports in CI.
- [x] Verify complete pipeline in [Godot Native CI run 47540365264](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47540365264): Godot import/boot, native tests, Allegro build/self-test, 768×640 atlas export/inspection, Windows EXE export and Linux x86_64 export.
- [ ] Perform manual launch/play QA for both downloaded builds on Windows and Linux; automated export success is not a visual/runtime sign-off.


## P42 — Godot team-bout presentation and roster selection
- [x] Add dynamic fighter layers to `ArenaStage` while retaining the existing 1v1 API as a compatibility wrapper.
- [x] Map each fighter's simulated 2D coordinates to integer-positioned pixel sprites; keep floor anchoring, per-lane depth order and individually scaled contact shadows.
- [x] Stage all participants on unequal teams and 3v1 champion encounters; size the pixel figures by formation so the roster remains readable.
- [x] Add a native format/roster selector for 1v1, 2v2, 3v3, 5v5, 3v1 and 2v3; only expose formats supported by the currently eligible player roster and enforce exact selection counts at launch.
- [x] Display per-fighter HP, stamina, current phase and target in the team HUD; preserve the existing reduced-motion path and keyboard-operable native controls.
- [x] Attach source/target fighter IDs and monotonic sequence numbers to hit, parry, evade, stagger and fall events; localize arena impact effects to the affected combatant.
- [x] Apply remaining HP and career results to every player-side participant exactly once; award the existing fighter XP on victory and grant the existing purse/renown reward once per team bout.
- [x] Add native regression checks for multi-actor stage creation/update, 1v1 fallback and actor-addressable deterministic combat events.
- [x] Pass Godot Native CI run [47542906378](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47542906378): script import, headless boot, Allegro self-tests, native regression suite, atlas export/validation and Windows/Linux release exports.
- [ ] Add deeper result tests for roster mutation during a bout, save/reload at team-result boundaries and repeated result application.
- [ ] Capture and manually inspect 1v1, 2v2, 3v3, 5v5 and 3v1 clips at normal/reduced motion before calling team presentation accepted.

Dependencies: P41 native team-combat domain (verified by CI run 47540682218).


## P43 — Persistent individual tactical orders
- [x] Add validated per-fighter orders: autonomous, advance, retreat, guard and hold.
- [x] Allow the player to assign an explicit living target on the opposing side; fall back to autonomous target acquisition when the chosen target is eliminated.
- [x] Make orders affect continuous movement, spacing and stamina recovery without pausing the rest of the arena.
- [x] Add live arena controls for selecting a gladiator, target and order; reflect the issued order in the combat HUD.
- [x] Test valid/invalid commands, target rejection, order persistence and deterministic mirrored simulations for all native team formats.
- [x] Pass Godot Native CI run [47543250806](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47543250806), including native tests, Allegro atlas validation and Windows/Linux release exports.
- [ ] Manually verify command response, focus navigation and reduced-motion behavior in the downloaded desktop builds.


## P44 — Adaptive opponent reading and persistent tactical experience
- [x] Track observed actions by opponent school and weapon profile, including sample count, repeated-action streak and last observed move.
- [x] Let fighters with sufficient tactical awareness turn repeated strike/shot patterns into bounded parry and evasion improvements; require real observations before the response activates.
- [x] Accumulate per-fighter tactical experience as actions are observed and use it to strengthen learning gradually, with hard caps on the defensive bonuses.
- [x] Emit actor-addressable tactical-read events when a fighter recognizes a repeated pattern.
- [x] Persist opponent-reading memory and tactical experience through the campaign store and JSON save/load round trips.
- [x] Add deterministic regression tests for pattern recognition, learning on both sides of a duel, and campaign persistence.
- [x] Pass Godot Native CI run [47543782964](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47543782964), including native tests, Allegro validation, and Windows/Linux release exports.
- [ ] Compare adaptive responses against the original combat AI in seeded parity cohorts; calibrate school/weapon matchup balance only after measurements.
- [ ] Visually verify tactical-read feedback and real desktop combat behavior in Windows/Linux builds.


## P45 — Native ranged ammunition and crossbow reload cycle
- [x] Give bows six arrows and crossbows four bolts per bout; track ammunition and loaded state independently on every combat actor.
- [x] Consume a projectile on every shot attempt, including misses/evades; when ammunition is exhausted, close to melee distance instead of issuing empty ranged attacks.
- [x] Implement a timed crossbow reload phase, actor-addressable start/completion events, and a short post-load aiming window so the loaded state is visible to combat UI.
- [x] Display remaining ammunition in both individual-duel and team-bout HUDs.
- [x] Add native regression fixtures for bow capacity/shot consumption and crossbow capacity, firing, reload phase, reload completion and event emission.
- [x] Pass Godot Native CI run [47546726431](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47546726431): import/boot, Allegro self-tests, native combat/save/renderer suite, atlas export and validation, Windows/Linux release exports, and artifact uploads.
- [x] Port solo-only sidearm state into the Godot continuous simulator: use a compatible offhand sidearm when ordered or after ranged ammunition is exhausted; fall back to unarmed combat when no sidearm is equipped; preserve the remaining arrows/bolts and leave team/free-for-all combat unchanged.
- [x] Expose DRAW SIDEARM, RANGED MODE and RELOAD CROSSBOW in Arena Command. Disable orders that do not match the selected fighter or solo duel, and retain simulator-side validation as a second guard.
- [x] Show the real target distance/range band (close, engaged, long or extreme), active weapon and remaining ammunition in the live combat HUD.
- [x] Add deterministic native coverage for manual/automatic sidearm transition, ammo preservation, unarmed fallback, invalid melee sidearm requests, team isolation and manual crossbow reload returning to ranged mode. Exact-head CI [48185242575](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48185242575) passed all Node contracts, Godot native tests, Allegro/atlas checks, screenshot captures and Windows/Linux exports.
- [ ] Manually play the new Arena Command controls in downloaded Windows/Linux builds. The automated capture and headless simulation passed; no hands-on desktop playtest has been performed.
- [ ] Manually inspect the reload presentation and ranged spacing in the downloaded desktop builds; the current sprite pose deliberately falls back to guard during reload and does not yet have a bespoke hand-authored reload animation.


## P46 — Stable visual identity for dynamic team combatants
- [x] Retain the active sprite catalogue for the duration of a team bout.
- [x] Configure dynamically introduced fighters from the retained 16-school/equipment catalogue instead of an empty visual dictionary.
- [x] Deep-copy catalogue snapshots so external mutation cannot silently alter the active bout's visual definitions.
- [x] Add regression coverage for late entrants and explicit catalogue refresh.
- [ ] Verify the updated Godot/Allegro/Windows/Linux CI run and inspect late-entry visuals in a live desktop build.



## P47 — Fluid Domina-style locomotion cadence
- [x] Raise approach/backpedal from the old 4–6 fps range to a stance-aware ~13–19 fps target using the existing authored 4-pose gait.
- [x] Preserve heavier physique cadence differences and weapon-specific attack timing.
- [x] Update Node and native Godot regression contracts to reject the old slow gait.
- [ ] Verify CI and inspect the stride at runtime alongside combat spacing and foot contact.



## P48 — 60 FPS runtime baseline
- [x] Set the Godot presentation target to 60 FPS and fixed combat physics to 60 ticks per second.
- [x] Add native and Node regression checks for the runtime/physics targets; correct the locomotion test timestep so it observes a partial stride rather than a full loop.
- [ ] Profile sustained 60 FPS on Windows/Linux desktop builds with full 1v1 and team battles; optimize renderer, crowd and effects if frame-time spikes exceed 16.67 ms.
- [ ] Expand the four authored locomotion keys into a richer pixel-stepped gait without smoothing or fractional pixel sampling; judge the final cycle in captured gameplay.


## P49 — 60 FPS floor and frame pacing
- [x] Enable VSync with the 60 FPS cap and 60 Hz fixed physics tick.
- [x] Avoid continuously rendering static or off-screen fighter preview SubViewports.
- [x] Repair the stale locomotion test diagnostic contract.
- [ ] Measure p95/p99 frame time in rendered Windows/Linux builds at 1v1, 3v3 and 5v5; require p95 <= 16.67 ms and no recurring frame-time spikes above budget.
- [ ] Profile crowd, arena redraw, sprite setup and effects separately; optimize the measured dominant cost before raising visual density.
- [ ] Establish and publish minimum supported desktop hardware after repeatable stress runs. Do not mark the 60 FPS floor complete from a frame cap or headless CI alone.


## P50 — Measure the 60 FPS floor in live arena sessions
- [x] Add debug-only five-second frame-time telemetry to ArenaStage (p95/p99/max, samples over 16.67 ms).
- [x] Add deterministic tests for percentile and over-budget calculations; run them in Godot Native CI.
- [ ] Capture telemetry from rendered Windows and Linux builds in 1v1, 3v3 and 5v5 battles.
- [ ] Profile and optimize the measured dominant source until p95 stays at or below 16.67 ms and no recurring budget misses remain on the declared minimum hardware.


## P51 — Higher-resolution gladiator footwork
- [x] Eight discrete forward gait poses per school, authored on the native 32×40 grid.
- [x] Eight guarded retreat poses with independent backpedal weight shift.
- [x] Keep combat atlas indices stable; extend only movement texture range.
- [x] Update native pixel-difference tests and movement review export to 8+8 poses.
- [ ] Inspect exported 16-school movement atlas in runtime scale and tune any gait silhouettes that drag, slide or lose foot contact.
- [ ] Continue broadening the authored attack/recovery/weapon choreography beyond the existing 24 combat poses.


## P52 — Character material readability
- [x] Add native-resolution facial features to exposed-face schools without drawing eyes through closed helmets.
- [x] Add restrained family-specific plate, scale, mail and leather finishing pixels.
- [x] Verify face pixels in Godot and preserve hard-edged nearest-neighbour rendering.
- [ ] Review the generated all-school atlas at 4× and adjust any detail that clutters the silhouette.
- [ ] Expand unique ornament, heraldry, scars, and gear-driven visual evolution without making every fighter look identical.


## P53 — Distinct impact and knockdown animation
- [x] Add six dedicated 32×40 impact poses after existing combat and movement textures.
- [x] Give hit, stagger and fallen phases separate authored animation tracks.
- [x] Export all six response poses for all sixteen schools and validate through Allegro.
- [ ] Inspect full runtime transitions from hit → stagger → fallen → recovery and tune timing/foot contact.
- [ ] Add weapon-specific reaction variants where attack type should affect recoil and knockdown.


## P54 — Weapon choreography readability
- [x] Add facing-aware native pixel trails during strike/riposte frames.
- [x] Distinguish curved blade, spear/trident thrust, heavy arc, dual-blade rapid cuts and ranged release trails.
- [x] Preserve integer point placement and disable antialiasing on trail strokes.
- [x] Add native family-selection tests and CI coverage.
- [ ] Tune trail timing/length against runtime combat captures at 2.2×, 2.8× and 3.5× sprite scales.
- [ ] Visually sign off defensive contact marks for shield checks, scissor catches and net/trident control moves after final artifact review (implementation and native capture path added; P151 CI/visual closeout pending).


## P55 — Foot contact and sand response
- [x] Add discrete footfall dust only on gait contact beats.
- [x] Mirror contact position for opposite-facing fighters and reverse the wake on retreat.
- [x] Keep dust to native-resolution, nearest-neighbour pixel marks.
- [x] Cover contact timing, idle suppression and facing with native tests.
- [ ] Tune dust amount/placement after reviewing rendered arena captures at all team scales.
- [ ] Add environmental material response for mud, wet sand and snow after the dry-arena look is stable.


## P56 — Summer Engine design/asset integration
- [x] Verify Summer Engine's Godot relationship and the distinction between its hosted asset connector and local editor MCP.
- [x] Define Summer as a non-blocking design/asset companion; retain Godot 4.7.2 as the sole runtime source of truth.
- [x] Add asset intake and provenance rules (prompt, asset ID, returned terms, SHA-256, review state).
- [x] Prepare the first design batch: arena, sixteen school identities, combat choreography, material/prop language.
- [ ] User connects the curated Summer ChatGPT asset/design connector (`https://mcp.summerengine.com/chatgpt`) and we verify the tools appear in-session.
- [ ] Generate and review the first arena environment concept board (credit use requires batch approval).
- [ ] Generate original visual directions for the sixteen schools and select concepts that improve distinct silhouettes/readability.
- [ ] Translate accepted concepts into the existing 32×40 hand-authored Godot pixel pipeline; validate atlas exports with Allegro.
- [ ] Evaluate whether local Summer Engine editor/MCP adds value for scene iteration after checking its installed Godot version against 4.7.2.


## P57 — Editor-agent integration
- [x] Add shared AGENTS.md for OpenCode/Ziva project direction and verification rules.
- [x] Add project-level OpenCode MCP config and visual/combat/regression slash commands.
- [x] Add Ziva-specific visual-direction skill and review/playtest/concept commands.
- [x] Add optional GDAI MCP server entry (disabled until local addon + uv are installed).
- [x] Keep proprietary/local editor-agent addons out of Git and Windows/Linux production exports.
- [ ] Install Ziva into the existing Godot project on the user's machine and connect ziva-godot to OpenCode.
- [ ] Verify live screenshot, run/input and debugger tools against an actual running Blood & Laurel scene.
- [ ] Optionally install GDAI locally and validate the fallback connection; never run both editor MCP writers concurrently.
- [ ] Use Ziva's in-app Playtest Agent for objective-driven combat regressions where the user's plan supports it.


## P58 — Impact-weighted combat reactions
- [x] Route hit, stagger and parry events to the corresponding live fighter in both solo and team bouts.
- [x] Scale directional recoil emphasis by reaction class while preserving the authored impact poses and whole-pixel rendering.
- [x] Add Node source contracts and Godot-native displacement assertions.
- [ ] Review hit/parry/stagger timing and spacing in rendered 1v1, 3v3 and 5v5 captures; tune per weapon and armour weight after visual inspection.


## P59 — Target-anchored solo impact effects
- [x] Place solo hit, stagger and fall particles at the affected fighter instead of the arena midpoint.
- [x] Preserve separate vertical anchors for torso recoil, balance loss and knockdown.
- [x] Add a source contract for fighter-anchored solo effects; team effects retain their actor-position resolver.
- [ ] Inspect 1v1 and team capture frames to tune anchors against each body profile and sprite scale.

## P60 — Team target distribution
- [x] Add a soft engagement-load term to autonomous target selection in team and free-for-all bouts.
- [x] Count only living allies from the same side/faction; keep explicit manual target orders authoritative.
- [x] Add a native equal-distance 2v2 regression and a free-for-all faction-boundary regression.
- [x] Add Node source contract and CI coverage.
- [ ] Review 3v3 and 5v5 rendered captures for sensible focus-fire versus spread pressure; tune the weight only after observing real arena output.

## P61 — Combat pose readability
- [x] Give wind-up, contact, committed strike and follow-through stronger, separate torso/weapon-arm silhouettes.
- [x] Add rear-foot drive and lead-foot reach to the committed attack poses without sub-pixel interpolation.
- [x] Keep the 24 combat-frame atlas indices stable and mirror the revised key descriptors in the public pose list.
- [x] Add Godot rendered-image difference assertions and Node/CI source contracts.

- [x] Keep the standard sword animation and simulator strike window synchronized through the follow-through (8 authored frames / 0.32s).
- [x] Preserve weapon-class timing differences: standard sword 0.32s, spear thrust 0.36s.
- [x] Preserve a compact fast punch/riposte sequence for the unarmed 0.22s timing profile.
- [ ] Inspect the regenerated 16-school atlas and tune weapon/stance families where a shared pose clips or reads poorly.
- [ ] Review the full rendered strike → recoil → recovery transition in 1v1, 3v3 and 5v5 captures.

## P62 — Damage-aware impact reactions
- [x] Include actual damage, target max HP, critical flag and weapon context in hit/stagger/fall event metadata.
- [x] Scale pixel recoil with damage severity while preserving the existing hit/stagger/parry baselines.
- [x] Give critical hits a distinct recoil floor without altering combat outcomes or hit calculations.
- [x] Add native tests for metadata retention, light versus heavy impact and critical response; keep the existing Node regression in CI.
- [ ] Inspect rendered critical and heavy-hit reactions across body sizes, armor sets and 3v3/5v5 captures.

## P63 — Damage-weighted impact particles
- [x] Pass damage, max HP and critical state into target-anchored impact effects.
- [x] Scale hit/stagger/fall particle count, speed and integer pixel size with damage severity.
- [x] Add a distinct pixel-sharp critical flash without changing the existing parry profile.
- [x] Preserve default particle counts and reduced-motion suppression for callers without damage metadata.
- [x] Add native light/heavy/critical burst assertions and Node source-contract coverage.
- [x] Full Godot 4.7.2 / Allegro / atlas validation / Windows and Linux export CI passed (run 47578532537).
- [x] Bound the live impact particle pool to 240 entries to prevent effect accumulation in 5v5 exchanges.
- [ ] Review rendered critical bursts against the arena palette and screen density in 3v3/5v5 captures.

## P64 — Team movement spacing
- [x] Add deterministic separation force for nearby living fighters in team and free-for-all combat.
- [x] Give allies wider spacing than opponents while keeping faction boundaries correct in free-for-all.
- [x] Add lateral sidestep when an ally blocks the movement heading.
- [x] Preserve forward target progress and retreat heading with capped steering influence.
- [x] Add native movement regression plus Node/CI contract.
- [x] Full Godot 4.7.2 / Allegro / atlas validation / Windows and Linux export CI passed (run 47579051502).
- [x] Verify free-for-all spacing distinguishes same-faction allies from rival factions.
- [ ] Review 3v3/5v5 captures for lane stability, flanking readability and unwanted crowd jitter.

## P65 — Directional impact recoil
- [x] Derive attacker-to-target direction from the actual solo/team fighter positions on each combat impact event.
- [x] Apply directional offsets to hit/stagger/evade while retaining the existing impact magnitude and severity scaling.
- [x] Keep parry defender motion intact and push the parried attacker away from the defender.
- [x] Preserve facing-based fallback for missing/zero-length source vectors.
- [x] Add a native lateral-impact assertion and Node/CI source-contract checks.
- [ ] Review angled and rear-hit reactions in rendered 3v3/5v5 encounters.

## P66 — Directional impact spark fan
- [x] Pass the impact vector from attacker/target positions into solo and team particle spawns.
- [x] Fan hit, stagger and fall sparks outward around the normalized incoming direction, anchored tightly to the impact point.
- [x] Preserve radial fallback for directionless callers, parry deflection pattern, damage scaling, reduced motion and 240-particle cap.
- [x] Add a native velocity-vector regression and Node/CI source contracts.
- [x] Full Godot 4.7.2 / Allegro / atlas export+validation / Windows and Linux builds passed (run 47579700028).
- [ ] Review the particle fan at native output scale during 3v3/5v5 exchanges and tune spread by weapon class if needed.

## P67 — Close-range team footwork
- [x] Apply small lateral ally spacing during in-range melee engagement, not only while approaching.
- [x] Preserve the assigned attack lane and reject offsets that exceed weapon reach + 6px.
- [x] Leave attack cadence, cooldown, stamina, damage and target orders unchanged.
- [x] Add a native 2v2 shoulder-overlap/reach regression and Node/CI contract.
- [x] Full Godot 4.7.2 / Allegro / atlas export+validation / Windows and Linux builds passed (run 47579807172).
- [ ] Inspect rendered 3v3/5v5 melee clusters for footwork naturalness, lane drift and combat readability.

## P68 — Rear-attack openings
- [x] Detect rear-side attacks relative to the defender's current facing, mirrored in both directions.
- [x] Add a bounded +6 percentage-point hit advantage and 0.65 parry multiplier for rear attacks only.
- [x] Preserve frontal probabilities, damage, critical scaling and weapon cadence.
- [x] Record rearAttack event metadata and add native mirrored-facing/Node regressions.
- [x] Full Godot 4.7.2 / Allegro / atlas export+validation / Windows and Linux builds passed (run 47580041274).
- [x] Full Godot 4.7.2 / Allegro / atlas export+validation / Windows and Linux builds passed (run 47580041274).
- [ ] Review actual team-bout flank frequency and balance effects in deterministic long-run combat simulations.

## P69 — Weapon-weighted impact response
- [x] Carry base weapon damage/type and ranged status through hit, stagger, fall and parry event payloads.
- [x] Apply distinct visual recoil scales for ranged, unarmed, spear and high-force weapons.
- [x] Preserve damage-severity/critical scaling and existing hit/stagger/parry baselines.
- [x] Add native heavy-vs-standard, unarmed-vs-standard and projectile-vs-standard comparisons plus Node contracts.
- [x] Verify real equipped weapon values in the catalog and main combat preparation path; full Godot/Allegro/atlas/Windows/Linux CI passed (run 47580714804).
- [ ] Review weapon-family impulses across armor/physique silhouettes and tune after native captures.

## P70 — Weapon-specific impact spark signatures
- [x] Carry weapon type, base weapon damage and ranged state through all hit/stagger/fall particle spawn paths.
- [x] Give heavy impacts a wider/faster fan, spears a narrow thrust fan and ranged/unarmed impacts compact lighter fans.
- [x] Preserve the sword baseline, directional contact anchor, damage scaling, critical flash, parry pattern, reduced motion and bounded particle pool.
- [x] Add native angular-span/velocity comparisons and Node CI contracts across weapon families.
- [x] Full Godot 4.7.2 / Allegro / atlas export+validation / Windows and Linux builds passed (run 47581288303).
- [ ] Review particle signatures at exported native scale for overlapping 3v3/5v5 hits and tune only from captures.

## P71 — Reproducible native 3v3 arena capture
- [x] Add a fixed-seed SceneTree capture using the production combat simulator, GameDatabase catalog, PixelFighter and ArenaStage.
- [x] Use three distinct schools/weapons per side and advance combat/animation before capture.
- [x] Validate output resolution and reject blank/near-blank viewport images.
- [x] Add Node source contract and CI execution via Xvfb + Mesa software OpenGL; upload the screenshot as an artifact.
- [x] Inspect the first captured arena image and record the current composition defects: the six fighters still converge into a tight central cluster, much of the sand remains unused, and the full Arena page clips the lower part of its battlefield panel.
- [x] Tune 3v3 lanes and target distribution: three horizontal/depth positions, persistent opposing-lane preference, and engagement-load balancing; native capture rejects narrow central pile-ups.
- [x] Expand the live battlefield to 420px, fold deployment while the bout is active, and hide the long roster summary until the result so the arena and event feed remain visible.
- [x] Inspect the refreshed 3v3 arena and full-interface captures; three engagements now occupy distinct sectors across the sand.
- [ ] Further tune weapon trails, impact density, crowd layering and school-specific combat animation from exported 3v3/5v5 frames.
- [ ] Add 5v5 capture after the 3v3 layout/render path is stable.

- [x] Correct the source-contract matcher to allow the additional alive-count telemetry between impact and pixel-sample metrics; fresh CI required.


## P72 — Native management UI viewport and scroll content
- [x] Propagate child expand flags through the main MarginContainer so the active view receives the available desktop height.
- [x] Retain a direct reference to the current skill-tree list to avoid populating a queued-for-deletion view after navigation.
- [x] Give the market equipment shelf a named, expanding content list so compatible gear remains visible and scrollable.
- [x] Make the native screenshot runner fail when skill-tree nodes or compatible equipment rows are missing.
- [x] Inspect the refreshed native entry, villa, skill-tree, market and arena screenshots; confirm the previously empty skill and equipment sections now render.
- [x] Full Godot 4.7.2 import/native suite, Allegro pipeline, atlas export/validation and Windows/Linux desktop exports passed (run 47585426274, commit d72c08e3).
- [x] Improve the active Arena page's battlefield height and prevent the roster summary from clipping the live view at standard 1600×900 (fold deployment, 420px stage, compact live status).


## P73 — Distributed team engagements and readable live arena (2026-12-07)
- [x] Give each team actor a stable lane identity in standard team bouts; prefer the corresponding opposing lane while that opponent remains available.
- [x] Spawn teams in staggered horizontal positions and depth lanes; use engagement-load balancing to discourage same-target pile-ups without overriding manual orders.
- [x] Preserve target replacement when a lane opponent is defeated; free-for-all actors without team-lane metadata retain their existing faction-bound target selection.
- [x] Collapse deployment controls during an active bout, disable duplicate bout starts and expand ArenaStage to 420px; restore deployment and roster details after the result.
- [x] Keep the long team health summary hidden during the live view while retaining the live battle status, latest event and manual orders.
- [x] Require at least 160 simulation units of horizontal actor span in the deterministic 3v3 capture; native tests also assert three distinct matching-lane targets.
- [x] Full Godot 4.7.2 import/native tests, Allegro, five atlas exports and validations, deterministic 3v3, five UI screenshots and Windows/Linux desktop builds passed (run 47805740661; commit 0b24f3b2).
- [x] Add deterministic 5v5 capture with five schools and weapons per side, alive-count, event, horizontal-span and nonblank-image validation.
- [x] Add native initial target assertions for all five matched lanes on both sides.
- [x] Inspect the exported 5v5 frame: initial lines occupy five sectors; fallen opponents permit sensible lane consolidation.
- [ ] Improve the upper-left multi-fighter pile-up, and review crowd depth, weapon trails, impact bursts and school-specific animation at full desktop scale. Visual/FPS sign-off remains open.


## P74 — Deterministic native 5v5 capture and lane validation (2026-12-07)
- [x] Extend the native Godot SceneTree review tool to run a second 5v5 bout after 3v3, using ten fighters from ten schools and distinct weapons (gladius, trident, sica, hasta, spatha, axe, katana, bow, crossbow and cestus).
- [x] Capture nine seconds of the production team-combat simulator and ArenaStage at 1440×810; save arena-combat-review-5v5.png as a dedicated artifact.
- [x] Reject captures without impact events, at least three living fighters per side, 180 simulation units of horizontal span, correct dimensions and nonblank rendered pixels.
- [x] Add native initial target tests verifying all five lane identities and matching-opponent choices for both sides; retain the 3v3 lane test.
- [x] Add the 5v5 capture artifact to the same Godot CI workflow as the 3v3 and full UI review captures.
- [x] Full Godot 4.7.2 import/native tests, source contracts, Allegro pipeline, five atlas export/validation checks, 3v3/5v5 capture, five UI screenshots and Windows/Linux desktop exports passed (run 47807115707; commit 4fa47e46).
- [ ] Tune five-person lane density and the upper-left post-casualty cluster; continue visual review of weapon trails, crowd depth and impact effects. Artistic and FPS sign-off remain open.


## P75 — Fighter-specific animation phasing (2026-12-07)
- [x] Seed idle/guard/approach/retreat loop start positions from each fighter's persistent visualSeed to break synchronized team motion deterministically.
- [x] Keep finite attack, riposte, parry, hit, stagger and knockdown tracks at authored frame zero; no attack timing, cooldown or simulation-rate changes.
- [x] Add native checks for different guard/walk offsets across fighter identities and a frame-zero attack reset; add Node source contracts.
- [x] Full Godot 4.7.2 import/native tests, Allegro pipeline, five atlas exports/validations, 3v3/5v5 captures, five UI screenshots and Windows/Linux desktop exports passed (run 47807986690; commit 992fa565).
- [ ] Capture and inspect short sequential combat frame strips to tune gait, foot plants, weapon trails and impact-to-recovery continuity. Artistic/FPS sign-off remains open.


## P76 — Multi-frame deterministic arena review (2026-12-07)
- [x] Sample six rendered frames across the production 3v3 combat simulation and compose a 3×2 full-resolution PNG strip.
- [x] Repeat the same six-frame review for 5v5.
- [x] Validate all six samples per format for nonempty 1440×810 images and publish the strips with their corresponding arena artifacts.
- [x] Inspect the strips: 3v3 opens three distinct engagements; 5v5 starts across five lanes and consolidates into local melees after casualties.
- [x] Full Godot 4.7.2 native/Node tests, Allegro, five atlas checks, 3v3/5v5 captures and strips, five UI screenshots, and Windows/Linux exports passed (run 47808687092; commit 9be46edb).
- [ ] Tune animation readability across the sampled frames: stronger foot plants, weapon-specific trail timing, visible impact-to-recovery transitions and corpse/cluster readability. Static/sequence capture review is not a substitute for playtest or FPS profiling.


## P77 — Stable lane-based arena perspective (2026-12-07)
- [x] Apply lane-based uniform sprite scale from 0.92× far depth to 1.08× foreground, without per-frame interpolation or scale shimmer.
- [x] Preserve the native 32×40 sprite aspect ratio and nearest-neighbour sampling.
- [x] Re-anchor the scaled sprites by their feet so changing scale does not lift or sink fighters relative to the sand-floor line.
- [x] Keep draw order tied to projected floor depth so foreground fighters render in front of rear-lane fighters.
- [x] Add native assertions for far/near scale ordering, aspect ratio, foot-contact line and z-order; add Node source contracts.
- [x] Review the updated 3v3/5v5 sequence strips; lane depth is more legible and remains stable through combat.
- [x] Full Godot 4.7.2 import/native suite, Node contracts, Allegro, five atlas exports/validations, 3v3/5v5/UI/sequence captures and Windows/Linux exports passed (run 47810035146; commit bf5bc8e3).
- [ ] Further improve full-screen fighter readability and visual scale without losing the 32×40 pixel-art character or crowding 5v5; review the next scale pass in sequential captures.



## P78 — Distinctive 32×40 visual identities for all sixteen schools

- [x] Add a school-specific pixel-signature layer to each native gladiator sprite, preserving the original 32×40 grid, integer placement, nearest-neighbour rendering, material ramps and atlas indices.
- [x] Give every school a clear authored recognition cue beyond palette alone: Murmillo crest ridge; Secutor neck plates; Thraex curved greave; Hoplomachus baldric; Provocator shoulder guard; Retiarius draped net; Dimachaerus paired blade profile; Bestiarius hide mantle and horn trophies; Laquearius lasso; Scissor arm guard; Samurai sode shoulder lames; Norse raider fur mantle; Sagittarius back quiver and fletching; Ballistarius bolt case; Pugilist hand wraps; Spartan Lambda chest mark.
- [x] Add Node source-contract coverage requiring all sixteen class signature branches and the key authored equipment treatments.
- [x] Add a Godot-native raster-mask regression that checks each standalone signature is nonempty and that all sixteen signatures remain distinct.
- [x] Exercise all sixteen signature layers against all 24 authored body/bodyY pose offsets so class details cannot clip or vanish during animation.
- [x] Pass the native signature-mask matrix and full Godot 4.7.2 / Allegro / atlas / Windows and Linux export CI on the implementation commit.
- [x] Inspect the regenerated sixteen-school production and pure-black silhouette atlases at native size and 4× nearest-neighbour scale; correct clipping, visual collisions, excessive ornament or details lost at combat scale.
- [x] Inspect left- and right-facing examples of mobile, heavy, ranged and shielded schools in 3v3/5v5 captures; tune signatures only where the actual rendered view shows a readability problem.

**Status:** Complete. Implementation and 24-pose native regression: 151b8642117b312eb0624713465d41fb12a59f12. Full Godot Native CI run 47907044793 passed all 22 steps on that commit, including the 16-school signature mask matrix, Node source contracts, Allegro validation, atlas exports, 3v3/5v5 captures, UI screenshots, and Windows/Linux builds. Inspected production/silhouette atlases at 1× and 4× nearest-neighbour scale and both arena sequence strips; no signature clipping or unreadable collisions were found. This does not certify manual desktop launch or sustained 60 FPS.


## P79 — Stagger-to-recovery animation continuity

- [x] Make the balance-loss/stagger track finite so it reaches its authored low terminal pose instead of looping back to a more upright frame during one stagger window.
- [x] Hold the final stagger pose until the combat simulator transitions the actor into recovery; do not change the simulator's 0.38-second stagger duration or combat outcomes.
- [x] Restart the existing finite recovery track from its first authored frame on the phase transition; preserve the 24-pose atlas indices and all weapon-specific strike/riposte timings.
- [x] Add Node source-contract and Godot-native frame-cursor regressions for terminal-pose hold and stagger-to-recovery restart.
- [x] Add a deterministic native 1v1 arena review that records the stagger terminal hold and the first recovery frames; publish its still and six-sample sequence strip as CI artifacts.
- [x] Pass the complete Godot 4.7.2 / Node / native Godot / Allegro / atlas / 1v1+3v3+5v5 capture / Windows-Linux export CI on the implementation commit.
- [x] Inspect the dedicated 1v1 stagger/recovery strip, then the 3v3/5v5 strips at native scale and nearest-neighbour enlargement, checking recoil, heavy/mobile schools and melee/ranged reactions for pops or held poses that outlast their phase.

**Status:** Complete. Finite stagger and terminal-pose hold: `3ae497a233316cb5d0a896389609e551ef99233d`; inherited Node matcher correction: `bb8c3402082d07729d10f25bda7dda8beef86610`; deterministic 1v1 capture and CI upload: `6d20f3d85e369d0c143c9b1fc0563e7042bbea7e`; simulator-cadence correction: `5356a7ea181bcf7b2a13b5a6d386b118e6091e9c`. Full Godot Native CI run `47911926999` passed all 23 active workflow steps on the implementation commit; diagnostics upload was skipped. The 1v1 sequence sampled phases `[stagger, stagger, stagger, stagger, recover, recover]` and pose IDs `[41, 43, 44, 44, 13, 15]`, verifying the low terminal pose is held before recovery advances. Reviewed 1v1, 3v3 and 5v5 stills/sequence strips; no visible pop or disruptive recovery transition found. Manual desktop launch and p95 60 FPS profiling remain separate gates.


## P80 — Weapon-specific pixel combat trails

- [x] Separate the single curved sica from twin-blade rapid-cut effects: sica uses one hooked, curved slash without a duplicate echo.
- [x] Give the scissor a compact crescent/catch trail instead of the generic sword slash.
- [x] Give cestus and hand-wrap fighters a short knuckle-impact trail with small shock ticks rather than a long blade arc.
- [x] Keep a single pugio/dagger on a compact one-blade slash; reserve the rapid echo for paired/twin weapons.
- [x] Add dedicated Godot-native trail-profile assertions for sica, scissor, cestus and pugio; retain existing blade, spear, heavy and twin-family checks.
- [x] Add Node source-contract coverage for the new families, color/material treatments and punch shock marks.
- [x] Pass full Godot 4.7.2 / Node / native Godot / Allegro / atlas / arena capture / Windows-Linux export CI on the implementation commit.
- [x] Inspect fresh 3v3/5v5 strike/riposte strips and magnified battlefield crops; curved sica/scissor effects remain attached to combat paths and cestus effects stay compact without obscuring fighters.

**Status:** Complete. Renderer commit `00b1f5e8b5047ed3e638d283302e6d19f32ee59c`; Node contract corrections `567a3ac3b3e76f27644629db23ea346e42204cd3`; signature-weapon 5v5 fixture correction `85f9952e6259e9bf721d7bf938fce51d2b24eb51`. Full Godot Native CI run `47915070300` passed all 23 active steps on the corrected fixture commit: Godot 4.7.2 import/boot, Node contracts, native trail-profile assertions, Allegro build/self-test, five atlas exports/validations, 1v1/3v3/5v5 captures, seven UI captures and Windows/Linux desktop exports. Inspected 3v3 and corrected 5v5 stills/sequence strips with 2×/3× nearest-neighbour crops; the curved sica/scissor paths remain distinct, and cestus impact remains compact without obscuring fighters. Pugio's short single-blade profile is covered by the native profile test but is not included in the 5v5 fixture. Manual desktop launch and p95 60 FPS profiling remain separate acceptance gates.


## P151 — Defensive parry contact signatures (in progress)

- [x] Trigger defensive contact presentation only from a real `parry` event on the defending fighter; preserve target stagger feedback and reduced-motion behavior.
- [x] Add distinct shield rim-check, Scissor opposed-blade catch and Retiarius trident/net-control pixel marks.
- [x] Draw contact marks in a dedicated nearest-neighbour Node2D child above the fighter Sprite2D; keep the native 32×40 sprite renderer untouched.
- [x] Add facing-aware mirroring, short bounded fade/expiry and native/Node regression coverage for routing, profile geometry, overlay draw order and cleanup.
- [x] Add deterministic capture scenarios that invoke CombatSimulator's real attack resolver, require a real parry event for each school and save stills plus six-frame strips.
- [x] Pass full CI and inspect the final compact Retiarius net-control artifact at native and enlarged nearest-neighbour scale; confirm the face remains unobscured and shield/Scissor marks remain legible.

**Status:** Complete. Implementation commit `17f20b3fea849655bde9e8de011e536493be6cbc`; exact-commit Godot Native CI run `47920395439` passed. Reviewed final-commit artifacts: 1v1 `16105258735` (shield, Scissor and Retiarius stills plus six-frame strips), 3v3 `16104653004`, and 5v5 `16106265231`. Inspected each defensive mark at native resolution and 2× nearest-neighbour crops: the compact Retiarius net lattice is anchored to the trident tip and no longer obscures the face; shield rim-check and Scissor catch remain distinct and readable. The 5v5 arena remains spatially busy in a few local clusters, so formation separation/environment readability remain separate follow-up work. No combat timing, damage, stamina, save data, atlas indices or combat outcomes changed.


## P153 — Native Ludus scene foundation (Phase 1, Steps 2–7 complete)

- [x] Step 2: create the dedicated 480×270 Godot canvas with six flat zone bands, nearest filtering, centered integer scaling and automated 1600×900 / 1920×1080 captures.
- [x] Inspect both actual Godot screenshots: 1600×900 uses a centered 3× canvas with even outer margins; 1920×1080 fills the frame at 4×. Hard pixel edges remain crisp and the 16:9 composition is not stretched. Full CI run 47925673532 passed; artifact 16106758237 contains both PNGs.
- [x] Step 3: port sky, roof, upper-floor walls, columns, banners and balustrade as independent native draw functions. Reviewed the real 1600×900 and 1920×1080 captures in artifact 16107828131; exact implementation CI run 47926265285 passed. The added Step 3 architecture contract also passed in follow-up run 47926312714 (remaining full-workflow gates still running).
- [x] Step 4 implementation: add the central stage recess, independently mirrored curtain nodes, and independent 32×40 native-grid Dominus, domina and attendant character nodes. The Dominus is centered, wears an olive laurel and contrasting ivory toga, and occupies the frontmost character depth; the rail is redrawn as a foreground node.
- [x] Inspect the native Step 4 screenshots at 1600×900 and 1920×1080 (artifact 16109140442); verify the Dominus is the clear first focal point, the three figures retain crisp 32×40 pixel density, and the rail cleanly occludes their lower bodies.
- [x] Pass the exact Step 4 Godot Native CI run 47928378702, including native scene composition, Node contracts, Allegro validation, both screenshot artifacts and Windows/Linux exports.
- [x] Step 5: add the six coordinate-driven ground-floor bays and central barracks cells from `data/ludus_layout.json`; bind each built room to its existing campaign upgrade ID. Level 0 facilities display as bricked doors; the baths parcel remains an open build plot until upgraded.
- [x] Add room-specific furniture/back-wall details and small two-pose worker loops for the medicus, kitchen, granary, armory, doctore and bathhouse; add barracks cell bars/bunks and keep the empty parcel visibly buildable.
- [x] Inspect actual Godot captures at 1600×900 and 1920×1080 (artifact `16110541928`); exact full CI run `47931579179` passed including native campaign-state tests, Node contracts, Allegro, captures and Windows/Linux exports.
- [x] Add an independent Stables destination screen, opened from the Ludus by `VISIT THE STABLES`, with `RETURN TO THE LUDUS` and `HOUSE IMPROVEMENTS` routes. Its 480×270 interior reflects the saved `stable` upgrade tier; keep the stable out of the Ludus courtyard. The native campaign still has no owned-mount or horse-assignment data.
- [x] Step 6: add a dedicated 480×78 sand yard layer with two Palus posts, stepped sparring ring, iron weights, water trough and practice-weapon rack. The Stables are deliberately absent from the yard because they remain a separate destination screen.
- [x] Place campaign gladiators through native PixelFighter previews at exact 1× scale in the Y-sorted yard. A new Ludus has capacity for 15; the architect can commission seven progressive yard expansions, adding five places each until the 50-fighter cap (existing barracks tiers also retain their capacity bonus). Keep contact shadows/foot-to-sand baseline and skip fallen, freed and executed fighters.
- [x] Make the yard palette respond to the campaign season and rain/snow conditions; keep all scenery on hard whole-pixel shapes and deterministic texture detail.
- [x] Validate the native yard with a dedicated one-fighter Godot test plus Node source contracts. Capture the full Ludus at 1600×900 and 1920×1080 with three real database-generated gladiators; inspect both images in artifact `16114082465`. Full Godot Native CI run `47941912122` passed, including Godot import/boot, main native tests, dedicated Step 6 test, Node contracts, Allegro/atlas checks, scene captures and Windows/Linux exports.
- [x] Step 7: add the resolution-space HUD with live year/week/season, denarii, renown, food/grain and morale; maintain 16-screen-pixel labels over the unchanged 480×270 nearest-filtered canvas.
- [x] Expand the bottom navigation to all ten existing views (Ludus, Gladiators, Training, Arena, Skills, Build, Market, Stables, Rivals, Household) plus End Week; connect the Ludus scene signals through `main.gd` and expose the new scene as `NEW LUDUS` without changing the initial Estate screen (Step 8 is still separate).
- [x] Connect the Tablinum hotspot to House Improvements and the Triclinium hotspot to Household/Legacy; verify campaign values, all ten routes, both hotspots, End Week signaling and 3×/4× layout in `tests/ludus_interface_native_test.gd` plus `tests/native-ludus-interface.test.cjs`.
- [x] Inspect actual Step 7 Godot captures at 1600×900 and 1920×1080 in artifact `16115294547`; full CI run `47943937132` passed, including import/boot, Node contracts, native campaign/combat/renderer tests, Step 6 and Step 7 dedicated tests, Allegro/atlas checks, screenshot captures and Windows/Linux exports.

- [x] Add the architect as an original 32×40 pixel character on the upper floor beside the Domina, with a clickable hotspot that opens the construction office. Commission all optional Ludus extras there: sanctuary, up to four individually assigned private chambers, Hall of Champions, extra palus posts, log-carry station, footwork lanes and shield-wall station. Each purchase is priced in denarii, saved and reflected in the scene.
- [x] Set new-campaign housing to 15. Seven progressively priced courtyard plans add five places apiece to reach 50; enforce the cap at recruitment and display occupancy/next price in the architect office. Draw up to 50 real campaign gladiators in the expanded 480×78 yard, switching rosters above 26 to crisp 16×20 nearest-neighbour fighter textures while retaining exact 1x node scale and all fifty actors.
- [x] Inspect the actual maximum-capacity Ludus captures in artifact `16129785278` at 1600×900 and 1920×1080. All 50 gladiators remain individually visible with hard pixel edges, correct foot contact and no fractional sprite scaling; courtyard training props remain identifiable at both desktop resolutions. Full Godot Native CI run `47973374892` passed.
- [x] Verify construction purchase limits, insufficient funds, individual room assignment, save/reload, all 50 fighter actors and 3×/4× captures in the dedicated native/Node suites. Exact full CI run 47958927216 passed, including Godot import/boot, 137 Node contracts, campaign/combat/render tests, Step 6/7/architect tests, Allegro/atlas validation, Ludus/arena captures and Windows/Linux exports. Architect screenshot artifact 16122503467 was visually inspected at 1600×900 and 1920×1080.
- [x] Make commissioned Palus, log-carry, footwork and shield-wall stations playable: assign named gladiators, enforce station capacity, persist assignments/progress/fatigue, apply injury/rest recovery and grant bounded weekly technique/strength/agility/defence gains up to attribute 10. Dedicated Godot and Node contracts cover save/load and progression.
- [x] Add voluntary sanctuary prayer intentions (courage, gratitude and rest) with a seven-day personal cooldown, small morale/loyalty/fear or training-fatigue effects, career-history provenance and a one-time remembrance record for fallen gladiators.
- [x] Unify the architect-built Hall of Champions with the legacy memorial ledger; migrate older hall saves safely, render actual plaque/bust/statue types for saved living/fallen champions in the Ludus pixel yard, and expose campaign records and inscriptions in a dedicated hall view.


## P195 — Native solo ranged sidearm controls and live range readout (2026-12-08)
- [x] Keep the primary ranged weapon and active close-combat weapon as separate actor state; use an equipped compatible sidearm on command or automatically when the quiver empties.
- [x] Permit solo duel-only orders for sidearm, ranged stance and manual crossbow reload; disable incompatible Arena Command choices and reject them in the simulator as well.
- [x] Display live target distance/range band, active weapon and remaining ammunition in the native Arena HUD.
- [x] Verify sidearm damage/event metadata uses the active weapon, while primary ammunition remains untouched; use unarmed fallback if no sidearm exists.
- [x] Run direct Godot tests for manual and automatic transitions, a melee fighter with an offhand sidearm being rejected, manual crossbow reload completion, and team-order isolation.
- [x] Full exact-head CI [48185242575](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48185242575) passed, including Godot import/boot, Node contracts, native data/save/combat tests, Allegro, atlas validation, native captures and Windows/Linux exports.
- [x] Port the native solo ranged-school signatures: Sagittarius Piercing Volley and Ballistarius Crushing Bolt. Each is once per bout and consumes one normal projectile; base weapon damage formulas and six-arrow/four-bolt capacities remain unchanged. Full verification is recorded in P196 below.
- [ ] Add between-opponent ammunition recovery only when a real chained multi-bout event/card flow and its save lifecycle are implemented. The current Godot arena launches one bout per BEGIN BOUT; do not fabricate a reset or persistent ammo state before that flow exists. Preserve Issue #19's instruction not to retune damage/ammo until the weather-sensitive Sagittarius baseline is isolated.
- [ ] Complete a hands-on Arena Command playtest in the exported desktop builds. No local desktop launch was available in this session.
- [ ] Keep bespoke reload animation/art review paused with the owner-delegated gladiator visual work.


## P196 — Native ranged signature shots (2026-12-08)
- [x] Assign Piercing Volley only to Sagittarius using a bow, and Crushing Bolt only to Ballistarius using a crossbow.
- [x] Add a solo-duel-only SIGNATURE SHOT Arena Command order with native simulator validation and UI gating for class, ammo, loaded crossbow and once-per-bout readiness.
- [x] Piercing Volley adds a precision bonus; Crushing Bolt adds balance pressure. Both consume exactly one ordinary arrow/bolt, return to ranged mode, and do not retune the existing weapon damage formulas or 6-arrow/4-bolt capacity.
- [x] Preserve team battles and free-for-all: signature orders are rejected outside solo duels.
- [x] Add deterministic Node source contracts and direct Godot native tests for both schools, ammo use, one-use limits, active technique metadata, unchanged base weapon damage and team isolation.
- [x] Exact-head Godot Native CI run [48186640996](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48186640996) passed: import/parse, boot, Node contracts, native combat/save/render suites, Allegro self-tests, atlas export/validation, native UI/Ludus/1v1/3v3/5v5 captures, and Windows/Linux desktop exports.
- [ ] Do a hands-on Arena Command playtest in the exported Windows/Linux builds when a local desktop runner is available. CI simulations and captures passed, but no manual desktop playtest was performed.
- [ ] Keep all gladiator visual work paused under P193. No model, sprite, portrait, silhouette or animation work was changed in this phase.
- [ ] Keep between-opponent ammo recovery deferred until a real chained multi-bout arena card and save lifecycle exist. Issue #13 remains open/partially addressed; legacy PR #18 targets the retired JavaScript runtime and must not be merged.

- [x] P208: strengthen visual separation between the Numidian Lion and Old Lion at actual Arena scale (mane mass, head/jowl profile and older-animal wear) using the P207 screenshots as the regression target. Beast-only work; do not touch delegated human/gladiator art. Exact-head Godot Native CI run [48352652774](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48352652774) passed the strengthened silhouette/footprint assertions and re-captured all three creatures; artifact `16307169324` was opened and visually reviewed.

- [x] P209: pin Godot Native CI to the Ubuntu 24.04 runner while preserving Godot 4.7.2, so CMake/Allegro system packages install from the matching Ubuntu archive rather than a moving `ubuntu-latest` image. Verify full native suite and artifact generation on the pinned runner. Exact-head pinned-runner validation [48352652774](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48352652774) passed all 39 steps, including the Allegro inspector and atlas checks.

- [x] P210: add species-specific continuous-combat gait and attack cadence: springing wolf pursuit/pounce, measured Numidian stalking/maul, and slower Old Lion weight-shift, planted retreat and held heavy lunge frames. Validate cadence ordering from data movement speed and native Arena animation coverage; animal-only. Exact-head Godot Native CI [48354507010](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48354507010) passed 39/39 steps; beast review artifact `16310645570` contains all six captures, opened and visually reviewed.
- [x] P211: clarify the Beast Challenge panel with a data-driven renown gate, single-bout win/defeat reward preview from the shared settlement pipeline, beast-specific victory/draw/defeat text, and explicit `NEED N RENOWN` / `NO FIGHTER` disabled states. Exact rebased Godot Native CI [48355185517](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48355185517) passed 39/39 steps with the complete change set.
- [x] P212: cap focused drills at three per fighter per week, persist and normalize the additive `weeklyDrills` save field, reset it on week advance, and show remaining actions/disabled state in Training. Exact full native CI [48355185517](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48355185517) passed 39/39; malformed-state hardening also passed exact-head CI [48355388727](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48355388727), 39/39.


## 2026-12-09 — Continuity updates P213–P216

- [x] P213: recruit, adoption, champion honours and memorial actions explain unavailable states and store rejection reasons. Exact Native CI [48357850803](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48357850803) passed.
- [x] P214: architect expansions, facility commissions and private-chamber assignments explain blocked actions without changing costs or eligibility. Exact Native CI [48358040500](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48358040500) passed.
- [x] P215: audit school-stat totals and equipment cost bands; preserve distinct elite Spartan and fragile ranged-school identities instead of applying an unsupported balance change. Exact Native CI [48358127565](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48358127565) passed; catalog data unchanged.
- [x] P216: show live health and stamina bars above each active Arena combatant in 1v1/3v3/5v5, with pose/lane tracking, clamped ratios and no input interception. Exact-head Godot Native CI [48378570696](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48378570696) passed the dedicated native overlay test and the full screenshot/export workflow on `3801183a`; manual desktop playtesting and measured p95 60 FPS remain separate gates.


## P222 — Survivor-safe partner-death provenance (2026-12-09)
- [x] Record the `partner_death` event only for companions still active in the campaign and holding an existing reciprocal bond with the newly fallen fighter.
- [x] Skip missing, self, duplicate, one-sided, fallen, freed, executed and retired links without fabricating new bond records.
- [x] Preserve the one-time `newlyFallen` transition and the existing campaign morale/renown consequences.
- [x] Add native coverage for reciprocal survivors, a freed partner, a one-sided link, repeat application and save/load; add a Node source contract.
- [x] Exact-head Godot Native CI [48381573846](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48381573846) on `a4e1fddfbc88d569e1e7a6f80245eec433405904` passed Node contracts, the dedicated native relationship suite (including partner-death/save-load), all remaining native suites, Arena/Ludus captures, Allegro atlas checks, and Windows/Linux export/upload.
- [x] Investigate and eliminate the headless ObjectDB/resource cleanup warnings. Exact-head Godot Native CI [48385339032](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48385339032) on `f1b163b2aba9430104d905e26c17a3e48b3e8194` completed successfully with no leaked ObjectDB/resource shutdown diagnostics.


## P224 — Headless native fixture ownership cleanup (2026-12-09)
- [x] Release relationship, training-station, Ludus Step 7, Architect and Sanctuary/Hall CampaignStore fixtures before native test runners exit.
- [x] Free temporary beast animation-driver Nodes and release the atlas export database on all success/error exits.
- [x] Release the Ludus screenshot capture's CampaignStore, viewport and GameDatabase on success and failure.
- [x] Confirmed on exact-head Godot Native CI [48385339032](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48385339032): corrected Node contracts, exporter and capture finalizer passed; all P222/P224 ObjectDB/resource shutdown warnings are gone.


## P225 — Market equipment browsing (2026-12-09)
- [x] Add slot filters with compatible-item counts for every supported equipment slot.
- [x] Preserve school compatibility, rarity, modifier summaries, ownership state, prices and purchase callbacks.
- [x] Test selecting a real filter, verifying every displayed item belongs to it, and restoring the full list.
- [x] Exact-head Godot Native CI [48386907728](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48386907728) on `43817d728642fc34beefbe731ce770b4aff22395` passed all 40 workflow steps and all 230 Node contracts; the capture selected WEAPON (11 items), restored ALL (79 items), and saved the 1600×900 Market review. Final log: zero ObjectDB leaks and zero resources still in use.


## P226 — GitHub Actions Node 24 migration (2026-12-09)
- [x] Upgrade checkout, setup-node, setup-python and upload-artifact actions in all six active workflows to Node 24-compatible major releases.
- [x] Add an automated contract that checks supported first-party action refs across active workflow files.
- [x] Verify exact-head Godot Native CI [48388674676](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48388674676) on `331a4db02f393b057becfc2484bd093249b4c12f`: 40 workflow steps (39 successful, optional diagnostics upload skipped), 231/231 Node contracts, all six workflow files checked for Node 24-compatible action refs, zero Node 20 action-runtime deprecation warnings, and successful Windows/Linux desktop exports.


## P228/P229 — Native Lanista progression and Household policy (2026-12-10)

- [x] Integrate the native Lanista progression branch with the current Godot runtime base without force-pushing or merging the draft PR.
- [x] Verify all 236 Node contracts and the dedicated native Lanista and facility-training regressions on exact head 91accf2c7501a4b37a615ab79df004729d6a3a60.
- [x] Complete Godot import/boot, Allegro build/self-test, production atlas export/validation, UI and 1v1/3v3/5v5/Ludus captures, plus Windows/Linux desktop exports.
- [ ] Resolve the remaining separate Game CI legacy source-contract failures without touching paused human/gladiator artwork.
- [ ] Continue with Doctore teaching identity, capacity-limited lesson plans and bounded technique transfer; avoid another generic training-XP multiplier.


## P230 — Native Doctore instructor and weekly lesson plans (2026-12-10)

- [x] Add persistent instructor appointment, including eligible retired veterans whose household retirement role is Instructor.
- [x] Add Itinerant Master and Schoolmaster teaching identities with different pupil capacity/school eligibility.
- [x] Add five weekly plans: Tempo & Footwork, Guard & Measure, Arms & Weapon Handling, Formation Drill, and Recovery & Conditioning.
- [x] Enforce teacher/pupil eligibility, capacity, school matching, and exclusion of the appointed Doctore from pupil drills, facility assignments and Arena deployment.
- [x] Persist lesson assignments and reports; preserve old-save defaults and validate weekly effects with native tests.
- [x] Add the native Training Yard Doctore dossier and deterministic 1600×900 review capture.
- [x] Pass exact-head Godot Native CI [48441409488](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48441409488) on HEAD `9691555c5b543dc9a29679a41e5a613eaa5c253a`: 42 successful steps, 239/239 Node contracts, native Doctore/Lanista/facility tests, Allegro, captures and Windows/Linux exports.
- [x] Continue with deeper Doctore skills — delivered as P231 below; mentorship-based cross-school technique transfer remains the next slice.
- [ ] Resolve the remaining separate Game CI failures without changing paused human/gladiator artwork; latest observed result on this head: 4 Ubuntu and 4 Windows failures (663/667 passed on each platform); the remaining four are the paused pixel-art/body-profile contracts. Windows-only failures disappeared after normalizing CRLF/LF source reads in cross-platform tests.
- [ ] Complete a manual desktop playthrough and measured p95 60 FPS profiling; CI export success is not a manual runtime/performance claim.


## P231 — Native Doctore specializations (2026-12-10)

- [x] Port six legacy teaching specializations into the native Godot Doctore progression with persistent ranks, point costs, level gates and prerequisites.
- [x] Connect Patient Teacher and Schoolmaster's Doctrine to daily XP for assigned pupils only.
- [x] Connect Conditioning and Inspiration to fed-day recovery/morale; verify zero-food behavior.
- [x] Connect Drillmaster to bounded Technique precision on focused drills without bypassing the three-drill weekly cap.
- [x] Connect Tactical Lessons to assigned pupils' native combat bonuses.
- [x] Add the Training Yard specialization dossier and purchase interactions.
- [x] Add native and Node tests for ranks, prerequisites, normalization, assigned-pupil scope, fed-day effects, school matching, weekly cadence and save compatibility.
- [x] Exact-head Godot Native CI [48448309781](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48448309781) on `60f86d8511f5b6d7293d43fdb549efc0efd2098a`: 243/243 Node contracts; Godot 4.7.2 import/boot; native Doctore, Lanista, save/combat and remaining gameplay suites; Allegro + atlas export/validation; captures; Windows/Linux exports. 42 steps succeeded; optional diagnostics upload skipped.
- [x] P232: port the 7/14/21-day mentorship timeline, mastery-gated one-time foreign-school transfer, reciprocal bond milestones, and one-slot cross-school passive into native Godot. See the P232 completion section below.
- [ ] Keep the separate Game CI paused-art contracts visible without modifying human/gladiator art or weakening their assertions; current exact-head result is 675/684 on both Ubuntu and Windows, with nine visual failures under the owner's art pause.
- [ ] Complete a manual desktop playthrough and measured p95 60 FPS profiling; CI exports are not manual runtime/performance evidence.


## P232 — Native mentorship and cross-school disciplines (2026-12-10)

- [x] Add persistent 7/14/21-day mentorship records with one progression tick per campaign day and idempotent same-day processing.
- [x] Keep same-school apprenticeship completion distinct from foreign-school knowledge transfer.
- [x] Require a valid 21-day apprenticeship, level-IV instructor (level 10+) and house mastery for the one-time foreign-school transfer; remember taught schools to prevent duplicates.
- [x] Record seven-day bond milestones and dated career-history/campaign events for teacher and pupil.
- [x] Add one-slot foreign passive study, point cost for equip/replacement, no refund on clear, active-Arena edit guards, and stale-save entitlement normalization.
- [x] Show mentorship progress and foreign technique/passive choices in the native Skill Tree view.
- [x] Recognize compatible borrowed Sagittarius bow and Ballistarius crossbow signatures in native combat.
- [x] Add native + Node tests for milestones, idempotency, mastery delay, same-school completion, assigned-pupil scope, reciprocal bonds, passive selection, weapon compatibility and save/load.
- [x] Exact-head Godot Native CI [48451190947](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48451190947) on `d0a3c0b8c6c712f3a55498ad0644cf067ff60d33`: 248/248 Node tests; Godot 4.7.2 import/boot; all native gameplay, Lanista, Doctore and mentorship suites; Allegro bitmap/alpha + atlas export/validation; Arena/Ludus/UI captures; Windows/Linux exports. 43 workflow steps succeeded; optional diagnostics upload skipped.
- [x] Audit the foreign passive picker against the legacy contract: one passive may be selected from the full foreign-school tree once its school is mastered or taught; legacy adds no second foreign-path gate. Keep the native one-slot + one-point behavior.
- [ ] Continue the relationship-history and bond-driven morale/combat follow-up without duplicating mentorship or skill progression state.
- [ ] Keep the nine paused human/gladiator art contracts visible and untouched; latest exact-head Game CI [48461401241](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48461401241) is 687/696 on Ubuntu and Windows.
- [ ] Complete a manual desktop playthrough and measured p95 60 FPS profiling; CI exports are not manual runtime/performance evidence.


## P233 — Native combat weapon proficiency and skill mastery scaling — complete (2026-12-10)
**P237 historical handoff supplement:** [docs/ARGOS_HANDOFF_P237.md](docs/ARGOS_HANDOFF_P237.md). P237 adds deterministic personal hair, facial and helmet identity variants in the native renderer while preserving the 32×40 grid, sixteen schools and twenty-four animation frames. Preserve the historical docs/ARGOS_HANDOFF.md alongside numbered supplements.


- [x] Port the seven legacy proficiency categories (sword, spear, bow, crossbow, dualWield, unarmed, disarm) into Godot with 0–100 persistence, ten visible ranks and a 0–5 per-action award cap.
- [x] Derive the active mastery category from the equipped main weapon, or dualWield for eligible Dimachaerus/Samurai sidearm setups.
- [x] Award proficiency once per deliberate attack attempt (including parried/evaded attempts); waiting, movement and passive damage do not grant XP.
- [x] Apply the legacy `1 + masteryRank × 0.1` multiplier per learned native and borrowed passive, using legacy floor rounding. Keep Doctore Tactical Lessons separate/unscaled.
- [x] Preserve all existing fighter skill IDs, cross-school state, save compatibility and proficiency category values.
- [x] Add deterministic native and Node tests for category selection, rank thresholds/cap, action rewards, disk save/load, dual-wield selection, direct damage mastery and equal native/borrowed effect scaling.
- [x] Run exact-head Godot Native CI, Arena/Ludus/UI captures, Allegro atlas validation and Windows/Linux exports; keep the nine paused human/gladiator visual contracts untouched.

**Known limitation:** the continuous native combat engine has no disarm move yet. The disarm track is normalized, displayed and supported by the generic award API, but it receives no passive XP; wire awards when a native disarm action is introduced.

## P235 — Gladiator anatomy, physique and silhouette pass — implementation and CI complete (2026-12-15)

**P235 historical handoff supplement:** [docs/ARGOS_HANDOFF_P235.md](docs/ARGOS_HANDOFF_P235.md).

- [x] Reopen the owner's paused gladiator anatomy, physique and silhouette work; keep P234 Arena/performance implementation paused.
- [x] Use the existing school/recruit shoulder span in the native 32×40 renderer; add distinct shoulder, pelvis, kneecap and shin planes with hard pixel edges.
- [x] Preserve the existing 16 schools and all authored animation track lengths/indices.
- [x] Prevent school modifiers from collapsing lean and athletic physique output; enforce all six physique-pair comparisons across all sixteen schools in the native image suite.
- [x] Update stale Node art contracts to target the active Godot renderer, and trigger Game CI for P235 plus scripts/** and data/** changes.
- [x] Game CI 49622088728: 703/703 tests pass on Ubuntu and Windows.
- [x] Godot Native CI 49622088595: 46 successful steps, zero failures; Godot import/parse/boot, native tests, Allegro, atlas export and captures passed.
- [ ] Run a manual playthrough on the owner's target PC/GPU and review fighters in the live Arena at normal 1v1/3v3 display scale.

**Boundary:** P235 remains on chatgpt/p235-gladiator-design-pass; no PR, merge, release or change to main. No Arena-stage or performance code was modified.

## P236 — Gladiator art review and CI continuity hardening (2026-12-15)

- [x] Inspect the P235 native 32×40 atlases and 3v3 arena capture at both atlas and gameplay scale; record the normal-scale fighter-detail readability limitation separately from renderer work.
- [x] Compare the proposed bare-torso pelvis draw against the P235 output atlas. It produced zero changed pixels, so remove the redundant renderer call and its no-op static test rather than claim a visual improvement.
- [x] Make the bootstrap contract read the newest numbered handoff supplement linked by `ROADMAP.md`, rather than hard-coding P234.
- [x] Normalize renderer source line endings in the Node art contract to avoid Windows CRLF false negatives.
- [x] Previous pipeline baseline Game CI [49626106692](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49626106692): 704/704 on Ubuntu and Windows. Previous Godot Native CI [49626106663](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49626106663): 46 successful steps, zero failures; these include the now-removed no-op draw.
- [x] Cleaned-tree exact-head Game CI [49627655621](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49627655621) and Godot Native CI [49627655334](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49627655334): both completed successfully.
- [ ] Manual owner-PC/target-GPU 1v1/3v3 visual review remains outstanding; do not treat CI-rendered software captures as final art or hardware approval.

**Boundary:** stay on `chatgpt/p235-gladiator-design-pass`; no Arena-stage/performance edits, PR, merge, release or change to `main`.


## P237 — Gladiator personal head identity pass — implementation and CI complete (2026-12-15)

**P237 historical handoff supplement:** [docs/ARGOS_HANDOFF_P237.md](docs/ARGOS_HANDOFF_P237.md).

- [x] Add eight deterministic personal hair silhouettes, eight facial treatments and four helmet-detail variants to the native Godot renderer.
- [x] Keep all head variants inside the approved compact head contour; enforce the width/height contract for all eight hair variants in the native image suite.
- [x] Preserve the 32×40 pixel grid, all sixteen school silhouettes, all twenty-four animation frames and existing fighter identity/save data.
- [x] Add Node source contracts and real Godot image comparisons for hair, face and helmet identity variants.
- [x] Exact-head Game CI [49675872942](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872942), commit `4074f947a19fe0a46cefe05db4299f173bcc76b8`: 706/706 tests pass on Ubuntu and Windows.
- [x] Exact-head Godot Native CI [49675872815](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815): import/parse/boot, native renderer and gameplay suites, Allegro atlas validation, 1v1/3v3/5v5 captures, Arena frame-budget diagnostics and Windows/Linux desktop exports passed.
- [x] Review the production atlas and native Arena captures; the sixteen school silhouettes and compact head proportions remain distinct.
- [ ] Manual playthrough and normal-scale visual approval on the owner's target PC/GPU remain pending.

**Boundary:** stay on `chatgpt/p235-gladiator-design-pass`; no PR, merge, release or change to `main`. No Arena-stage or Arena-performance source was modified by P237.

## P238 — Semantic persistent-scar rendering — implementation checkpoint (2026-12-15)

**P238 historical handoff supplement:** [docs/ARGOS_HANDOFF_P238.md](docs/ARGOS_HANDOFF_P238.md).

- [x] Render the five CampaignStore career-scar IDs at their matching anatomical regions: split brow, damaged knee, rib trauma, nerve/hand injury and shield-arm injury.
- [x] Preserve the old string-entry fallback for legacy/test fixtures; unknown typed IDs do not receive an unrelated mark. Existing acute-injury bandaging remains unchanged.
- [x] Keep the 32×40 grid, 24 pose frames, save schema, scar records/stat penalties and combat rules unchanged.
- [x] Add native pixel-region comparisons for every typed scar and a Node contract tying all five IDs to the native image suite.
- [x] Exact-head Game CI [run #1019](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894099) on `c96a1a114f31fe8ea13631cc292812a269a0685a`: 710/710 tests pass on Ubuntu and Windows.
- [x] Exact-head Godot Native CI [run #1492](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894094): 46 successful steps, zero failures; Godot 4.7.2 import/parse/boot, native pixel renderer and injury/scar/save suites, Allegro atlas validation, Arena/Ludus/UI captures, frame-budget diagnostics and Windows/Linux exports all passed.
- [x] Generated review artifacts: [32×40 production atlas](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894094/artifacts/16945445591), [Arena 1v1](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894094/artifacts/16944962278), [Arena 3v3](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894094/artifacts/16943439352), [Arena 5v5](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894094/artifacts/16943104911), [frame-budget diagnostics](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894094/artifacts/16944193504), and [Windows/Linux desktop builds](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894094/artifacts/16946055590).
- [ ] Manual owner-PC/target-GPU 1v1/3v3 review remains open from P237; CI imagery is not hardware or final art approval.

**Boundary:** stay on `chatgpt/p235-gladiator-design-pass`; no Arena-stage/performance edits, PR, merge, release or change to `main`.


## P239 — School-specific gait and weight-transfer pass — implementation and CI complete (2026-12-15)

**P239 historical handoff supplement:** [docs/ARGOS_HANDOFF_P239.md](docs/ARGOS_HANDOFF_P239.md).

- [x] Add eight stance-specific gait identities: square, pressing, bladed, wide, mobile, hunter, compact and ranged.
- [x] Apply whole-pixel differences to stride width, centre height, torso lean, knee preload, arm counter-swing and foot lift; lean, heavy and stocky physiques alter the gait without granting mechanical stat bonuses.
- [x] Route Arena combat and Ludus yard previews through the same transformed locomotion/retreat descriptors; keep footfall dust attached to the resulting planted-foot positions.
- [x] Preserve the 32×40 pixel grid, eight approach frames, eight retreat frames, 24 combat poses, all 16 schools, beast movement, save data and combat rules.
- [x] Add native rendered-image comparisons for all eight approach and retreat profiles, lean/heavy physique differences and transformed footfall anchors.
- [x] Exact-head Game CI #1028 on `935472a62b71fbcb0a618d571a7afd68bed9daa9`: 711/711 tests pass on Ubuntu and Windows.
- [x] Exact-head Godot Native CI #1501: 46 successful steps, zero failures; Godot 4.7.2 import/parse/boot, native renderer/gameplay tests, Allegro, production/review atlas export, 1v1/3v3/5v5 and Ludus captures, frame-budget profiling, and Windows/Linux exports passed.
- [x] Warmed frame-budget window 2: 1v1, 3v3 and 5v5 each recorded p95/p99/max 16.67 ms with zero frames over 16.67 ms in the CI software-rendering run.
- [x] Export and inspect the 32×40 locomotion review atlas at 4× nearest-neighbour scale: [CI atlas artifact](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49682949756/artifacts/16945678632).
- [ ] Manual playthrough and normal-scale review on the owner's target PC/GPU remain outstanding. CI captures are not final art approval or a hardware performance guarantee.

**Art direction note:** P239 makes the shared authored gait visibly more school- and physique-aware, but the movement still derives from the existing shared key poses. The next art pass should author additional school/weapon-specific key poses and stronger anticipation/contact/recovery arcs rather than treating procedural offsets as the final Domina-quality solution.

**Boundary:** stay on `chatgpt/p235-gladiator-design-pass`; no PR, merge, release, `main` change, Arena-stage/performance source change or combat-rule change.


## P240 — Weapon and school-specific attack poses — implementation and CI complete (2026-12-16)

**P240 historical handoff supplement:** [docs/ARGOS_HANDOFF_P240.md](docs/ARGOS_HANDOFF_P240.md).

- [x] Add eight weapon-family attack key-pose profiles and sixteen school-specific attack accents to the data-driven 32×40 renderer.
- [x] Preserve the original 24 combat, eight approach, eight retreat and six impact frame contracts; add pre-rendered weapon strike/riposte variants without changing combat track IDs or timers.
- [x] Route Arena and Ludus preview rendering through the same attack-pose variant and resolve weapon contact/trail tips from that exact pose.
- [x] Add Node structure/source contracts and native Godot image comparisons for eight weapon families, sixteen school accents, strike/riposte differences and contact-tip bounds.
- [x] Exact-head Game CI #1039: 716/716 on Ubuntu and 716/716 on Windows. Godot Native CI #1515: 46 successful steps, zero failures, including native pixel/combat tests, Allegro, all seven atlases, Arena/Ludus/UI captures, sustained benchmark and Windows/Linux exports.
- [x] Export and inspect the weapon-family and school-specific strike/riposte review atlases at 4× nearest-neighbour: [all seven PNG atlases](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16980135655).
- [x] Warmed benchmark window 2 for 1v1/3v3/5v5: 301 samples per scenario, p95/p99/max 16.67 ms and zero over-budget frames in CI software rendering.

**Boundary:** no change to combat rules, save schema, existing animation frame IDs, Arena staging source, main, PR, merge or release.


## P241 — Pelvis-anchored leg anatomy — implementation and exact-head CI complete (2026-12-16)

**P241 historical handoff supplement:** [docs/ARGOS_HANDOFF_P241.md](docs/ARGOS_HANDOFF_P241.md).

- [x] Replace detached screen-space leg roots with a shared pelvis-relative hip layout. Both thighs follow the waist/body translation and overlap the hip bridge instead of floating apart from the torso.
- [x] Carry body lift/crouch through the upper legs while compensating the lower-leg offset so each foot remains on its authored floor anchor. Greaves, knee planes and shin highlights use the same attachment geometry.
- [x] Give bare-torso fighters the same shaped pelvis bridge as armored schools.
- [x] Add native geometry checks for movement extremes and 384 school/physique/torso-offset combinations; update existing body-art and side-profile contracts to enforce the pelvis-rooted model.
- [x] Exact-head Game CI #1047 passed 717/717 on Ubuntu and 717/717 on Windows; exact-head Godot Native CI #1523 passed all 47 workflow steps with zero failures.
- [x] Inspect the production atlas and 1v1 Arena sequence at enlarged pixel scale; the pelvis bridge and thigh roots remain connected through guard/attack poses. Manual review on the owner's target PC/GPU remains outstanding.

**Boundary:** preserve the 32×40 grid, source pose indices, animation timers, combat rules and save schema. Stay on `chatgpt/p235-gladiator-design-pass`; no PR, merge, release or `main` change.


## P242 — School-specific defensive parry poses — implementation and exact-head CI complete (2026-12-16)

**P242 historical handoff supplement:** [docs/ARGOS_HANDOFF_P242.md](docs/ARGOS_HANDOFF_P242.md).

- [x] Add six authored defensive stages for each of the sixteen schools on the existing parry source frames `[3, 4, 5, 7, 10, 11]`.
- [x] Differentiate shield braces, blade deflections, spear checks, net/cord catches, low hunter guards, ranged covers and forearm shells.
- [x] Pre-render the six school-specific defensive textures in PixelFighter and route live parry and Ludus preview playback through the same native 32×40 renderer.
- [x] Add a native 16-school image/profile matrix, Node source/data contracts and a six-pose-per-school review atlas.
- [x] Exact-head Game CI #1049: 720/720 Ubuntu and 720/720 Windows; Godot Native CI #1525: 46 successful steps, zero failures (one optional diagnostics-upload step skipped).
- [x] Export and inspect the 192×640 defensive atlas and 1v1 shield-check sequence at 4× nearest-neighbour.
- [x] Record warmed 1v1/3v3/5v5 frame-budget window 2: 301 samples each, p95/p99/max 16.67 ms, zero over-budget frames in CI software rendering.
- [ ] Manual normal-scale playthrough on the owner's target PC/GPU remains outstanding.

**Boundary:** preserve the 24 combat pose IDs, six impact poses, 8+8 locomotion frames, timers, combat rules, save schema and Arena staging logic. CI software-renderer metrics are not a hardware guarantee. Stay on `chatgpt/p235-gladiator-design-pass`; no PR, merge, release or `main` change.


## P243 — Weapon-specific parry and recovery poses — implementation and exact-head CI complete (2026-12-16)

**P243 historical handoff supplement:** [docs/ARGOS_HANDOFF_P243.md](docs/ARGOS_HANDOFF_P243.md).

- [x] Add six-stage defensive accents for eight weapon families, layered over each school's existing six-stage defensive profile.
- [x] Add six school-specific return-to-guard poses for all sixteen schools and six weapon-family recovery accents for blade, thrust, heavy, rapid, punch, ranged, scissor and control.
- [x] Route full combat and compact Ludus recovery previews through the native 32×40 nearest-neighbour renderer; pre-render six additional recovery textures per human fighter.
- [x] Keep the original 24 source combat frames, eight advance/retreat frames, six impact frames, 0.22s parry and 0.24s recovery timers, combat rules and save schema unchanged.
- [x] Add native profile/render/timing coverage, Node data/source contracts and dedicated school/weapon defense-recovery review atlases.
- [x] Game CI #1051 passed 724/724 on Ubuntu and 724/724 on Windows; Godot Native CI #1528 passed 46 steps with zero failures (one optional diagnostics-upload step skipped) on final P243 HEAD.
- [x] Inspect the 192×640 school recovery atlas and 384×320 weapon-family parry/recovery atlas at 4× nearest-neighbour; all new atlases passed Allegro validation.
- [x] Inspect the deterministic 1v1 sequence and retain Arena/Ludus/UI review artifacts for 1v1/3v3/5v5.
- [x] Warmed benchmark window 2: 301 samples per 1v1/3v3/5v5, p95/p99/max 16.67 ms and zero over-budget frames in CI software rendering. First-window startup spikes remain recorded separately.
- [ ] Manual playthrough at normal size on the owner's target PC/GPU remains outstanding.

**Boundary:** retain the native 32×40 grid and nearest-neighbour pixel edges. CI uses software rendering and is not a hardware guarantee. Stay on `chatgpt/p235-gladiator-design-pass`; no PR, merge, release or `main` change.


## P244 — School-specific riposte counterattacks — implementation and exact-head CI complete (2026-12-16)

**P244 historical handoff supplement:** [docs/ARGOS_HANDOFF_P244.md](docs/ARGOS_HANDOFF_P244.md).

- [x] Add eleven authored riposte-stage offsets for every one of the sixteen schools, aligned to existing weapon attack frame IDs 6–16.
- [x] Compose the school counterattack profile after the existing weapon-family riposte offsets and school attack accents; expose the resolved style/stage in the renderer descriptor.
- [x] Apply the new layer only to human-fighter ripostes. Ordinary strikes and beast animation remain unchanged.
- [x] Add native checks for sixteen unique profile arrays and rendered signatures, pixel-difference against the no-school-riposte renderer, and no leakage into ordinary strikes.
- [x] Add a 352×640 school riposte review atlas (eleven columns × sixteen schools), Node source/data contracts and Allegro/CI validation.
- [x] Exact-head Game CI #1068 passed 731/731 on Ubuntu and Windows; Godot Native CI #1547 completed 46 steps with zero failures, including native renderer/combat tests, Allegro, review exports and desktop builds.
- [x] Inspect the 352×640 school riposte atlas at 4× nearest-neighbour; the 16 school rows and 11 authored stages per row are present.
- [ ] Capture a guaranteed parry-earned riposte sequence in a deterministic 1v1 bout and review it at normal gameplay scale.
- [ ] Manual normal-scale playthrough on the owner's target PC/GPU remains outstanding.

**Boundary:** preserve 32×40 pixel scale, nearest-neighbour edges, original 24 source frame IDs, weapon attack profiles, combat timers, combat rules and save schema. Stay on chatgpt/p235-gladiator-design-pass; no PR, merge, release or main change.


## P245 — School-specific head and helmet silhouettes — implementation, exact-head CI and atlas inspection complete (2026-12-16)

**P245 historical handoff supplement:** [docs/ARGOS_HANDOFF_P245.md](docs/ARGOS_HANDOFF_P245.md).

- [x] Add sixteen data-driven, whole-pixel head identity accents that distinguish shared helmet families and bareheaded schools through silhouette details, brow wraps, crests, ties, cheek guards and rivets.
- [x] Compose each school accent after its existing helmet, hair and face layers in the native 32×40 renderer; mirror with the fighter sprite.
- [x] Preserve the base head anatomy, school equipment, individual hair/face identity, nearest-neighbour sampling, source frame IDs, combat timing, save schema and combat rules.
- [x] Add a 16-school native head-crop comparison against a no-accent renderer, unique profile/data contracts, a dedicated review atlas export, and Allegro/CI artifact checks.
- [x] Exact-head Game CI #1068 passed 731/731 on Ubuntu and Windows; Godot Native CI #1547 completed 46 steps with zero failures, including native pixel tests, Allegro, review exports and Windows/Linux desktop builds.
- [x] Inspect the 32×640 school head identity atlas at 8× nearest-neighbour; all sixteen authored profiles render on the 32×40 grid.
- [x] Inspect the related 1v1 arena capture and sequence strip; record that fighter scale and empty arena space still need a broader composition pass.
- [ ] Manual normal-scale playthrough on the owner's target PC/GPU remains outstanding.

**Boundary:** visual-only renderer/data/test/export work. Stay on `chatgpt/p235-gladiator-design-pass`; no Arena-stage/performance changes, PR, merge, release or `main` change.


## P246 — Stage 2 contact-timing engine pass — implementation checkpoint (2026-12-16)

**P246 handoff supplement:** [docs/ARGOS_HANDOFF_P246.md](docs/ARGOS_HANDOFF_P246.md).

**P249 historical handoff supplement:** [docs/ARGOS_HANDOFF_P249.md](docs/ARGOS_HANDOFF_P249.md).
**P252 historical handoff supplement:** [docs/ARGOS_HANDOFF_P252.md](docs/ARGOS_HANDOFF_P252.md). P252 completed the Stage 2 mirrored weapon projection and impact alignment; Tajo/Estocada contact timing remains 280/300 ms, with owner-side normal-scale visual and target-GPU review still pending.
**P253 historical handoff supplement:** [docs/ARGOS_HANDOFF_P253.md](docs/ARGOS_HANDOFF_P253.md). P253 reconciled the Iteration 07 archive provenance: all 23 files matched at source import, with 14 changes occurring only afterward.
**P254 historical handoff supplement:** [docs/ARGOS_HANDOFF_P254.md](docs/ARGOS_HANDOFF_P254.md). P254 fixed native beast mitigation floor dead zones with unbiased 65% stochastic rounding.
**P255 historical handoff supplement:** [docs/ARGOS_HANDOFF_P255.md](docs/ARGOS_HANDOFF_P255.md). P255 completed the 33,600-combat native single-bout school/beast/weather matrix.
**P256 historical handoff supplement:** [docs/ARGOS_HANDOFF_P256.md](docs/ARGOS_HANDOFF_P256.md). P256 documented the missing native Retiarius/Laquearius feint and melee signature actions without changing runtime or balance.
**P257 historical handoff supplement:** [docs/ARGOS_HANDOFF_P257.md](docs/ARGOS_HANDOFF_P257.md). P257 corrected primary weapon attribute application and measured the modifier-aware native school/beast/weather matrix.
**P258 historical handoff supplement:** [docs/ARGOS_HANDOFF_P258.md](docs/ARGOS_HANDOFF_P258.md). P258 normalized legacy equipment against catalogue slot/school constraints and revalidated the combat actor.
**P259 historical handoff supplement:** [docs/ARGOS_HANDOFF_P259.md](docs/ARGOS_HANDOFF_P259.md). P259 moved loadout normalization/default-weapon selection before primary weapon mastery and rejected wrong-school primary weapons.

- [x] Record the exact P246 Tajo (470 ms total / 280 ms contact) and Estocada (490 ms total / 300 ms contact) frame timing for Murmillo and Thraex.
- [x] Add a separate animation timing/contact library and explicitly label hand-annotated weapon geometry and derived root motion; the source manifest does not include those values.
- [x] Defer damage, parry and evade checks until the authored contact boundary in solo Murmillo/Thraex melee bouts; subdivide the existing 50 ms tick only at pending contact moments.
- [x] Preserve non-P246 schools, beasts, team battles, FFA, save schema and combat balance paths. No damage or attack-stat coefficients were changed.
- [x] Add Node and native Godot checks for timing markers, contact geometry and the P246 rule exception.
- [x] Exact-head Game CI and Godot Native CI passed: Game CI 49925310118 (Ubuntu/Windows) and Godot Native CI 49925310081 (46 steps, including deterministic 1v1 outcome, Allegro/atlas validation, captures, frame-budget profiling, Windows/Linux exports).
- [x] P249 connects the twelve P248-derived Stage 2 PNG strips to PixelFighter for Murmillo/Thraex guardia, correr, Tajo, Estocada, bloqueo and herido. Deterministic CI capture verifies the 280/300 ms contact boundary and 120 ms post-impact follow-through; Game CI passed Windows/Ubuntu and Godot Native CI passed 49 required steps. These strips derive from `blood-laurel-sprites.zip`, not the still-unverified `blood_laurel_stage2_preview.zip` requested as the approved source.
- [x] P250 reconciles `blood_laurel_stage2_preview.zip` against its declared parent source and verifies 78/78 selected RGBA frames exactly; runtime uses the curated source-frame indices while reusing the P249 strips, with direct preview durations and the original 64×64/96×64 target cells.
- [x] P250 runtime/test checkpoint `04599960783881096f24349633701feac6789c0f` verified on exact-head CI: Game CI [50126622582](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622582) passed Ubuntu/Windows; Godot Native CI [50126622583](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583) passed 49 steps (0 failures; one optional diagnostics upload skipped). Manual owner-side visual approval and target-GPU profiling remain open.
- [x] P251 adds deterministic, read-only 2× review sheets and source/timing metadata for all six P250 Murmillo/Thraex tracks; CI artifact wiring is included.
- [x] P251 exact-head Game CI [50144515352](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515352) passed Ubuntu/Windows; Godot Native CI [50144515343](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343) passed 52 steps with zero failures. Review sheets, contact captures, atlas, Arena budget and Windows/Linux builds were uploaded. Owner normal-scale art approval and target-GPU profiling remain open.
- [x] Owner approved the curated Murmillo/Thraex Stage 2 animation-sheet direction on 2026-12-17. Full normal-scale Windows/Linux playthrough and target-GPU profiling remain open.
- [x] Complete P252 frame-specific weapon geometry and impact alignment on `chatgpt/p252-stage2-contact-geometry`. Added native mirrored base/tip projection coverage for Murmillo/Thraex, Tajo/Estocada, both facings and transformed sprite/node scales. Exact-head Game CI [50408334745](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334745) passed Ubuntu/Windows; Godot Native CI [50408334690](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690) passed 51 required steps with zero failures (one optional diagnostics upload skipped). Reviewed the Stage 2 track sheets [17275534196](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690/artifacts/17275534196) and four deterministic contact captures [17275459737](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690/artifacts/17275459737); all Tajo/Estocada events remain exactly 280/300 ms. Manual normal-scale Windows/Linux owner playthrough and target-GPU p95 profiling remain open. CI frame-budget evidence [17277070274](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690/artifacts/17277070274) is Mesa llvmpipe only, not hardware certification. Keep the branch isolated; no PR, merge, release or `main` change.

**P246/P250 boundary:** preserve the 1v1 Murmillo/Thraex contact clock and current combat semantics. Do not change combat balance, team/FFA/beast simulation, save schema, or extend the Stage 2 art exception. P252 Stage 2 frame-geometry work continues on `chatgpt/p252-stage2-contact-geometry`; no PR, merge, release or main change.


## P257 — Primary weapon attribute modifiers and native matchup parity (2026-12-22)

- [x] Apply supported non-damage attributes from each equipped/default primary weapon to the temporary native combat actor. Weapon damage remains separate; the source roster/save dictionary is not mutated; negative trade-offs remain active.
- [x] Make the native single-beast audit use the same `CombatEquipmentRules.apply_primary_weapon_modifiers()` path as live combat while retaining the immutable P255 baseline.
- [x] P257 modifier-aware matrix: 336 cells / 33,600 bouts with 100 paired seeds per cell, 0 setup failures and 0 timeouts. P255 → P257 pooled win rate: 94.90% → 95.50% (+203 net wins). Retiarius +2.05 pp; Laquearius +3.05 pp. Full 16-school comparison and weapon-modifier mapping are in `docs/COMBAT_BALANCE_AUDIT.md`; report artifact [17611795598](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828336/artifacts/17611795598).
- [x] P257 exact-head Game CI [51208828288](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828288): Ubuntu/Windows passed 9/9. Exact-head Godot Native CI [51208828336](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828336): 55 successful steps, zero failures, one optional diagnostics upload skipped; included the modifier-aware matrix, captures, profile and Windows/Linux exports.
- [x] Added a native regression matrix for all 16 catalogue-selected default weapons. Game CI [51209830762](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209830762) passed Ubuntu/Windows 9/9.
- [x] Exact-head Godot Native CI [51209831548](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209831548) passed 55 steps with zero failures and one optional diagnostics upload skipped; includes the all-16-school regression, modifier-aware matrix, captures, profile and Windows/Linux exports. Artifact [17612210837](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209831548/artifacts/17612210837).
- [x] Corrected the P257 Markdown report title/summary and extended the audit contract; latest Game CI [51210098342](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098342) passed Ubuntu/Windows 9/9.
- [x] Corrected P257 Markdown report artifact [17612201954](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359/artifacts/17612201954) downloaded and inspected; heading, profile note, 336 cells, 33,600 samples, zero timeouts and SHA-256 verified.
- [ ] Exact-head Godot Native CI [51210098359](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359) is rerunning the corrected P257 Markdown report identity on code/test HEAD `e8d465a6980e3ae5d35d9c81dae889c7a06e8f96`. It has passed 24/55 steps without failures; the 33,600-match matrix and later captures/exports remain in progress. This is a report-label/test-contract rerun after the full native implementation and all-school regression already passed.
- P257 remains isolated on `chatgpt/p257-primary-weapon-modifiers`. No PR, merge, release, `main` change, raw-stat tuning, save-schema change or Stage 2 expansion.


## P258 — Legacy equipment compatibility (2026-12-22)

- [x] Reproduced an imported/legacy loadout path where known but incompatible equipment could still apply stat modifiers to a fighter during native combat preparation.
- [x] Added class-and-slot validation for all eight supported gear slots. Invalid items are removed from the active loadout; compatible pieces, level metadata and the preserved legacy payload remain intact.
- [x] Normalize native saves and legacy imports against the live equipment catalogue; map legacy `fighters` into `roster` before normalization; revalidate the temporary fighter at the combat boundary before any gear modifiers are applied.
- [x] Add native and source-contract regressions for wrong-class, wrong-slot, incompatible primary/sidearm, valid armour/shield, valid dual-wield, malformed gear, save/import round trip and payload preservation.
- [x] Game CI [51212319956](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319956) passed 9/9 on Ubuntu and Windows for code/test HEAD `5d860aa05eaa7673d1eec42f5f8099dae58d971f`.
- [x] Godot Native CI [51212319955](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955) completed successfully: 54 passing steps, zero failures, one optional diagnostics upload skipped. It includes legacy import/save tests, the P257 beast matrix, captures, frame-budget profiling, and Windows/Linux exports. Artifacts: native beast report [17612401883](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955/artifacts/17612401883), frame budget [17611778901](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955/artifacts/17611778901), desktop builds [17612768187](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955/artifacts/17612768187).
- [x] Final continuity-contract Game CI [51214159945](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51214159945) passed Ubuntu/Windows 9/9 on HEAD `6747b2842abac2a8e54f685506642c49453daf0c`; the corresponding Godot Native rerun [51214160062](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51214160062) is still in progress at 24/55 steps, zero failures, with the native matchup matrix active.
- P258 remains isolated on `chatgpt/p258-legacy-equipment-compatibility`. No PR, merge, release, `main` change, base-stat/balance adjustment or save-schema change.


## P259 — Compatible primary weapon mastery (2026-12-22)

- [x] Reproduced a second legacy loadout bypass: an incompatible primary could be sanitized after mastery bonuses were calculated, leaving an invalid weapon-category/weaponMasteryDamage bonus on the combat actor.
- [x] Normalize the temporary loadout before mastery calculation; insert the same school-default primary used by combat before `calculate_bonuses`; explicitly reject wrong-school primary items inside `CombatProficiency._main_weapon()`.
- [x] Add native regression for a Retiarius carrying a Ballistarius-only crossbow with high crossbow proficiency; confirm no crossbow mastery/damage bonus leaks and the fallback trident uses spear mastery. Add a source contract for normalization/fallback/mastery order.
- [x] Exact-head Game CI [51217335792](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335792) passed 9/9 on Ubuntu and 9/9 on Windows for code/test HEAD `960f575dd82da67c6763449beeed1930e1564256`.
- [x] Exact-head Godot Native CI [51217335811](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811) completed successfully: 55 successful steps, zero failures, one optional diagnostics upload skipped. This includes the P259 mastery regression, native data/save/combat tests, 33,600-match beast matrix, captures, frame-budget profile and Windows/Linux desktop exports. Artifacts: frame budget [17614098261](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614098261), desktop builds [17614324581](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614324581), native beast report [17614646553](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614646553).

- P259 remains isolated on `chatgpt/p259-equipment-mastery-order`. No PR, merge, release, `main` change, proficiency/rank rebalance, weapon damage change or save-schema update.


## P260 — Offhand proficiency compatibility (2026-12-23)

- [x] Identified the missing defensive contract in CombatProficiency._offhand_weapon(): it returned arbitrary catalogue dictionaries without checking offhand slot, weapon type or allowed school. action_category() could therefore misclassify an unarmed fighter when called before the normal loadout boundary.
- [x] Require an offhandWeapon catalogue slot, weaponType of dual or sidearm, and a valid class list. Preserve the P258 rule that an empty offhand class list is universal. Dual-wield eligibility now consumes this validated resolver.
- [x] Replace the old invalid Murmillo/Dimachaerus-only-sidearm fixture with a compatible Murmillo sidearm and regress wrong-school, wrong-slot, non-weapon-type, universal-offhand, and paired-blade behavior.
- [x] Exact-head P260 Game CI [51268066739](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066739) passed on Ubuntu and Windows; Godot Native CI [51268066737](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737) completed 54 successful steps, zero failures and one optional diagnostics upload skipped. Native proficiency, beast matrix, atlas/Allegro validation, captures, frame-budget profile and Windows/Linux exports completed. See [P260 handoff](docs/ARGOS_HANDOFF_P260.md).
- P260 remains isolated on chatgpt/p260-offhand-proficiency-validation; no combat damage/mastery formula, attack cadence, save schema, PR, merge, release or main change.


## P262 — Restore native sling ranged combat (2026-12-23)

- [x] Restore weightedSling and leadSling as a third, independent ranged weapon family in the Godot catalogue and continuous combat simulator.
- [x] Add a dedicated eight-stone, mid-range profile, no-reload behavior, solo sidearm/unarmed fallback, manual Arena Command support, and distinct weather drift.
- [x] Add a separate ten-rank sling proficiency category with zero-default normalization for old saves; preserve existing proficiency values and the save schema.
- [x] Keep bow/crossbow behavior, family-specific passive bonuses and signatures, fighter base stats, sprite assets and the paused art scope unchanged.
- [x] Exact-head Game CI [51304881199](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881199) passed Ubuntu 9/9 and Windows 9/9 on code/test HEAD `312e9bf`.
- [x] Exact-head Godot Native CI [51304881198](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198) passed with 55 successful steps, zero failures and one optional diagnostics upload skipped; native suites, 33,600-match matrix, captures, atlas/Allegro validation, profiling and Windows/Linux exports completed.
- [ ] Manual owner-machine sling playthrough and target-GPU performance review remain separate owner-side gates.
- [ ] Manual owner-machine playthrough and target-GPU performance review remain separate owner-side gates.
- Implementation branch: chatgpt/p262-sling-ranged-integration; do not merge or touch main.
