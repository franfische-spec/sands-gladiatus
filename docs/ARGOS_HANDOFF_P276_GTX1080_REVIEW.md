# P276 GTX 1080 owner-PC verification review

Date: 2026-12-29
Repository: `franfische-spec/sands-gladiatus`
Review record branch: `opencode/p276-gtx1080-review`
Base / reviewed HEAD: `a0fa777feda0262cb8917e2c3beed264088a9366` (`chatgpt/p276-physique-pose-readability`)
Code-equivalent CI-verified SHA: `53e0b4f8f530773c0519f559c33b3511120b0c23`

## Scope and provenance

- Read-only verification of the P276 branch on the owner's Windows PC (`OpenCode` verifier), recorded afterwards on the isolated branch `opencode/p276-gtx1080-review` created from `a0fa777feda0262cb8917e2c3beed264088a9366`.
- `53e0b4f..a0fa777` changes only `CHANGELOG.md`, `ROADMAP.md`, `docs/ARGOS_HANDOFF.md` and `docs/ARGOS_HANDOFF_P276.md` (+47/-16), so the rendered code at `a0fa777` is identical to the CI-verified `53e0b4f`.
- Exact-head CI: [Game CI 52334283502](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283502) completed `success` (2/2 jobs: Ubuntu + Windows, 824/824 each per handoff); [Godot Native CI 52334283478](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283478) completed `success` (1/1 job: 58 required steps passed per handoff). Both runs target `53e0b4f`. No CI run exists for the docs-only commits up to `a0fa777` (`Godot Native CI` ignores `**/*.md`; `Game CI` path filters exclude docs).
- P276's own `docs/ARGOS_HANDOFF_P276.md`, the P275 branch (`7657b7820fa8d45bd865b37a6135bcb6b4c98130`), P274 (`7c2d3c0b811485c2c972f25163075b6f7556b2a6`) and `main` (`aaeae4dc515c66f89a000e526c82d0f3efafb6f1`) were not modified.
- Machine: NVIDIA GeForce GTX 1080, driver `32.0.15.8253`; Godot `4.7.2.stable.official.ed1daf0bf`. GPU scripts ran foreground with `--rendering-method gl_compatibility`; the profiler log reports `OpenGL API 3.3.0 NVIDIA 582.53 - Compatibility - Using Device: NVIDIA - NVIDIA GeForce GTX 1080`.

## Local checks on the exact tree (`a0fa777`, clean worktree)

| Check | Command | Exit | Measured result |
|---|---|---|---|
| Node contracts | `node --test` | 0 | 824 tests, 824 pass, 0 fail |
| Import/parse | `godot --headless --path . --import` | 0 | 0 `ERROR` / `Parse Error` / `SCRIPT ERROR` lines |
| Boot | `godot --headless --path . --quit` | 0 | 0 errors |
| Native suite | `godot --headless --path . --script res://tests/godot_native_test.gd` | 0 | `GODOT TESTS PASSED: 16 schools, 350 nodes, ...` (includes 16 schools × 24 poses × 6 physique pairs ≥ 80 body pixels) |
| Stage 2 native | `godot --headless --path . --script res://tests/stage2_contact_native_test.gd` | 0 | `STAGE 2 CONTACT TESTS PASSED` |
| Arena overlay native | `godot --headless --path . --script res://tests/arena_status_overlay_native_test.gd` | 0 | `ARENA_STATUS_OVERLAY_NATIVE_PASSED live_health=true live_stamina=true anchor=true clamp=true cleanup=true placement=true` |
| Atlas export | `godot --headless --path . --script res://tools/export_gladiator_atlas.gd` | 0 | 12 sheets exported |

Local Allegro was not run (no CMake/compiler/WSL on the owner's Windows setup); hosted Godot Native CI at `53e0b4f` built and passed Allegro.

## GTX 1080 rendered captures and sustained frame budget

### Stage 2 contact capture (`tools/capture_stage2_contact_review.gd`)

Exit 0. `STAGE2_VISUAL_CONTACT_ALL_PASSED cases=4 output=res://art/generated/stage2-contact-review`, capture 1440×810:

- murmillo tajo seed 2: contact 280 ms, before_frame 4 → contact_frame 5, guardia → herido, followthrough_frame 7 (400 ms).
- murmillo estocada seed 1: contact 300 ms, 4 → 5, guardia → herido, followthrough_frame 6 (420 ms).
- thraex tajo seed 1: contact 280 ms, 4 → 5, guardia → herido, followthrough_frame 7 (400 ms).
- thraex estocada seed 13: contact 300 ms, 4 → 5, guardia → herido, followthrough_frame 6 (420 ms).
- `stage2-contact-review.json` SHA-256 `1447f0539db25db39a7e6806a2f3db5415f52af51d539f88ef4c74482a1d4903` (identical to the P274/P272 reference).

### Team combat capture (`tools/capture_team_combat_review.gd`)

Exit 0.

- 1v1: stagger phases `["stagger","stagger","stagger","stagger","recover","recover"]`, poses `[41, 41, 43, 44, 13, 15]` (matches the accepted P274 sequence).
- 3v3: `3v3_SEQUENCE_MOTION_OK consecutive_motion_samples=5 cadence_frames=12`; 1440×810, 140 frames, 7.00 s, events 29, impacts 18, alive 3:3, varied_samples 121128, outcome ongoing.
- 5v5: `5v5_SEQUENCE_MOTION_OK consecutive_motion_samples=5 cadence_frames=12`; 1440×810, 180 frames, 9.00 s, events 56, impacts 36, alive 3:4, horizontal_span 550.4, varied_samples 121133, outcome ongoing.
- Defensive contact strips `shield_check`, `scissor_catch`, `net_control` saved with 6 frames each (4368×1656).

### Frame budget (`tools/profile_arena_frame_budget.gd`)

Exit 0. `ARENA_BENCHMARK_PASSED scenarios=3 duration_seconds=11.0 minimum_windows=2`. Real GPU device string logged (NVIDIA GeForce GTX 1080, not llvmpipe).

| Scenario | Window | Samples | p95 ms | p99 ms | max ms | over 16.67 ms |
|---|---|---|---|---|---|---|
| 1v1 | 1 | 287 | 16.67 | 16.67 | 135.37 | 2 |
| 1v1 | 2 | 301 | 16.67 | 16.67 | 16.67 | 0 |
| 3v3 | 1 | 292 | 16.67 | 20.83 | 149.20 | 5 |
| 3v3 | 2 | 301 | 16.67 | 16.67 | 16.67 | 0 |
| 5v5 | 1 | 292 | 16.67 | 20.83 | 137.82 | 5 |
| 5v5 | 2 | 301 | 16.67 | 16.67 | 16.67 | 0 |

Scenario totals: 1v1 661 frames / 11011 ms / 2 actors; 3v3 661 frames / 11012 ms / 6 actors; 5v5 661 frames / 11013 ms / 10 actors. Warm window 2 has zero over-budget frames in all three scenarios and p95/p99/max 16.67 ms; window-1 startup spikes (135.37–149.20 ms) are transient and reported as measured. This is a measured 11 s × 3 scenario profile, not a certification of arbitrary sustained play.

## Independent exported-atlas audit

`gladiator-physique-review-atlas-32x40.png` (768×2560, 24 pose columns × 64 rows = 16 schools × 4 physiques, alphabetical school order, frame 0..23 per row) SHA-256 `2efc1aa540c9a3dc1b9358b1895d0cebc78e869fa9c8c8d2423dd21fe981c6f7`.

Metric matches the native test body window (inclusive x 4..27, y 10..38) over RGBA pixels with no gear:

- 2304 comparisons (16 schools × 6 pairs × 24 frames), **0 below 80**, **overall minimum 82**.
- Lowest comparisons: retiarius lean/athletic at poses 5, 7, 8, 21 = 82; laquearius lean/athletic pose 5 = **83**, pose 15 = **87** (P275 had 76 and 77); laquearius pose 6 and 21 = 90.
- Per-school minimum body-pixel difference across all 24 poses and 6 pairs: ballistarius 115, bestiarius 162, dimachaerus 143, hoplomachus 100, laquearius 83, murmillo 137, norse_raider 117, pugilist 159, provocator 158, retiarius 82, sagittarius 91, samurai 124, scissor 146, secutor 140, spartan 129, thraex 120.
- Frame-0 foot baseline: the lowest opaque pixel row is row 38 for all 64 school/physique rows.

## Visual review performed (GTX 1080 / exported raster)

Reviewed image sheets generated from the exact-tip atlas (kept in the verifier temp folder, not committed):

- 8× groups of 4 schools for all 16 schools (frame 0), 4× all-16-schools sheet, 1× native-scale sheet, Laquearius poses 0/5/15 at 8×, Laquearius lean-vs-athletic at 8× and at 2× on arena sand, plus the GPU-rendered 1v1, 3v3, 5v5, Stage 2 contact and defensive contact captures.

Findings:

- All 16 schools show a readable lean → athletic → stocky → heavy progression at 8× and 4×: narrowest torso/hips and longest legs on lean, broader shoulders/torso and shorter, thicker lower body toward heavy. School identity (helmet/head, palette, shield/weapon, stance) stays intact across all four physiques.
- Feet remain planted on a consistent baseline; weapon hand/grip stays aligned with the weapon in all physiques; no detached limbs, broken hands or head/torso gaps were seen; heavy builds do not collide with the weapon hand in the exported frames.
- Laquearius lean vs athletic at poses 5 and 15: the fix is a torso rib-plane shading distinction (lean keeps the darker rear oblique/seam; athletic shows the brighter diagonal rib highlight) with the existing width difference. It is clear at 8×, subtle but detectable at 2× on arena sand, and the pair has the smallest margin in the atlas (83/87 px against the 80 px gate). No geometry, grip, foot or pose-ID changes were observed.
- GPU captures: 1v1, 3v3 and 5v5 compositions are readable at 1440×810 with grounded fighters, mixed school silhouettes, readable health bars and floating damage numbers; Stage 2 Murmillo/Thraex contact framing stays aligned with the documented 280/300 ms contact boundary. No clipping or detachment was observed in the inspected stills.

## Limits and pending items

- Not run: interactive manual keyboard/mouse playthrough of the full game. This review covers deterministic Godot captures, the sustained frame-budget profiler and the exported atlas on the owner's GTX 1080; a human normal-scale playthrough remains optional owner-side.
- Not run locally: Allegro (hosted CI at `53e0b4f` covers it), desktop exports (hosted CI covers them), audio validation (headless CI used Godot's dummy audio driver).
- `a0fa777` itself has no CI run because `53e0b4f..a0fa777` is documentation-only; CI state is carried from `53e0b4f` with identical code.
- The P276 handoff contract test in `tests/editor-agent-integrations.test.cjs` currently asserts that `docs/ARGOS_HANDOFF_P276.md` still contains "GTX 1080 visual review remains pending"; that file was intentionally left untouched here so ChatGPT/owner can fold this review into P276's status wording and tests in the same change.
- Open follow-ups: CI's Combat Proficiency test printed non-fatal ObjectDB/resource cleanup warnings after its PASS marker (pre-existing, non-blocking); Laquearius and Retiarius lean/athletic are the lowest-margin pairs (83/82 px vs the 80 px gate) if a future pass wants more normal-scale contrast.

## Artifact SHA-256 evidence (generated at `a0fa777`)

Atlases:

- `gladiator-atlas-32x40.png` `2e1e08bb7ee183759ddb94c6db1acbea0c83bba59bbe7f63083217d5415a6d9d`
- `gladiator-physique-review-atlas-32x40.png` `2efc1aa540c9a3dc1b9358b1895d0cebc78e869fa9c8c8d2423dd21fe981c6f7`
- `gladiator-impact-review-atlas-32x40.png` `8876b37804f5ac6a8887c6c5543a8df50bb33e20b25dbf4070eedfd5f9dc53d7`
- `gladiator-locomotion-review-atlas-32x40.png` `0d77b67ef94ae0db3480842f85b59ed10d195c313f8f9551d30c74dcc7efbd0a`
- `gladiator-school-attack-review-atlas-32x40.png` `4974eeb88b86dbd5b6beb04232c2ca3c1c4239611e0592cb7b6972ac4594bae3`
- `gladiator-school-defense-review-atlas-32x40.png` `9080838d63b06786fcac1e62ada12d7e87fb4cd4c714ad1670e538d73472d9d0`
- `gladiator-school-head-identity-review-atlas-32x40.png` `ace161dd4cf4a160fe4dc3c6cd90ee26d6be2ea83708e9abf64431532c4dfe8a`
- `gladiator-school-recovery-review-atlas-32x40.png` `fea09c06ac901848153b96482b8ce6564435747ecf71c9aa053201d8099e63e8`
- `gladiator-school-riposte-review-atlas-32x40.png` `5d65df3b38a9a7305eb209e271815291c3acf5b2b0131791880a0388a3ba62ef`
- `gladiator-silhouette-review-atlas-32x40.png` `7560a71b0e136d37cc4d26feb4f2ff88ce0774b9eab361215b429c44a0424b12`
- `gladiator-weapon-attack-review-atlas-32x40.png` `632ca4bd496d2592c7b5deb251706d8a0dcf5a641d0c2a099d052593564a8c63`
- `gladiator-weapon-defense-recovery-review-atlas-32x40.png` `e578f4f5336369f6985d1c00c58aa765f374c644d0e94574a226d5592e76db4d`

Arena captures and contact manifest:

- `arena-combat-review-1v1.png` `cce23424ebb16df832d7f5f47217ed5654aa51b1a928e6c72de3ab4924008f8c`
- `arena-combat-review-3v3.png` `d8051f27052cc9ba7bfbc5e9691125452242d5f873d66e375817ca4c3943f39e`
- `arena-combat-review-5v5.png` `a8dea566e751082e386abef0774533840a711b8be096cdc75958ce5ffd06a0c0`
- `arena-combat-sequence-review-1v1.png` `7f0137f4aeae83516a921178ccf6f1b428d8b893c8fd8bfe392bfbd7c202daee`
- `arena-combat-sequence-review-3v3.png` `ff7d250f5ac60154d9d173bc96da1e984b104b6e408956f4eb053efe0d5cadb1`
- `arena-combat-sequence-review-5v5.png` `979fdf34422b8c2fb10d4894577165dcbc6b4fec5a802bee7488a08ad0aee875`
- `defensive-contact-review-shield_check.png` `fab62ee27e7f688620f24aaa5853126f3bab6f6d25190690852e5d1f372271c8`
- `defensive-contact-review-scissor_catch.png` `df94bf6590598dc1c3c12997e80b2abf47ed115836d2e4318424de6a2b7a1803`
- `defensive-contact-review-net_control.png` `a2e43894dc535cd49ccffaf32e7026e5458d6a099010eaef559cf37f89c485a4`
- `defensive-contact-sequence-review-shield_check.png` `1e177fecefcbfe3147f100ff0fbf629118c0cc47ea64660797e5735adb324153`
- `defensive-contact-sequence-review-scissor_catch.png` `08b56f15c872b584c649b0bc48f3c3dabcae59f195e36bed8000a55242c4ff8d`
- `defensive-contact-sequence-review-net_control.png` `6f172651dd2822c789ef17e0e63d8b315aa5a1f45d07dc88afc7cf887ffc4c92`
- `stage2-contact-review/stage2-contact-review.json` `1447f0539db25db39a7e6806a2f3db5415f52af51d539f88ef4c74482a1d4903`
- `stage2-contact-review/stage2-contact-murmillo-tajo-contact.png` `62875ef34ce226c76f51820ee9a5385714d61a22120d30521244d1e41ba1f30a`
- `stage2-contact-review/stage2-contact-thraex-estocada-contact.png` `7c7ba65e95051434b6f4570f68deb8edd6acab30749ce913f2ac65d060f08df2`

## Verification status and next actions

- P276 GTX 1080 rendered review and frame-budget profile: **completed on `a0fa777`** (code-identical to CI-verified `53e0b4f`), with the limits above stated explicitly.
- Next actions:
  1. ChatGPT/owner: fold this review into `docs/ARGOS_HANDOFF_P276.md` and the P276 roadmap/changelog wording (and update the contract test that currently expects the pending phrase) on the P276 branch; decide the integration/release path. No merge or `main` change was made here.
  2. Owner: optional interactive normal-scale playthrough on the GTX 1080 and decision on P275/P276 branch integration.
  3. Optional art follow-up: widen the Laquearius/Retiarius lean-vs-athletic margin if future passes want stronger normal-scale contrast than the current 83/82 px minimum.
