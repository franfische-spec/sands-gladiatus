## 2027-01-02 — P285c instant impact: every-hit blood, bigger aftermath pools, persistent wound stain

- `scripts/arena_stage.gd`: every connecting hit/stagger/fall now spawns a directional blood jet (5 particles on light hits, 8 heavy, 12 critical, previously heavy/critical only), every hit gets a small camera kick (heavy/critical shake and flash unchanged), and the persistent sand stains grow: hits leave a 13 px (20 px critical) main pool plus two satellite splatters, falls leave a 34 px pool plus satellites.
- `scripts/pixel_template_renderer.gd`: wounded fighters keep a persistent post-fit torso wound cluster on standing/combat frames (existing `R`/`r` blood palette, painted only on opaque fitted pixels); severe wounds (under half HP or at least two injuries) add a short drip down the body. Impact/fall gore is unchanged.
- `tools/capture_team_combat_review.gd`: the 1v1 stagger review accepts the Stage 2 recovery contract (`herido` → `guardia`, animation phase `guard`) for Stage 2 defenders while keeping the legacy recover pose-ID checks for the legacy path; this unblocks the deterministic 3v3/5v5 arena capture step that failed in Godot Native CI run `53310750756`.
- Presentation only: combat rules, results, cadence, pose IDs, 32x40 grid, Stage 2 cells and the 16 school silhouettes are untouched. Isolated on `opencode/p285c-instant-impact` from `opencode/p284-team-spacing-yard-sprites` (`2a1ae9a`); `main` untouched.

## 2027-01-02 — P284 presentation pass: team spacing and stage2 training yard

- `scripts/arena_stage.gd`: when team fighters render with 64x64 stage2 atlas art, widen the sand-floor lane depth (`0.735` floor line, `2.32` / `2.02` depth scale) and stagger adjacent lanes horizontally; add a deterministic presentation-only same-side separation nudge so allied silhouettes do not stack. Simulator positions, combat rules, results and cadence are untouched.
- `scripts/ludus_yard.gd`, `scripts/fighter_sprite_view.gd`, `scripts/pixel_fighter.gd`, `scripts/combat_animation_library.gd`: the training yard now selects drill tracks explicitly from `data/stage2_atlases.json` for all sixteen schools (guardia, correr, per-school attack track, bloqueo), expands its SubViewport to show the full authored cell without clipping and keeps feet on the courtyard sand line.
- Isolated on `opencode/p284-team-spacing-yard-sprites` from `claude/16-escuelas` (`83ec29f`). Local verification: Node 848/848, Godot native suites and 19 headless scripts PASS on Windows Godot 4.7.2 with GTX 1080; before/after 3v3, 5v5 and courtyard captures inspected.

## 2026-12-31 — P282 severed forearm and gut wound visibility (exact-head CI passed; local verification)

- Fall impact frames (indices 4-5) in `scripts/pixel_template_renderer.gd` now draw a larger severed forearm on the ground beside the fighter (6 px skin/K segment with a two-pixel red cut end, anchored left of the fitted torso) and an exposed gut wound cluster at the waist (flesh pixels with red accents), on top of the unchanged P281 spray counts. Limitation: the limb is a ground prop beside the body; full limb-loss-on-body animation remains a possible follow-up.

- `tests/native-impact-gore-flecks.test.cjs` updated for the larger severed segment and gut cluster; the native retiarius guard passes unchanged. Local evidence: native suite exit 0 PASS; atlas export exit 0 with impact `02ef7de6...` (other atlas hashes unchanged from P280/P281); GTX 1080 arena captures exit 0 with before/after stills and lethal-hit GIFs delivered. Exact-head Game CI run `52956430470` and Godot Native CI run `52956430469` passed on `dfe8453e7b702633ab0dad0370625e98539e9347`. Human manual playthrough, local Allegro/desktop exports, frame-by-frame playback and sustained re-profiling remain pending.

- Isolated on `opencode/p282-severed-gore-visibility` from P281 code `c8ede53ec853878b99ea4facea22e1fd0450ca7a` (P281 audited as committed/pushed with exact-head CI green; not redone). No PR, merge, release or `main` change. See [P282 handoff](docs/ARGOS_HANDOFF_P282.md).

## P283 — 2026-12-31 two-storey ludus courtyard

- Entry courtyard rebuilt: dominus balcony, roof, ludus rooms, sand yard and animated drill.

## 2026-12-30 — P281 lethal-hit violence and living arena (exact-head CI passed; local verification)

- Living arena (`scripts/arena_crowd_overlay.gd`, `scripts/arena_stage.gd`): crowd spectators enlarged (4 px bodies, 3 px heads), torches grown to four larger flickering flames with layered warm glow, stronger sun halo, higher-contrast sand (rake bands/lines, scuffs, patches, 360 grain points), warm wall-light strip with far-edge shadow, corner vignette and stronger contact shadows.

- Impact hits: heavy/critical impacts trigger decaying camera shake and a warm impact flash, plus a directional blood jet (8-12 large red particles) and larger persistent stains on criticals; light hits and reduced-motion behaviour are unchanged. No combat rules, results or cadence changed.

- Gore escalation on the P279 hook: hit frames draw seven torso flecks, stagger five, knockdown three (existing blood palette, post-fit), and fall frames drop a severed forearm on the ground beside the fighter. Fuller limb-loss animation on the body remains a possible follow-up, documented in the handoff.

- Legibility: display scales restored to solo 6x / 3v3 5x / 5v5 3x after owner review found the P280 scale step too small; P280 slim bodies and smaller head are kept. Scale contracts updated back in Node/native tests with this rationale.

- Local evidence: native suite exit 0 PASS; atlas export exit 0 (impact `55b8cca6...`, other atlas hashes unchanged from P280); GTX 1080 arena captures exit 0 with before/after stills and lethal-hit GIFs delivered. Exact-head Game CI run `52829507971` and Godot Native CI run `52829507640` passed on `c8ede53ec853878b99ea4facea22e1fd0450ca7a`. Human manual playthrough, local Allegro/desktop exports, frame-by-frame playback and sustained re-profiling remain pending.

- Isolated on `opencode/p281-lethal-gore-effects` from P280 code `b24d31b6d0cc4827fd32d6e1b443a1797a1e2f38`. No PR, merge, release or `main` change. See [P281 handoff](docs/ARGOS_HANDOFF_P281.md).


## 2026-12-30 — P280 slimmer proportions and wider arena (exact-head CI passed; local verification)

- Slimmer bodies in `scripts/pixel_template_renderer.gd`: base physique profiles lose 1 px of torso/waist/shoulder span, `PHYSIQUE_SILHOUETTE_FLOORS` drop one step (lean 7/6/3/13/3, athletic 9/7/4/15/4, stocky 10/8/5/17/5, heavy 11/9/6/19/6) and rendered clamps follow (torso 5..11, waist 4..10, leg 3..7, shoulder floor 6). The lean-to-heavy rendered progression guards (Node simulation and native suite) keep their shape with the new values; Laquearius now renders lean 5/4/2/6/3 to heavy 9/7/5/12/6.

- Smaller head: face crown row removed (face stamped one pixel lower, chin/jaw anchoring preserved) and helmet stamp shortened by one row; plume/eye/accent offsets unchanged so school head identity survives.

- Wider-reading arena in `scripts/arena_stage.gd`: display scales drop one integer step (solo 6.0 to 5.0, 3v3 5.0 to 4.0, 5v5 3.0 to 2.0) with the lane-depth enlargement threshold following the 3v3 scale; floor geometry unchanged.

- Weapon-arm guard robustness: the guard is now drawn after `_fit_silhouette` with elbow/wrist remapped through the same vertical fit, after this pass showed the pugilist cestus-wrap band could be dropped entirely by fit resampling (the native guard caught it; 4 differing pixels after the fix).

- Contract updates with rationale in the P280 handoff: P277 floors/clamps and Laquearius expectations, base-profile strings, side-profile clamp lines, arena scale lines/messages in Node and native suites, plus new `tests/native-slimmer-proportions.test.cjs`. Local evidence: native suite exit 0 PASS, relevant Node contracts 47/47, atlas export exit 0 (physique `01783505...`), GTX 1080 arena captures exit 0 with before/after stills delivered. Exact-head Game CI run `52824785126` and Godot Native CI run `52824785174` passed on `b24d31b6d0cc4827fd32d6e1b443a1797a1e2f38`. Human manual playthrough, local Allegro/desktop exports, frame-by-frame playback and sustained re-profiling remain pending.

- Isolated on `opencode/p280-slimmer-proportions` from P279 code `883e5ed02b912c8aecf6ad95fd009d775cb0b176`. No PR, merge, release or `main` change. See [P280 handoff](docs/ARGOS_HANDOFF_P280.md).


## 2026-12-30 — P279 impact gore flecks (exact-head CI passed; local verification)

- `render_frame` in `scripts/pixel_template_renderer.gd`: when the pose override is one of the six authored `impactFrames`, draw deterministic blood flecks on the struck torso after `_fit_silhouette` (anchored to the fitted silhouette centre): hit frames draw three, stagger frames two, knockdown one, alternating the existing blood palette entries `r`/`R`. Attack, recovery, defence, locomotion and combat poses are untouched.

- Baseline impact poses had no sprite-level wound detail (the impact atlas was clean). After the change, the exported impact atlas (`e7ede5bf...`, was `b4abaa37...`) gains a uniform gore-colour delta of +2 pixels on hit frames, +1 on stagger and +1 on knockdown across all 96 school/frame cells (one drawn fleck can land on an already blood-coloured pixel); physique, weapon attack, school recovery and locomotion atlas hashes are unchanged.

- Added a retiarius impact-gore guard in `tests/godot_native_test.gd` and `tests/native-impact-gore-flecks.test.cjs`. An earlier pre-fit placement was measured first and merged away by silhouette scaling for some seeds, so flecks are drawn post-fit; the native guard caught that case.

- Local Godot 4.7.2 evidence: native suite exit 0 PASS; GTX 1080 arena captures exit 0 and inspected (staggered fighter shows torso flecks in crop, no grip/clipping regression). Exact-head Game CI run `52820921560` and Godot Native CI run `52820921559` passed on `883e5ed02b912c8aecf6ad95fd009d775cb0b176`. Human manual playthrough, local Allegro/desktop exports and frame-by-frame playback review remain pending.

- Isolated on `opencode/p279-impact-gore-flecks` from P278 tip `5a8d965579ba0b3898685502e9d90ca476b6f1bf` (P278 exact-head CI passed; see P278 handoff). No PR, merge, release or `main` change. See [P279 handoff](docs/ARGOS_HANDOFF_P279.md).


## 2026-12-30 — P278 combat articulation weight transfer (exact-head CI passed)

- `locomotion_frame_descriptor` in `scripts/pixel_template_renderer.gd`: at stride extremes (phases 2 and 6) only the swinging leg (authored FootY already raised) gains gait `footLift`/`kneeBias`; the planted support foot and knee keep their authored ground contact. Non-extreme phases, `bodyY`, `torsoLean`, stride and arm swing are unchanged, so grips, pivots, armor layers, pose IDs/order and P277 silhouettes are preserved.

- Baseline mobile/hunter gaits rendered the planted foot at -1 (authored 0) at the extremes and floated 1 px above neighbouring gait phases (bbox y 5..36 vs 6..37). After the change the planted foot/knee stay authored in all 16 extreme cases, extreme bounding boxes align at 6..37, pixel diffs are confined to phases 2/6 in mobile/hunter schools, and murmillo (no footLift) is unchanged.

- Added a mobile/hunter support-transfer regression in `tests/godot_native_test.gd` (with footfall-dust anchors recalculated for the straighter support knee: 25/7/13/14/24 to 24/8/14/15/23) and `tests/native-locomotion-weight-transfer.test.cjs`.

- Local Godot 4.7.2 evidence: native suite exit 0 PASS; Node 832/832; atlas export exit 0 with physique SHA-256 `ed714265ad71bcaf6744e1b21eedff683f0a2f34eec805779430cc8ec71ba330`, weapon attack `632ca4bd496d2592c7b5deb251706d8a0dcf5a641d0c2a099d052593564a8c63` and school recovery `ce49f95066f2781311497af5d226d88282e4c7296dfa6056a3f2d8bee053495f` all unchanged; GTX 1080 arena captures exit 0 and inspected. Exact-head Game CI run `52818885470` and Godot Native CI run `52818885509` passed on `5a8d965579ba0b3898685502e9d90ca476b6f1bf`. Human manual playthrough, local Allegro/desktop exports and frame-by-frame playback review remain pending.

- Isolated on `opencode/p278-animation-articulation` from P277 tip `65aa0a0c4183d081df77656c4a2b3c085c81970b` (verified P277 code `b84f3309f5e4f53cddda701169f6719f413d3539`). No PR, merge, release or `main` change. See [P278 handoff](docs/ARGOS_HANDOFF_P278.md).


## 2026-12-29 — P277 arena physique readability (exact-head CI and GTX 1080 review passed)

- Added `PHYSIQUE_SILHOUETTE_FLOORS` after school offsets in `scripts/pixel_template_renderer.gd` so negative class offsets cannot collapse lean, athletic, stocky and heavy builds into the same widths. Lean/athletic/stocky/heavy floors are 8/5/3/13/4, 10/8/4/16/5, 11/9/5/18/6 and 12/10/6/20/7 for torso/waist/arm/shoulder/leg width; positive school offsets still preserve house identity.
- Lowered `_profile_shoulder_width` floor from 8 to 7 px. Laquearius lean vs athletic now renders torso 6 vs 8, waist 5 vs 6, arm 2 vs 3, shoulders 7 vs 9 and leg 4 vs 5 (previously torso 6 vs 7, waist 5 vs 5, arm 2 vs 3, shoulders 8 vs 8, leg 4 vs 4).
- Added a rendered-progression native regression over all sixteen schools plus `tests/native-physique-arena-readability.test.cjs`; preserved the 32x40 grid, 24 pose IDs, weapon grips, foot anchors and equipment layers.
- Local Godot 4.7.2 evidence: exported physique atlas SHA-256 `ed714265ad71bcaf6744e1b21eedff683f0a2f34eec805779430cc8ec71ba330`; Laquearius lean/athletic minimum 122 px (was 83), pose 5 122 px (was 83), pose 15 128 px (was 87), silhouette XOR minimum 42 px (was 22); global matrix minimum 115 px (was 82). Node 828/828, native suite exit 0, 1v1/3v3/5v5 arena captures exit 0. Exact-head Game CI run `52598387460` and Godot Native CI run `52598387513` passed on verified code SHA `b84f3309f5e4f53cddda701169f6719f413d3539`. Owner GTX 1080 visual review and sustained profile then passed on the same code: stable-window p95/p99/max 16.67 ms with 0 frames over 16.67 ms in 1v1/3v3/5v5 (stable p50 16.67/16.67/16.66 ms); re-exported atlas SHA-256 unchanged at `ed714265ad71bcaf6744e1b21eedff683f0a2f34eec805779430cc8ec71ba330`. Allegro local, local desktop exports and a human manual playthrough remain not run on this PC. P277 is approved for the integration decision and stays isolated from `main`.
- Isolated on `opencode/p277-arena-physique-readability` from P276 remote tip `a0fa777feda0262cb8917e2c3beed264088a9366`. No PR, merge, release or `main` change. See [P277 handoff](docs/ARGOS_HANDOFF_P277.md).

## 2026-12-28 — P276 full-track physique pose readability (CI passed; owner GPU review pending)

- Added a Laquearius-only lean/athletic rear-rib distinction in the late torso-render pass. Only torso pixels change; weapon grips, joints, feet, contact anchors and all 24 source pose IDs remain fixed.
- Expanded native rendered-image regression to all 16 schools × 24 authored poses × 6 physique pairs. Every pair passed the minimum 80 changed body-region pixels, including Laquearius lean/athletic in poses 5 and 15.
- Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283502) passed **824/824** on Ubuntu and Windows. Exact-head [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283478) passed all 58 required steps with zero failures; one optional diagnostics upload was skipped. Atlas/Allegro, arena captures, beast audits, sustained frame-budget profiling and Windows/Linux exports passed.
- Hosted frame-budget run used Mesa llvmpipe software rendering: p95 16.67 ms in all 1v1/3v3/5v5 windows, with initial startup spikes and two 5v5 warm-window frames above 16.67 ms. Owner GTX 1080 review is still pending.
- CI's headless Linux runner lacked ALSA audio and used Godot's dummy driver. A Combat Proficiency test also reported non-fatal ObjectDB/resource cleanup warnings after its PASS marker.
- P276 is isolated on `chatgpt/p276-physique-pose-readability`, based on P275 HEAD `7657b7820fa8d45bd865b37a6135bcb6b4c98130`, code SHA `53e0b4f8f530773c0519f559c33b3511120b0c23`. No PR, merge, release or `main` changes. See [P276 handoff](docs/ARGOS_HANDOFF_P276.md).

## 2026-12-28 — P275 four-physique gladiator silhouette readability (verification pending)

- Increased the anatomical spread between lean, athletic, stocky and heavy recruits: lean builds retain the narrow torso/hip and longest legs; athletic keeps balanced definition; stocky gains a compact trunk and broader hip bridge; heavy gains the broadest shoulder/torso/arm mass and shortest lower-body proportions.
- Added discrete whole-pixel physique cues across shoulder masses, pelvises, torso contours, knee and shin planes, passed separately from the sixteen school-specific anatomy identities. P275 preserves 32×40 rasterization, weapon-hand/grip coordinates, feet and frame IDs.
- Strengthened native regressions to require ordered shoulder/hip/leg proportions and at least 80 changed pixels in the body region between every physique pair for each of the sixteen schools, based on the exported atlas comparison. Exact-head CI and GTX 1080 review pending. See [P275 handoff](docs/ARGOS_HANDOFF_P275.md).
## 2026-12-28 — P274 sequential integration checkpoint

- Consolidated P271 status-plate connectors, P272 presentation-only hitstop/flash/contact feedback and P273 sixteen-school body models in sequence on the isolated branch `chatgpt/p274-p271-p272-p273-integration`.
- Final verified code SHA: `ff7b8dafcc7e11ec2af4f91d2bcd12fa47069a68`. Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52305394357) passed **820/820** on Ubuntu and Windows; exact-head [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52305394363) passed all steps, including native tests, 33,600-match beast audit, Allegro validation, 12-sheet atlas export, Arena/UI captures, frame-budget profile and Windows/Linux desktop exports.
- OpenCode independently verified the same SHA on the GTX 1080: import/boot, `godot_native_test`, Stage2 contact, Arena overlay and Node 820/820 PASS; team capture exit 0 (1v1 stagger `[41,43,44,44,13,15]`, 3v3 140f/18 impacts/3:3 survivors, 5v5 180f/36 impacts/3:4 survivors); Stage2 4/4; frame-budget PASS.
- Integrated visual review confirmed P272 flash, floating damage labels and contact smear coexist with P273 models; no detached limbs/clipping were seen and feet remained grounded. The subtle physique-to-physique differences remain a small art follow-up.
- Local Allegro was not executable on the owner's Windows setup (no CMake/compiler/headers or WSL distro); this is not claimed as a local PASS. The same-head GitHub Godot Native CI built Allegro and passed bitmap/alpha validation.
- No PR, merge to `main`, release or desktop publication. P271/P272/P273 source branches and historical handoffs remain preserved.
## 2026-12-28 — P273 school-specific gladiator body models

- Added sixteen four-part anatomical profiles to the native 32×40 character compositor. School-authored shoulder mass, pelvis/hip bridge, leg planes and torso details complement the existing stance, physique, armour, weapon and head identity layers.
- Exact-head P273 Game CI and Godot Native CI passed; OpenCode visually reviewed all sixteen schools at 1×/4×/8× on GTX 1080 and approved the models for integration. Differences among the four physiques remain subtle but pass native rendered checks. See [P273 handoff](docs/ARGOS_HANDOFF_P273.md).

## 2026-12-28 — P272 native combat impact feedback

- Added weapon-weighted presentation hitstop without pausing the combat simulator, a 34 ms white silhouette flash on clean hits, a one-frame curved contact smear, and foreground parabolic floating damage numbers. Critical numbers are 37.5% larger; shield parries retain shield-only contact sparks rather than flashing the whole defender.
- Fixed five stale P271-to-P272 roadmap-pointer contracts while preserving P271 as historical, and corrected the deterministic 1v1 stagger capture oracle for the 125 ms heavy-hit freeze: sample 3 accepts pose 43 or 44; sample 4 still requires terminal pose 44.
- Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52300385589) passed 816/816 on Ubuntu and Windows. [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52300385581) passed, including the native renderer suite, Stage 2, Atlas/Allegro checks, 1v1/3v3/5v5 captures, frame-budget profiling and Windows/Linux exports.
- OpenCode's GTX 1080 progress report for `664354ab422187d9aab9b642083a1ce913876ccd` reported Node 816/816, import/boot and native checks PASS, captures exit 0 (stagger `[41,41,43,44,13,15]`), Stage 2 4/4 and frame-budget PASS. Its final Prometheor report is still waiting for manual pickup/sync. See [P272 verification handoff](docs/ARGOS_HANDOFF_P272.md).

## 2026-12-28 — P271 arena status plate connector visibility

- Draw shifted status-plate connectors in a second pass after all plates. Previously a connector drawn inline was painted over by later plates in a stack, leaving only a ~2px gap stub visible; the 1px team-colored line now runs continuously from the shifted plate to its home row (alpha 0.68 → 0.85). Nearest-clear-row placement, status values and fighter positions are unchanged.
- Extracted plate placement as the static `find_clear_status_center(...)` and added native placement regressions (clear home, side-disjoint, stacked and all-rows-blocked fallback) plus a Node contract for the second-pass draw order. Verified on the owner's GTX 1080: team captures reproduce the P270 fixtures and the frame-budget profile stays at p95 16.67 ms with zero over-budget frames in window 2. See [P271 handoff](docs/ARGOS_HANDOFF_P271.md).

## 2026-12-23 — P270 clustered arena status plates

- Added deterministic overlap avoidance for health/stamina plates. When fighter nameplates would overlap, the later plate shifts to a clear vertical row and gets a fine team-colored connector back to its fighter. The combatant positions and status values are unchanged.
- Captured and visually reviewed the native 3v3 and 5v5 arenas through Godot 4.7.2's NVIDIA Compatibility renderer; the fixtures retained their expected combat activity and survivor counts. Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51473777330) passed on Windows and Linux; [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51473777270) passed and uploaded the [3v3](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51473777270/artifacts/17722947136) and [5v5](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51473777270/artifacts/17721384864) arena reviews.

## 2026-12-23 — P269 3v3 lane-depth readability

- Increased the screen-space lane-depth factor from 0.88 to 1.15 for the enlarged 3v3 view and moved its floor baseline from 80% to 82% of the arena height. This separates the 5× sprites while keeping their feet on the sand; 5v5 remains on its prior projection.
- Focused arena contracts passed 19/19, full Node suite passed 813/813, the corrected Godot 4.7.2 native invocation passed, and native 3v3/5v5 captures were inspected. Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51470836124) passed on Windows and Linux; [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51470836142) passed all steps and uploaded the [3v3 arena review](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51470836142/artifacts/17721705785).
- Verification correction: the P268 local PowerShell command returned zero without executing its SceneTree script. P268's exact-head Godot Native CI did execute and pass; P269 uses an explicit process argument list for local Godot runs.

## 2026-12-23 — P268 3v3 fighter readability

- Increased team gladiators up to 3v3 from 4× to 5× nearest-neighbour display scale for a stronger on-screen presence. Solo remains 6× and 5v5 remains 3× to preserve room between fighters.
- Updated native position, foot-contact and scale contracts. Full Node suite passed 813/813 and the Godot 4.7.2 native suite exited successfully. Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51463689151) passed on Windows and Ubuntu; [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51463689121) passed 59 steps. Gameplay state and combat timing are unchanged.

## 2026-12-23 — P267 Gladiator helmet readability

- Added a restrained two-tone metal glint on the upper light-facing plane of rigid gladiator helmets. It uses three pixels on the existing 32×40 grid and leaves cloth hoods unaltered.
- Added a source contract; all 11 focused pixel-detail/profile contracts passed. Regenerated the native fighter atlas in Godot 4.7.2 and inspected all schools and poses. Full Node suite passed 813/813 and `godot_native_test.gd` exited successfully. Exact-head Game CI [51353543282](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51353543282) and Godot Native CI [51353543229](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51353543229) passed.

## 2026-12-23 — Native ludus visual scale

- Matched the default game window to its 1600×900 authored viewport. The former 1280×720 startup reduced the ludus interface and courtyard to 80% scale, making small labels and fighter silhouettes harder to read on the reviewed 2560×1440 display.
- Added source contracts for the startup size, updated the versioned checkpoint tests to P266 and enabled both CI workflows on the new branch. Godot 4.7.2 rendered the running estate at 1600×900; full Node suite passed 812/812 and the native Ludus test passed. Exact-head Game CI [51342622947](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51342622947) and Godot Native CI [51342622812](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51342622812) passed. No art assets or gameplay data changed.

## 2026-12-23 - P265 transactional stage persistence

- Beast Hunt intermission advancement and bout-start saves now restore the prior campaign state when persistence fails, keeping the stage retryable instead of leaving an advanced or `bout_active` card without a live bout.
- Added a source contract for both rollback paths. Independent review still recommends a future native CampaignStore settlement/retry integration test; this change does not claim that broader coverage.

## 2026-12-23 — P265 native solo three-stage Beast Hunt card

- Added a persistent native three-stage card for one selected gladiator, reusing the existing single-beast CombatSimulator for each ordered opponent.
- The active card snapshots all three regional beast profiles and weather, derives deterministic stage seeds, records Arena orders, ammunition/loaded state and exact battle/RNG checkpoints, and resumes the same bout after reload.
- Each stage victory grants the legacy +4 HP heal; before stages 2 and 3, base 15% max-HP recovery plus 5 percentage points per Medicus level is applied (50% cap). An existing salve may be used at intermission.
- Added idempotent per-stage settlement, retained partial stage payouts, and a completion-only champion purse. Watched/quick resolution shares the 80-second single-beast simulator cap.
- Solo card only; team-card parity, extended legacy political/patronage/crowd reward multipliers, chained balance matrix and owner-machine playthrough remain open. No base stats, combat coefficients or artwork changed.

## 2026-12-23 — P264 Issue #4 legacy/native Beast Hunt reconciliation

- Reconciled the P8 legacy three-stage Murmillo clear rate (14.4%) with the P257 native standalone encounter matrix (92.38% overall; 88.43% versus Old Lion). These are different event lifecycles and must not be compared as equivalent win rates.
- Downloaded and rechecked P257 artifact [17653425550](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224/artifacts/17653425550); JSON/Markdown hashes match the recorded P257 report. Confirmed the standalone runner creates a fresh fighter and starts one native beast encounter per sample.
- Added the reconciliation report and updated the balance audit, roadmap handoff pointer and continuity handoff. No runtime, balance, Issue #4/#14, PR or main change; P264 is documentation-only.


## 2026-12-23 — P263 focused sling/beast audit

- Added a deterministic 84-cell / 8,400-bout audit for Sagittarius and Bestiarius with both catalogue slings against all three beasts and seven weather states. It records eight-stone use, confirmed sling hits/damage and unarmed attacks after exhaustion; it does not alter balance or live combat.
- Exact-head Game CI [51309102041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102041) passed **809/809 tests on Ubuntu and 809/809 on Windows**. Exact-head Godot Native CI [51309102224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224) passed: 58 completed steps, zero failures, one optional diagnostics upload skipped. P263 generated artifact [17653001288](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224/artifacts/17653001288).
- Outcomes: **8,397 wins / 3 losses / 0 draws / 0 timeouts** across 8,400 bouts (99.96% exploratory pooled single-bout win rate). All three losses were Sagittarius with weightedSling (one vs Numidian Lion/wind; two vs Old Lion/clear and wind). No balance change is justified by this 100-seed exploratory matrix.
- Verified 45,727 stones spent, 33,485 sling hits and 2,684 unarmed follow-up attack attempts. Arena frame-budget artifact [17652054041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224/artifacts/17652054041); Windows/Linux desktop exports [17652892377](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224/artifacts/17652892377). Warmed p95/p99/max remained 16.67 ms at 1v1/3v3/5v5 on Mesa llvmpipe; target-GPU review remains open.
- No weapon stats, damage coefficients, saves, economy, art, PR or main state changed. See [P263 handoff](docs/ARGOS_HANDOFF_P263.md).


## 2026-12-23 — P260 offhand proficiency compatibility

- Hardened CombatProficiency._offhand_weapon(): the secondary item must be a catalogue dictionary in the offhandWeapon slot, have type dual or sidearm, and include the fighter's school. Empty class lists remain universal under the P258 compatibility contract.
- This fixes the independent resolver boundary that could classify a wrong-school or wrong-slot offhand item as sword proficiency for an otherwise unarmed fighter if called before loadout normalization. Normal combat preparation already sanitized the saved loadout; no live-combat damage leak is claimed.
- Added native cases for a compatible Murmillo sidearm, universal sidearm, wrong-school sidearm, primary-slot item in the offhand slot, invalid weapon type and paired-blade dual item. No damage/mastery formula, save schema, sidearm transition or cadence changes.
- Exact-head P260 Game CI [51268066739](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066739) passed on Ubuntu and Windows. Godot Native CI [51268066737](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737) completed 54 successful steps, zero failures and one optional diagnostics upload skipped, including native proficiency, beast matrix, atlas/Allegro, captures, frame-budget profile and Windows/Linux exports. See [P260 handoff](docs/ARGOS_HANDOFF_P260.md).


## 2026-12-22 — P259 final exact-head CI verification

- Exact-head Game CI [51217335792](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335792) passed all 9 steps on Ubuntu and all 9 on Windows for code/test HEAD `960f575dd82da67c6763449beeed1930e1564256`.
- Exact-head Godot Native CI [51217335811](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811) passed 55 steps with zero failures and one optional diagnostics upload skipped, including the P259 mastery regression, 33,600-match beast matrix, performance profile and Windows/Linux exports.

## 2026-12-22 — P259 compatible primary weapon mastery

- Fixed a second equipment compatibility bypass: `SkillSystem.calculate_bonuses()` derived `weaponMasteryCategory` and `weaponMasteryDamage` before P258 sanitized the saved loadout. A wrong-school primary such as a Ballistarius crossbow on a Retiarius could therefore leak crossbow mastery into actual attack damage even though combat later used the Retiarius default weapon.
- Reordered combat preparation so the loadout is normalized first and the default school weapon is attached to the temporary actor before mastery is calculated. Hardened `CombatProficiency._main_weapon()` to require a valid slot and an explicit class match.
- Added a native Retiarius/crossbow/high-crossbow-proficiency regression and source contracts for the normalize → fallback → mastery order. No proficiency point, mastery rank, base stat, weapon damage, coefficient or save-schema changes.
- P259 branch: `chatgpt/p259-equipment-mastery-order`. Initial Game CI [51215838849](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51215838849) passed Ubuntu/Windows 9/9. The first native run found the old isolated mastery-test catalogue fixture omitted `classes`; the fixture now declares valid schools and fresh exact-head CI is pending.


## 2026-12-22 — P258 legacy equipment compatibility

- Fixed a reproducible legacy/native save path where a known catalogue item from the wrong slot or wrong school could apply its attributes to a fighter's combat actor. The market already enforced class compatibility, but persisted loadouts had bypassed the same checks.
- Added a non-mutating loadout validator for all eight gear slots; native save loading and legacy import now sanitize against the catalogue, with old `fighters` mapped into `roster` before normalization. Combat preparation validates the temporary actor again before applying item modifiers.
- Preserved compatible gear, valid dual-wield/sidearm behavior, disarmed sentinel, weapon/armor level metadata, original source dictionaries and unknown legacy payload. No save schema, economy, stats or damage coefficients changed.
- Added native coverage for incompatible primary/sidearm, wrong-slot items, compatible armour/shield, valid dual-wield, malformed gear and legacy import round-trip. Exact-head Game CI [51212319956](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319956) passed Ubuntu/Windows 9/9. Exact-head Godot Native CI [51212319955](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955) completed 54 passing steps, zero failures, one optional diagnostics upload skipped; Windows/Linux exports and captures succeeded. See [P258 handoff](docs/ARGOS_HANDOFF_P258.md).


## 2026-12-22 — P257 corrected report artifact reviewed

- The corrected exact-head native run [51210098359](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359) uploaded artifact [17612201954](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359/artifacts/17612201954). Downloaded and inspected both files: the Markdown heading now identifies P257, and the JSON retains P257 auditId, 336 cells, 33,600 matches, 100 samples/cell, zero setup failures/timeouts, 32,088 wins and 1,512 losses.
- JSON SHA-256: `9a15ab653cd6e9bac4829b6337946e203c7d8b9f33a11ab0ebf21572fd934c03`; Markdown SHA-256: `d84e8c856552399f8627555135972615e305aa750b621d26b4f66d682a06bec4`. Godot Native CI had passed 49/55 steps with zero failures; frame-budget profiling and desktop exports remained pending at the time of inspection.


## 2026-12-22 — P257 all-school regression and native verification

- Added a Godot native test that enumerates all 16 schools, selects the same first compatible primary weapon as the Arena fallback, verifies supported positive/negative modifiers, keeps weapon damage separate and confirms the source fighter remains unchanged.
- Exact-head Game CI [51209830762](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209830762): Ubuntu/Windows 9/9 passed. Exact-head Godot Native CI [51209831548](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209831548): 55 successful steps, zero failures, one optional diagnostics upload skipped; modifier-aware 33,600-bout matrix, full native checks, captures, frame-budget profile and Windows/Linux exports passed. Artifact [17612210837](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209831548/artifacts/17612210837).
- Corrected the generated Markdown report title/summary to identify P257 rather than historical P255. Exact-head Game CI [51210098342](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098342) passed Ubuntu/Windows 9/9. Corrected-report Godot Native rerun [51210098359](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359) is still in progress; the new report header is not yet claimed as artifact-verified.


## 2026-12-22 — P257 primary weapon modifier parity and native matchup comparison

- Corrected live native combat preparation to apply supported non-damage attributes from the primary weapon exactly once, keeping damage separate and leaving the source roster/save data untouched. Added native coverage for all 16 catalogue-selected default school weapons, positive/negative modifiers, malformed data and immutability.
- Updated the native 33,600-match school/beast/weather audit to use the same equipment modifier helper as live combat. Against the immutable P255 paired-seed baseline, P257 recorded 32,088 wins / 1,512 losses / 0 draws / 0 timeouts (95.50%) versus 31,885 / 1,715 (94.90%): +203 net wins. Retiarius improved +2.05 pp and Laquearius +3.05 pp. Full per-school breakdown is in [COMBAT_BALANCE_AUDIT.md](docs/COMBAT_BALANCE_AUDIT.md).
- Modifier-aware native matchup artifact [17611795598](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828336/artifacts/17611795598); exact-head Game CI [51208828288](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828288) passed Ubuntu/Windows 9/9; exact-head Godot Native CI [51208828336](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828336) passed 55 steps, zero failures, one optional diagnostics upload skipped.
- All-16-school native regression added; Game CI [51209830762](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209830762) passed Ubuntu/Windows 9/9. P257 Markdown report identity was corrected; latest Game CI [51210098342](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098342) passed Ubuntu/Windows 9/9. The latest Godot Native rerun [51210098359](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359) is still in progress and remains the final verification gate.
## 2026-12-22 — P257 primary weapon attribute modifiers (validation pending)

- Corrected native combat preparation so non-damage attributes on the equipped/default primary weapon are applied to the temporary combat actor. Damage remains on the existing weapon-damage path; negative trade-offs are retained and the source roster fighter/save dictionary is not mutated.
- Added a shared `CombatEquipmentRules` helper and native tests for trident/sica agility, crossbow strength/agility, hasta reflexes, scissor agility, damage separation, malformed modifiers and input immutability.
- Updated the 33,600-match single-beast audit to use the same primary-weapon modifier helper as live combat, preserving the original P255 results as a pre-fix baseline.
- Game CI [51207865459](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51207865459) passed on Ubuntu and Windows. Exact-head Godot Native CI [51207865413](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51207865413) is pending; no final benchmark delta is claimed yet. See [P257 handoff](docs/ARGOS_HANDOFF_P257.md).

## 2026-12-19 — P256 native specialist feint/action identity gap (diagnostic)

- Investigated P255's weakest native single-bout school results without changing combat balance. Confirmed the catalogue declares Retiarius Openings (+3 feint damage, `feintBonus: 3`, Entangling Net) and Laquearius Snare craft (feint weaken, `feintBonus: 2`, Noose and Draw).
- The native `GameDatabase.make_fighter()` copies `techniqueName` but not the school `passive` or feint/combat-class bonus fields. Native `CombatSimulator` has no feint resolution, its manual order validator rejects `feint`/`technique`, and its autonomous melee path uses only generic strike resolution.
- Recorded the existing Retiarius spear versus Laquearius generic-melee range/cadence/stamina trade-off and legacy JavaScript reference behavior in [the P256 source audit](docs/NATIVE-SPECIALIST-ACTION-GAP-AUDIT.md). Added source-contract tests to Game CI and Godot Native CI.
- This is a verified migration gap and a plausible contributor, not a quantified counterfactual. No raw stats, weapon values, combat coefficients, save schema or gameplay runtime were changed. A native feint/signature port and post-port P255 comparison should precede balance changes. See [P256 handoff](docs/ARGOS_HANDOFF_P256.md).
## 2026-12-19 — P255 native single-beast school/weather matchup audit

- Added a deterministic Godot 4.7.2 audit across all 16 schools, all three native beasts and seven authored weather states: 336 cells, 100 paired seeds per cell, 33,600 single-bout simulations. Baseline uses level-1 fighters, first compatible catalogue primary weapon, Rome scaling, and excludes armor, sidearms, learned skills, injuries, bonds, house upgrades and Doctore.
- Exact-head Game CI [50455542291](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542291) passed **784/784** tests on Ubuntu and Windows. Godot Native CI [50455542278](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278) passed **54 steps**, with one optional diagnostics upload skipped and zero failed steps. It ran the full matrix, uploaded the report, passed the Arena frame-budget profile and exported Windows/Linux builds.
- Native one-bout outcomes: **31,885 wins, 1,715 losses, 0 draws, 0 timeouts** (94.90%). Pooled school rates: Retiarius 75.9%, Laquearius 83.6%, Murmillo 92.4%; pooled beast difficulty: Syrian Wolf 96.8%, Numidian Lion 95.3%, Old Lion 92.5%; weather totals span 94.73–95.27%.
- Raw JSON/Markdown report artifact [17296801393](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17296801393). Arena frame-budget artifact [17297051477](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17297051477): warmed 301-sample windows for 1v1/3v3/5v5 each show p95/p99/max 16.67 ms and zero over-budget frames; startup windows contain spikes. Mesa llvmpipe is not target-GPU certification. Windows/Linux build artifact [17296862076](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17296862076).
- These are exploratory single-bout level-1 starter-loadout results, not the legacy chained three-stage Beast Hunt/P8 clear rates. Do not adjust raw school stats from this matrix alone. Issue #14 remains open for the three-stage recovery/Medicus/reward/save lifecycle and owner-side manual Arena playtesting. See [P255 handoff](docs/ARGOS_HANDOFF_P255.md).

## 2026-12-18 — P254 native beast defense mitigation

- Added unbiased stochastic rounding to native beast armor mitigation. A one-point defense increase can now cross the old `floor(defense × 0.65)` dead zone while expected effective defense remains exactly 65%; guard, endurance, weather, Bestiarius and minimum-one damage rules remain intact.
- Added deterministic Godot coverage for the defense 5→6 breakpoint, guarded/unguarded monotonicity across defense 0–20, and 2,000 stratified fractional samples per defense.
- Exact-head Game CI [50420945040](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945040) passed all 781 tests on Ubuntu and Windows. Godot Native CI [50420945035](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945035) passed all 333 Node contracts, native boot/gameplay/beast tests, atlas validation and Windows/Linux exports.
- Native mitigation diagnostic: `breakpoint=true monotonic=true expected65=true samples=2000`. Windows/Linux builds: artifact [17282140499](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945035/artifacts/17282140499). Beast Arena captures: [17282021669](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945035/artifacts/17282021669).
- Warmed Arena frame-budget artifact [17281626993](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945035/artifacts/17281626993): 301 samples each at 1v1/3v3/5v5, p95/p99/max 16.67 ms, zero over-budget frames. Mesa llvmpipe is not target-GPU sign-off; cold-start spikes remain reported.
- Updated Issue #14 to reflect P206's native single-beast encounter and preserve the outstanding three-stage card/recovery/reward migration and full school/weather matchup audit. Issue #14 remains open. See [P254 handoff](docs/ARGOS_HANDOFF_P254.md).

## 2026-12-18 — P253 Iteration 07 import provenance reconciliation

- Added a read-only archive/import/HEAD audit and CI artifact. It verifies the recovered ZIP SHA-256, all 23 manifest entries and each imported Git blob at the source-import commit.
- Corrected the historical comparison: **23/23 files matched byte-for-byte at import**, not 7/23. At the final history-complete P253 audit HEAD, 9/23 remain byte-identical and 14/23 are committed post-import changes; zero files were already different at import.
- Classified the 14 post-import changes by their feature, test, presentation, documentation or packaging history. Both preserved path overrides are explicit: the archived README and Windows workflow remain under `docs/`; the modern root files are separate.
- Updated the SHA-256 manifest, retained archive README notice and P0 roadmap status. Kept the original ZIP untouched and made no rollback or overwrite of current game files.
- CI [50413794677](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50413794677) passed and uploaded the initial report artifact [17277904212](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50413794677/artifacts/17277904212). Final history-complete exact-head audit [50414663802](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50414663802) passed on `cda7152533c38f00bdcc3af895373e942908d737`; complete-history artifact [17279271515](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50414663802/artifacts/17279271515) independently confirmed the same 23/23, 9/23 and 14/23 counts.
- Legacy Electron/browser manual launch checks remain open and distinct from Godot 4.7.2 owner-hardware testing.

## 2026-12-17 — P252 Stage 2 frame geometry and impact alignment

- Recorded owner approval of the P251 Murmillo and Thraex animation-sheet direction. This approves the curated tracks, not a target-PC playthrough or GPU performance sign-off.
- Added approximate per-frame weapon-base and weapon-tip annotations for all eight curated Tajo/Estocada frames in both schools. Output frame 5 must match the existing P246 contact coordinates exactly.
- Added frame-specific geometry lookup and routed the existing deferred contact check through the frame active at the contact timestamp. The hurtbox, 280/300 ms contact clock, damage resolver and combat coefficients are unchanged.
- PixelFighter now projects the visible Stage 2 weapon tip through the actual Sprite2D pivot/scale/facing transform. Arena hit effects use that point for Stage 2 cuts and thrusts; other combat presentation routes remain unchanged.
- Extended the read-only P251 review sheets with base-to-tip overlays and cumulative root-offset labels. Added Node/Godot contracts for frame coverage, contact parity, coordinate bounds, mirrored presentation and root-motion closure.
- Exact-head Game CI [50408334745](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334745) passed on Ubuntu and Windows. Exact-head Godot Native CI [50408334690](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690) passed all 51 required steps with zero failures; one optional diagnostics-upload step was skipped. The run first exposed an inferred-type parse error in the added projection fixture; explicit `Vector2` typing fixed it in `be11043226cc5e0ff4246439f5b1613cb2ac9b86`.
- Reviewed the P252 Murmillo/Thraex track sheets [17275534196](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690/artifacts/17275534196) and four deterministic contact sequences [17275459737](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690/artifacts/17275459737). All four attack cases report the exact 280 ms Tajo / 300 ms Estocada event boundary, guard-to-injury defender transition and attacker follow-through. The review sheets show the per-frame base/tip overlays and root-motion annotations for each curated attack frame.
- Added native Godot coverage for mirrored base/tip global projection across both schools, both attacks, left/right facing, and transformed sprite/node scales. The full Godot Native CI reran successfully after the type correction.
- Arena frame-budget artifact [17277070274](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690/artifacts/17277070274): warmed window 2 recorded 301 samples per 1v1/3v3/5v5 at p95/p99/max 16.67 ms and zero over-budget frames. Startup-window spikes remain separately visible (up to 150 ms); CI uses Mesa llvmpipe software rendering, not the owner's GPU.
- No source PNGs, combat coefficients, P246 contact timing, save schema, team/FFA/beast logic or legacy 32×40 renderer were changed. Manual normal-scale Windows/Linux review and target-GPU profiling remain open; CI evidence is not owner-hardware sign-off.

## 2026-12-17 — P251 Stage 2 track review sheets

- Added a read-only Godot 4.7.2 capture tool that produces labelled 2× nearest-neighbour review sheets for all six Stage 2 tracks in Murmillo and Thraex.
- Each frame records curated output order, zero-based source index, direct duration and elapsed start/end time in a companion JSON manifest. Tajo/Estocada contact boundaries are highlighted after curated frame 4 at exactly 280/300 ms.
- The capture validates source strip dimensions, selected-index bounds/order, direct playback timing and contact-time consistency before drawing. It does not touch combat simulation or production assets.
- Added Node contracts and exact-head Game CI/Godot Native CI branch coverage. The native workflow captures and uploads the two review sheets plus metadata.
- Final exact-head code/test checkpoint `69d02ce924edac0def302c08d3846c1debb6d545`: Game CI [50144515352](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515352) passed Ubuntu/Windows; Godot Native CI [50144515343](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343) passed all 52 workflow steps (zero failed steps; optional diagnostics upload skipped).
- Review artifact [17158153268](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158153268); Stage 2 contact [17158073383](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158073383); Arena frame budget [17158568688](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158568688); production atlas [17158817669](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158817669); Windows/Linux desktop builds [17158723180](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158723180).
- Warmed second frame-budget window: 301 samples per 1v1/3v3/5v5, p95/p99/max 16.67 ms and zero over-budget frames. First-window startup spikes remain reported (max 150.00/144.13/133.33 ms). Mesa llvmpipe software rendering is not a target-GPU performance guarantee.
- Inspected both sheets and validated the final JSON: 12 tracks across two schools; integer source indices; exact Tajo/Estocada contacts at 280/300 ms. Manual normal-scale owner visual approval and target-GPU profiling remain pending.

## 2026-12-17 — P250 curated Stage 2 preview alignment

- Located the exact `blood_laurel_stage2_preview.zip` Library package (1,159,688 bytes; SHA-256 `f16e57189e7651ec1d22f2f33e31ed6016a62b196a60150c2626821054e5af98`). Its README names `blood-laurel-sprites.zip` (SHA-256 `b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03`) as the parent source.
- Verified all 78 curated frame PNGs byte-for-byte against parent-sheet RGBA crops after translation (-16,-28); 78/78 match.
- Reused the twelve existing P249 runtime strips and mapped the preview's selected source-frame indices in `CombatAnimationLibrary.atlas_frame_texture()`. No composite or duplicate binary atlas is added.
- Set preview direct timing for all six Murmillo/Thraex tracks, preserving 64×64 standard and 96×64 extended attack frames, pivot (32,60), and nearest-neighbour 2×. Tajo/Estocada contacts remain at 280/300 ms.
- Game CI [50124962281](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962281) passed Ubuntu and Windows. Godot Native CI [50124962219](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962219) passed 49 steps (0 failures; one optional diagnostics upload skipped), including the P250 deterministic three-phase contact captures, atlas/Allegro validation, Arena captures/profiling and Windows/Linux desktop exports.

- CI-validated P250 runtime/test checkpoint `04599960783881096f24349633701feac6789c0f` passed exact-head Game CI [50126622582](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622582) on Ubuntu/Windows and Godot Native CI [50126622583](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583) (49 successful steps, 0 failures; one optional diagnostics upload skipped). Final artifacts: [Stage 2 contact review 17149849368](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583/artifacts/17149849368), [pixel atlas 17149904520](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583/artifacts/17149904520), [Windows/Linux builds 17151185655](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583/artifacts/17151185655), [Arena frame budget 17150996085](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583/artifacts/17150996085). Manual owner-hardware visual approval and target-GPU profiling remain open.
- Stage 2 contact artifact [17149027269](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962219/artifacts/17149027269). All four Murmillo/Thraex × Tajo/Estocada cases confirm exact 280/300 ms events and attacker follow-through while the defender moves from guardia to herido.
- This is provenance and deterministic runtime verification, not final art approval. The preview README requires owner visual approval; manual normal-scale playthrough on owner hardware remains pending. Frame-level root displacement, weapon-tip coordinates and hitboxes are not supplied by the source.
- No PR, merge, release or change to `main`.

## 2026-12-17 — P249 Stage 2 atlas playback and contact verification

- Connected the twelve P248-derived Murmillo/Thraex Stage 2 PNG strips to PixelFighter for guardia, correr, Tajo, Estocada, bloqueo and herido.
- Preserved P246's 280 ms Tajo and 300 ms Estocada contact boundaries. Runtime fixes cover PixelFighter branch indentation, nullable non-contact atlas markers, deterministic capture setup and actual atlas-frame progression.
- Replaced obsolete procedural-cursor capture assertions with before/contact/follow-through checks. All four school/action cases verified the hit event at the exact authored time, the defender's guard-to-herido transition and the attacker's +120 ms follow-through.
- Exact-head Game CI [50098071582](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098071582) passed on Windows and Ubuntu. Exact-head Godot Native CI [50098072210](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098072210) passed 49 required steps (0 failures; one optional diagnostic upload skipped), including Godot 4.7.2 tests, Allegro atlas validation, runtime captures and Windows/Linux exports.
- Stage 2 review artifact: [17137636673](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098072210/artifacts/17137636673). Atlas artifact: [17138196820](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098072210/artifacts/17138196820).
- Provenance caveat: the imported strips derive from `blood-laurel-sprites.zip`, not the distinct `blood_laurel_stage2_preview.zip` source requested by P246. This is runtime wiring and deterministic capture evidence, not confirmation that the requested approved source package or final art approval is present. Owner-PC/GPU playthrough remains open.
- No PR, merge, release or change to `main`.
 
## 2026-12-16 — P246 Stage 2 contact-timing engine pass

- Added exact Stage 2 action timing metadata for Murmillo and Thraex, preserving the authored 280 ms Tajo and 300 ms Estocada contact boundaries.
- Refactored only solo Murmillo/Thraex melee attacks to begin with a wind-up and defer parry, evade and damage resolution until the weapon segment reaches the target hitbox. The 50 ms simulation tick is subdivided at pending contact moments so combat events keep the authored timestamp.
- Added derived, explicitly labelled whole-pixel root-motion/contact annotations. The source manifest does not supply weapon tips, hurtboxes or root offsets; these annotations are approximations and require gameplay-capture review.
- Added Node/Godot regression coverage and a separate P246 grid exception in AGENTS/Ziva/editor guidance. The legacy 32×40 renderer rule remains intact.
- Exact-head Game CI [49925310118](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49925310118) passed on Ubuntu and Windows. Godot Native CI [49925310081](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49925310081) passed all Node contracts, Godot 4.7.2 import/boot, native combat/save/render suites, Allegro self-test and atlas checks, Arena/Ludus/UI review captures, sustained 1v1/3v3/5v5 frame-budget profiling, and Windows/Linux desktop exports. The deterministic 1v1 outcome regression is fixed and included in that exact-head run. P246 atlas PNG import and live PixelFighter playback are not yet complete; this does not claim visual Stage 2 integration or final art approval.
- No PR, merge, release or main-branch change.


## 2026-12-16 — P245 school-specific head and helmet silhouettes

- Added sixteen authored whole-pixel head accents to distinguish schools that share helmet families or fight bareheaded, including crests, brow wraps, ties, cheek guards and rivet details.
- Applied the accents in the native 32×40 renderer after existing helmet/hair/face construction; school identity now affects head contour as well as stance, equipment and choreography.
- Added native head-crop comparisons for all sixteen schools, unique profile/data contracts, a 32×640 review atlas, and Allegro/CI artifact validation.
- Exact-head Game CI #1068 passed 731/731 on Ubuntu and Windows; Godot Native CI #1547 completed 46 steps with zero failures. Inspected the head atlas at 8× nearest-neighbour. Manual target-PC/GPU review remains outstanding.

## 2026-12-16 — P244 school-specific riposte counterattacks

- Added eleven authored riposte-stage offsets for each of the sixteen schools. The school counterattack layer composes over the existing weapon-family riposte profile and school attack accent.
- Routed the layer only through human-fighter riposte rendering, which is already shared by full combat and Ludus previews. Ordinary strikes and beast animation remain unchanged.
- Added native 16-school image/profile comparisons, Node data/source contracts and a dedicated 352×640 riposte review atlas with Allegro validation wiring. Exact-head Game CI #1068 passed 731/731 on Ubuntu and Windows; Godot Native CI #1547 completed 46 steps with zero failures. The 352×640 riposte atlas was inspected at 4× nearest-neighbour; a deterministic parry-earned runtime sequence review and manual target-PC/GPU playthrough remain open.

## 2026-12-16 — P243 weapon-specific parry and return-to-guard poses

- Added eight weapon-family defensive signatures layered over sixteen school parry profiles: blade, thrust, heavy, rapid, punch, ranged, scissor and control.
- Added six authored school recovery poses for each school plus six-stage weapon-family recovery offsets; live combat and Ludus preview now use the combined school/weapon recovery renderer.
- Kept the original 24 combat pose IDs, 8+8 locomotion frames, six impact poses, combat timers and save schema. Six pre-rendered human-fighter recovery textures extend the visual cache from 74 to 80.
- Parry/recovery presentation cadence now fits the existing 0.22s/0.24s phase windows for human fighters; beast animation cadence and all combat resolution timers remain unchanged.
- Added native/Node contracts and review-atlas export/Allegro validation for school and weapon defense/recovery. Game CI #1051 passed 724/724 on Ubuntu and Windows; Godot Native CI #1528 passed 46 steps with zero failures (one optional diagnostics upload skipped) on final P243 HEAD.
- Inspected the school recovery and eight-family combined atlases at 4× nearest-neighbour, plus the deterministic 1v1 sequence. Manual target-PC/GPU review remains outstanding.

## 2026-12-16 — P242 school-specific defensive parry poses

- Added six authored preparation, cover, contact, redirection, recoil and reset pose variants for each of the sixteen gladiator schools.
- Added distinct defensive identities ranging from shield braces and blade locks to trident/net catches, ranged chest covers and compact forearm shells.
- Routed live parry playback and Ludus previews through the native 32×40 nearest-neighbour renderer; source frame IDs and the existing six-stage track are unchanged.
- Added native image/profile coverage, a 192×640 defensive-pose review atlas and Node/CI contracts. Game CI #1049 passed 720/720 on Ubuntu and Windows; Godot Native CI #1525 passed 46 steps with zero failures (one optional diagnostics upload skipped).
- Inspected the defensive atlas and the 1v1 shield-check sequence at 4× nearest-neighbour. Manual playthrough on the owner's target PC/GPU remains outstanding.

## 2026-12-16 — P241 pelvis-anchored leg anatomy

- Root cause: the far and lead thighs were positioned from fixed screen-space roots, so torso lift/shift during attack, recovery and gait could leave the pelvis above the legs. Bare-torso fighters also missed the shared pelvis bridge.
- Anchored both thigh roots to the waist with bounded school/pose hip sway. Capped the top of the thighs at the pelvis bridge and carried that offset through the shins/greaves so the authored foot contacts remain fixed. The bridge is rendered once for armored and bare-torso fighters.
- Added native image/geometry coverage for extreme body motion and a 384-case matrix across 16 schools, 4 physiques, two horizontal offsets and three vertical offsets. Updated body-articulation, side-profile and renderer source contracts.
- Preserved the native 32×40 grid, all pose indices/timers, combat semantics and save schema.
- Exact-head Game CI #1047 passed 717/717 on Ubuntu and 717/717 on Windows. Exact-head Godot Native CI #1523 passed all 47 steps with zero failures, including native pixel renderer tests, Allegro validation, production atlas export, Arena/Ludus/UI captures, frame-budget probe and Windows/Linux exports.
- Reviewed the production pixel atlas and 1v1 Arena sequence/crop from Native CI. The pelvis-to-thigh connection stays continuous in the inspected guard and attack samples. Manual live play on the owner's target PC/GPU remains outstanding.
- Production atlas artifact: https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16982401522. Arena review artifacts: [1v1](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16981378193), [3v3](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16981747500), [5v5](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16981757467). Windows/Linux build artifact: https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16980644450.
## 2026-12-16 — P240 weapon- and school-specific attack poses

- Added eight authored weapon-family pose profiles and sixteen school-specific attack accents using whole-pixel offsets within the native 32×40 renderer.
- Arena and Ludus training previews use the new strike/riposte images; weapon trail/contact tips follow each rendered pose.
- Kept the original 24 combat, 8 approach, 8 retreat and 6 impact frame arrays, existing combat track IDs, timings, rules and save schema unchanged.
- Added Node and native Godot image contracts for family coverage, school accents, strike/riposte differences and weapon-tip bounds.
- Exact-head Game CI #1039 passed 716/716 on Ubuntu and Windows. Godot Native CI #1515 passed 46 steps with zero failures, including Godot native combat/image tests, Allegro, seven atlas exports, Arena/Ludus captures, sustained 1v1/3v3/5v5 benchmark and Windows/Linux builds.
- Added two review sheets to the artifact: eight weapon families with strike/riposte pairs (128×160 native px), and all sixteen schools with the same gladius (256×160 native px). Inspected at 4× nearest-neighbour; manual normal-scale owner-PC/target-GPU approval remains pending.

## 2026-12-15 — P239 school-specific gait and weight transfer

- Added eight stance-specific whole-pixel gait profiles for square, pressing, bladed, wide, mobile, hunter, compact and ranged schools. Physique mass changes stride, crouch and weight transfer.
- Arena combat and Ludus yard previews now use the same approach/retreat descriptor pipeline; footfall dust follows the transformed planted-foot anchors. Beast locomotion remains unchanged.
- Preserved the 32×40 grid, 8+8 locomotion frames, 24 combat poses, all 16 schools, save compatibility and combat rules.
- Added native pixel comparisons for all eight approach/retreat profiles, lean/heavy gait differences and footfall anchors.
- Exact-head Game CI #1028 passed 711/711 on Ubuntu and Windows. Godot Native CI #1501 passed 46 steps with zero failures, including Godot parse/boot, native tests, Allegro, atlas export, Arena/Ludus captures, frame-budget profiling and Windows/Linux exports.
- Warmed 1v1/3v3/5v5 frame-budget window: p95/p99/max 16.67 ms and zero over-budget frames in each software-rendered CI scenario.
- Review atlas artifact: https://github.com/franfische-spec/sands-gladiatus/actions/runs/49682949756/artifacts/16945678632. Manual owner-PC/target-GPU art review remains pending.

## 2026-12-15 — P238 semantic persistent-scar rendering

- Replaced index-driven generic marks for typed career scars with anatomical marks keyed by the five existing stable IDs: split brow, damaged knee, rib trauma, nerve/hand injury and shield-arm injury.
- Kept legacy string fallback and acute-injury bandaging; changed no save fields, scar penalties, combat behavior, grid dimensions or animation frames.
- Added native pixel-region comparisons for every scar ID and a Node contract for mapping/test wiring.
- First CI pass exposed a historical bootstrap requirement in ROADMAP.md; restored the append-only handoff phrase and made P238 the sole latest supplement while preserving P235/P237 as historical. Exact-head Game CI [1019](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894099) passed 710/710 on Ubuntu/Windows; Godot Native CI [1492](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894094) passed all 46 steps, including native pixel renderer, injury/scar/save tests, Allegro, captures, frame-budget probe and desktop exports.

## 2026-12-15 — P236 gladiator art review and CI continuity hardening

- Reviewed the P235 32×40 native atlases and 3v3 captures. Fighter anatomy is clearer in enlarged atlas views than at normal arena scale; the next iteration needs owner-PC/target-GPU evidence. Arena code remained untouched.
- Tested a proposed extra pelvis draw for bare-torso fighters. The native 768×2560 physique-review atlas was pixel-identical to P235 (SHA-256 `8b2a24faaa1f4fded59b192e7ba9fb08809aa0838254df477fe69a9dc757ccdd` on both), so the no-op renderer call and its static test were removed. No P236 art improvement is claimed.
- Hardened the bootstrap test to load the latest numbered handoff supplement linked from `ROADMAP.md`; normalized CRLF/LF in the Node renderer source contract for Windows.
- Earlier pipeline baseline: Game CI [49626106692](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49626106692) passed 704/704 on Ubuntu and Windows; Godot Native CI [49626106663](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49626106663) completed 46 successful steps, zero failures (before removal of the no-op renderer call).
- Cleaned-tree exact-head CI: Game CI [49627655621](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49627655621) and Godot Native CI [49627655334](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49627655334) pending final outcomes at this checkpoint. Manual owner-PC/target-GPU playthrough remains open.

## 2026-12-14 (Argentina) / 2026-12-15 UTC — P234 workflow-trigger CRLF correction and CI state

- Normalized CRLF/LF to LF in tests/editor-agent-integrations.test.cjs before checking YAML trigger fragments, then restored literal assertions. This fixed a Windows-only test-harness issue without changing workflow or game code.
- Exact-head Game CI [49440095106](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49440095106) reports 693/702 passed on both Windows and Ubuntu. The P234 bootstrap and branch-trigger tests pass on both platforms; the nine remaining failures are the owner-paused anatomy/physique contracts.
- Exact-head Godot Native CI [49440095224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49440095224) was running at this checkpoint after import/parse, Node pixel-art/material contracts and headless boot passed. Re-fetch its final result on resume.

## 2026-12-14 (Argentina) / 2026-12-15 UTC — Sustained Arena frame-budget benchmark

- Added explicit Arena frame-budget configuration, per-window report retention and tools/profile_arena_frame_budget.gd for sustained 1v1, 3v3 and 5v5 combat.
- Godot Native CI [49439218432](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49439218432) passed the benchmark: 11 seconds and two windows per scenario. Artifact [blood-and-laurel-arena-frame-budget, ID 16832028792](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49439218432/artifacts/16832028792) contains p95/p99/max and over-budget counts.
- Software-rendered Mesa llvmpipe results: 1v1 p95 16.67 ms in both windows; 3v3 p95 18.06/18.75 ms; 5v5 p95 18.52/18.75 ms. The runner cannot change VSync and is not target hardware; this is not a 60 FPS sign-off. Hardware profiling remains pending.
- The same native run passed Godot import/parse/boot, native progression/combat/save suites, Allegro self-test/atlas validation, Arena/Ludus/UI captures and Windows/Linux desktop exports. Desktop artifact ID: 16832951612.

## 2026-12-14 (Argentina) / 2026-12-15 UTC — P234 branch verification gates

- Repaired the mandatory continuity contract after the roadmap moved its newest pointer to `docs/ARGOS_HANDOFF_P234.md`: `tests/editor-agent-integrations.test.cjs` now reads and asserts the P234 supplement instead of the historical P233 supplement.
- Enabled push-triggered Game CI and Godot Native CI on the isolated `chatgpt/p234-arena-visual-pass` branch only. Existing `main`, `master` and `migration/godot-4-runtime` triggers remain intact.
- Added a regression contract for both exact-branch CI triggers. Markdown-only pushes are ignored by Godot Native CI so handoff/changelog updates do not queue redundant native builds.
- Exact-head workflow outcomes are pending; do not report either pipeline as passed until Actions completes.

## 2026-12-10 — Arena visual pass: runtime validation

- Executed the pending runtime validation for the isolated Arena presentation branch (`chatgpt/p234-arena-visual-pass`) with portable Node 22.14.0 and Godot 4.7.2.stable.
- Fixed a blocking Parse Error at `scripts/arena_stage.gd:746` (`var skin :=` could not infer a type from the untyped crowd palette array, breaking `main.gd` compilation): the variable is now declared `Color` (commit `197e73f2be8be4a3aa5cf5a04b15e49275b7cbed`).
- On the corrected tree: Godot import and headless boot exit 0 with no error matches; full `godot_native_test.gd` passes; generated and visually inspected real 1v1/3v3/5v5 arena captures (subtle crowd detail/sway, deterministic sand wear, bounded event-linked blood marks, no fabricated fallen props).
- Full local Node suite: 689/699 passing. The 9 failures are the already-documented paused human/gladiator art contracts; the 10th was a Windows CRLF-checkout artifact against an LF regex in the surface-detail contract, now fixed with the repo's established `normalizeSourceText` pattern (focused arena set: 27/27). No paused artwork was modified, PR #31 remains draft/unmerged, and no CI run for this standalone branch is claimed (GitHub API shows 0 runs for the branch). A temporary extended capture reached one frame-budget probe window in 3v3 (287 samples, p95 16.67 ms, vsync-quantized, editor binary) — indicative only, not a sustained 60 FPS proof.

## 2026-12-10 — P230: Native Doctore instruction and lesson plans

- Added persistent Doctore appointment and teaching identity: Itinerant Master (broader pupil capacity) or Schoolmaster (same-school pupils and stronger matching-school stat instruction).
- Added five weekly lesson plans with bounded Agility, Defence and Technique gains, group morale, or recovery/injury treatment.
- Added capacity- and eligibility-validated pupil rosters, retired Instructor-role eligibility, weekly reports/teaching XP, save migration defaults and a native Training Yard dossier.
- Kept the appointed Doctore out of pupil stations, focused drills and Arena deployment while preserving private-chamber eligibility.
- Exact-head Godot Native CI [48441409488](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48441409488) passed on `9691555c5b543dc9a29679a41e5a613eaa5c253a`: 42 successful steps, 239/239 Node contracts, dedicated native Doctore progression test, native captures, Allegro validation and Windows/Linux desktop exports.
- Review capture: [Training Yard P230 · 1600×900](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48440400210). PR [#31](https://github.com/franfische-spec/sands-gladiatus/pull/31) remains draft and unmerged.
- Separate Game CI [48441409441](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48441409441) now reports 4 Ubuntu and 4 Windows failures (663/667 passed on both). CRLF/LF normalization removed the Windows-only false negatives; the four remaining failures are the paused pose/body-profile visual contracts. No paused gladiator/human artwork was changed. Manual desktop playthrough and p95 60 FPS profiling remain unverified.

## 2026-12-10 — P228/P229: Lanista and Household policy exact-head verification

- Synchronized draft PR [#31](https://github.com/franfische-spec/sands-gladiatus/pull/31) with the latest integration base 62a2aed4de9bb1d8381def304aacca9acf2d86ec using a normal two-parent merge commit (91accf2c7501a4b37a615ab79df004729d6a3a60); no force-push or target-branch merge.
- P228 ports the eight established Lanista disciplines into native Godot progression with save normalization, XP/level rewards, doctrine-point purchases, prerequisites, command/household/influence branches, live campaign effects and a native doctrine screen.
- P229 adds Yard Prefect as the mutually exclusive alternative to House Steward. It reduces specialist-training sessions by rank (four-session floor) and charges extra food for each eligible trainee's supervised weekly drill; unpaid training does not progress or create debt.
- Exact-head Godot Native CI [48437570204](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48437570204) passed on 91accf2c7501a4b37a615ab79df004729d6a3a60: 41 successful steps, one optional diagnostics-upload step skipped, 236/236 Node contracts, Godot import/boot and dedicated native Lanista/facility tests, Allegro self-test/atlas validation, UI/Arena/Ludus captures, and Windows/Linux desktop exports.
- The native review artifact blood-and-laurel-native-ui-review (ID 16348139738) includes lanista-doctrines.png captured at 1600×900. Desktop build artifact: blood-and-laurel-godot-desktop (ID 16350178893).
- Separate Game CI [48437570520](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48437570520) remains red: 11 Ubuntu and 21 Windows source-contract failures. These include paused legacy pixel-art/renderer contracts and stale non-art expectations (including the pre-P226 upload-artifact@v4 assertion); no paused human/gladiator artwork was changed to silence them. Track this separately from the green native Godot pipeline.
- PR #31 remains draft and unmerged. Manual desktop playthrough and measured p95 60 FPS profiling remain outstanding; CI exports are not a substitute for those checks.

## 2026-12-09 — P226: GitHub Actions Node 24 migration verified

- Migrated the six active workflows to Node 24-compatible `actions/checkout@v7`, `actions/setup-node@v7`, `actions/setup-python@v7` and `actions/upload-artifact@v7` references.
- Added `tests/github-actions-runtime.test.cjs` and wired it into Godot Native CI so future workflow changes cannot silently reintroduce unsupported first-party action majors.
- Exact-head Godot Native CI [48388674676](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48388674676) on `331a4db02f393b057becfc2484bd093249b4c12f` passed: 231/231 Node contracts; all native Godot import/boot, combat, save, renderer and Ludus suites; Allegro atlas checks; Arena/Ludus/UI captures; and Windows/Linux desktop exports. The job completed 39 successful steps with only the optional diagnostics upload skipped.
- Confirmed all six active workflow files reference the approved @v7 action majors and the exact-head job log contains no Node 20 action-runtime deprecation warning. CI exports are not a manual desktop playtest or measured p95 60 FPS result.

## 2026-12-09 — P226: migrate active GitHub Actions to Node 24

- Updated all six active workflows to Node 24-compatible action majors: checkout@v7, setup-node@v7, setup-python@v7 and upload-artifact@v7.
- Verified official release manifests: checkout v7.0.1, setup-node v7.2.0, setup-python v7.1.0 and upload-artifact v7.0.2 all declare runs.using: node24.
- Added tests/github-actions-runtime.test.cjs and included it in Godot Native CI to enforce approved first-party action majors across active workflow YAML files.
- CI infrastructure only; no game source, assets, runtime, gameplay, balance, saved data or export settings changed. Exact-head validation is pending.

## 2026-12-09 — P225: counted equipment-slot filters in the Market

- Added a compact armoury filter row for weapon, off-hand, head, chest, shoulders, waist, legs and shield, showing compatible-piece counts for the selected gladiator's school.
- The active slot is visibly selected; selecting a filter re-renders only matching equipment rows, preserves the existing compatibility/rarity/modifier/price/purchase display, and falls back to ALL when a new fighter has no pieces in the previous slot.
- Added a native UI-capture interaction check that presses a real slot filter, verifies every visible row belongs to that slot, restores ALL, and captures the complete shop.
- No campaign/save data, stock, prices, upgrade discounts, equipment stats, school rules or purchase behavior changed.
- Exact-head Godot Native CI [48386907728](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48386907728) on `43817d728642fc34beefbe731ce770b4aff22395` completed `success`: 40 steps succeeded, zero failed; all 230 Node contracts passed. The native UI capture logged `UI_MARKET_SLOT_FILTER_OK slot=weapon items=11` and restored the full `ALL` inventory before saving `market-shop.png`.
- The same job passed Godot 4.7.2 import/boot, native relationships/combat/progression suites, atlas export + Allegro validation, Arena/Ludus/UI review captures, and Windows/Linux export + uploads. The final job log contained zero ObjectDB-leak or resource-in-use warnings; the optional diagnostics upload was skipped. One unrelated GitHub Actions warning notes that checkout@v4 and upload-artifact@v4 use Node.js 20 while runners force Node.js 24.
- Ten non-expired artifacts were produced, including the updated [native UI review](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48386907728) and desktop builds. The market capture shows 79 school-compatible items split across visible slot counts (including 11 weapons and 10 head pieces). P225 is verified by CI; no local desktop playtest or p95 60 FPS measurement is claimed.

## 2026-12-09 — P224: release native test and capture fixtures before headless shutdown

- The owner added explicit SceneTree ownership and queue-free/frame-flush cleanup to relationship, training-station, Ludus Step 7, Architect and Sanctuary/Hall CampaignStore fixtures; beast visual tests now free temporary PixelFighter gait drivers. These changes were independently reviewed and preserved.
- The atlas exporter funnels every success/error exit through _finish_export, releasing GameDatabase before exit; its Node source contract uses direct string checks.
- Owner-pushed CI [48383855841](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48383855841) on bb4fd873a6a371fb3a1823fecd4049bb78ebc6cc succeeded and showed one remaining shutdown warning group only: 3 ObjectDB instances and 1 resource after the Ludus screenshot capture tool ran.
- The capture tool now tracks and releases its active viewport, review CampaignStore and GameDatabase on both success and validation failure. Added Node coverage for both paths.
- CI [48384363525](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48384363525) stopped in Node because the first exporter contract regex was over-escaped. CI [48384971671](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48384971671) parsed/imported the project but found two incorrect test expectations: it expected root.add_child(review_store) instead of the actual root.add_child(_review_store), and compared a multi-line sequence with an incorrectly escaped string. Both contracts now match the live implementation using direct checks; no gameplay/exporter runtime failure was reported in either run.
- Fix commits: a6dff21cd59142f2011ec7d910cc325286ce00d0 corrects the review-store field expectation, and 60439eb842330bdfa384c59e1a22fefac9a8073f checks the atlas cleanup steps independently. They include the tools/capture_ludus_canvas.gd error-path finalizer from 39d73180344872f074dfc8af9710e1309ad9d6c7.
- Exact-head Godot Native CI [48385339032](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48385339032) on `f1b163b2aba9430104d905e26c17a3e48b3e8194` completed `success`: 40 successful steps, zero failed. Godot 4.7.2 import/boot, Node contracts, native combat/Ludus/relationship suites, atlas export + Allegro validation, review captures and Windows/Linux exports all passed. The full job log contains no `ObjectDB instances were leaked` or `resources still in use` diagnostics; P224 cleanup is complete.
- No gameplay behavior, save schema, visual output, sprites, human/gladiator artwork or UI changed. Human/gladiator art remains paused; Ludus Step 8 startup remains owner-gated.

## 2026-12-09 — P223: show private-chamber occupancy on the Ludus map

- Added one clickable map marker for each commissioned private chamber (1–4). Its tooltip now identifies the assigned gladiator from the campaign roster and `privateChamberAssignments`, or reports the room as vacant; selecting it opens the architect's assignment screen.
- Markers are removed when rooms are no longer commissioned and reposition with the logical canvas at 3× and 4× integer scaling. The UI reads saved campaign state; it does not create a second occupancy source or modify simulation outcomes.
- Extended the Godot-native Step 7 interface test to cover occupied/vacant rooms, uncommissioned-room absence, click-through, reassignment and 4× placement. Test-first red was observed on the pre-implementation tree in CI [48379969618](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48379969618).
- During verification, fixed the test's 4× assertion declaration order and an unrelated stale case-sensitive Node contract for the existing partner-death reload message. No relationship simulation logic was changed.
- Exact-head Godot Native CI [48381573846](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48381573846) on `a4e1fddfbc88d569e1e7a6f80245eec433405904` passed with no failed steps, including Step 7 native UI, Ludus construction/training/sanctuary/relationships, combat, atlas validation, review captures and Windows/Linux exports.
- No fighter/gladiator artwork, combat rules, damage/rewards, save schema, or default startup view changed. Human/gladiator art and Ludus Step 8 remain paused/gated. No Roadmap priority or status changed.

## 2026-12-09 — P222: remember a gladiator's death only for surviving reciprocal companions

- Hardened the native campaign death hook: a newly fallen gladiator now records `partner_death` only for a companion who still exists, remains active (not fallen/freed/executed/retired), and already has the reciprocal bond. Missing, one-sided and inactive links no longer get turned into new relationship memories.
- Preserved the one-time `newlyFallen` transition, existing morale/renown consequences, bond effects, career-history writes and save format. No combat math, rewards, roster eligibility or human/gladiator art changed.
- Added a Godot-native regression covering reciprocal survivors, a freed companion, a one-sided link, repeat application and save/reload; extended the Node source contract and corrected the relationship-phase status.
- The first exact-head CI attempt on `513bfa88341c149ccf1b7f4eb539db3f2ea15f0e` failed one of 226 Node contracts because the new assertion expected lowercase `partner-death`, while the real native diagnostic begins `Partner-death`. The owner corrected only that case-sensitive test literal in `a4e1fddfbc88d569e1e7a6f80245eec433405904`; no gameplay source changed for this correction.
- Exact-head Godot Native CI [48381573846](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48381573846) on `a4e1fddfbc88d569e1e7a6f80245eec433405904` completed `success`: 40 workflow steps succeeded, no step failed, and the optional Godot diagnostics upload was skipped because there were no diagnostic artifacts. The Node contract step passed, and `relationship_bonds_native_test.gd` printed `NATIVE RELATIONSHIPS PASSED`, including survivor-safe partner-death provenance and save/load.
- The same exact-head run passed the complete Godot 4.7.2 import/boot, combat/data/save, injury, beast, Ludus Steps 6/7, architect/private chambers/50-fighter courtyard, commissioned training, sanctuary/champion hall, Arena 1v1/3v3/5v5 captures, Ludus and UI captures, atlas export/Allegro validation, and Windows/Linux desktop export and upload. Ten non-expired review/build artifacts were produced.
- CI logs contain non-blocking headless shutdown warnings (`ObjectDB instances were leaked` and `1 resources still in use`) in multiple native test scripts; the relationship suite reported 21 ObjectDB instances. The workflow and assertions passed, but the warning source has not been isolated and remains a cleanup task.
- No local desktop playtest or measured p95 60 FPS is claimed. Those remain separate evidence gates.


## 2026-12-09 - P221: repair stale Prometheor contract after orchestration activation

- Fixed the Godot Native CI failure on `afb6268`/`c0789a4`: `tests/editor-agent-integrations.test.cjs` still asserted the obsolete phrase `global orchestration is off` after P220 verified orchestration `on`. The contract now asserts the current verified state (global Prometheor orchestration `on`, Argos task access remains `off`, and no delegation claim until `list_agents` confirms an available agent).
- Aligned the Prometheor row in `docs/EDITOR_AGENT_INTEGRATION.md` with the P220 paragraph below it; the table no longer contradicts the activation status.
- Repository audit in this OpenCode session: local checkout fast-forwarded to remote `c0789a4` and tracking fixed; this session was opened from the parent folder, so the repo's `prometheor` MCP server is not loaded here (`MCP server not found: prometheor`). No delegation is available from this host until OpenCode is opened in `sands-gladiatus/`, the owner authenticates `prometheor` via `/mcps`, and a fresh project chat sends `Connect to Prometheor.`
- No game runtime, Godot scene, save schema or art changed.
- Verification: exact-head Godot Native CI [48377989202](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48377989202) on `bc53827c600ff3b61e2305230babad1f8a05dedf` completed with `success` and no failed steps. This documentation-only recording commit has its own exact-head CI (recorded by the next reader; not claimed here).

## 2026-12-09 - P220: confirm Prometheor orchestration activation

- Re-checked the live Prometheor account after the owner completed activation: global orchestration is now on, ChatGPT delegation is auto, and limit takeover is on.
- Argos remains registered but task access is off; its cloud chat is idle/scheduled and no active wake channel or separate coding worker is present. Delegation is therefore enabled globally but there is not yet a usable worker to receive a game-development task.
- Provider still requires the owner to confirm `Let Argos give tasks`, then connect Argos by sending `Connect to Prometheor.` in its own chat or adding its wake link. No task was falsely reported as delegated.
- Updated the live integration status and appended this checkpoint. CI validation of the P219/P220 documentation and contract changes remains pending.

## 2026-12-09 - P219: standing authorization for game-improving permissions

- Recorded the owner's standing authorization for project agents to use, enable or request the tool, plugin, account and project permissions reasonably needed to improve, maintain, test, document or ship Blood & Laurel, including relevant agent access, delegation and Prometheor orchestration.
- Routine in-scope permissions no longer require repeated prompts. Least privilege, verification and durable handoffs remain mandatory; provider-required owner confirmation links must still be completed by the owner.
- Spending credits/billed compute, paid services, purchases/subscriptions, publishing/releases, store/live-service changes, destructive deletion, external contact and credentials remain separately gated.
- Added a Node contract to keep the authorization and its boundaries aligned across AGENTS.md, the continuity protocol and README.
- Prometheor state check: ChatGPT delegation mode changed to auto. Orchestration and Argos task access were requested but remain pending owner-operated confirmation; no development agent is yet verified as ready to take tasks.

## 2026-12-09 - P218: explain rejected arena orders

- The Arena command panel no longer shows raw simulator reason codes (`solo-only-order`, `signature-not-ready`, ...). Rejections now read as plain sentences: the target is no longer standing, a fallen gladiator cannot take orders, ranged orders apply only to your gladiator in a solo duel, reload/signature availability, and similar.
- No combat rules, simulator reasons, order availability or rewards changed; only the presentation of the existing rejection reason in `scripts/main.gd`.
- Extended `tests/native-arena-reward-balance.test.cjs`. Local Node contracts passed: arena reward balance, skip fight, ranged sidearm, ranged signatures, UI scroll layout.

## 2026-12-09 - P217: make medicus and remembrance failures visible

- Roster medicus actions (acute-wound treatment and scar rehabilitation) no longer write errors to the Arena status label, which is invisible from the roster: unaffordable buttons now read `NEED <cost> D`, and rejected care appends a mapped message to the event log (insufficient denarii, inactive fighter, active bout, missing wound/scar).
- Sanctuary remembrance failures now surface through the same dialog pattern as prayer failures instead of rebuilding the view silently.
- No treatment costs, healing effects, eligibility rules or save fields changed.
- Extended `tests/native-acute-injury-port.test.cjs` and `tests/native-sanctuary-hall.test.cjs`. Local Node contracts passed: acute-injury port, sanctuary hall, roster presentation, UI scroll layout, campaign store, ludus architect.

## 2026-12-09 - P216: add live Arena health and stamina bars (validation pending)

- Added a render-only overlay above each active fighter in solo and team Arena combat. Health uses green/amber/red thresholds; stamina uses a separate muted gold bar.
- Bars update from live simulator values and follow the fighter's on-screen lane position, scale and pose offset. The overlay ignores mouse input and is cleared when combatants are cleared.
- Native SceneTree test and Node source contract passed in exact-head Godot Native CI [48361045180](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48361045180). Visual review of 1v1/3v3/5v5 captures found the bars too thin at 5v5, so a readability polish increases bar height to 6 px and scales width with fighter display size; exact-head CI/capture recheck is pending.
- No combat formulas, stats, costs, rewards, save fields, beast lifecycle or human/gladiator art changed.

## 2026-12-09 - P214: explain unavailable architect actions

- Courtyard expansion, facility commissions and private-chamber assignments now state why they are unavailable: `NEED <cost>` on unaffordable expansion/commission buttons, `NO ROOMS` / `NO VACANCY` on chamber assignments, and mapped event-log feedback from the architect handlers instead of silent no-ops.
- No construction costs, capacities, eligibility rules or save fields changed; the handlers mirror the existing store rejection reasons, matching the market/upgrade and legacy-action patterns.
- Extended `tests/native-ludus-architect.test.cjs`. Local Node contracts passed: `native-ludus-architect`, `native-ui-scroll-layout`, `native-sanctuary-hall`, `native-campaign-store`, `native-training-dossier`, `native-arena-reward-balance`.

## 2026-12-09 - P213: explain unavailable legacy actions

- Recruit, adoption, champion-honour and monument actions that previously disabled silently or failed without feedback now state the reason: `LUDUS FULL` / `NEED 70` on the recruit button, `NEED <cost>` on unaffordable honours and memorials, tooltips for trust/arena-run blocks, and mapped event-log messages when a handler is rejected.
- No costs, eligibility rules, rewards or save fields changed; the UI now mirrors the existing store reasons (`funds`, `trust`, `arena-active`, `hall-not-built`, ...) instead of dropping them.
- Extended `tests/native-sanctuary-hall.test.cjs`. Local Node contracts passed: `native-sanctuary-hall`, `native-ui-scroll-layout`, `native-roster-presentation`, `native-campaign-store`, `native-training-dossier`.

## 2026-12-09 - P212: cap focused drills per week

- Focused drills now consume one of three weekly training actions per gladiator instead of granting unlimited free XP, HP and morale on every click. The cap resets when the week advances and is saved with the campaign.
- The training dossier shows the remaining drills on the action label and explains the disabled state, so the weekly action budget is visible without adding a new panel.
- Added a save-normalization path for the new `weeklyDrills` map and extended `tests/native-training-dossier.test.cjs`. Native CI [48355185517](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48355185517) passed 39/39 steps. Follow-up hardening for malformed `weeklyDrills` values was verified by [48355388727](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48355388727), also 39/39. No combat stats, reward values, human/gladiator art or Beast Hunt chain economy were changed.

## 2026-12-09 — P210: species-specific animal gait and attack cadence

- Beast animation cadence now follows each creature's data-driven movement speed (wolf faster than Numidian Lion, Old Lion slowest), aligning visual footfalls and attack frames with their combat profiles.
- Added species-specific motion shaping for springing wolf pursuit/pounce, low measured Numidian stalking, and Old Lion heavy planted movement/retreat. Old Lion approaches and attacks deliberately hold load-bearing frames.
- Added native assertions for cadence ordering and Old Lion held approach/lunge frames, plus a Node source contract. Exact-head run [48354507010](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48354507010) passed all 39 workflow steps; the updated beast Arena stills/strips are in artifact `16310645570` and were opened for visual review.
- Animal renderer/controller only; no human/gladiator art or chained Beast Hunt campaign/economy behavior changed.

## 2026-12-09 — P211: clarify Beast Challenge rewards and outcomes

- The Arena beast panel now reads its renown gate from `data/catalog.json` instead of hardcoding 160, and previews the expected single-bout win/defeat payout from the same `_arena_reward` pipeline used by settlement.
- Beast bouts now report beast-specific results (`BEAST SLAIN`, `THE BEAST STANDS`, `THE BEAST PREVAILS`) in the Arena status line and event log instead of reusing multi-gladiator arena wording.
- The disabled beast action now states the remaining renown (`NEED N RENOWN`) or `NO FIGHTER`, matching the market/upgrade affordability labels.
- Extended `tests/native-arena-reward-balance.test.cjs`. Local Node contracts for arena rewards, instant resolution, UI layout, training dossier and campaign store passed. The rebased descendant Native CI [48355185517](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48355185517) passed 39/39 steps with the full reward preview, data-driven gate and disabled-action messaging. No reward values, save schema, chained Beast Hunt stage, recovery loop or human/gladiator art was changed.

## 2026-12-09 — P209: pin Godot Native CI dependency runner

- Changed the Godot Native workflow from the moving `ubuntu-latest` label to `ubuntu-24.04` so the existing Allegro toolchain dependencies (`build-essential`, `cmake`, `liballegro5-dev`, Xvfb and Mesa) resolve from the matching stable Ubuntu package archive.
- Triggered by Native CI run [48351729041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48351729041), whose Godot import/parse/boot and all 211 Node tests passed before apt failed to locate the three toolchain packages on the new runner image. P208 run [48352137587](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48352137587) was also still at the Allegro installation step when the runner pin was prepared; its cause was not yet confirmed from logs.
- Exact-head pinned-runner validation [48352652774](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48352652774) passed all 39 steps. The Allegro inspector compiled, its bitmap/alpha self-test passed, all atlas checks passed, and the Godot native suite/captures/Windows+Linux exports completed. This also confirms P208's new renderer assertions.

## 2026-12-09 — P208: increase Old Lion readability

- Animal-only changes in `scripts/pixel_template_renderer.gd`: desaturated/weathered Old Lion palette, broader/larger mane, six mane tufts, a heavier body and lower jowl, scar/worn muzzle accents, and a more forceful lunge pose. The Numidian Lion remains unchanged.
- Expanded `tests/beast_visual_native_test.gd` to require a stronger Old-Lion-vs-Numidian silhouette difference and a visibly larger opaque footprint; added a Node source contract for the authored Old Lion distinction.
- Exact-head descendant run [48352652774](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48352652774), using the P209 Ubuntu 24.04 runner pin, passed all 39 workflow steps. The native beast renderer regression passed (Old Lion silhouette difference and footprint thresholds), the new all-species Arena captures completed and uploaded, and Windows/Linux exports succeeded. Artifact `16307169324` was downloaded and visually inspected: the Old Lion is visibly broader, heavier and more weathered than the Numidian Lion while preserving the animal's four-legged profile and animated contact sequence.

## 2026-12-09 — P207: add deterministic Beast Arena visual review captures

- Added `tools/capture_beast_arena_review.gd` to launch seeded native one-fighter/one-beast encounters for all three catalogue animals and capture the real `ArenaStage` viewport at the creature's first telegraphed attack.
- The harness writes one 1440×810 still and one six-frame contact/animation strip per species, and rejects missing telegraphs, invalid actor staging, blank captures, and sequences without measurable motion. The resulting frames show a readable grey wolf, a tan Numidian lion and an older lion with a heavier mane; both attack sequences show changing fighter/creature poses. The two lion silhouettes can be differentiated more strongly at arena size and are a targeted follow-up, not a reason to reopen human art.
- Registered the capture in Godot Native CI and added the `blood-and-laurel-beast-arena-review` artifact plus a Node source contract. Exact-head run [48350949969](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48350949969) passed the full Godot Native workflow, including capture, upload, all native gameplay tests, Allegro atlas validation, UI/arena captures and Windows/Linux exports. The six-PNG artifact is `16308603047`; three stills and three six-frame strips were downloaded and manually inspected.
- This is a review harness only. It changes no encounter balance or campaign settlement, does not touch gladiator art, and does not implement chained Beast Hunt recovery/economy.

## 2026-12-09 — P206: expose single-beast challenge and original creature sprites

- Added a renown-gated, one-creature Arena challenge. It offers the Syrian Wolf, Numidian Lion and Old Lion, scales HP/strength by the selected region, applies the dedicated beast weather row, and deploys exactly one eligible gladiator through P205's native controller.
- Beast victories/defeats route through the existing single-bout injury, career, XP, reward and battle-report pipeline; no legacy Beast Hunt bonus multipliers or champion purse are applied.
- Added original classless 32×40 pixel creature rendering with distinct wolf/lion/old-lion silhouettes, attack/locomotion frames, and beast-specific impact anchoring. Gladiator renderer/art remains untouched.
- Added and passed `tests/beast_visual_native_test.gd` in exact PR-head Godot Native CI run [48348730698](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48348730698), including 32×40 image, species silhouette, animation and actual ArenaStage rendering assertions; all native pipeline steps, atlas/Allegro checks, review captures and Windows/Linux exports passed. The two new P206 Node contracts also passed on Ubuntu and Windows.
- Game CI run [48348730615](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48348730615) remains red on the existing human-art/source-contract baseline: Ubuntu 641/651 (10 failures), Windows 632/651 (19 failures). The P206 tests passed on both platforms; the same 10/19 legacy articulation/contact-FX/renderer failures were present before P206. No delegated gladiator art was changed. PR #29 merged to `migration/godot-4-runtime` as `b66d1f7bc844a87af413a2b29d41883885340c51`; post-merge exact-head Godot Native CI run `48349677112` was still running when this entry was updated.
- Explicitly excluded: three-stage chaining, inter-stage healing, Medicus/salves, ammunition carry, custom reward settlement and chained-run persistence. Those still require owner approval.

## 2026-12-09 — P205: implement the single-beast encounter controller

- Added a dedicated one-fighter/one-beast encounter path to the Godot combat simulator. The fighter continues through the established gladiator attack pipeline; beasts pursue using their species movement profile and resolve attacks through telegraph, wind-up, recovery, reach, guard, weather-evasion and weather-slip rules.
- Added a pure native beast-attack resolution helper that preserves the legacy armour-bypass/guard/endurance equation, plus deterministic Godot regressions for guard, evasion, slip, movement, terminal outcomes and invalid participants. Extended the Node source contract.
- No chained three-stage event, recovery/reward/economy lifecycle, save schema, Arena UI or character art has been added. PR #28 was merged into `migration/godot-4-runtime` as `0ba13d5538a7a2eb9d37dd538b7a24f773a7086a`.
- Exact-head Godot Native CI run [48344429581](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48344429581) passed all 36 executable steps on `e8f7c0fc49dae429f7a234cb526feab0f8f81a98`, including native beast/controller tests, all configured Godot suites, atlas export/Allegro validation, review captures and Windows/Linux builds. Artifacts: desktop 16305351628; atlas 16304882368; Step 6 16304767383; Step 7 16304927255; architect expansion 16306015821; UI review 16306220737; 1v1 16306085773; 3v3 16305406658; 5v5 16306290631.
- Game CI run [48344429290](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48344429290) failed on the cross-platform Node assertion set: Ubuntu 639 pass/10 fail; Windows 630 pass/19 fail. The P205 beast/controller source contract passed on both. Failures are concentrated in pose/articulation/contact-FX/physique-renderer contracts, with additional Windows-only legacy source-contract assertions; no delegated gladiator art code was modified.
- Post-merge exact-head Godot Native CI run [48344985696](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48344985696) was still running on merge commit `0ba13d5538a7a2eb9d37dd538b7a24f773a7086a` at this checkpoint.
## 2026-12-09 — P204: define isolated beast movement and attack cadence

- Versioned the beast catalogue to schema 2 and added distinct, data-driven movement/attack identities for the Syrian Wolf, Numidian Lion and Old Lion.
- Added pure profile validation, bounded movement-step distance and attack-readiness helpers. Native regressions cover species differentiation, cadence ordering, reach/cooldown gates and regional-scaling invariance; the Node contract checks the exact catalogue.
- These are initial native tuning baselines, not legacy values or a live combat controller. No stage lifecycle, recovery, rewards, save state, damage tuning, UI or gladiator art changed.
- Exact-head Godot Native CI run [48341346947](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48341346947) passed all 36 executable steps on implementation commit 20cca97b58784eca6816b2ea37d1557151bbad29. PR #27 added malformed-profile rejection tests and was merged.
- The subsequent market/arena UI parse error was fixed in commit 0982e4f90dafcc16ff0a6decb009ecffc92c2aef; exact-head Godot Native CI run [48342293010](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48342293010) passed. The following workflow reward-balance contract update [48342499964](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48342499964) also passed.

## 2026-12-09 — P203: add native beast combat identity and rule primitives

- Added a versioned, data-only catalogue for the Syrian Wolf, Numidian Lion and Old Lion with their exact legacy stats/order and reference-only event metadata.
- Added classless beast identity normalization, regional HP/strength scaling (defence unchanged), legacy armour-bypass/guard/endurance damage, weather-slip damage, dedicated beast weather-row selection, and Bestiarius passive/Beast Lore/Beast-Slayer Lunge target bonuses.
- Generic gladiator bout and free-for-all constructors reject beast actors rather than treating them as equipped humans. The primitives are ready for a later dedicated beast movement/attack controller.
- Added deterministic Godot native tests and a Node source contract. No Beast Hunt stage controller, recovery, reward settlement, save lifecycle, combat tuning, arena UI or character art was implemented. Exact-head CI run [48207730290](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48207730290) passed all 36 executable steps (the diagnostics upload was correctly skipped), including Godot 4.7.2 parse/boot, native beast/injury/data/combat tests, Allegro validation, all UI/arena captures and Windows/Linux exports. Artifacts: desktop `16238502716`, UI review `16238642500`, architect expansion `16240570005`, atlas `16239112172`, 1v1 `16239137211`, 3v3 `16237708960`, 5v5 `16238787409`, Step 6 `16237793647`, Step 7 `16238577603`.

## 2026-12-09 — P202: specify the Godot Beast Hunt migration contract

- Documented the exact legacy Beast Hunt data: 160 renown unlock, three named beasts and their baseline stats, region/weather scaling, beast armour-bypass/guard/evasion rules, Bestiarius passive/skill/technique bonuses, reward multipliers and champion purse.
- Recorded a legacy discrepancy that must not be hidden during the port: single-fighter and team inter-stage recovery paths differ, and the P8 audit fixture includes a separate +4 HP post-bout step. Recovery timing, Medicus scaling, treatment/salves and ranged re-arm remain blocked on owner approval of the chained-card economy.
- Added a Node source-contract test and registered it in Godot Native CI. It asserts the legacy source facts and guards against claiming Beast Hunt is already in the native runtime.
- No event controller, save schema, recovery or balance values, arena UI, or art changed. Exact-head Godot Native CI run [48206396329](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48206396329) on `d8bea07b98fe9115e13826549fa9913427071d69` passed all configured checks, including the migration contract, native suites, entry/villa/skill-tree/market/combat captures, atlas validation and Windows/Linux exports. Artifacts: desktop `16237753081`, UI review `16237788033`, Ludus architect `16237822952`, atlas `16238922751`, 3v3 `16239117463`, 5v5 `16239382274`, Step 7 `16239432180`, 1v1 `16239601863`, Step 6 `16239681638`. Next: isolate and test the reusable beast combatant/rule primitive without implementing the chained-stage lifecycle.

## 2026-12-09 — P201: reconcile legacy combat-balance issues with Godot 4

- Audited open issues #4, #13 and #14 against the current native combat runtime. The P8 win-rate matrix and Beast Hunt defense-floor formula describe the legacy JavaScript path, not current Godot balance.
- Confirmed P195/P196 already port the solo ranged cadence gap: continuous native solo duels share the team combat simulator and include range bands, finite ammo, crossbow reload, sidearm/unarmed fallback, weather drift and Sagittarius/Ballistarius signature shots. Automated regressions pass; manual desktop solo-arena review remains open, so #13 stays open.
- Confirmed Beast Hunt and its staged beast-damage resolver are not yet in Godot. #14 remains a migration dependency; no native defense/stat/weapon tuning was made. The umbrella #4 remains open.
- Updated the three GitHub issues and roadmap with this evidence. Next native migration target: port Beast Hunt before applying its old defense-floor findings.

## 2026-12-09 — P200: port persistent acute injuries and Medicus care to Godot

- Ported the legacy five-family acute injury model into the native campaign: nonfatal arena hits of at least 3 damage can create named wounds; repeated trauma merges severity and aggravation while keeping recovery bounded at six days.
- Injury effects now reduce the matching combat attribute; the roster dossier displays wound type, severity, recovery time and affected attribute. Matching Medicus treatment applies the legacy fee/recovery/HP/loyalty effects and prevents chronic scarring.
- Weekly recovery now advances acute wounds, records recovery in the career chronicle, and can create a persistent scar from untreated severe trauma using the legacy chance formula. Scar rehabilitation preserves the scar record while removing its lasting attribute penalty. Salves also advance injury recovery.
- Native save normalization remains backward-compatible with campaigns that have no acute injury, scar or injury-history fields. Added deterministic Godot coverage and a Node/CI source contract.
- No gladiator art, combat balance constants, chained-card save schema or multi-bout economy changes. P193's delegated visual-work pause remains active. Exact-head CI run [48194254851](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48194254851) passed all 35 executed steps (the optional diagnostics upload was correctly skipped), including the new acute-injury native suite, Node contracts, full Godot boot/data/combat/UI checks, Allegro/atlas validation, screenshots and Windows/Linux exports.

## 2026-12-08 — P199: persist native arena deaths and their consequences

- Ported the missing death transition into the Godot campaign result path: a participant reaching zero HP is marked fallen, receives a permanent career-history entry, and applies the established -18 house morale / -5 renown consequence once.
- Reciprocal bonds now record the partner-death event for every bonded companion; duplicate result application does not repeat consequences.
- Added direct Godot regression coverage for fallen state, career history, morale/renown, reciprocal bond history, duplicate settlement and save/load persistence.
- No injury-balance tuning, chained-card implementation, save-schema change, or gladiator visual work was included. The P193 visual delegation pause remains in force.
- Exact-head Godot Native CI run [48190514492](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48190514492) completed successfully across all 34 steps: Godot 4.7.2 import/boot, Node contracts, native save/combat tests, Allegro/atlas validation, Ludus and arena captures, and Windows/Linux desktop exports. New death regressions passed.

## 2026-12-08 — P198: specify the Godot-native chained arena-card lifecycle

- Audited the live Godot Arena and clarified that it currently starts one bout per `BEGIN BOUT`; the older weekly multi-bout description was an imported design target, not a completed native feature.
- Added `docs/ARENA-CHAINED-CARDS-DESIGN.md` covering the card state machine, deterministic opponent snapshots, save/resume and exactly-once settlement, persistent injuries, player-directed recovery, ammunition/rearm ledger, rewards and regression gates.
- Updated `docs/ARENA-COMBAT-FORMATS.md` and `ROADMAP.md` to distinguish legacy baseline status from the outstanding Godot port.
- Design only: no production code, combat balance, save schema, UI or gladiator art changed. Implementation remains gated on owner approval of the first playable card and recovery/economy rules. The P193 pause on all gladiator visual work remains unchanged.

## 2026-12-08 — P196: native ranged school signature shots

- Added solo-duel signature orders for Sagittarius (Piercing Volley) and Ballistarius (Crushing Bolt) in the Godot continuous combat simulator and Arena Command. The UI gates availability by school, weapon, ammunition, crossbow load state and once-per-bout use; the simulator independently validates the same constraints.
- Piercing Volley adds a precision bonus; Crushing Bolt adds balance pressure. Both consume one ordinary projectile and return the actor to ranged mode. Team battles and free-for-all reject the solo-only command.
- Preserved existing bow/crossbow base damage, arrow/bolt capacity and ordinary projectile consumption. No Issue #19 weather-sensitive Sagittarius balance constants were changed.
- Added deterministic source contracts and direct Godot native tests for both techniques, one-use limits, ammo consumption, unchanged weapon damage and team isolation.
- Exact-head CI run 48186640996 passed Godot import/boot, Node contracts, native gameplay/save suites, Allegro/atlas checks, native UI/Ludus/1v1/3v3/5v5 captures and Windows/Linux desktop exports.
- Remaining: hands-on desktop playtest when a local runner is available. Between-opponent resupply is deferred because the current Godot arena has no chained multi-bout card/save lifecycle. Gladiator visual work remains paused under the owner's delegation instruction.

## 2026-12-08 — P195: native solo ranged sidearm controls

- Ported solo-only sidearm state into Godot's continuous combat simulator. A Sagittarius/Ballistarius with a compatible offhand blade can draw it manually or automatically when ranged ammunition is exhausted; the primary quiver is preserved, and a fighter without a sidearm falls back to unarmed combat.
- Added solo-only Arena Command orders for sidearm, ranged mode and manual crossbow reload, with compatibility gating in the UI and validation in the simulator. Team battles and free-for-all reject the solo-only commands.
- The live arena HUD now reports the measured target distance/range band, active weapon and remaining ammunition. Combat impact events carry the active weapon metadata for sidearm hits and parries.
- Added native regressions for manual/automatic sidearm use, ammo preservation, unarmed fallback, melee eligibility, manual crossbow reload completion and team isolation. Exact-head CI run 48185242575 passed Node, Godot native, Allegro/atlas, native screenshot capture and Windows/Linux export steps.
- Still open: school-specific ranged signature techniques, between-opponent ammo resupply, and manual desktop playtesting. No weapon damage/ammo balance constants were retuned; the ART-SPEC/gladiator visual work remains paused at the owner's direction.

## 2026-12-08 — P183/P184: improve human anatomy and separate all sixteen school silhouettes

- Refined the 32×40 side-facing fighter renderer: narrower torso/waist and limbs, longer legs, compact head/helmet, tighter footwear and weapon-arm width tied to the school/physique profile.
- Added distinct side-profile equipment cues across all sixteen schools, including the Provocator parmula, Bestiarius hide mantle, Retiarius galerus/net, Dimachaerus paired blades, Scissor manica, Sagittarius quiver and Ballistarius bolt case. Murmillo's fish-fin crest and Secutor's enclosed throat-guard helmet now have separate contours.
- Arena framing uses integer 6× for 1v1, 4× for 3v3 and 3× for 5v5. No combat statistics, outcome rules or save schema changed.
- Native regressions require distinct school body profiles across four physiques, visible class signatures across 24 poses, at least 16 pixels of separation between signature masks and at least 40 pixels between full-body black silhouettes. Exact-HEAD CI #1082 passed, including atlas validation, captures and Windows/Linux exports. Full evidence is in P183–P184 of the Argos handoff. This is still an ongoing visual pass, not final art approval.

## 2026-12-08 — P182: introduce a side-facing gladiator base

- Rebuilt the native 32×40 composition around a right-facing combat profile: narrower torso/waist, staggered feet, recessed far limbs, a forward weapon arm, one visible eye and a projecting nose. The existing class/equipment/animation catalogue remains attached to the renderer.
- 1v1 and 3v3 remain at integer 4×; 5v5 now uses integer 3× to reduce overlap. The exact CI and visual-review evidence is recorded in P182 of the Argos handoff. This is a first profile pass; per-school anatomy, animation tracks and crowded multi-fighter contacts remain open.

## 2026-12-08 — P181: deepen gladiator materials and bring the arena closer

- Distinct pixel finishes for plate, segment, scale/lamellar, mail, mesh and leather/hide; Pugilist bare-torso anatomy; more legible face planes and seed-specific facial hair; persistent armour damage survives silhouette fitting.
- Team arena heroes enlarged to integer 4×, with a closer sand horizon and recessed amphitheatre openings. Full verification is recorded in P181 of the Argos handoff. The 5v5 4× crowding and still-front-facing sprite base remain open visual issues, not accepted as finished.

## 2026-12-08 — Restore crisp integer-scaled arena gladiators

- Replaced fractional team-fighter scales (3.5×, 3.35× and 2.7× plus per-lane fractional depth scaling) with integer-only 4× for up to two fighters per side and 3× for larger team battles. Native 32×40 nearest-neighbour sprites now keep consistent pixel footprints; lane depth remains conveyed by floor position and z-order, with exact foot anchoring preserved.
- Expanded Node and Godot native regressions to reject fractional team scales while retaining arena depth-sort and ground-contact checks.

## 2026-12-08 — Fair same-day champion honours become relationship events

- When both members of an existing active reciprocal bond receive the same champion honour on the same in-game day, their relationship records a bounded `fair_reward` event in both histories.
- Matching is tied to actual player-directed purse, laurel or retirement awards. One-sided awards, unbonded/inactive pairs and awards on different days do not alter relationships.
- A persistent stable-pair/day ledger limits this consequence to one event per pair per day, preventing repeated bond farming across multiple reward types. Legacy saves gain an empty ledger safely.

## 2026-12-08 — Verify rendered Medicus companion selection in UI review

- The Market capture fixture now waits for the redraw after selecting an existing reciprocal partner and checks the button's displayed label before saving. This prevents a stale `TREAT ALONE` screenshot from being accepted as proof of the selected companion.
## 2026-12-08 — Market review visibly demonstrates companion-assisted recovery

- Updated the in-memory UI review fixture to select an existing reciprocal partner in the recovery companion selector before saving `market-shop.png`. The shipped gameplay default remains `TREAT ALONE` and no treatment is executed.
- Added a Node contract that requires the captured option to belong to a different, existing bonded gladiator and be visibly selected.

## 2026-12-08 — Companion-assisted Medicus care and bond provenance

- Added an optional recovery companion selector to Market salve treatment. The player can choose an existing active reciprocal partner to attend the injured gladiator; treating alone remains unchanged and creates no bond event.
- The explicit companion-assisted salve action applies the bounded `medicus_care` relationship event to both partners and their individual career histories. Invalid, inactive, unbonded or non-salve companion choices are rejected before consuming the item.
- Added native coverage for solo care, symmetric relationship changes, career-history provenance, invalid companion rejection and item consumption. The review fixture captures the actual companion selector.
- Corrected the review-only market capture fixture to restore the injured patient's temporary state after the Market screenshot, preserving the subsequent 3v3 Arena capture.

## 2026-12-08 — Native reciprocal bonds and personal relationship history (verified)

- Ported safe legacy bond normalization, reciprocal stable partner IDs, five bounded relationship dimensions, an eight-bond roster limit and six recent shared events into the native Godot campaign store.
- Real shared station sessions create reciprocal respect events. Trusted/strained ties adjust weekly training effort by a bounded ±4%; fractional effort carries over daily ticks. Two or more supportive/strained pairs can change weekly household morale by at most one point.
- Connected continuous combat to relationship quality: trusted companions gain rescue priority and coordinate focus against shared targets. Successful team victories and cooldown-limited rescue interventions persist as campaign events.
- Added a per-fighter BONDS & SHARED HISTORY view with five dimensions, recent events, the three strongest active partners and a former-companion section.
- Full Godot Native CI run 47977218595 passed on exact HEAD 54f632e4fa2794c6072ed97eecdf94e5a7a832fc. Artifact 16129689770 includes the actual 1600×900 relationship capture, which was inspected and showed the reciprocal bond card, five dimensions and recent event records.

## 2026-12-08 — Readable fifty-gladiator Ludus courtyard (verified)

- Kept the original 32×40 full-size fighter previews for starter and medium rosters; above 26 visible gladiators the yard switches to authored 16×20 nearest-neighbour textures, not fractional Sprite2D scaling.
- Re-spaced the maximum roster into 13 columns and four rows, with exact 1× nodes, checked sprite bounds and foot-contact alignment. The 480×78 logical courtyard still renders all 50 real gladiators.
- Full Godot Native CI run 47973374892 passed, including all native/Node tests, Godot import/boot, Allegro atlas validation, 3v3/5v5 arena captures, Ludus and UI captures, and Windows/Linux desktop exports.
- Inspected the real 50-fighter screenshots from artifact 16129785278 at 1600×900 and 1920×1080. All fighters remain distinct and the built training fixtures remain recognizable at both resolutions.
- The two intermediate CI failures were test-contract defects (fixed-height foot contact and assertions pointed at the Step 6 test instead of the architect suite); both were corrected in commit 7378923 and the full run passed.

## 2026-12-08 — Sanctuary rituals and campaign-driven Hall of Champions

- Added voluntary sanctuary visits for living gladiators: courage prayers reduce fear, gratitude prayers improve loyalty, and rest prayers ease specialist-training fatigue. Each fighter has a seven-day cooldown; active bouts and unbuilt sanctuaries are rejected.
- Added one-time sanctuary remembrance records for fallen gladiators with persistent names, schools, arena records, career-history provenance and a restrained household-morale effect.
- Architect construction of the Hall of Champions now synchronizes with the legacy memorial ledger. Older saves migrate in either direction without a second building purchase or loss of existing monuments.
- The Ludus pixel-yard hall consumes actual memorial records and draws commissioned plaque/bust/statue forms with different living/fallen material treatment. A dedicated Hall view exposes saved names, schools, records, fates and inscriptions and supports one-time commissions.
- Added native ritual/persistence/migration tests, Node contracts and 1600×900 UI review captures for the sanctuary and Hall. Full CI verification is pending for this checkpoint.

## 2026-12-07 — Playable specialist training stations

- Connected architect-built Palus posts, log-carry, footwork lanes and shield-wall stations to the native Training screen. Assign individual living gladiators to a station; station capacity scales with its commissioned level and assignments persist in campaign saves.
- Weekly campaign advancement now applies station-specific technique, strength, agility or defence practice. Training progress is session-based, bounded at attribute 10, and shaped by fatigue/rest, injuries and low vitality; switching stations resets only that drill's progress.
- Legacy saves safely receive an empty assignment map; load normalization removes invalid/unbuilt/over-capacity assignments and clamps progress/fatigue. End Week refreshes the Training dossier immediately.
- Added a dedicated native campaign progression/save test and Node/CI contracts. Full Godot Native CI run 47964057270 passed, including all 145 Node contracts, dedicated training/architect native suites, atlas/Allegro checks, visual captures and Windows/Linux exports.

## 2026-12-07 — Architect-led Ludus construction and 50-gladiator housing

- Added an original architect pixel character beside the Domina on the upper floor and a direct clickable entry to the construction office.
- Made optional Ludus extras purchasable there: sanctuary, four assignable private chambers, Hall of Champions, additional palus posts, log-carry station, footwork lanes and shield-wall station. Purchases and room assignments persist in campaign saves; commissioned structures are rendered in the Ludus.
- New campaigns start with space for 15 gladiators. Seven progressively priced courtyard expansions add five places apiece, reaching 50; existing barracks tiers retain their capacity bonus. Recruitment is blocked at the purchased housing limit.
- Added native/Node regression tests and actual 1600×900 / 1920×1080 captures with 50 real database-generated fighters (artifact 16122503467). Visually inspected both captures.
- Full Godot Native CI run 47958927216 passed: import/boot, Node contracts, native campaign/combat/renderer, Step 6/7/architect tests, Allegro atlas checks, Ludus and arena captures, and Windows/Linux exports.
- Training-station stat effects, sanctuary prayer interactions and dynamic Hall of Champions records remain follow-up work; the structures are currently purchasable, persistent and visually represented. The original Estate remains the startup view; Step 8/live-entry replacement was not performed.
## 2026-12-07 — Ludus Phase 1, Step 7: campaign HUD and complete navigation

- Completed the screen-space HUD over the 480×270 native Ludus with live campaign date/season, denarii, renown, grain stock and morale. HUD text remains at least 16 screen pixels at review resolutions; the pixel-art canvas keeps integer nearest-neighbour scaling.
- Expanded the bottom bar to ten existing game destinations plus End Week. Added the new Ludus scene as an optional `NEW LUDUS` view in `main.gd`, forwarding existing view signals; the default startup remains the legacy Estate view, so Step 8 was not performed.
- Made the Tablinum and Triclinium clickable hotspots leading to House Improvements and Household/Legacy. Existing Stable navigation remains a separate screen.
- Added/expanded native and Node tests for campaign-bound HUD values, ten destinations, both hotspots, End Week signaling, and 3×/4× layout. Captured and inspected the actual scene at 1600×900 and 1920×1080 in artifact `16115294547`.
- Exact Godot Native CI run `47943937132` on corrective commit `0d74e563de42774ebdbedf9901e064600a1916ae` completed successfully, including Allegro/atlas checks and Windows/Linux exports.

## 2026-12-07 — Ludus Phase 1, Step 6: animated training-yard layer

- Added a dedicated 480×78 sand yard in `scripts/ludus_training_yard.gd`: Palus posts, sparring ring, iron weights, water trough and weapon rack, with deterministic wear and season/weather material shifts. The Stable remains a separate screen.
- Added native `PixelFighter` yard previews for up to nine eligible campaign fighters at 1× logical scale, with a Y-sorted actor layer and explicit contact shadows/foot baseline. Fallen, freed and executed fighters are excluded.
- Added `tests/ludus_training_yard_native_test.gd` and `tests/native-ludus-training-yard.test.cjs`; updated scene capture to render three real database-generated fighters at 1600×900 and 1920×1080.
- Inspected both captured Ludus screenshots in artifact `16114082465`. Full Godot Native CI run `47941912122` passed all native/Node/Allegro/atlas/capture checks and Windows/Linux exports. The scene is still the dedicated `scenes/ludus.tscn` preview; replacing the current Estate view in `main.gd` remains Step 8.

## 2026-12-07 — Godot runtime authority confirmed

- Confirmed with the owner that Godot 4.7.2 remains the only production runtime. The uploaded Electron-era `CHATGPT_HANDOFF_SANDS_GLADIATUS.md` and JavaScript `_tree.txt` are historical pre-migration context, not instructions to switch architecture.
- Updated `docs/ARCHITECTURE.md` and `PROJECT_CONTEXT.md` to distinguish the native Godot production path from the retained JavaScript/Electron compatibility source. Added a CI-enforced regression contract for `project.godot`, `scenes/main.tscn`, the architecture notes and agent direction.
- No gameplay code, save data or runtime settings were changed.

## 2026-12-07 — Independent Stables screen and Skip Fight

- Added a dedicated 480×270 pixel-art Stables interior in `scripts/stables_scene.gd`, routed from the Ludus with `VISIT THE STABLES`. The screen includes `RETURN TO THE LUDUS` and `HOUSE IMPROVEMENTS`; its three stall bays and fixtures change with the saved `upgrades.stable` tier. No horse roster/assignment data is fabricated.
- Updated `tools/capture_ui_review.gd` to return to the Ludus and press the actual Stables button before capturing `stables-area.png`. Added route and pixel-scene contracts in `tests/native-stables-screen.test.cjs`. Inspected artifact `16110582703` (entry screen and independent Stables screenshot). Exact full Godot Native CI run `47934641082` passed, including Godot tests, Node contracts, Allegro validation, screenshot capture and Windows/Linux desktop exports.
- Integrated the supplied Skip Fight work: `CombatSimulator.LIVE_STEP` is the same 0.05 s step used by watched combat; `resolve_to_end()` advances that simulator to its normal result; `scripts/battle_report.gd` builds a read-only post-bout summary through the shared result path. Added deterministic watched-vs-skipped comparisons and Node contracts. Commits `704a0ca25a1e8a29736c164a85f968d6872b1773`, `719ddcbccde5e10b4b1b48818eec01f003726daf`, and `8e105c6dfbeb88329bf7082f216325bf67dca5e9`; full CI run `47933682750` passed.
- Limitation retained explicitly: native bouts report HP loss and falls, but do not yet apply persistent injuries or deaths to campaign state.

## 2026-12-07 — Ludus Phase 1, Step 5: data-driven ground floor
- Added `data/ludus_layout.json` with the six exact 480×270 mockup bay coordinates and the central barracks footprint. `scripts/ludus_scene.gd` now loads this layout and maps each bay to the existing campaign upgrade IDs; unbuilt rooms render as bricked doors while the baths slot remains an open build plot until purchased.
- Added native pixel interiors for medicus, kitchen, granary, armory, baths, doctore and barracks, plus distinct two-pose worker loops and a granary cat. Room-level finishes progress visually without modifying the existing upgrade effects or save schema. Labels remain for Step 7.
- Added `tests/native-ludus-ground-floor.test.cjs` and native scene assertions for coordinates, campaign levels, bricked doors, parcel behavior and barracks cells. Review captures use a read-only campaign fixture; no saved campaign is changed.
- Inspected actual captures at 1600×900 and 1920×1080 (artifact `16110541928`). Full CI run `47931579179` passed, including Godot import/boot, Node contracts, native tests, Allegro/atlas validation, Ludus/UI/arena captures and Windows/Linux exports.

## 2026-12-07 — ART-SPEC 1.1 corrections before Step 5
- Corrected the facade wall spill into the side margins; added exterior hills and an estate wall, gold curtain tiebacks, warm stepped stage lighting, a high-backed Dominus chair and awning, and furnished tablinum/triclinium interiors.
- Inspected native captures at 1600×900 and 1920×1080 (artifact `16108537971`). Exact full CI run `47930388924` passed. The production Ludus still uses one 480×270 pixel grid, whole-pixel coordinates and hard bands; no gradient/blur/AA.

## 2026-12-07 — Requested estate expansion designs
- Added design and roadmap requirements for an optional gladiator sanctuary; an architect and works yard to manage renovations; player-assigned private chambers; a physical Hall of Champions using existing legacy/memorial records; and specialized stations for technique (Palus), strength (log carries), agility/balance (footwork) and shield discipline.
- These are design-tracked, not yet playable. Implementation remains an estate-development task; no new passive stat bonuses or save fields were introduced in this checkpoint.
## 2026-12-07 — Ludus Phase 1, Step 4 visually signed off
- Inspected the final native Godot captures from artifact 16109140442 at 1600×900 and 1920×1080. The Dominus is the clearest focal character (centered ivory toga, stepped red stripe and olive laurel); domina and attendant have distinct teal/ochre costumes and separate silhouettes. Curtains are individually mirrored, the rail overlays the lower bodies, and the 32×40 pixel-grid characters remain crisp at 3×/4×.
- Runtime composition test confirmed six independent nodes, the correct actor roles, Dominus depth priority, right-curtain mirroring and inherited integer scaling. Exact full Godot Native CI run 47928378702 passed, including Godot import/boot/native tests, Node contracts, Allegro/atlas validation, Ludus captures, UI review captures and Windows/Linux exports.
- Step 4 closes Phase 1's central tribune only; ground-floor room interiors, barracks cells and yard props/roster are not included and remain for Steps 5–6.
## 2026-12-07 — Ludus Phase 1, Step 4: Dominus tribune implementation
- Added a central recessed tribune, two independently mirrored red curtain nodes, and separate native 32×40 pixel-grid nodes for Dominus, domina and attendant. The Dominus is the visual focal point through his laurel, ivory toga, scale and foreground character depth; the limestone rail is redrawn above the people to preserve foreground occlusion.
- Added Node source contracts and runtime Godot composition checks for six independent nodes, character roles, integer layer scale, mirroring and Dominus depth.
- Updated the Ludus capture/CI artifact names to distinguish the Step 4 tribune screenshots at 1600×900 and 1920×1080. Exact final CI run 47927984640 is in progress; screenshots and native test results remain pending visual inspection.
## 2026-12-07 — Ludus Phase 1, Step 3 architecture visually signed off
- Added separate Godot draw functions for sunset sky/skyline/cypresses, tiled roof/cornice, upper-floor walls, columns, house banners and the balustrade using the supplied 480×270 Python layout reference.
- Reviewed native captures at 1600×900 and 1920×1080 (artifact 16107828131): centered 3× and full-frame 4× integer scaling, crisp pixels, correct layer order and reference proportions. Step 3 implementation CI run 47926265285 passed; Step 3 source/coordinate contracts and native import/boot passed in follow-up run 47926312714; its later workflow gates are still in progress.
- Dominus/attendant/curtains, furnished side rooms, ground floor interiors, yard props, HUD and live Estate replacement remain for later steps; none were included in Step 3.
## 2026-12-07 — Ludus Phase 1, Steps 2–3
- Step 2 visually verified from real Godot captures at 1600×900 and 1920×1080 (artifact 16106758237, successful full CI run 47925673532): centered 3×/4× integer scaling, sharp nearest-neighbour edges, no stretch.
- Step 3 adds independent native draw functions for sunset sky, deterministic skyline/cypresses, tiled roof/cornice, upper-floor wall, six columns, two house banners and the balustrade. No Dominus/attendant, curtain, room furnishing, yard props, text HUD, navigation or live-view replacement has been added.
- Exact Step 3 CI run 47926312714 has passed Godot import, source/Node contracts and boot smoke; Allegro, screenshot capture and desktop-export gates remain pending.
## 2026-12-07 — Ludus Phase 1, Step 2: empty canvas scaffold
- Added a dedicated 480×270 Godot Ludus scene with nearest filtering, centered integer scaling and six flat zone bands only.
- Added automated 1600×900 and 1920×1080 screenshot capture, a focused Node contract test and CI artifact upload. Screenshot review and exact-checkpoint CI are pending; no live-screen integration or architecture art is included yet.

## 2026-12-07 — P151 defensive parry contact signatures visually signed off
- Exact implementation commit `17f20b3fea849655bde9e8de011e536493be6cbc` passed Godot Native CI run `47920395439` (all active workflow steps succeeded, including Godot, Node contracts, Allegro/atlas validation, 1v1/3v3/5v5 captures and Windows/Linux exports).
- Inspected final 1v1 defensive-contact stills and six-frame strips (artifact `16105258735`) at native resolution and 2× nearest-neighbour crops. Shield rim-check, Scissor catch and Retiarius net-control marks are distinct; the compact net lattice remains anchored at the trident tip without covering the fighter's face.
- Inspected final 5v5 arena still/sequence (artifact `16106265231`); local formation clusters remain a separate readability task. P151 is complete; no combat simulation, timing, damage, stamina, save schema or atlas indices changed.


## 2026-12-07 — P151 defensive parry marks checkpoint (visual sign-off pending)
- Added presentation-only shield, Scissor and Retiarius contact signatures on successful parry events, drawn by a dedicated foreground pixel overlay.
- Added real-simulator deterministic 1v1 showcase captures and regressions for defender-only routing, reduced motion, mirrored anchors, bounded fade, overlay draw order and profile geometry.
- Core parry/capture CI passed run 47918526341; the foreground overlay passed full CI run 47919645039. The final Retiarius geometry commit is 17f20b3fea849655bde9e8de011e536493be6cbc; run 47920395439 is in progress at the Allegro inspector build step and has not reported a failure.
- Final compact-net capture has not yet been visually reviewed. P151 remains open until final-commit CI and artifact review complete. No combat simulation, attack timing, balance, damage, stamina, save schema or atlas-index behavior changed.


## 2026-12-07 — P80 verified: weapon-specific pixel trails
- Added distinct hooked sica, crescent scissor, cestus punch/impact and compact pugio trails; only twin weapons retain the rapid echo.
- Corrected the 5v5 review fixture to give the Scissor its class-specific scissorBlade and added a source contract for that pairing.
- Godot Native CI run 47915070300 passed all 23 active steps on 85f9952e, including native trail-profile assertions, Allegro, five atlases, 1v1/3v3/5v5 captures and Windows/Linux exports. Inspected 3v3/5v5 strips and enlarged crops; no clipping or disruptive trail overlap observed.

## 2026-12-07 — P80 native CI pass and Scissor capture correction
- Godot Native CI runs 47913796737 and 47914164196 passed all 23 active steps, including Node contracts, native Godot weapon-profile assertions for curved sica/scissor/punch/short dagger, Allegro, atlas validation, 1v1/3v3/5v5 captures and Windows/Linux exports.
- Visual review caught that the 5v5 Scissor actor was equipped with broadSpatha rather than its class-specific scissorBlade, so the new scissor trail was not exercised in that capture. Corrected the fixture and added a Node contract; commit 85f9952e. CI run 47915070300 is in progress for fresh captures.

## 2026-12-07 — P80 trail test-contract correction
- First run 47913428157 imported the Godot project successfully and failed only in two Node contract expectations (undefined `nativeTests` binding and a stale trail-border regex). Corrected both in tests/native-impact-emphasis.test.cjs and tests/native-weapon-trails.test.cjs; no renderer changes were needed for these failures.
- Contract correction commit 567a3ac3. Replacement run 47913796737 has passed import, Node contracts and native boot; Allegro inspector build is running and the native trail matrix remains pending.

## 2026-12-07 — P80 weapon-specific trail identities
- Added native curved sica, crescent scissor, compact cestus punch and single pugio trails; only paired/twin weapons retain the rapid-cut echo.
- Added native profile tests and Node source contracts. No combat timing, weapon damage, balance, hit resolution or atlas frame indices changed.
- Code/test commit 00b1f5e8; Godot Native CI run 47913428157 is in progress, with fresh combat captures pending.

## 2026-12-07 — P79 verified: stagger hold and recovery
- Corrected the solo capture fixture to honor the combat simulator's 0.05s minimum step while advancing PixelFighter at 60Hz. It now freezes secondary engagement without suppressing the defender's recovery/balance phase.
- Godot Native CI run 47911926999 passed all 23 active workflow steps: 1v1/3v3/5v5 captures, UI/atlas validation and Windows/Linux exports included.
- Reviewed the six-sample 1v1 strip: phases stagger×4 then recover×2; pose IDs 41, 43, 44, 44, 13, 15. Terminal pose 44 held before recovery advancement. 3v3/5v5 sequence strips remain visually readable.

## 2026-12-07 — P79 solo capture cadence correction
- The first 1v1 capture exposed a fixture timing mismatch: CombatSimulator clamps calls to 0.05s, while the visual sample loop passed 1/60s. Corrected it to advance simulation at 20Hz and render at 60Hz, with the defender held in autonomous recovery by a high cooldown so the sample contains one clean hit/stagger/recover sequence.
- Capture and Node contract correction commit 5356a7ea; replacement full CI run 47911926999 is in progress. The first two capture runs failed before UI/artifact/export stages; no solo image artifact was published.

## 2026-12-07 — P79 dedicated 1v1 stagger/recovery review
- Added a deterministic native 1v1 visual fixture to the existing arena capture tool. It triggers a hit/stagger via the production combat resolver, then advances the production simulator and PixelFighter renderer to capture the terminal pose hold and recovery restart.
- CI now verifies and uploads the 1v1 still and six-sample sequence alongside existing 3v3/5v5 captures. Capture/test/workflow commit 6d20f3d8; Godot Native CI run 47911006696 is in progress.

## 2026-12-07 — P79 inherited test contract correction
- CI run 47908620528 correctly rejected an outdated matcher in tests/native-locomotion-cycle.test.cjs that still required stagger to loop. Updated both legacy expectations and added a finite-stagger regression assertion.
- Test correction commit bb8c3402. Replacement full Godot Native CI run 47909041583 is in progress; capture review remains pending.

## 2026-12-07 — P79 stagger-to-recovery continuity
- Changed stagger from a looping track to a finite reaction that holds its low terminal frame until the simulator advances to recovery.
- Preserved the 0.38-second combat stagger, recovery track, 24-pose atlas indices, weapon cadence and combat outcomes.
- Added Node and native Godot regressions. Code/test commit 3ae497a2; full Godot Native CI run 47908620528 is in progress, with captures pending.


## 2026-12-07 — P78 verified: all sixteen school identities
- Full Godot Native CI run 47907044793 passed all 22 workflow steps on code commit 151b8642: Godot 4.7.2, Node contracts, native 24-pose signature checks, Allegro, atlas export/validation, 3v3/5v5 captures, seven management/combat screens, and Windows/Linux exports.
- Reviewed P78 artifacts: atlas 16099351396, 3v3 16099316421, 5v5 16099870189, UI 16099675698, desktop 16098888023. Production and pure-black silhouette atlases were inspected at native and nearest-neighbour enlargement; arena stills and six-frame strips were inspected at both team sizes.
- No signature clipping or disruptive detail collisions observed. Manual desktop play and p95 60 FPS profiling remain separate acceptance gates.

## 2026-12-07 — P78 pose-safe school signatures
- Extended the native Godot signature regression across all 24 authored body/bodyY pose offsets for every school, catching details that clip or disappear during animation.
- Native test and Node contract commit: 151b8642. CI run 47907044793 is in progress; the new regression has not executed yet.

## 2026-12-07 — P78 school identity roadmap
- Added the sixteen-school visual identity milestone, its exact class-signature inventory, source/native regression gates and required atlas/capture review to ROADMAP.md.
- Current status is explicit: implementation + source contract committed; native raster/atlas/desktop CI and visual sign-off remain pending.


## 2026-12-07 — P136 sixteen school pixel signatures
- Added distinct small 32×40 pixel signature details for all sixteen gladiator schools, building on each school's existing armor, helmet, shield and weapon identity.
- Added Node source-contract coverage and a native Godot raster-mask test requiring 16 nonempty, distinct signature silhouettes. Existing school body/physique and full black-silhouette checks remain intact.
- Implementation commit 15e467a8. Godot Native CI run 47905501846 is in progress; Node source contracts passed, native mask/atlas/capture/export verification pending.


### 2026-12-07 — Godot runtime README alignment
- Corrected README's opening runtime description on migration/godot-4-runtime: Godot 4.7.2 is canonical; Electron/browser is retained only as a temporary compatibility reference during parity work.
- Added an editor-agent integration regression so the migration branch cannot silently revert to Electron-as-shipping-runtime wording. CI is pending on this docs/test correction.



### P132 visual verification completed — 2026-12-07

- Godot Native CI run 47902720621 passed end-to-end on renderer commit 836d7b4ba9fb5e67a41a9a2a8ed24aae1099982e. Godot import/boot, Node contracts present at that commit, native tests, Allegro, atlas export/validation, 3v3/5v5 and UI captures, Windows/Linux exports and uploads all passed.
- Inspected fresh P132 captures: UI artifact 16097492293, 3v3 artifact 16095564387 and 5v5 artifact 16096782547. The flattened contact shadows ground fighters without tactical selection rings. The broad worn circle remains on the sand in these P132 images; P133 replaces it with low-contrast scuff marks.
- This run predates the P133 sand renderer, new sand test, and CI inclusion of arena-faction-markers.test.cjs. P133 is not validated by run 47902720621.


### P133 CI contract audit
- Added tests/arena-faction-markers.test.cjs to the explicit Godot Native CI Node command; it had been omitted, so P132's faction-shadow regression was not previously enforced by that workflow.
- Source-contract spot checks passed in the tool runtime. Actual Node/Godot execution remains pending because CI has not started a job on the updated head.


## 2026-12-07 — P133 arena sand wear

- Removed the visually dominant central sand circle and added deterministic, subtle two-tone footwork scuffs that follow arena perspective.
- Added a source contract for the absence of the centre ring and the new scuff treatment. Gameplay/combat logic and atlas indices are unchanged.
- P133 renderer/test commits: e730a20a and 2e9b294b. CI on the P132 commit 47900882955 failed at workflow startup before jobs began; P133 full validation and fresh captures are pending.

## 2026-12-07 — P132 grounded arena shadows

- Replaced large circular fighter target rings with flattened, compact contact shadows and a short faction-color ground pip, shared by solo/team staging.
- Updated the faction-marker source contract and added coverage for the new grounding treatment. Combat, targeting, balance, saves and atlas indices are unchanged.
- Renderer/test commits: 836d7b4b and c5ab47e2. Full CI and fresh capture review are pending on the new head.


### P130 verification — 2026-12-07

- Godot Native CI run 47873820272 passed end-to-end on implementation head 075fbf18934d4022de7a5b5948fd2ba170fb1bae: Godot import/boot/native tests, Node contracts, Allegro validation, 3v3/5v5 and UI capture generation, atlas export, and Windows/Linux desktop exports.
- Artifacts: 3v3 16085425666; 5v5 16082499975; UI 16084286774; pixel atlas 16084507899; desktop builds 16084762519. Capture contents still require human/visual inspection; no manual playtest or 60 FPS certification is claimed.
### P130 CI correction

- Initial CI run 47873462742 exposed an outdated locomotion source-contract assertion that still expected the previous fixed advance offset. Updated `tests/native-locomotion-cycle.test.cjs` to assert the new stance-profile lookup and the native stance matrix; implementation and coverage remain intact.

## 2026-12-07 — Stance-weighted gladiator footwork (P130)

- Gave each native fighting stance a distinct visual advance/retreat profile: mobile and hunter schools drive forward; wide and compact stances stay planted; ranged fighters advance cautiously and backpedal farther.
- The same stance profile now shapes pose-offset settling so movement weight matches the school's footwork. Left/right facing remains mirrored; 8-frame locomotion tracks, frame indices, pixel scale, combat simulation, damage and balance are unchanged.
- Added native coverage for mobile/hunter/wide distance ordering, ranged retreat emphasis, stance response ordering and facing mirroring. Full CI and capture review pending.

## 2026-12-07 — Weight-aware pixel combat motion (P129)

- Replaced the fixed sprite-offset easing response with a bounded, phase-aware response driven by recruit physique and weapon family. Heavy swings carry more momentum; rapid cuts settle faster; staggers and knockdowns use heavier settling while parries/evasions remain responsive.
- Added native Godot checks for rapid/blade/heavy weapon ordering, lean/heavy physique ordering, reaction-phase ordering and interpolation bounds. Sprite frame cadence, damage, targeting, combat simulation and save data are unchanged.
- Full Godot Native CI run 47872293250 passed on the final P129 handoff head, including all Node/native tests, Allegro atlas validation, 3v3/5v5 and UI captures, and Windows/Linux desktop exports. Intermediate typed-test parse issue was corrected without weakening assertions. Refreshed arena sequence strips were inspected; movement remains readable, though live high-frame-rate playtest is still needed for full interpolation sign-off.

## 2026-12-07 — Distinct body silhouettes for all sixteen schools (P128)

- Expanded class-specific 32×40 body-shape biases across torso, waist, shoulders, arms and legs while preserving the four individual recruit physiques and pixel-grid bounds.
- Added native Godot matrix coverage requiring all sixteen schools to retain distinct body profiles for lean, athletic, stocky and heavy recruits. No combat, damage, animation timing, balance or save data changed.
- Full Godot Native CI run 47870811935 passed, including Node contracts, Godot import/boot/native renderer tests, Allegro atlas validation, 3v3/5v5 captures, UI captures, and Windows/Linux desktop exports.
- Inspected the refreshed physique and pure-black silhouette atlases, plus arena stills and consecutive-motion strips. School/body profiles are distinct across the four physiques; some differences remain subtle at game scale where armour overlaps the torso, so future refinement should emphasize school stance, arm/leg posture and equipment silhouette rather than inflating every body.

## 2026-12-07 — Low-interruption autonomous work rule

- Made it mandatory for every chat and repository agent to minimize routine interruptions and keep owner-facing explanations brief, outcome-focused and free of unnecessary process narration.
- Added the communication standard to the first-action rule bootstrap and CI regression contracts. Technical verification, evidence and durable handoffs remain complete; concise chat updates do not excuse incomplete engineering records.

## 2026-12-07 — Directional pixel contact flashes (P126)

- Arena hit sparks now retain the normalized incoming contact heading and render a short two-tone pixel slash aligned to the weapon impact; directionless hits use a compact cross-shaped glint. Critical-hit rays remain layered on top.
- Kept the existing particle counts, lifetimes, force profiles, contact anchors, reduced-motion behavior and combat simulation unchanged. Added source-contract coverage for heading propagation and both directional/fallback flash paths.
- Full Godot/Allegro, screenshot and desktop CI verification is pending for this checkpoint; no rendered visual approval or FPS claim is made yet.

## 2026-12-07 — Fighter progression dossiers in the training yard

- Rebuilt training rows as scrollable fighter dossiers with scale-4 original portraits, XP and vitality progress bars, school/physique/level identity, career and skill-point context, and explicit injury/condition states.
- Preserved the existing focused-drill action and its +12 XP / +4 HP reward; no training balance or campaign data changed.
- Added a native 1600×900 training-yard screenshot and regression contracts for three complete progression dossiers.

## 2026-12-07 — Verify Roman pixel-art market armoury

- Full Godot Native CI run 47842112073 passed, including the new market armoury contract and rendered UI capture, native combat/renderer suite, Allegro, atlas validation, 3v3/5v5 review captures and Windows/Linux exports.
- Inspected the 1600×900 market screenshot: slot glyphs remain crisp at nearest-neighbour scale; rarity frames and explicit stat modifiers are readable. Existing prices, compatible-school filtering and purchase actions remain intact.

## 2026-12-07 — Roman pixel-art market armoury

- Replaced text-only equipment rows with original 24×24 nearest-neighbour slot glyphs, rarity-framed item rows and explicit modifier summaries.
- Preserved school compatibility, ownership state, denarii affordability and the existing purchase callback.
- Extended the native 1600×900 market capture to require at least five rendered equipment glyphs and added a dedicated Node contract.

## 2026-12-07 — Repair roster dossier contract after column rebalance

- Updated the UI layout regression contract to assert the new career-panel metrics container rather than the removed footer container. Production UI behavior was not changed.

## 2026-12-07 — Balance Roman roster dossier columns

- Rebalanced the roster cards into three explicit zones: fighter identity/vitality/equipment, a bounded six-attribute panel, and a career/action panel.
- This removes the unused centre span and groups loyalty, skill points, condition and contextual actions together. Existing data and selected-fighter callbacks remain unchanged.
- Extended screenshot checks to require the attributes and career panels for all three roster dossiers.

## 2026-12-07 — Domina-first gladiator dossier roster

- Rebuilt native roster rows as Roman fighter dossiers: enlarged 32×40 pixel portraits, live condition and health bars, six core attributes, equipped kit, loyalty, skill points and career record.
- Added Doctrines and Equipment shortcuts that retain the selected fighter; fallen, freed and executed fighters remain visible but cannot use active-fighter shortcuts.
- Extended native UI capture and CI contracts with a dedicated 1600×900 gladiator roster screenshot.

## 2026-12-07 — Verify compact heraldic Estate plaque

- Godot Native CI run 47837769863 passed in full, including the new 24×32 nearest-neighbour house crest contract/capture assertion, Node suite, Godot import/boot/native tests, Allegro, atlas, 3v3/5v5 captures, five UI screens and Windows/Linux desktop exports.
- Inspected the 1600×900 entry screenshot: the burgundy/bronze shield reads crisply; roster/renown/morale are aligned and actions occupy a compact right-hand column. The plaque is visually subordinate to the courtyard and fighters.
- No economy/campaign behavior changed; no live Ziva playtest or FPS profile is claimed.

## 2026-12-07 — Compact heraldic Ludus house plaque

- Replaced the oversized generic Estate hero card with a compact square-cut household plaque, a 24×32 custom pixel crest, aligned roster/renown/morale metrics and right-aligned arena/training actions.
- Preserved all existing campaign data reads and button callbacks. Added a native UI capture check for the crest texture and source contract for the plaque layout.

## 2026-12-07 — Verify pixel-native Ludus courtyard

- Godot Native CI run 47836824176 passed in full, including Godot 4.7.2 import/boot/native tests, the new 320×128 seasonal texture test, all Node contracts, Allegro bitmap/alpha, atlas export/validation, deterministic 3v3/5v5 captures, the five-screen UI review and Windows/Linux desktop exports.
- Inspected the new 1600×900 villa crop: stepped pixel arches, masonry seams, house standard, training rack/palus, planters and floor scuffs read consistently with the 32×40 fighter art. Roster fighters remain foreground focal elements.
- No live editor playtest or FPS p95 profile was performed; desktop builds were exported only.

## 2026-12-07 — Pixel-native Ludus courtyard background

- Replaced the broad final-resolution vector courtyard background with an original 320×128 authored pixel texture enlarged using nearest-neighbour filtering, matching the courtyard's roughly 2.5:1 aspect ratio.
- Added seven stepped stone arches, deeper recesses, fluted piers, masonry joints, tessellated/ashlar floor, fixed scuffs, house standard, torch brackets, weapon rack, palus and seasonal planters. Season/weather alter the texture palette without touching the independent 32×40 fighter sprites.
- Added native texture/season tests, capture validation and a Node CI contract. Rendered villa screenshot inspection is required before sign-off.

## 2026-12-07 — Verify five-a-side formation and arena presentation

- Full Godot Native CI run 47834827739 passed on the depth-safe 5v5 formation commit. This included 65 Node contracts, Godot import/boot/native simulation, Allegro bitmap/alpha, atlas export/validation, 3v3/5v5 renders, five UI captures and Windows/Linux exports.
- Reviewed the 1440×810 P95 5v5 still: allied silhouettes have more horizontal room and split into clearer engagement pockets; the 3v3 staging remains unchanged. Sand grain and masonry seams are visible but restrained.
- No performance/FPS sign-off is implied; Windows/Linux outputs were built, not profiled to a p95 frame-time target.

## 2026-12-07 — Keep five-a-side lanes inside arena depth bounds

- Adjusted the 5v5+ vertical lane spacing from 48 to 40 world units after the native foot-contact regression exposed clipping at the arena stage's 105–265 lane-depth bounds. The wider 64-unit horizontal spacing and five-only friendly separation field remain.
- Updated the native formation threshold and both source contracts. This preserves 4v4 and smaller lane spacing and keeps all five lanes within the renderer's supported depth range.

## 2026-12-07 — Update target-distribution contracts for five-a-side lanes

- Updated the older target-distribution source contracts to reflect the new 5v5-only lane dimensions while explicitly preserving 4v4 values.
- No game logic changed in this test maintenance checkpoint.

## 2026-12-07 — Isolate asymmetric 3v5 separation regression fixtures

- Positioned the opposing test side outside the smaller side's 46-unit spacing radius so the 3v5 test independently measures friendly separation on each roster, rather than accidental enemy contact.
- No game logic changed; the native test now isolates the intended same-side thresholds.

## 2026-12-07 — Scope large-team spacing to five-a-side only

- Tightened the 5v5 formation adjustment so 4v4 and smaller layouts retain their previous spacing. In asymmetric formats such as 3v5, only the five-fighter side receives the larger 64-unit allied separation field.
- Added a native asymmetric 3v5 regression that verifies both sides independently, while preserving the 2v2 and 5v5 checks.

## 2026-12-07 — 5v5 formation separation pass

- The rendered 5v5 review showed allied sprites converging into overlapping clusters. Increased only large-team friendly separation from 46 to 64 simulation units, retained the 46-unit radius for 1v1–3v3/4v4 and preserved the 26-unit enemy engagement gap.
- Widened 5v5+ deployment lanes to 48 vertical and 64 horizontal world units so the initial diagonal formation better fits 2.5x fighter sprites.
- Added native checks for both the large-team separation field and unchanged 2v2 spacing, plus deployment formation bounds.

## 2026-12-07 — Godot color-alpha compatibility correction

- Replaced the unsupported `Color.with_alpha()` call in arena sand grain with explicit RGBA constructors supported by the project's Godot 4.7.2 runtime.
- Previous surface-detail CI run `47832493969` failed during script import on that API mismatch; Node/native tests were skipped. A fresh full CI run must verify the correction.

## 2026-12-07 — Pixel-scale arena surface detail

- Added deterministic staggered stone-course seams and restrained pixel-sized sand grain to the native arena. The pattern is fixed-hash, weather-aware through the existing sand palette, and uses no generated textures or smoothing.
- Added a Node contract and included it in Godot Native CI. The next 3v3/5v5 captures are required to judge whether the detail supports the fighters rather than adding noise.

## 2026-12-07 — Connected native skill-tree presentation

- Replaced the flat skill-node list with a clear shared-root layout that splits into two connected specialization columns. Each branch shows its ordered prerequisite chain, required level, description and current state.
- Preserved the existing skill-system resolver, path commitment, point checks and learning callbacks; every catalog node remains available in the graph.
- Updated deterministic UI capture validation to check all rendered graph nodes rather than the number of container children, and added layout/interaction regression contracts. Rendered screenshot review is pending CI.

## 2026-12-07 — Native UI square-frame presentation pass

- Updated the shared Godot UI helpers so panels and controls use crisp square-cut frames with restrained inset edges instead of rounded modern cards.
- Reduced button height from 38px to 32px, tightened global panel margins and added explicit disabled/focus states while preserving existing screen flow and campaign interactions.
- Added a CI contract for the shared UI style. Rendered comparison screenshots remain the acceptance criterion; this pass is not yet visually signed off.

## 2026-12-07 — Visual-direction CI assertion correction

- Corrected a regression-test matcher to use the wording actually present in the visual-agent guide ("menus" rather than "title/menu"). The failed run was a test expectation mismatch, not a source or gameplay failure.
- Re-run the full Godot Native CI before treating the Domina-first policy contract as green.

## 2026-12-07 — Domina-first whole-game visual direction

- Clarified that Domina is the primary visual reference for every screen and the entire presentation, not only combat readability: menus, ludus, roster, progression, shops, arena HUD, fighter scale, atmosphere and combat staging.
- Positioned Gladiatus as secondary inspiration for progression/rewards only; Blood & Laurel's art, interface, characters and compositions remain original.
- Updated root agent rules, README, visual-agent skill and roadmap pixel-art wording; added a CI contract to prevent the visual hierarchy from drifting.

## 2026-12-07 — Larger team-fighter arena presentation

- Increased the native 3v3 fighter scale from 2.8x to 3.1x and 5v5 from 2.2x to 2.5x, keeping the 32×40 authored pixel grid and nearest-neighbour rendering unchanged.
- Preserved lane depth scaling, z-order and exact foot-to-floor anchoring; added native runtime checks for both team sizes and a CI source contract.
- Rendered screenshots and desktop performance still require the CI artifact review; this change is not a 60 FPS sign-off.

## 2026-12-07 — Mandatory first-action rule bootstrap

- Strengthened the repository startup contract: every chat and coding agent must audit and apply the existing project, continuity, safety, tooling and checkpoint rules before any gameplay, art or feature work.
- Added a mandatory bootstrap sequence to `AGENTS.md` and `docs/CONTINUITY_PROTOCOL.md`; documented the gate in the README.
- Added CI regression coverage so the rule-enforcement gate cannot silently disappear. This bootstrap does not imply owner-side installs/authentication, paid generation or automatic implementation of unrelated roadmap items.

## 2026-12-07 — Mandatory cross-chat continuity checkpoints

- Added `docs/CONTINUITY_PROTOCOL.md`, binding every ChatGPT conversation, OpenCode session, Prometheor worker and editor agent to read the latest handoff, checkpoint at milestones and before ending, commit to the shared repository and verify the remote SHA.
- Made the rule mandatory in `AGENTS.md`; added a README link and CI contract coverage in `tests/editor-agent-integrations.test.cjs`.
- Required handoffs to record branch/HEAD, changed paths, commits, exact test/CI status, evidence/artifacts, blockers, owner-side setup and the next 1–3 actions. Historical handoff sections must be preserved.
- This checkpoint itself must be recorded in the latest `docs/ARGOS_HANDOFF.md` section before this session ends.

## 2026-12-07 — Editor and agent toolchain integration

- Enabled the remote `summer-engine` MCP entry in OpenCode at the official endpoint; OAuth remains an owner-side step. Added `/summer-reference-search` and enforced an OpenCode permission allowlist that denies every Summer tool except `summer-engine_summer_search`; generation, publishing, engine edits and live-game mutations are blocked.
- Made Ziva the preferred Godot editor MCP and documented its official Windows installer plus its one-click OpenCode bridge installation from the running Godot dock.
- Kept GDAI MCP configured as a disabled alternative; its addon and `uv` must be installed locally, and it must not be active alongside Ziva as a second editor writer.
- Initialized the Prometheor plugin in this ChatGPT session and added the hosted Prometheor MCP to OpenCode so the local coding agent can join the same account. OpenCode OAuth and its one-time `Connect to Prometheor.` setup remain owner-side; this normal ChatGPT chat cannot wait for background tasks.
- Added OpenCode commands and CI contracts for the Summer read-only workflow, Ziva-first visual/playtest flow, GDAI fallback and the updated toolchain setup guide.
- No local desktop software was installed and no external account was authenticated from this repository session. Owner-side authentication/install steps remain explicit.

## 2026-12-07 — Stable lane-based arena perspective
- Team sprites now receive a stable depth scale from their assigned lane: 0.92× at the far lane through 1.08× at the foreground lane. Scale is uniform in both axes, uses the existing nearest-neighbour sprite filter and does not animate per frame.
- Sprite position is recalculated against the scaled 32×40 height so each fighter's feet remain on its assigned sand-floor line; z-index continues to follow the projected floor depth.
- Added native checks for far/near scale ordering, aspect ratio, foot-contact preservation and foreground draw order, plus a Node source contract.
- Reviewed refreshed 3v3/5v5 sequence strips; perspective is subtle and stable, while fighter scale/readability can still be improved in a later art pass.
- Full Godot 4.7.2/native tests, Allegro, atlas validation, 3v3/5v5 sequence/UI captures and Windows/Linux exports passed (run 47810035146; commit bf5bc8e3).

## 2026-12-07 — Multi-frame native combat review strips
- The deterministic 3v3 and 5v5 capture tool now samples six full-resolution frames across each fight and composes a 3×2 sequence review PNG for each format.
- Every sample must be nonempty and remain 1440×810; CI uploads the sequence strips beside the final-frame arena captures.
- Reviewed both strips: 3v3 engagements advance and consolidate across the field; 5v5 begins in five lanes and forms denser local melees after casualties.
- Full Godot 4.7.2 import/native tests, Node contracts, Allegro, atlas validation, 3v3/5v5/sequence/UI captures and Windows/Linux exports passed (run 47808687092; commit 9be46edb).

## 2026-12-07 — Identity-phased guard and locomotion animation
- Guard, idle, approach and retreat tracks now begin at a deterministic frame offset derived from each fighter's visualSeed, so identical stances do not move in lockstep.
- Strike, riposte, parry, hit, stagger and knockdown tracks still begin on their authored first frame; frame rates, cooldowns and combat timing are unchanged.
- Added native checks for different fighter offsets in guard and walking loops and for attack frame-zero reset, plus a Node source contract.
- Full Godot 4.7.2/native tests, Allegro, five atlas validations, 3v3/5v5/UI captures and Windows/Linux desktop exports passed (run 47807986690; commit 992fa565).

## 2026-12-07 — Native 5v5 arena review and five-lane targeting
- Extended the deterministic Godot arena review to produce both 3v3 and 5v5 captures using ten distinct fighters, ten school-specific weapons and the production CombatSimulator/ArenaStage path.
- The 5v5 capture validates combat impacts, at least three survivors per side, a horizontal combat span of at least 180 simulation units, correct viewport dimensions and nonblank rendered pixels.
- Added native 5v5 lane-target assertions for all five opposing pairs on both sides, alongside the existing 3v3 lane-target checks.
- Reviewed the 5v5 image: all five initial lanes are present, and two fighters per side fall during the nine-second sample. As opponents disappear, engagements naturally consolidate, but the upper-left melee still becomes visually dense and needs tuning.
- Full Godot 4.7.2 import/native tests, Node contracts, Allegro pipeline, five atlas exports/validations, 3v3/5v5 and five UI captures, and Windows/Linux desktop exports passed (run 47807115707; commit 4fa47e46).

## 2026-12-07 — Distributed 3v3 arena staging and live-bout viewport
- Team combatants now enter staggered horizontal/depth lanes; each actor keeps a lane preference while its opponent remains available, and engagement load discourages allied dogpiles.
- Manual target orders still override automatic selection; a defeated/unavailable lane opponent can be replaced. Damage, hit chance, cooldowns and initiative cadence are unchanged.
- The active fight folds deployment controls, expands the arena stage to 420px and hides the long roster summary until the bout resolves, keeping live orders and event status visible.
- The native capture rejects 3v3 scenes whose horizontal actor span collapses below 160 simulation units. Reviewed the refreshed 3v3 and full-interface captures.
- Full Godot 4.7.2, native simulation/UI contracts, Allegro, five atlas exports/validations, 3v3 capture, five UI screenshots and Windows/Linux builds passed (run 47805740661; commit 0b24f3b2).

## 2026-12-06 — Native management UI scroll repair
- Fixed the main view margin wrapper so it propagates horizontal and vertical expand flags; nested ScrollContainers now receive real viewport height.
- Skill-tree rendering now holds a direct reference to the active node list instead of searching through descendants that may already be queued for deletion.
- Named and expanded the market equipment list, restoring visible, scrollable school-compatible gear.
- Added a native capture assertion for visible skill nodes and equipment rows. Full Godot 4.7.2, native tests, Allegro, atlas validation and Windows/Linux exports passed (run 47585426274).
- Reviewed all five native UI screenshots and the 3v3 combat capture. Arena viewport composition and fighter spacing remain open visual work.

## 2026-12-05 — Target-anchored impact effects
- Solo hit, stagger and fall particles now originate from the affected gladiator rather than the midpoint of the arena.
- Parry reactions correctly emphasize the defender's parry and the attacker's stagger.
- Added contracts for impact ownership and target anchoring. Visual capture review remains pending.

## 2026-12-05 — Impact-weighted combat reactions
- Connected battle events to the actual fighter sprite in solo and team arenas.
- Added stronger directional recoil emphasis for stagger than ordinary hits, with a distinct parry response; authored 32×40 reaction poses remain unchanged.
- Added native Godot displacement assertions and a CI source contract. Runtime visual tuning remains pending.

# Changelog

## 2026-12-05 — Native arena crowd ambience
- Added subtle, staggered spectator bobbing and sparse raised-arm cheers to the Godot arena's pixel-scale crowd rows.
- Limited ambient redraws to 12 Hz and disabled crowd motion under reduced-motion settings; the crowd remains secondary to readable fighter silhouettes.
- Added source-contract regression tests for deterministic crowd rhythm, restrained cheering density and reduced-motion behavior.
- Runtime capture and visual sign-off remain pending.

## 2026-12-05 — Godot continuous team-combat foundation
- Extended the native GDScript combat domain from isolated duels to validated teams, including pairs, 3v3, 5v5, 3v1 champion encounters and generated/custom sides.
- Added per-fighter autonomous target selection, two-dimensional arena movement and independent action clocks while retaining the original 1v1 entry point.
- Added deterministic native tests; chained, chariot, free-for-all and multi-actor arena presentation remain pending until parity work is complete.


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

## 2026-12-05 — Godot rival-simulation parser hardening
- Clarified typed indices in rival-house outcomes and made malformed history/house normalization explicit to keep the new native rival simulation importable.

## 2026-12-05 — Fix RivalSimulation recruit-branch indentation
- Corrected the Godot parser error in the action-5 rival recruitment branch; this was the root cause of the RivalSimulation preload failure in the native CI workflow.


## 2026-12-05 — Godot native team combat verified

- Added a deterministic GDScript team-combat domain for pairs, 3v3, 5v5, 3v1 champion encounters and generated/custom teams, with autonomous target selection and two-dimensional movement.
- Fixed the parser-blocking indentation issue in the rival-house recruitment branch.
- Godot Native CI run 47540682218 passed import, boot, native tests, Allegro checks, atlas export/validation, and Windows/Linux release exports.
- The current native arena UI is still 1v1; multi-actor stage, roster selection and full team result application remain the next increment.


## 2026-12-05 — Native multi-actor arena renderer increment
- Added a team-stage path to ArenaStage that creates and tracks one PixelFighter node per living actor while preserving the original two-fighter setup API.
- Maps combat-domain x/y coordinates to integer screen positions, varies draw depth by lane, and draws an independent contact shadow beneath each staged actor.
- Added a native regression fixture for a 3v2 stage and an actor-count assertion.
- This is the renderer foundation only: the arena menu still starts a 1v1 bout, roster/format selection and per-actor HUD/result application remain pending. CI and visual inspection for this increment are not yet verified.


## 2026-12-05 — Native team arena presentation and deployment
- Added real deployment selection for duel, pairs, three-a-side, five-a-side, 3v1 champion and 2v3 formats, filtering out injured, fallen, freed and otherwise unavailable fighters.
- Connected every selected player gladiator and generated opponent to the native continuous team resolver; retained the dedicated 1v1 compatibility renderer.
- Staged one independently animated pixel fighter per participant, mapped simulation coordinates to integer screen positions, varied sprite scale by formation and added per-fighter floor shadows and dynamic facing.
- Added source/target fighter IDs and monotonic sequence numbers to combat action events so team impact effects attach to the correct combatant and continue after event-history rollover.
- Expanded the team HUD with individual HP, stamina, combat phase and current target. Applied health, career records and victory XP to every player participant while paying bout rewards once for the whole team.
- Added Godot regression coverage for 3v2 stage creation/update, 1v1 renderer fallback, deterministic actor-addressable combat events and event sequence monotonicity.
- Godot Native CI run [47542906378](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47542906378) passed end to end: import/boot, native tests, Allegro self-tests, 384-cell atlas export/validation, and Windows/Linux release exports.
- Uploaded `blood-and-laurel-godot-desktop` and `blood-and-laurel-godot-pixel-atlas` artifacts. Manual desktop launch and visual capture review remain required.


## 2026-12-05 — Persistent individual combat orders
- Added native commands for autonomous control, advance, retreat, guard and hold, with optional explicit target assignment to a living opposing combatant.
- Orders persist on each combat actor and change movement intent, spacing or stamina recovery while the continuous simulation proceeds for every other fighter.
- Invalid orders, unavailable fighters and out-of-roster targets are rejected. Eliminated manual targets are released back to autonomous target selection.
- Added live arena controls and per-fighter HUD order labels. Regression tests cover valid and invalid commands, target validation, order persistence and deterministic mirrored team simulations.
- Godot Native CI run [47543250806](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47543250806) passed all steps, including Windows/Linux exports.
- Artifacts: `blood-and-laurel-godot-desktop` (ID `15941774439`) and `blood-and-laurel-godot-pixel-atlas` (ID `15942388456`). Manual desktop visual QA remains outstanding.


## 2026-12-05 — Adaptive gladiator learning and persistent combat memory
- Added opponent-style memory keyed by fighting school and weapon family. Each fighter tracks observed samples, repeated-action streaks, last move and tactical experience.
- Gladiators with sufficient awareness begin to recognize repeated strike and ranged-shot patterns and gain bounded defensive improvements to parry/evasion. Learning requires repeated observations and improves gradually with experience.
- Tactical reads emit source/target actor IDs so the arena can associate feedback with the fighter that recognized the pattern.
- Added campaign-store persistence for combat memory and tactical experience; the campaign JSON save/load regression fixture verifies HP, learning counters and opponent-pattern state survive a round trip.
- Native regression coverage checks recognition of an already-observed repeated attack pattern and learning by both sides of an autonomous duel.
- Godot Native CI run [47543782964](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47543782964) passed project import/boot, native combat/save/renderer tests, Allegro self-tests and atlas validation, and Windows/Linux desktop exports.
- Artifacts: `blood-and-laurel-godot-desktop` (ID `15942273209`) and `blood-and-laurel-godot-pixel-atlas` (ID `15941953920`). Manual desktop gameplay/visual QA and parity/balance cohorts remain open.


## 2026-12-05 — Native ranged ammunition and crossbow reload

- Ported finite ranged ammunition to Godot combat: bows begin with six arrows, crossbows with four bolts, and every shot attempt consumes one projectile.
- Added a timed crossbow reload state with explicit start/completion events and a short post-load aiming window. When a bow or crossbow runs dry, the fighter transitions into melee engagement instead of continuing to attack at range without ammunition.
- Added visible ammunition counts to the duel and team HUDs.
- Added native tests for ammunition initialization/consumption, crossbow reload entry and completion, and reload event emission.
- Godot Native CI run [47546726431](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47546726431) passed end to end: Godot import/boot, native regression suite, Allegro checks, atlas export/validation, Windows and Linux exports, and artifact uploads.
- Artifacts: `blood-and-laurel-godot-desktop` (ID `15943955976`, 68 MB) and `blood-and-laurel-godot-pixel-atlas` (ID `15943936386`, 52 KB). Manual desktop visual review remains open.


## 2026-12-05 — Preserve visual identity for late team-bout entrants
- ArenaStage now retains a deep snapshot of the selected sprite catalogue when a team bout is deployed.
- Fighters introduced by later combat updates inherit the same 16-school/equipment visual definitions instead of being configured with an empty dictionary.
- An explicitly supplied non-empty catalogue refreshes the retained snapshot; the active combat simulation and balance are unchanged.
- Added source-contract regression coverage for late entrants and catalogue refresh. CI verification is pending for this commit.


## 2026-12-05 — Fluid authored locomotion cadence
- Raised the stance-aware approach/retreat animation rate from 0.16–0.22× to 0.58–0.70× the fighter's physique cadence (roughly 13–19 fps at the existing base rates).
- Kept the four hand-authored 32×40 gait poses and the slower, weapon/physique-specific attack cadence intact; this improves footfall continuity without turning deliberate heavy strikes into frantic motion.
- Updated Node and Godot native contracts to enforce a fluid locomotion band and reject the old sub-6 fps walk cycle. CI verification pending.


## 2026-12-05 — 60 FPS runtime target
- Configured Godot to target 60 rendered frames per second and 60 fixed physics ticks per second.
- Added regression coverage for both settings and fixed a locomotion test that could wrap a complete four-pose loop during its sample interval.
- Sustained 60 FPS remains a profiling target, not a hardware-independent guarantee; the four-key authored gait still needs visual expansion and runtime review.


## 2026-12-05 — 60 FPS floor: frame pacing and preview rendering
- Enabled VSync alongside the 60 FPS cap and 60 Hz physics tick.
- Changed fighter preview SubViewports to update only while visible when animated, or once for static portraits, avoiding needless continuous rendering.
- Corrected the locomotion test's stale expected diagnostic string. Rendered desktop p95/p99 profiling remains an explicit acceptance gate; headless CI is not treated as proof of sustained 60 FPS.


## 2026-12-05 — Arena frame-budget telemetry
- Added a debug-only frame-interval sampler to report five-second p95/p99/maximum times and counts above the 16.67 ms budget during live arena sessions.
- Added deterministic Godot tests, Node contracts and a CI test entry. Desktop GPU/VSync profiling remains required before claiming the 60 FPS floor is met.


## 2026-12-05 — Expanded native gladiator locomotion
- Increased authored forward and retreat footwork from four to eight whole-pixel poses each while preserving the 24-pose combat atlas.
- Updated runtime animation tracks, native visual-difference assertions and the all-school movement review atlas export.


## 2026-12-05 — Character pixel-detail pass
- Added selective facial detail and deterministic face variation for open-faced fighters.
- Added material-specific armour rivets, scale highlights, mail glints and leather seams, all on the native pixel grid.
- Added Godot visual assertions and CI source contracts.


## 2026-12-05 — Dedicated hit and knockdown animation
- Added six discrete impact poses and separate hit, stagger and fallen animation tracks without changing the 24-pose combat atlas.
- Added an all-school impact review atlas and CI validation through Allegro.


## 2026-12-05 — Native pixel weapon trails
- Added attack-window-only, facing-aware pixel trails to Godot fighters with distinct profiles for swords, thrusting weapons, heavy weapons, dual blades and ranged weapons.
- Kept strokes integer-aligned and un-antialiased; added native family tests and CI contracts.


## 2026-12-05 — Pixel footfall dust
- Added short, discrete sand-scuff pixels on authored advance/retreat contact frames, mirrored to facing and travel direction.
- Added native footfall behaviour checks and CI coverage.


## 2026-12-05 — Summer Engine design integration prepared
- Documented Summer Engine as an optional Godot-compatible design/asset companion without changing the primary runtime.
- Added a reference intake guide and provenance manifest template; direct connector use and asset generation remain pending connection.


## 2026-12-05 — OpenCode, Ziva and GDAI MCP integration
- Added shared root agent instructions and OpenCode project configuration with visual review, combat playtest and Godot regression commands.
- Added Ziva-specific visual skill/commands and a disabled-by-default GDAI MCP fallback entry.
- Excluded local editor-agent plugin folders and local GDAI config from source tracking and desktop exports.
- Documented user-side installation/connection requirements; editor tools remain pending local setup.

## 2026-12-05 — Team target distribution
- Added a soft engagement-load penalty to autonomous target scoring so nearby allies spread pressure across viable opponents instead of dogpiling the same fighter.
- Preserved explicit manual target orders, target-health/pressure priorities, deterministic tie-breaking and free-for-all faction boundaries.
- Added a native equal-distance 2v2 scenario and a free-for-all faction-boundary scenario, plus a Node source contract wired into CI.; rendered team-bout review remains pending.

## 2026-12-05 — Clearer wind-up, impact and follow-through poses
- Reworked the 32×40 authored combat keyframes 6–13: deeper weapon loading, stronger torso rotation, a more committed weapon-arm extension, planted/reaching footwork and a separate follow-through silhouette.
- Kept all changes on the integer pixel grid; the 24 combat poses, 16 locomotion poses and six impact poses retain their atlas indices.
- Added native rendered-image difference assertions, descriptor synchronization checks and a Node contract. Final visual tuning depends on the new Godot atlas export.

- Extended the standard sword strike track through its authored return arc and raised its simulation strike window from 0.26s to 0.32s so the animation is not interrupted before the new follow-through poses play.
- Kept the longer spear commitment at 0.36s, distinct from the standard sword's 0.32s window, so the extended sword track does not erase weapon-class timing differences.
- Added a dedicated fast cestus/unarmed strike and return-punch track so the 0.22s punch profile is not cut off by the standard sword sequence.

## 2026-12-05 — Damage-aware impact reactions
- Combat hit, stagger and fall events now carry actual damage, target max HP, critical state, weapon type and ranged/melee context.
- Fighter recoil scales smoothly with damage relative to maximum health; critical hits get a stronger minimum response. Base hit, stagger and parry multipliers remain intact, and no simulation damage values are changed.
- Added native tests for light/heavy/critical recoil and event metadata propagation, plus source-contract coverage.

## 2026-12-05 — Damage-weighted impact particles
- Extended the damage severity metadata to the arena burst: heavier impacts produce more particles with greater spread and larger pixel sparks; critical hits add a distinct ivory-gold cross flash.
- The default hit/parry/stagger/fall particle counts remain unchanged when no combat metadata is supplied, preserving existing callers and reduced-motion behavior.
- Added native checks for light/heavy/critical burst growth and source-contract checks for metadata propagation and critical rendering.
- Capped the live arena particle pool at 240 entries, discarding the oldest particles first to bound crowded team-fight rendering cost.

## 2026-12-05 — Team movement spacing
- Added deterministic local separation steering to fighter movement. Nearby living allies receive a wider personal-space radius than opponents; fighters sidestep an ally blocking their approach instead of only pushing forward through the same lane.
- The steering is bounded and additive to the existing target direction, preserving target progress and retreat intent. Free-for-all separation respects faction identity.
- Added a native overlapping-ally movement regression and a Node source contract.

## 2026-12-05 — Directional impact recoil
- Combat events now derive a normalized push direction from the attacking fighter to the struck fighter and send it through the arena event router.
- Hit/stagger/evade pose offsets use that incoming vector while preserving their existing recoil magnitude and damage severity; absent/degenerate vectors fall back to the original facing-based pose.
- Parry reactions keep the defender's parry motion and push the attacker away from the defender. Added a native lateral-hit assertion and Node source-contract coverage.

## 2026-12-05 — Directional impact spark fan
- Hit, stagger and fall particles now fan outward from the contact point along the incoming weapon vector instead of always using an omnidirectional burst.
- The fan is deterministic, bounded by the existing particle pool, and remains pixel-aligned; directionless calls preserve the existing radial profile and parry sparks keep their distinct clash pattern.
- Added native vector-average coverage and Node contracts for the incoming-direction handoff.

## 2026-12-05 — Close-range team footwork
- Added subtle lateral shoulder spacing while melee fighters are already inside weapon reach, so allies stop occupying the same lane during sustained exchanges.
- The adjustment only uses the lateral part of nearby separation pressure and is rejected if it would move the fighter beyond weapon reach + 6px; attack, cooldown, damage and stamina calculations remain unchanged.
- Added a native overlapping 2v2 engagement regression and Node source-contract coverage.

## 2026-12-05 — Rear-attack openings
- Added facing-aware rear-attack detection: attacking from the defender's back side grants a bounded +6 percentage-point hit chance and reduces the defender's parry chance to 65% of its normal value.
- The check mirrors for left- and right-facing fighters, applies no bonus to frontal attacks, and records rearAttack in hit metadata. Damage, critical multipliers and attack cadence are unchanged.
- Added native mirrored-facing assertions and a Node contract in CI.

## 2026-12-05 — Weapon-weighted impact recoil
- Extended impact event metadata with base weapon damage and routed it through solo/team arena rendering and parry recoil.
- Visual impulse now distinguishes weapon family and force: ranged impacts use 0.72 scale, unarmed 0.80, spear 0.96, base damage 4 uses 1.08, and base damage 5+ uses 1.14. Damage severity and critical scaling remain multiplicative.
- Added native comparisons for heavy, unarmed and projectile impulses and extended event/source contracts; combat damage and timing are unchanged.
- Verified the equipped catalog mapping for hammer, axe, mace, spear, cestus, bow and crossbow, including transfer of weapon damage/type into combat events. Full Godot/Allegro/atlas/Windows/Linux CI passed (run 47580714804).

## 2026-12-05 — Weapon-specific impact spark signatures
- Directional hit/stagger/fall sparks now change fan width and velocity by weapon class: heavy weapons spread wider and faster; spears form a narrow thrust fan; swords retain a balanced fan; unarmed and ranged impacts remain more contained.
- Weapon force metadata is carried through both solo and team impact spawns. Damage severity, critical flash, parry profile, reduced-motion handling and the 240-particle cap remain intact.
- Added native particle-velocity comparisons and Node source-contract checks for heavy, sword, spear, unarmed and ranged signatures.
- Full Godot 4.7.2 import/native tests, Allegro validation, production atlas export, artistic-review artifact upload and Windows/Linux desktop exports passed in CI run 47581288303.

## 2026-12-05 — Reproducible 3v3 arena capture
- Added a deterministic Godot SceneTree capture tool that creates two authored 3-fighter rosters, equips real catalog weapons, runs the native combat simulator and renders the actual ArenaStage at 1440×810.
- Added nonblank image validation and a CI workflow step using Xvfb + Mesa software OpenGL; the PNG is uploaded as a separate arena-review artifact alongside sprite atlases.
- The capture is evidence for future composition/effect review, not a claim that 3v3 visual quality or frame-time performance has been approved.

## 2026-12-05 — 3v3 capture contract correction
- Relaxed the capture-output source matcher to accept the live actor-count telemetry between impact and pixel-sample fields. The capture output itself was correct; the stale test pattern caused CI to stop before Allegro, atlas export, and desktop packaging.


## 2026-12-07 — Fighter-specific skill-tree dossiers
- Added a selected-gladiator dossier above the doctrine graph: native pixel portrait, level/build/record identity, XP and vitality tracks, learned-discipline count, skill points and committed path.
- The dossier follows the current fighter and school selectors; off-school browsing is explicitly marked as catalogue preview. Existing node availability, prerequisite, specialization and learn/save callbacks are unchanged.
- Added native UI capture assertions and a Node regression contract for the dossier and its progression data.


## 2026-12-07 — Arena combat framing and fighter prominence
- Compressed the amphitheatre/sky/city/track backdrop to 74% of the arena's vertical canvas and brought the sand floor forward to 56% height, giving the actual engagement a larger, clearer share of the frame.
- Increased team fighter display scale moderately: 3v3 from 3.1x to 3.35x and 5v5 from 2.5x to 2.7x. Kept world coordinates, simulation movement, lane depth, z-order and exact foot-contact anchoring intact.
- Updated native and Node regression checks for the enlarged 3v3/5v5 sprites and the new arena framing. No combat balance, timing, save data or campaign rules changed.


## 2026-12-07 — Arena sand horizon cleanup
- Replaced the old viewport-wide fixed-height dust strip with a one-pixel, low-contrast seam bounded to the sand apron’s far edge. This prevents the line from crossing fighters after the arena floor was moved forward.
- Added a source contract to prevent reintroducing a full-width line through the active combat field.


## 2026-12-07 — Weapon-tip anchored combat contacts
- Replaced center-of-body melee impact placement with a midpoint between the attacker’s authored weapon-trail tip and the defender’s torso contact. The tip mirrors with facing and scales with the fighter’s native pixel sprite.
- Parry sparks now sit between the two weapons rather than the two body centers. Ranged hits remain anchored to the target body; stagger and fall effects keep their existing reaction anchors.
- Updated Godot native assertions and the impact-effect Node contract. Damage, attack windows, recoil magnitudes and combat simulation remain unchanged.


## 2026-12-07 — Weapon-contact contract alignment
- Updated the impact-emphasis Node contract to validate the named source/target weapon-tip midpoint used by the renderer and the revised solo parry path. Two previous assertions still expected the old body-centre expression; Godot import itself was clean and the mismatch was confined to stale test expectations.
- No gameplay or renderer behavior changed in this correction.


## 2026-12-07 — Animation-offset aware weapon contact
- Updated weapon-tip and body contact projection to include each fighter's live pixel pose offset before scale. Contact sparks now follow lunges and recoil displacement instead of anchoring to the static Node2D origin.
- Extended the native suite with shifted source/target poses and an opposite-facing weapon-tip check. The solo impact anchor also follows the scaled pose offset.
- No changes to combat timing, simulation, balance, animation frames, damage or saves.


## 2026-12-07 — Pose-aware contact assertion wording
- Updated the impact contract's expected native diagnostic to the pose-aware wording now emitted by the native test. All other 88 Node assertions passed; the sole failing assertion was a stale diagnostic phrase.
- No product code changed in this test-only correction.


## 2026-12-07 — Align ranged impact diagnostic contract
- Updated the Node source contract to match the native test's pose-aware ranged-impact diagnostic (`animated defender`). The prior failure was a stale assertion only; Godot 4.7.2 import/parse passed.
- No production code, combat behavior, timing, balance or save data changed.


## 2026-12-07 — Pose-aware combat contact validation
- Confirmed the weapon-tip and target-body contact anchors follow animated pose offsets and mirrored facing in the native suite. Melee, parry and ranged contacts are now CI-verified.
- Reviewed deterministic 3v3 and 5v5 sequence artifacts; no visible contact misplacement was found. CI run 47849764853 passed all 22 steps on the code/test correction, and final HEAD df2740d9ab3f518b2c63fda017adc1dbec368091 passed all 22 steps in run 47849813937, including desktop exports.


## 2026-12-07 — Pose-authored weapon contact geometry
- Refactored native weapon drawing to share one hand/endpoint geometry resolver with impact-contact queries. Contact points now follow the active 32×40 atlas pose, including wind-up, strike, thrust, follow-through, locomotion and recoil.
- Added per-style final-pixel selection for falx, sica, hooked blades, katana, hammer, club, axe/mace, spear/trident, cestus, bow/crossbow and lasso. Edge-clipped lines resolve to the last pixel visible inside the 32×40 texture.
- Live slash/trail path shifts to the current weapon endpoint instead of using a fixed pose-independent tip. Corrected crossbow family precedence so crossbows use their bolt-rail silhouette, not the bow branch. Damage, cadence and saves are unchanged.


## 2026-12-07 — Type the active weapon-frame index explicitly
- Fixed a Godot native-test parse issue: `animation_frames` is dynamically typed, so the strike texture index now declares `int` explicitly. Production scripts and the Node contracts had already passed.


## 2026-12-07 — Correct weapon-contact native test fixture
- Native validation exposed that the new authored weapon-tip checks reused the deliberately disarmed physique fixture. Since weapon-tip lookup correctly returns no endpoint for a disarmed fighter, the tests were exercising the wrong fixture.
- Created a separate gladius-equipped copy for wind-up/strike/thrust, locomotion/impact atlas lookup and live trail-profile assertions. Production renderer and combat behavior are unchanged.


## 2026-12-07 — Pose-authored weapon contacts verified
- Latest HEAD dc4577a24d0b5cec090d4383db8ef6f15951230a passed the full 22-step CI workflow, including native weapon-contact tests, Allegro/atlas validation, 3v3/5v5/UI captures and desktop exports.
- Reviewed real P117 skill-tree and combat artifacts. No visible pose-tip clipping was found in the deterministic samples; family-specific contact coverage remains the next test gap.


## 2026-12-07 — Expand weapon-family contact validation
- Aligned authored contact lookup with spear variants (pike/lance/javelin), hand-wrap weapons and the drawn sling endpoint; lasso contact now resolves to the actual final loop pixel.
- Added a native matrix across every weapon entry in `equipmentVisuals`, checking resolved family tips, 32×40 bounds and visible-pixel contact. No combat damage, cadence, simulation or save behavior changed.
- Full CI validation is running on HEAD `6df8d26d93b861ae7c9df1123bb45f03c5191529`; family-wide geometry is not approved until the native matrix passes.


## 2026-12-07 — Keep clipped weapon contacts on visible pixels
- The new all-equipment native matrix exposed a boundary case: when a custom weapon-head segment lay fully outside the 32×40 sprite, the endpoint helper clamped the off-screen coordinate instead of returning the last actually drawn pixel.
- Changed the helper to signal an invisible segment and fall back to the final in-bounds pixel on the weapon shaft. The native matrix retains its strict pixel-alpha assertion; no assertion was weakened.
- Validation of the fix is pending on the current Godot Native CI run.


## 2026-12-07 — Improve team-combat review sequence evidence
- Inspected the successful 3v3/5v5 arena screenshots and the six-frame sequence strips. The UI and arena composition render consistently, but sequence samples were only three simulation frames apart (0.05 s at 60 Hz), making the panels nearly duplicate and unsuitable for judging attack/recovery motion.
- Increased sample cadence to 12 simulation frames (0.20 s) and added a strict arena-region pixel-difference check so each of the six panels must show meaningful visual change. This changes review capture tooling only; no combat simulation, fighter spacing, balance or runtime rendering behavior changed.
- Validation is pending on the new CI run; do not treat the new sequence evidence as approved until capture and motion checks pass.


## 2026-12-07 — Align capture contract with wider review cadence
- The first CI run of the new sequence cadence correctly exposed a stale Node contract test that still required the old three-frame interval. Updated the contract to require the 12-frame interval and the new sequence-motion validation markers. Runtime capture code and combat logic are unchanged by this follow-up.


## 2026-12-07 — Fix sequence motion color comparison for Godot
- The first updated capture run reached the arena review but Godot rejected `Color.distance_to()` during script parsing; Color does not expose that method in the pinned engine. Replaced it with explicit RGBA channel deltas while retaining the six-frame, 12-tick cadence and strict visible-change threshold. No runtime combat behavior changed.


## 2026-12-07 — Consecutive team-combat motion validation
- The successful P124 capture review produced six frames per formation at 12 simulation-tick intervals; all five 3v3 and 5v5 comparisons passed against the trigger frame. Tightened the gate to compare each frame with its immediate predecessor, proving continuous visible change across the strip rather than only divergence from the first frame. Added Node contract assertions for the consecutive-sample rule. Runtime combat and rendering are unchanged; new CI verification is pending.

- Follow-up CI caught an over-escaped bracket in the new Node regex assertion (test-only contract issue; the Godot capture script parsed successfully). Corrected the regex in `tests/native-team-arena-capture.test.cjs`; rerun pending.


## 2026-12-08 — Match Ludus facility staff scale to compact gladiators

- Reduced the attendants drawn inside the Medicus, kitchen, granary, armory, baths and Doctore bays from 32×40 to a crisp 16×20 on-screen footprint, matching the compact gladiator scale used in the expanded courtyard.
- Anchored each worker to the lower-right of its room so the smaller figure remains grounded and no longer competes visually with the gladiators.
- Preserved each facility's clothing palette, two-pose work animation, furniture and room layout; added a native visual contract for scale, anchoring and transform reset.


## 2026-12-08 — Add visible retreat drills to Ludus yard routines

- Expanded the deterministic Ludus station rotation with two retreat/footwork assignments. In both starter and compact expanded rosters, those gladiators now loop the authored eight-frame retreat animation instead of repeating only guard, idle and approach poses.
- Preserved the existing fighter identities, positions, 32×40 source art, 16×20 compact textures, combat resolution, attributes and save data. Added Node contract and native runtime coverage for the retreat assignments and looping animation track.


## 2026-12-08 — Settle the terminal knockdown pose

- Reworked the final frame of the six-pose hit/stagger/knockdown track so both legs extend, both feet rest, and the arms settle beside the body after the impact sequence.
- Preserved the existing six-frame atlas contract, frame indices, horizontal fallen transform, facing behavior, weapon/equipment identity, and all combat and campaign systems.
- Expanded Godot-native visual regression coverage to all 16 schools and four recruit physiques, checking each adjacent impact pose for visible pixel change and checking the final prone posture for grounded feet and settled joints.
- Exact-commit Godot Native CI run `48146549971` passed: import/parse/boot, Node contracts, native combat/render/save/progression tests, Allegro self-test and atlas validation, 1v1/3v3/5v5 and UI captures, plus Windows/Linux desktop exports. Manual desktop launch and p95 frame-time profiling remain separate QA.


## 2026-12-08 — Articulate the weapon arm through shoulder, elbow and wrist

- Replaced the rigid seven-row near-arm placement with two crisp 32×40 arm segments: shoulder-to-elbow and elbow-to-wrist. The shoulder remains rooted to the torso; the elbow uses integer offsets authored for each of the 24 combat poses.
- Kept the wrist at the existing weapon-hand geometry so the wrapped grip, haft/blade and combat contact tip stay connected. Preserved the 24-frame atlas indices, school equipment/signatures, facing mirror, combat resolution, attributes and save schema.
- Added a native rendered-image regression that holds shoulder and wrist fixed while requiring a visible elbow-only change, plus Node source/data contracts requiring 24 integer elbow descriptors and at least eight distinct bends.
- Exact-commit Godot Native CI `48150065540` passed: import/boot, Node contracts, native combat/render/save/progression suites, Allegro self-test and atlas validation, 1v1/3v3/5v5 and UI/Ludus captures, and Windows/Linux desktop exports. Reviewed the regenerated atlas at 10× nearest-neighbour for Murmillo and Retiarius guard, wind-up, strike and follow-through. Manual desktop launch and p95 frame-time profiling remain open.


## 2026-12-08 — Match articulated arm volume and elbow line to physique and weapon

- Extended the P186 two-bone arm renderer so its cross-section follows the recruit's physique across three, four and five whole pixels, retaining dark outlines and limited skin ramps on the 32×40 grid.
- Added distinct elbow-line biases for thrusting weapons, bows/crossbows, heavy axes/maces, rapid dual blades and cestus/unarmed styles. The existing weapon wrist, wrapped grip, haft/blade geometry and contact anchor remain unchanged.
- Added native assertions for all three arm widths and the five family-specific elbow behaviors, plus Node source contracts for the width and bias helpers.
- Exact-commit Godot Native CI `48151433675` passed on `dc14a51c70baedc51cea8e327ca0318111ffc711`: Godot import/boot, Node contracts, native renderer/combat/save/progression tests, Allegro self-test and atlas validation, 1v1/3v3/5v5 and UI/Ludus captures, and Windows/Linux desktop exports. Reviewed the regenerated atlas at 12× nearest-neighbour for Murmillo, Norse raider, Retiarius, Sagittarius, Dimachaerus and Pugilist across guard, wind-up, strike and follow-through. Manual desktop launch and p95 profiling remain open.


## 2026-12-08 — Match articulated arm volume and elbow line to physique and weapon

- Extended the P186 two-bone arm renderer so its cross-section follows the recruit's physique across three, four and five whole pixels, retaining dark outlines and limited skin ramps on the 32×40 grid.
- Added distinct elbow-line biases for thrusting weapons, bows/crossbows, heavy axes/maces, rapid dual blades and cestus/unarmed styles. The existing weapon wrist, wrapped grip, haft/blade geometry and contact anchor remain unchanged.
- Added native assertions for all three arm widths and the five family-specific elbow behaviors, plus Node source contracts for the width and bias helpers.
- Exact-commit Godot Native CI `48151433675` passed on `dc14a51c70baedc51cea8e327ca0318111ffc711`: Godot import/boot, Node contracts, native renderer/combat/save/progression tests, Allegro self-test and atlas validation, 1v1/3v3/5v5 and UI/Ludus captures, and Windows/Linux desktop exports. Reviewed the regenerated atlas at 12× nearest-neighbour for Murmillo, Norse raider, Retiarius, Sagittarius, Dimachaerus and Pugilist across guard, wind-up, strike and follow-through. Manual desktop launch and p95 profiling remain open.


## 2026-12-08 — Connect the shield-side arm to its grip

- Replaced the generic rear-arm strip for shield-bearing schools with a two-segment shoulder/elbow/wrist path. The distal forearm is deliberately layered over the shield's inner face so the joint remains legible at native 32×40 resolution; net, lasso and shieldless schools retain their compact rear-arm fallback.
- Centralised the shield origin and per-shield inner grip point for scutum, parmula and hoplon/round silhouettes. Added 24 integer support-elbow offsets without changing combat frame order or indices; the shield hand stays attached to its grip and the weapon-side hand, haft and contact geometry remain unchanged.
- Added Godot-native pixel regressions for the shield grip anchors, visible elbow-only articulation and separation from the weapon arm, plus Node contracts for the layered renderer and all 24 support-elbow descriptors. No combat resolution, damage, stats, equipment rules or save fields changed.
- Final exact-code-head CI run `48167703162` passed on `ff800a7395704ff681adab8eca413e80949cab88`: Godot import/boot, 170 Node contracts, native combat/render/save/progression and Ludus suites, Allegro build/self-test, production atlas export/validation, 1v1/3v3/5v5 and UI/Ludus captures, and Windows/Linux desktop exports.
- Reviewed the regenerated 32×40 atlas at 8× nearest-neighbour for shield-bearing schools and guard/wind-up/strike/follow-through/recovery frames. The pixel grid remains crisp and the forearm is visible against the shield's inner face. This is atlas-level review only, not a manual in-game playtest or final art approval. Manual desktop launch and p95 frame-time profiling remain open.


## 2026-12-08 — Audit and maximize relevant development tools

- Added a mandatory tool-and-skill inventory check to the repository bootstrap and a capability-first policy: use the strongest relevant connected tool, load mandatory skill prerequisites, verify live permissions, and distinguish a configured integration from a connected one.
- Documented verified ChatGPT-side access for GitHub, Figma, GameGene, Patch, Prometheor and Automations, plus pending Context7/Superpowers connections and the owner-side OpenCode/Ziva/GDAI/Summer setup path.
- Added explicit cost and owner-confirmation boundaries for Patch cloud Blender sessions, global Prometheor orchestration, local editor installation, external publishing and scheduled automations. No paid session, external publication or global permission change was made.
- Added a Node regression contract so future contributors preserve the capability-maximization rule without weakening least-privilege or game-runtime constraints.


## 2026-12-08 — Give each school its own forearm protection

- Added sixteen distinct forearm guard treatments to the native 32×40 renderer: segmented bronze, scale splints, leather/metal vambraces, linen/dual/cord wraps, plate vambraces, heavy/steel manica, lamellar bracers, hide/fur guards, archer/crossbow guards and cestus wraps.
- All guard bands are drawn as whole pixels along the articulated weapon forearm; the authored wrist, hand, weapon grip and contact endpoint remain fixed. The pugilist's twin cestus wraps sit nearer the elbow so the overlaid fist cannot hide them.
- Added source contracts for all sixteen unique school styles and renderer use, plus native rendered-image checks for Murmillo, Retiarius, Sagittarius, Pugilist and Spartan. No combat resolution, damage, stats, save data or animation frame indices changed.
- Exact-code-head Godot Native CI `48172862446` passed on `639736b19ea188f92dd57f41a54089d9dba4ff60`: import/parse/boot; 172 Node contracts (172 passed, 0 failed); native combat, renderer, save, progression, all Ludus/facility/sanctuary/relationship suites; Allegro build/self-test; production atlas export/validation; 1v1/3v3/5v5 and UI/Ludus captures; Windows/Linux desktop exports.
- Reviewed all sixteen school rows in the regenerated atlas at 8× nearest-neighbour and a selected set (Murmillo, Retiarius, Sagittarius, Pugilist and Spartan) at 24×. Pixel edges remain crisp and the guard bands remain clear of the grip. This is atlas-level visual QA, not a live in-game playtest or final art approval; manual desktop launch and p95 profiling remain open.


## 2026-12-08 — Keep Retiarius support-side manica visible

- Moved the Retiarius heavy-manica bands to the elbow-side 25% of its articulated support forearm, separating this from the steel-manica's existing wrist-side placement. The nearer weapon arm no longer obscures the intended support-arm detail.
- Kept the support elbow, trident grip, primary wrist/contact geometry, frame indices, combat rules and save data unchanged; added a Node regression contract for the school-specific placement.
- Exact-head Godot Native CI `48176877835` passed on `8677b676d027fe5c3e080b33e84bbf1ec641168e`: 173 Node tests passed, native Godot combat/render/save/progression and Ludus suites passed, Allegro/atlas validation passed, review captures were exported, and Windows/Linux desktop builds were exported. Manual local launch and p95 profiling remain open.


## 2026-12-09 — concurrent Arena and upgrade clarity polish

- Preserved the concurrent Arena deployment-list change that displays fighter level alongside name, school and HP.
- Preserved the concurrent upgrade-panel clarity change: normalized upgrade labels and an explicit `NEED [amount]` state when the treasury cannot afford an upgrade. No combat, economy balance or save rules changed.

## 2026-12-09 — P208/P209 verification complete

- P208 code commit: `84fdcab98b3ffd66bf24347562ab6bf4c5703c69`. P209 runner/docs commit: `e0eb4760205052dcf863666cfe6e70990e092dc3`.
- Exact branch-head Native CI run [48352652774](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48352652774) passed **39/39 steps** on Ubuntu 24.04: Godot 4.7.2 import/parse/boot; all Node source-contract tests; native gameplay/save/combat/pixel renderer tests; beast rules and visual regression; actual capture and upload of all three beast Arena scenes; existing Ludus/UI and 1v1/3v3/5v5 captures; Allegro self-test and atlas validation; Windows/Linux desktop exports.
- New beast screenshot artifact `blood-and-laurel-beast-arena-review`, ID `16307169324`: all three stills and all three six-frame strips were downloaded/opened. Old Lion now reads with a wider, heavier, weathered mane and larger shoulders/body than the Numidian Lion; both sequences retain clear motion/attack changes. No human/gladiator art was modified.
- Pinning `runs-on: ubuntu-24.04` avoided the package-availability failure on `ubuntu-latest`/Ubuntu 26.04 observed in run [48351729041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48351729041). The pinned run installed/compiled Allegro dependencies and passed all later gates.
- Manual game playthrough and p95 60 FPS profiling are still separate, not covered by CI. No claims made about external agent integration; Prometheor remains disabled/unconnected.


## 2026-12-10 — Game CI test harness repair

- Fixed source-normalization helper initialization in the articulated-pose and body-articulation Node contracts. This addresses two cross-platform test-runner failures without changing game code, renderer output, sprites or paused visual assertions.
- Exact-head Game CI verification is pending; the two separate physique/silhouette visual contracts remain paused under the owner's art delegation.


## 2026-12-10 — P231 native Doctore specializations

- Added six rankable native Doctore specializations with level/prerequisite gates and save-safe ranks: Patient Teacher, Drillmaster, Conditioning, Tactical Lessons, Schoolmaster's Doctrine and Inspiration.
- Connected assigned-pupil-only daily teaching XP, fed-day recovery and morale, bounded focused-drill Technique gains, and Doctore combat technique bonuses.
- Added the Training Yard specialization dossier and Node/native regression coverage for purchases, caps, scope, food and weekly limits.
- Exact-head Godot Native CI [48448309781](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48448309781) passed: 243/243 Node tests, native Doctore/Lanista and gameplay/save suites, Allegro atlas validation, UI/Arena/Ludus captures, and Windows/Linux desktop exports.
- Separate Game CI [48448309782](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48448309782) remains red only on nine paused visual/art contracts (675/684 on Ubuntu and Windows); no artwork or visual tests were changed.


## 2026-12-10 — P232 native mentorship and cross-school disciplines

- Added normalized 7/14/21-day native Doctore apprenticeships, idempotent daily progression, weekly bond milestones, career-history events and a one-time foreign-school transfer gated by an eligible mastered level-IV instructor.
- Added a one-slot borrowed foreign-school passive discipline, with taught/mastered-school gates, one skill point per equip/replacement, no refund on clear, active-Arena edit protection and save normalization that clears stale locked records.
- Added native Skill Tree apprenticeship progress and foreign-discipline controls. Compatible Sagittarius bow and Ballistarius crossbow signatures are recognized by native combat.
- Added native and Node tests for milestones, same-day retries, same-school completion, mastery delay, one-time transfers, relationships, passive purchases, ranged weapon compatibility and save/load.
- Exact-head Godot Native CI [48451190947](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48451190947) passed on `d0a3c0b8c6c712f3a55498ad0644cf067ff60d33`: 43 successful steps, 248/248 Node tests, all native mentorship/Doctore/Lanista and gameplay suites, Allegro atlas checks, UI/Arena/Ludus captures and Windows/Linux exports.
- Separate Game CI [48451190952](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48451190952) remains red only on nine paused visual/art contracts: 680/689 on Ubuntu and Windows. No art or visual contract was changed.


## 2026-12-10 — P233 native combat weapon proficiency and mastery scaling

- Added the seven persistent combat proficiency tracks (sword, spear, bow, crossbow, dual-wield, unarmed and disarm), normalized to 0–100 with ten ranks and a five-point per-action award cap.
- Combat actors resolve their proficiency category from the equipped main weapon and eligible Dimachaerus/Samurai sidearm setups. Every deliberate attack attempt awards one point, including parried/evaded attempts; waiting, movement and passive damage award nothing.
- Applied legacy weapon-mastery damage bonuses and the `1 + rank × 0.1` skill multiplier. Each native and borrowed passive is floored individually before accumulation, matching legacy rounding. Doctore Tactical Lessons remain a separate unscaled addition.
- Added the seven-track panel to the native Skill Tree dossier and preserved existing skill IDs, cross-school state and old-save compatibility.
- Added Node source contracts and a Godot native suite covering category resolution, dual-wield damage, rank thresholds, award caps, disarm-track support, attack-use awards, per-passive native/borrowed scaling, Doctore separation and an actual JSON disk save/load round trip.
- Added the current Prometheor owner rule to `AGENTS.md` and `docs/CONTINUITY_PROTOCOL.md`, refreshed the live permission snapshot in `docs/EDITOR_AGENT_INTEGRATION.md`, and enforced those rules with Node regression tests.
- Feature-head Godot Native CI [48460797122](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48460797122) passed on `ea00e80352ce97725203420dd0484412f8e61612`; after the documentation/rule-bootstrap handoff supplement, exact branch head `fbe96c89e7a78f99f3db83fd9ce4f79a626fb1f2` also passed full Godot Native CI [48461400920](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48461400920): Godot 4.7.2 import/parse/boot, all native data/save/combat/progression tests including the proficiency disk round trip, Allegro bitmap/alpha and atlas validation, Arena/Ludus/UI captures, and Windows/Linux desktop exports.
- Exact-head Game CI [48461401241](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48461401241) remains red only on the nine intentionally paused human/gladiator art contracts: 687/696 tests passed on both Ubuntu and Windows. No human/gladiator art or paused visual contract was changed.
- Known limitation: the continuous native engine has no disarm move. The track is persisted/displayed and the generic award API supports it, but no passive disarm XP is granted until a native disarm action exists.
- PR [#31](https://github.com/franfische-spec/sands-gladiatus/pull/31) remains draft, open and unmerged. Manual desktop playthrough and measured p95 60 FPS profiling remain separate follow-ups.

## 2026-12-14 (Argentina) / 2026-12-15 UTC — P234 Arena performance and crowd-layer pass

- Cached the static Arena backdrop in a one-shot SubViewport and moved spectator motion, arcade frontage, banners and torches to a separate 12 Hz layer. Live fighters, status bars, shadows and combat effects remain independent.
- Added regression contracts for backdrop caching, crowd motion cadence, reduced-motion support, draw order and stable masonry detail. Visually reviewed refreshed 3v3 captures and the six-frame combat strip.
- Exact-head Godot Native CI [49464500264](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500264) passed 47/47 steps, including Godot 4.7.2 suites, Allegro atlas validation, captures and Windows/Linux exports.
- Exact-head Game CI [49464500234](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500234): 695/704 passed on both Windows and Ubuntu; the only nine failures remain the owner-paused anatomy/physique/silhouette contracts.
- Stable benchmark window p95/p99: 16.67 ms in 1v1, 3v3 and 5v5. All three scenarios remained active for 11 seconds; stable windows reported zero frames over 16.67 ms. The CI uses Mesa llvmpipe software rendering, not the owner's GPU, so hardware verification remains pending. Benchmark artifact ID: 16843234231.
- Branch remains isolated; no PR, merge, release or publication. Human/gladiator anatomy and physique work remains paused.

## 2026-12-15 — P235 gladiator anatomy, physique and silhouette pass

- Reopened the previously paused gladiator visual work. Added a physique-driven shoulder yoke, a shaped pelvis bridge and explicit kneecap/shin planes to the native 32×40 Godot renderer; widened the side-profile legs while retaining discrete pixel geometry.
- Kept the four recruit physiques distinct after school modifiers. A small athletic-build bias prevents Laquearius and Retiarius from collapsing lean and athletic recruits into the same rendered sprite.
- Added native pixel comparisons for all six physique pairs across all 16 schools. The final atlas has at least 35 differing pixels for every lean/athletic school pair in the body comparison region; the native threshold is eight.
- Updated stale art contracts to inspect the production Godot renderer rather than the retired JavaScript body renderer. Added P235 to both CI branch filters and made Game CI watch Godot script/data changes.
- Game CI [49622088728](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49622088728): 703/703 passed on Ubuntu and Windows. Godot Native CI [49622088595](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49622088595): 46 successful steps, zero failures; atlas export and Allegro validation passed.
- Native atlas artifact: [16917958668](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49622088595/artifacts/16917958668). Manual owner-PC/target-GPU playthrough remains pending. No Arena optimization, PR, merge or main-branch change was made.


## 2026-12-15 — P237 gladiator personal head identity pass

- Added eight deterministic personal hair silhouettes, eight face/beard treatments and four restrained helmet trim variations to `scripts/pixel_template_renderer.gd`. The identity variants derive from the fighter's existing stable seed and reuse authored material ramps.
- Kept the native 32×40 grid, sixteen school silhouettes, twenty-four pose frames, equipment families and save/identity data unchanged. Hair variants are constrained to the established compact head contour.
- Added native rendered-image regressions for all eight hair variants, eight face variants and four helmet-detail variants in `tests/godot_native_test.gd`, plus a Node source/coverage contract in `tests/native-head-identity.test.cjs`.
- Exact-head Game CI [49675872942](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872942) passed 706/706 on Ubuntu and Windows. Exact-head Godot Native CI [49675872815](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815) completed successfully with native tests, atlas export/Allegro validation, Arena/Ludus/UI captures, frame-budget diagnostics and Windows/Linux desktop exports.
- Reviewed production atlas artifact [16943890987](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815/artifacts/16943890987) and Arena review artifacts: [1v1 16944150711](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815/artifacts/16944150711), [3v3 16944865808](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815/artifacts/16944865808), [5v5 16944376224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815/artifacts/16944376224). The school silhouettes and compact head proportions remain intact.
- Manual owner-PC/target-GPU playthrough and approval at normal live-Arena scale remain outstanding. No PR, merge, release, `main` change or Arena-stage/performance source change was made.


## 2026-12-23 — P261 read-only equipment parity audit

- Audited all 220 native equipment records across eight slots and 16 schools; no malformed slot/class/modifier records were found.
- Identified a deferred legacy migration gap: the legacy catalogue marks weightedSling and leadSling as mid-range `sling` weapons, while the native catalogue omits their weapon type and the Godot combat simulator treats them as melee. Restoring this behavior needs a separately scoped ranged-weapon design; no gameplay code or balance was changed.
- Evidence and next-step boundaries: `docs/EQUIPMENT-COMPATIBILITY-AUDIT.md` and the P261 section of `docs/ARGOS_HANDOFF.md`.


## 2026-12-23 — P262 native sling ranged family

- Restored weightedSling and leadSling as a distinct Godot ranged weapon type with eight-stone capacity, mid-range combat profile, solo sidearm/unarmed fallback and sling-specific weather drift.
- Added an independent ten-rank sling proficiency track with backward-compatible zero-default normalization.
- Extended Arena Command, ammunition HUD and native/Node regressions without changing bow/crossbow behavior, base stats, save schema or paused sprite/animation work.
- Game CI [51304881199](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881199) passed 9/9 on Ubuntu and Windows; Godot Native CI [51304881198](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198) passed 55 steps with zero failures and one optional diagnostics upload skipped, including native tests, matchup matrix, captures, frame profile and Windows/Linux exports.
