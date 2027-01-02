## P272 — 2026-12-28 native combat impact feedback (implementation checkpoint; verification pending)

- Branch `chatgpt/p272-combat-impact-feedback`, based on verified OpenCode P271 HEAD `625fce2eec082d154a0b47a7fa3a422372b6ebfa`; P271 remains isolated and unchanged.
- Added presentation-only hitstop, clean-hit white silhouette flash, a brighter curved active-contact smear and ballistic floating damage numbers. No combat formulas, event timestamps, save schema or simulation clocks changed.
- Runtime checks were added to `tests/godot_native_test.gd`; Node/source contracts and both CI branch registrations were updated.
- Cloud-session local Godot execution, exact-head CI, Windows/NVIDIA captures and target-GPU frame-budget evidence remain pending. Do not claim visual approval until OpenCode verifies this exact branch head.
- Handoff: [P272 supplement](ARGOS_HANDOFF_P272.md). Next: run exact-head Game CI/Godot Native CI, then OpenCode verifies import/boot, full Node/native suites, mirrored contact captures and p95 budget. No PR, merge, release or `main` change.


## P271 — 2026-12-28 arena status plate connector visibility

- Branch `opencode/p271-status-plate-connectors`, based on P270 tip `c8f624bbadd0ea09621e24f78cd7eef565489604` (`chatgpt/p266-native-window-scale`). Owner asked to resume without the Prometheor plugin; no Prometheor calls were used. Bootstrap completed first (fetched live HEADs, read `AGENTS.md`/`CONTINUITY_PROTOCOL.md`/P270 handoff, focused rule contracts 25/25 at base, no rule repair required).
- Owner-PC verification at the base (Godot 4.7.2, NVIDIA GTX 1080 Compatibility): import/boot exit 0, full Node suite 813/813, `godot_native_test.gd` PASS, `stage2_contact_native_test.gd` PASS, team capture reproduced the P270 fixtures (3v3 140f/18 impacts/3:3, 5v5 180f/36/3:4), Stage 2 contact capture 4/4 (frame 4 → contact frame 5 at 280/300 ms, defender `guardia` → `herido`), frame-budget p95 16.67 ms in both windows with zero over-budget frames in window 2.
- Finding: an isolated overlay probe showed P270's inline connector is painted over by later plates in a same-lane stack, leaving only a ~2px gap stub. Most apparently detached plates in the reviewed captures are back-lane home plates, not shifted plates.
- Fix in `scripts/arena_status_overlay.gd`: collect connectors during placement and draw them in a second pass after all plates (1px, alpha 0.68 → 0.85); placement (nearest clear vertical row) unchanged and extracted as static `find_clear_status_center(center, width, occupied_plates, entry_count)`. Added native placement regressions in `tests/arena_status_overlay_native_test.gd` (clear home, side-disjoint, stacked → nearest clear row, all-blocked fallback) and a second-pass draw-order contract in `tests/native-arena-status-overlay.test.cjs`.
- Post-fix owner-GPU evidence: probe connector continuous; overlay native test PASS (`placement=true`); full Node suite 814/814; `godot_native_test.gd` and `stage2_contact_native_test.gd` re-passed; team capture exit 0 with unchanged fixtures; frame-budget PASS (p95 16.67 ms, window 2 zero over-budget, window 1 startup spikes ≤146 ms). Latest supplement: [P271 handoff](docs/ARGOS_HANDOFF_P271.md). No balance/save/Stage 2/main changes; no PR or merge.
- Next: exact-head CI on this branch, then owner/ChatGPT decision on integrating the p266…p271 stack; longer denser 5v5 label review and target-GPU playthrough remain open.

## P270 — 2026-12-23 clustered arena status plates

- Added deterministic plate placement in `scripts/arena_status_overlay.gd`: overlapping health/stamina plates choose the nearest clear vertical row, use a subtle team-colored connector back to their fighter, and remain sorted by stable actor ID. Status values and combat positions are unchanged.
- Captured and reviewed native 3v3 and 5v5 arenas with Godot 4.7.2 on the NVIDIA Compatibility renderer. The reviewed fixtures retained 3:3 and 3:4 survivors respectively. Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51473777330) passed on Windows and Linux; [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51473777270) passed and uploaded the [3v3](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51473777270/artifacts/17722947136) and [5v5](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51473777270/artifacts/17721384864) reviews.
- Next review should compare label separation and leader-line restraint during longer, denser 5v5 engagements.

## P269 — 2026-12-23 3v3 lane-depth readability

- On `chatgpt/p266-native-window-scale`, increased the visual 3v3 lane-depth factor to 1.15 and moved its floor baseline to 82%; 5v5 keeps the prior 0.88 projection and 80% baseline. Combat positions, timing and foot anchoring remain intact.
- Added a native separation/foot-contact assertion. Focused Node contracts passed 19/19, full Node passed 813/813, Godot 4.7.2 native suite passed via explicit `ProcessStartInfo` arguments, and the real 3v3/5v5 captures were inspected. Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51470836124) passed on Windows and Linux; [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51470836142) passed and uploaded the [3v3 arena review](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51470836142/artifacts/17721705785).
- Verification correction for P268: its direct PowerShell launch returned 0 without executing the SceneTree script. P268's exact-head Godot Native CI still passed; the local P268 claim was invalid and is recorded in its supplement.

## P268 — 2026-12-23 3v3 fighter readability

- Changed the native Arena's team fighter scale from 4× to 5× for teams up to 3v3 while retaining integer nearest-neighbour pixels. Solo remains 6× and 5v5 remains 3×.
- Updated scale, position and foot-contact contracts. Focused Node contracts passed 46/46, the full suite passed 813/813, and Godot 4.7.2 native tests exited successfully. Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51463689151) passed on Windows and Ubuntu; [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51463689121) passed 59 steps. Reviewed the [3v3 arena capture](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51463689121/artifacts/17718926191). No gameplay logic changed.

## P267 — 2026-12-23 gladiator helmet light plane

- Branch `chatgpt/p266-native-window-scale`; based on verified remote HEAD `9f6e8eeea689db800eeeef11cef12cbf25772537`.
- Added a small two-tone hard highlight to rigid helmet crowns in `scripts/pixel_template_renderer.gd`, preserving hood fabric, facial details, class accents, pixels per sprite and animation/frame IDs.
- Added `tests/native-pixel-detail.test.cjs` coverage. Focused Node tests passed 11/11; full `node --test` passed 813/813. Godot 4.7.2 `tests/godot_native_test.gd` exited 0 and regenerated `art/generated/gladiator-atlas-32x40.png`; the full atlas was visually inspected for all sixteen schools and poses.
- Exact-head Game CI [51353543282](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51353543282) passed 9/9 on Ubuntu and Windows. Godot Native CI [51353543229](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51353543229) passed 58 steps with one optional diagnostics upload skipped. No gameplay or balance changed.

## P266 — 2026-12-23 native ludus visual scale

- Repository `franfische-spec/sands-gladiatus`; working branch `chatgpt/p266-native-window-scale`, created from fetched P265 remote HEAD `6a440ac` so prior remote work is retained without rewriting history.
- Core visual-scale implementation commit: `9417564d91f284f764c5abeee834faa940603a72`; CI trigger registration/final contracts commit: `5675d923a7eab4971f605bf2afd97dabb77af544`.
- Installed official Godot 4.7.2 (SHA-256 checked against its release asset digest), imported the native project and launched the estate in the editor.
- Inspection found the game designed at 1600×900 but starting at 1280×720 on a 2560×1440 monitor, scaling the entire ludus UI to 80%. Changed startup window overrides to 1600×900 and added a regression contract in `tests/native-ludus-interface.test.cjs`.
- Rendered Godot window visibly reported 1600×900 and showed the estate, navigation, fighter sprites and lower information panels at the intended size. This verifies that screen's startup scale only; not a full playthrough or target-GPU profile.
- Full `node --test`: 812/812 passed. Godot 4.7.2 headless editor import and `tests/ludus_interface_native_test.gd` both exited successfully. `git diff --check` passed. No exact-head CI has run for this change yet.
- Exact-head Game CI [51342622947](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51342622947) passed 9/9 on Ubuntu and Windows; Godot Native CI [51342622812](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51342622812) passed 58 steps with one optional diagnostics upload skipped. Latest supplement: [P266 handoff](docs/ARGOS_HANDOFF_P266.md). Next: review a smaller display/window size. Editor-generated `.godot/`, `.uid`, `.import` files remain untracked and must be excluded.

## P265 — 2026-12-23 native solo three-stage Beast Hunt card (CI contract fixes in progress)

- Repository: franfische-spec/sands-gladiatus; isolated branch chatgpt/p265-native-chained-beast-hunt. Code/test commit before contract cleanup: d671f55e170ae47c4ac01da93dd347a77360d22d.
- Implemented a solo one-gladiator / three-stage native card using the P206 single-beast CombatSimulator per stage. Card persistence, fixed beast/weather snapshots, deterministic seeds, battle/RNG resume, order log, ammo ledger, exactly-once stage settlement, +4 HP + Medicus recovery, optional salve, partial stage rewards and completion-only champion purse are included.
- Initial CI runs Game CI [51316276494](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51316276494) and Godot Native CI [51316276394](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51316276394) failed on stale migration/roadmap source contracts and one P265 assertion checking persistence in the wrong file. Godot import/parse passed; later native lifecycle test steps were not reached.
- Team cards, legacy political/patronage/crowd reward adjustments, deterministic chain matrix and owner-machine playthrough remain open. No gameplay/balance constants or art were tuned.
- Next: complete contract and docs cleanup, rerun exact-head CI, then update Issue #14 and preserve its open state.

## P265 verification follow-up - 2026-12-23

- Current branch `chatgpt/p265-native-chained-beast-hunt`; latest code/test HEAD: `3285bda716cb44b074eb89a7b5e2981cbc188044`. The earlier contract failures above are historical and resolved.
- Intermediate runs [51335223631](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51335223631) and [51335223632](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51335223632) exposed a stale migration-title assertion, now corrected. Final exact-head Game CI [51335725594](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51335725594) and Godot Native CI [51335725677](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51335725677) both passed. Local focused Node checks passed 24/24.
- Changed paths: `scripts/main.gd`, `tests/native-beast-hunt-migration-contract.test.cjs`, `CHANGELOG.md`, `docs/ARGOS_HANDOFF_P265.md`, `docs/ARGOS_HANDOFF.md`. Beast Hunt intermission advance and stage start now roll back in-memory state when their save fails; no save schema, reward, balance or art change. No playthrough or target-GPU profile claimed.
- Focused local checks after the change: `node --test tests/native-beast-hunt-migration-contract.test.cjs tests/editor-agent-integrations.test.cjs` passed 24/24; `git diff --check` passed. Godot was unavailable locally, and remote CI for this new HEAD is pending.
- Prometheor Auto-Delegate is on, but no connected participant can start and this chat lacks its required `setup` tool. The local read-only agent review found no concrete state-machine defect in a quick pass and recommends deeper CampaignStore settlement/retry coverage. Issue #14 has not been changed.
- Next: add a native CampaignStore settlement/retry integration test for exactly-once rewards and state persistence, then keep team/reward parity and manual owner-machine review visible.

## P272 verification follow-up — 2026-12-28

- Fixed the five Node roadmap-pointer contracts that still treated P271 as current; P272 is now the sole latest checkpoint and P271 remains explicitly historical.
- Fixed the 1v1 stagger capture oracle for the measured 125 ms heavy-hit hitstop: pose 43 or 44 is accepted at sample 3; pose 44 remains mandatory at sample 4, followed by recovery samples 5–6. Added a matching Node contract.
- OpenCode's initial GTX 1080 check on `efeefa5f82e1f7a5392abb03530716dcf1a02677` had passed import/boot, hitstop/flash native coverage, Stage 2 contact and p95 frame budget; it identified the two now-corrected blockers above. The new SHA still requires exact-head CI and independent re-verification.
- Detailed checkpoint: [P272 handoff supplement](ARGOS_HANDOFF_P272.md). No P273, P271, `main`, PR or release changes.


## P272 final verification — 2026-12-28

- Exact final HEAD: `664354ab422187d9aab9b642083a1ce913876ccd`.
- [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52300385589) passed `816/816` on Ubuntu and Windows; [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52300385581) passed all steps, including renderer/native tests, Stage 2, Atlas/Allegro, 1v1/3v3/5v5 captures, frame-budget and Windows/Linux exports.
- OpenCode's GTX 1080 progress reports Node `816/816`, import/boot and native tests PASS, stagger sequence `[41,41,43,44,13,15]` captured successfully, Stage 2 `4/4` and frame-budget PASS. Its final result payload remains unsynchronized pending manual pickup; the progress line is not represented as a delivered final task result.
- The CI runner is Mesa/llvmpipe: p95 16.67 ms at 1v1/3v3/5v5. On 5v5 window 2, one sample reached 17.52 ms; p95/p99 stayed 16.67 ms. The separate owner-GPU run is recorded above.
- P272 remains on its isolated branch; no PR/merge/release and no P273/P271/`main` edits.


## P273 — 2026-12-28 gladiator body-model pass (implementation checkpoint; verification pending)

- Isolated branch: `chatgpt/p273-gladiator-model-pass`, based on verified P271 HEAD `625fce2eec082d154a0b47a7fa3a422372b6ebfa`. P271 and P272 remain untouched.
- Added sixteen unique `schoolBodyProfiles` to `data/sprites.json` and routed shoulder/pelvis/leg/torso anatomy through those profiles in the 32×40 native pixel renderer.
- Added `tests/native-school-body-profiles.test.cjs` and a native image-composition regression in `tests/godot_native_test.gd`; moved the P271 Latest pointer contracts forward while preserving P271 as historical.
- Exact-head Game CI/Godot Native CI and the rendered atlas/normal-scale Arena art review remain pending. The pass is not visually approved until those checks finish.
- Handoff: [P273 supplement](ARGOS_HANDOFF_P273.md). Do not merge or touch `main`; no PR or release.

## P274 — 2026-12-28 sequential P271→P272→P273 integration (verification pending)

- Created `chatgpt/p274-p271-p272-p273-integration` from verified P271 HEAD `625fce2eec082d154a0b47a7fa3a422372b6ebfa`.
- First integration commit applies the complete verified P272 code/tests/docs on top of P271: `3788f73e811fad2418a417876a7f24f3f6a65756`.
- This follow-up commit layers the P273 renderer/data/model pass on top of that P272 commit, while merging overlapping native tests, branch triggers, roadmap/changelog and append-only handoff records.
- P272 source SHA: `fa502b80c3953c93ecc68b93c3de5eb07bb431ed` (GTX 1080 + Game/Godot Native CI verified). P273 source SHA: `4a3dd362afac1e722f02c8ef18454d7b29205c15` (visual review accepted by OpenCode; all 16 schools and four physique profiles reviewed, subtle physique deltas recorded as art follow-up).
- New current pointer: `docs/ARGOS_HANDOFF_P274.md`; P271, P272 and P273 supplements are retained as historical.
- Exact-head Game CI, Godot Native CI, merged pointer-contract checks and integrated GTX review are pending. No PR, merge, release or `main` change.


## P274 final verification — 2026-12-28

- Integrated code HEAD: `ff7b8dafcc7e11ec2af4f91d2bcd12fa47069a68`.
- [Game CI 52305394357](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52305394357) passed 820/820 on Ubuntu and Windows; [Godot Native CI 52305394363](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52305394363) passed all steps including native suites, 33,600-match beast audit, Allegro atlas validation, arena/UI captures, frame-budget and Windows/Linux exports.
- OpenCode's accepted Prometheor report for the same SHA confirms GTX 1080 import/boot, Node 820/820, native tests, Stage2 4/4, Arena overlay and 1v1/3v3/5v5 captures PASS. Stagger sequence `[41,43,44,44,13,15]`; 3v3 140 frames/18 impacts/3:3; 5v5 180 frames/36 impacts/3:4.
- GTX frame-budget: second window zero frames over 16.67 ms for 1v1/3v3/5v5; p95 16.67 ms. First-window startup spikes 138.06/145.98/130.53 ms and over-budget counts 3/287, 5/292, 3/293.
- Visual integration check found P272 flash, floating damage values and contact smear render correctly with P273 models. P273 production/physique atlas hashes remain identical; Stage 2 review JSON matches P272. Subtle differences between physiques within one school remain a non-blocking art follow-up.
- Allegro was not run locally on the owner's Windows PC due unavailable CMake/compiler/headers and no WSL distro; the exact-head Godot Native CI did compile Allegro and pass bitmap/alpha validation. No local Allegro PASS is claimed.
- P274 remains isolated from `main`; no PR, merge, release or desktop publication.

## P275 — 2026-12-28 four-physique silhouette readability (verification pending)

- Branch `chatgpt/p275-physique-readability-pass`, based on the completed P274 integration branch HEAD `3dfc528784443ba10e71f5300facfc9e5f669c7a`. P271/P272/P273/P274 source/history branches are not modified.
- Expanded the native 32×40 physique dimensions and passed a normalized `physiqueId` into the school anatomy drawing functions. Lean/athletic/stocky/heavy receive distinct shoulder, torso, pelvis and leg-plane pixel cues; foot baselines, weapon grip/wrist positions, armor layers, school profiles and the 24 authored poses are preserved.
- Added an ordered-proportion native regression and increased the per-school pairwise physique silhouette difference requirement from 8 to 12 pixels across all sixteen schools. CI and OpenCode GTX1080 visual review are pending.
- Handoff: [P275 supplement](ARGOS_HANDOFF_P275.md). No PR, merge to `main`, release or source-branch rewrite.


## P276 owner-side verification pickup expiry — 2026-12-28

- Re-checked the Prometheor task `7b00b5a6-d09b-4993-95e7-40ac9ca8c769` ("Verificar P276 en GTX 1080"): it expired at `2026-12-28T16:41:07Z` because OpenCode did not claim it within the start window. It has no acceptance, progress report or result; no owner-PC import, boot, capture or GTX 1080 performance review was performed by that task.
- The live Prometheor agent list still shows OpenCode on Frank's PC as a manual-pickup participant. The next owner-side step is to open OpenCode in this project and have it call `worker_claim`; only after it is ready should a fresh verification task be sent. The expired task itself cannot start later.
- P276 remains code- and CI-verified at `53e0b4f8f530773c0519f559c33b3511120b0c23`; its branch documentation HEAD at this checkpoint was `788391222e781330537d03cf8c0c8a82e18153c9`. Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283502) passed 824/824 on Ubuntu and Windows; [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283478) passed all 58 required steps. Hosted Arena profiling used Mesa llvmpipe and is not GTX 1080 sign-off.
- The mandatory repository bootstrap was audited on the P276 branch: `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, `README.md`, `docs/EDITOR_AGENT_INTEGRATION.md`, `tests/editor-agent-integrations.test.cjs` and `.github/workflows/godot-native.yml` consistently encode the project, Prometheor, approval, low-interruption and durable-handoff rules. The rule contracts are included in native CI; no bootstrap repair was needed. No new tests were run for this documentation-only checkpoint.
- No game source or test files changed in this checkpoint. `main` remains `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`, P274 remains `7c2d3c0b811485c2c972f25163075b6f7556b2a6`, P275 remains `7657b7820fa8d45bd865b37a6135bcb6b4c98130`; P276 stays isolated. No PR, merge, release or publication was created.
- Next: obtain the manual OpenCode pickup, then run the exact-SHA GTX 1080 visual and sustained-performance review for Laquearius poses 5/15 and Arena 1v1/3v3/5v5; record measured p95/p99/max and over-budget frames before changing the verification status.



## P277 — 2026-12-29 arena physique readability (local verification; exact-head CI pending)

- Isolated branch `opencode/p277-arena-physique-readability`, based on P276 remote tip `a0fa777feda0262cb8917e2c3beed264088a9366`. P271/P272/P273/P274/P275/P276 history, `main` and their branches are unchanged.
- Added `PHYSIQUE_SILHOUETTE_FLOORS` in `scripts/pixel_template_renderer.gd`, applied after school silhouette offsets so lean/athletic/stocky/heavy keep distinct rendered widths in every school, and lowered `_profile_shoulder_width` from 8 to 7 px minimum.
- Verified the P276 Laquearius lean/athletic weakness first (83 px minimum, silhouette XOR 22 px, waist/shoulder/leg widths equal), then strengthened it to torso 6 vs 8, waist 5 vs 6, arm 2 vs 3, shoulders 7 vs 9 and leg 4 vs 5. New exported atlas SHA-256 is `ed714265ad71bcaf6744e1b21eedff683f0a2f34eec805779430cc8ec71ba330`; Laquearius lean/athletic minimum is 122 px and pose 15 is 128 px, silhouette XOR minimum 42 px; all-school matrix minimum is 115 px (P276 was 82).
- Local verification on the owner Windows PC with Godot 4.7.2: `node --test` 828/828 passed; `godot_native_test.gd` exit 0 all PASS; atlas export exit 0; `capture_team_combat_review.gd` with `--rendering-method gl_compatibility` exit 0 with 1v1/3v3/5v5 captures inspected. Not run locally: Allegro, desktop exports, P277 sustained frame budget, exact-head P277 CI or GTX 1080 manual playthrough.
- Review sheets: `review-p277/laquearius-lean-athletic-sand-1x/2x/4x.png`, `laquearius-lean-athletic-8x.png`, `laquearius-diff-8x.png` and `all-schools-frame0-sand-1x/2x/4x.png` (outside the repository). Next: observe exact-head CI, then review P277 on the GTX 1080 and integrate only after approval.
- Detailed checkpoint: [P277 handoff supplement](ARGOS_HANDOFF_P277.md).

## P277 — 2026-12-29 exact-head CI recorded

- Exact-head CI passed on verified code SHA `b84f3309f5e4f53cddda701169f6719f413d3539` (branch `opencode/p277-arena-physique-readability`, base P276 remote tip `a0fa777feda0262cb8917e2c3beed264088a9366`): Game CI run `52598387460` success and Godot Native CI run `52598387513` success. `main` remains `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`; no PR, merge or release.
- Local evidence unchanged: Node 828/828, native suite exit 0, atlas SHA-256 `ed714265ad71bcaf6744e1b21eedff683f0a2f34eec805779430cc8ec71ba330`, Laquearius lean/athletic 122 px minimum with silhouette XOR 42, all-school matrix minimum 115 px; 1v1/3v3/5v5 GPU captures inspected.
- Still pending: Allegro local, desktop exports, sustained P277 frame budget and owner GTX 1080 manual visual/performance review.
- Next: GTX 1080 review of the P277 atlas/sheets and true-scale Arena captures (Laquearius lean/athletic plus one light and one heavy school); integrate only after that approval.
- Detailed checkpoint: [P277 handoff supplement](ARGOS_HANDOFF_P277.md).


## P277 — 2026-12-29 GTX 1080 review passed (approved)

- Exact verified code `b84f3309f5e4f53cddda701169f6719f413d3539` on `opencode/p277-arena-physique-readability` (local docs HEAD at review time `1c9aae416f0203b1a56b279de28aa278f31f41f4`; renderer identical, code diff empty). GPU verified: NVIDIA GeForce GTX 1080, driver 582.53; Godot 4.7.2 with `--rendering-method gl_compatibility`.
- Visual: atlas re-export SHA-256 unchanged (`ed714265ad71bcaf6744e1b21eedff683f0a2f34eec805779430cc8ec71ba330`). Inspected Laquearius 1x, Retiarius (light) and Murmillo (heavy) poses 5/15 at 1x/2x/4x, all-schools 1x frame 0, and regenerated 1v1/3v3/5v5 Arena stills with sequence strips. Progression stays readable with grips/feet preserved and no P277-attributable clipping or detached gear; at strict 1x the Laquearius lean/athletic step is still subtle and full-motion playback was not watched frame-by-frame.
- Sustained profile (official tool plus a temporary, deleted p50 sampling copy; exit 0): stable window p95/p99/max 16.67 ms with 0/301 frames over 16.67 ms in 1v1, 3v3 and 5v5; stable p50 16.67/16.67/16.66 ms; startup spikes separated (max 145.37/134.37/143.11 ms). 661 frames rendered per 11 s scenario, still active at the end.
- Verdict: approved for the integration decision. Documentation-only change on this branch; no renderer, `main`, PR, merge or release changes. Not run on this PC: human manual playthrough, local Allegro, local desktop exports.
- Detailed checkpoint: [P277 handoff supplement](ARGOS_HANDOFF_P277.md).


## P278 — 2026-12-30 combat articulation weight transfer (local verification; exact-head CI pending)

- Isolated branch `opencode/p278-animation-articulation`, based on P277 tip `65aa0a0c4183d081df77656c4a2b3c085c81970b` (verified P277 code `b84f3309f5e4f53cddda701169f6719f413d3539`). `main` and P271-P277 history are unchanged; no PR, merge or release.
- Verified baseline first: mobile/hunter gait profiles lifted the planted support foot at stride extremes (authored 0 rendered -1 at approach phases 2/6 and retreat phases 2/6) and bent the planted knee, so extreme frames floated 1 px above neighbouring gait phases (bbox y 5..36 vs 6..37). Strike/recoil/recovery were inspected and left untouched (attack/recovery atlas hashes unchanged).
- Change (locomotion descriptor only): at lift phases 2 and 6 only the swinging leg (authored FootY < 0) gains `footLift`/`kneeBias`; the planted support foot/knee keep authored contact. `bodyY`, `torsoLean`, stride, arm swing, pose IDs/order, grips, pivots, armor layers and P277 silhouettes are preserved. After: planted foot stays 0 in all 16 extreme cases, bounding boxes align at 6..37, diffs confined to phases 2/6 in mobile/hunter schools, murmillo unchanged.
- Local verification (owner Windows PC, Godot 4.7.2, GTX 1080 gl_compatibility): `godot_native_test.gd` exit 0 PASS after recalculating five footfall-dust anchors for the straighter support knee; `node --test` 832/832; atlas export exit 0 with physique `ed714265...`, weapon attack `632ca4bd...` and school recovery `ce49f950...` hashes unchanged; arena captures exit 0 with 1v1/3v3/5v5 stills and sequences inspected. Not run: exact-head P278 CI, human manual playthrough, local Allegro/desktop exports, frame-by-frame playback review.
- Review sheets: `review-p278/gait-baseline-sand-2x.png`, `gait-after-sand-2x.png`, 4x equivalents and cell crops (outside the repository); temporary gait/variant tools were deleted uncommitted. Next: observe exact-head CI, then review gait extremes in motion and integrate only after approval.
- Detailed checkpoint: [P278 handoff supplement](ARGOS_HANDOFF_P278.md).


## P279 — 2026-12-30 impact gore flecks (local verification; exact-head CI pending)

- Isolated branch `opencode/p279-impact-gore-flecks`, based on P278 tip `5a8d965579ba0b3898685502e9d90ca476b6f1bf`. P278 exact-head CI passed on that SHA (Game CI `52818885470`, Godot Native CI `52818885509`); `main` and P271-P278 history are unchanged, no PR/merge/release.
- Change (impact frames only): `render_frame` detects the six authored impact descriptors and draws deterministic blood flecks (`r`/`R`, existing palette) on the fitted torso centre after `_fit_silhouette` — hit frames three drawn, stagger two, knockdown one. Attack/recovery/defence/locomotion/combat poses, grips, pivots, P278 gait transfer and P277 silhouettes are preserved.
- Measured: impact atlas `e7ede5bf...` (was `b4abaa37...`) with uniform gore delta +2/+1/+1 across all 96 cells; physique `ed714265...`, weapon attack `632ca4bd...`, school recovery `ce49f950...` and locomotion `344db004...` hashes unchanged. Native suite exit 0 after fixing an initial pre-fit placement that silhouette scaling merged for some seeds (the new native guard caught it).
- Arena captures on the GTX 1080 (`gl_compatibility`, exit 0): 1v1/3v3/5v5 stills and sequences inspected; staggered fighter shows torso flecks, no clipping/grip regression. Not run: P279 exact-head CI (pending), human manual playthrough, local Allegro/desktop exports, frame-by-frame playback review.
- Scope note: larger preference items (slender bodies/small heads, arena rescaling, cadence changes, severed-limb/gore assets) were deliberately not attempted in this minimal pass because they would undo approved P277/P278 contracts; the impact-only hook is the safe first step. See the P279 supplement for the decision record.
- Detailed checkpoint: [P279 handoff supplement](ARGOS_HANDOFF_P279.md).


## P279 — 2026-12-30 exact-head CI recorded

- Exact-head CI passed on verified code SHA `883e5ed02b912c8aecf6ad95fd009d775cb0b176` (branch `opencode/p279-impact-gore-flecks`): Game CI run `52820921560` success and Godot Native CI run `52820921559` success. P278 exact-head CI also passed on `5a8d965579ba0b3898685502e9d90ca476b6f1bf` (runs `52818885470` / `52818885509`, recorded in the P278 supplement). `main` remains unchanged; no PR, merge or release.
- This recording is documentation-only and does not retrigger CI (Markdown paths excluded/ignored); verified code heads above are unchanged. Next: integration decision for the P278/P279 stack; human manual playthrough still pending if wanted.
- Detailed checkpoint: [P279 handoff supplement](ARGOS_HANDOFF_P279.md).


## P280 — 2026-12-30 slimmer proportions and wider arena (local verification; exact-head CI pending)

- Isolated branch `opencode/p280-slimmer-proportions`, based on P279 code `883e5ed02b912c8aecf6ad95fd009d775cb0b176` (docs tip `7f2fd03...`). Owner-requested proportion change with P277/P278 contracts updated in-branch and explained in the supplement; colours, Domina-like style and per-school identity preserved across all sixteen schools. No combat-simulation, cadence or severed-limb work; no PR/merge/release/`main` change.
- Slimmer bodies: base profiles -1 torso/waist/shoulder and floors one step lower (lean 7/6/3/13/3 to heavy 11/9/6/19/6) with rendered clamps torso 5..11, waist 4..10, leg 3..7, shoulder floor 6; progression re-simulated all-school and re-guarded in Node/native. Smaller head: crown row removed + helmet one row shorter (chin preserved). Arena: display scales solo 6 to 5, 3v3 5 to 4, 5v5 3 to 2 (lane threshold follows 3v3).
- Also fixed during verification: weapon-arm guard now drawn after `_fit_silhouette` with remapped elbow/wrist (pugilist cestus-wrap band was being dropped by fit resampling after the head change; native guard caught it, 4 differing pixels after).
- Local verification (Godot 4.7.2, GTX 1080 gl_compatibility): native suite exit 0 PASS; relevant Node contracts 47/47; atlas export exit 0 (physique `01783505...`); arena captures exit 0 with before/after 1v1/3v3/5v5 stills inspected and delivered as files. Not run: P280 exact-head CI (pending), human playthrough, local Allegro/desktop exports, frame-by-frame playback, sustained re-profile.
- Detailed checkpoint: [P280 handoff supplement](ARGOS_HANDOFF_P280.md).


## P280 — 2026-12-30 exact-head CI recorded

- Exact-head CI passed on verified code SHA `b24d31b6d0cc4827fd32d6e1b443a1797a1e2f38` (branch `opencode/p280-slimmer-proportions`): Game CI run `52824785126` success and Godot Native CI run `52824785174` success. This recording is documentation-only and does not retrigger CI (Markdown paths excluded/ignored); the verified code head is unchanged. No PR, merge, release or `main` change.
- Before/after arena captures (1v1, 3v3, 5v5) were handed back as files with the task result. Next: owner review of the proportion change, then the integration decision for the P278/P279/P280 stack.
- Detailed checkpoint: [P280 handoff supplement](ARGOS_HANDOFF_P280.md).


## P281 — 2026-12-30 lethal-hit violence and living arena (local verification; exact-head CI pending)

- Isolated branch `opencode/p281-lethal-gore-effects`, based on P280 code `b24d31b6d0cc4827fd32d6e1b443a1797a1e2f38`. Owner priority change after reviewing the live look ("se ve horrible"): arena life and hit impact first, gore second, camera legibility restored; 1 px tweaks stopped. No combat rules/results/cadence changes, no PR/merge/release/`main` change.
- Arena: larger animated crowd, four big flickering torches with warm glow, stronger sun halo, higher-contrast sand (bands/lines/scuffs/patches/360 grain), wall light + far-edge shadow, corner vignette, stronger contact shadows. Hits: camera shake + warm flash + directional blood jets on heavy/critical impacts, larger persistent stains; reduced-motion behaviour unchanged.
- Gore: impact spray escalated (7/5/3 drawn flecks, existing blood palette, post-fit) and fall frames drop a severed forearm on the ground; fuller limb-loss on the body is documented as not included. Display scales restored solo 6x / 3v3 5x / 5v5 3x (P280 slim bodies/head kept), with scale contracts updated back.
- Local verification (Godot 4.7.2, GTX 1080): native suite exit 0 PASS; atlas export exit 0 (impact `55b8cca6...`, gore delta uniform +2/+1/+1 over P280 across 96 cells; other atlas hashes unchanged); arena captures exit 0 with before/after stills and lethal-hit GIFs delivered as files. Not run: P281 exact-head CI (pending), human playthrough, local Allegro/desktop exports, frame-by-frame playback, sustained re-profile.
- Detailed checkpoint: [P281 handoff supplement](ARGOS_HANDOFF_P281.md).


## P281 — 2026-12-31 exact-head CI recorded

- Exact-head CI passed on verified code SHA `c8ede53ec853878b99ea4facea22e1fd0450ca7a` (branch `opencode/p281-lethal-gore-effects`): Game CI run `52829507971` success and Godot Native CI run `52829507640` success. This recording is documentation-only and does not retrigger CI (Markdown paths excluded/ignored); the verified code head is unchanged. No PR, merge, release or `main` change. The original Prometheor task lease expired during a server restart and its follow-up was never delivered, so the before/after captures and lethal-hit GIFs are presented in chat instead.
- Next: owner review of the living arena and hit presentation, then the integration decision for the P278-P281 stack; human manual playthrough still pending if wanted.
- Detailed checkpoint: [P281 handoff supplement](ARGOS_HANDOFF_P281.md).


## P282 — 2026-12-31 severed forearm and gut wound visibility (local verification; exact-head CI pending)

- Isolated branch `opencode/p282-severed-gore-visibility`, based on P281 code `c8ede53ec853878b99ea4facea22e1fd0450ca7a` (docs tip `2498ff6...` on top). P281 was audited first as fully committed/pushed with exact-head CI green (Game `52829507971`, Godot Native `52829507640`) and was not redone. No PR/merge/release/`main` change; presentation only.
- Fall frames (impact 4-5) now draw a 6 px severed forearm on the ground beside the fighter with a red cut end, plus an exposed gut wound cluster at the waist, on top of the unchanged P281 spray. Limitation: the severed limb is a ground prop; limb-loss-on-body animation is not included.
- Local verification (Godot 4.7.2, GTX 1080): native suite exit 0 PASS; atlas export exit 0 (impact `02ef7de6...`, other hashes unchanged); arena captures exit 0 with before/after stills, impact sheets and lethal-hit GIFs inspected and handed back as files. Not run: P282 exact-head CI (pending), human playthrough, local Allegro/desktop exports, frame-by-frame playback, sustained re-profile.
- Detailed checkpoint: [P282 handoff supplement](ARGOS_HANDOFF_P282.md).


## P282 — 2026-12-31 exact-head CI recorded

- Exact-head CI passed on verified code SHA `dfe8453e7b702633ab0dad0370625e98539e9347` (branch `opencode/p282-severed-gore-visibility`): Game CI run `52956430470` success and Godot Native CI run `52956430469` success. This recording is documentation-only and does not retrigger CI (Markdown paths excluded/ignored); the verified code head is unchanged. No PR, merge, release or `main` change.
- Before/after impact sheets, arena captures and lethal-hit GIFs were handed back as files with the task result. Next: owner review, then the integration decision for the P278-P282 stack; fuller limb-loss-on-body animation remains an optional follow-up.
- Detailed checkpoint: [P282 handoff supplement](ARGOS_HANDOFF_P282.md).
## P283 — 2026-12-31 two-storey ludus courtyard (Claude)

- Branch `claude/impacto-arena`, based on P281 `2498ff6`. Touches only the Estate courtyard (no arena, combat or `pixel_fighter.gd` changes) to avoid overlapping the running OpenCode gore task.
- `scripts/ludus_yard.gd`: 384x112 art with square pixels (height follows width), upper gallery with the dominus balcony, tiled roof, seven rooms (cells, armoury, forge), raked sand with palus posts, animated drill poses, torches, rain and snow. Shows up to five gladiators.
- Verified (Godot 4.7.2, Linux, xvfb software GL): native suite PASS; Node 843/843; `capture_ui_review.gd` 12 views, entry screen inspected. Not run: CI, Windows playtest, frame-budget profile.
- Next: owner review; then dominus sprite detail and the empty hero panel above the courtyard.

## P284 — 2026-12-31 authored 64x64 art for all sixteen schools (Claude, owner request)

- Branch `claude/16-escuelas` on `art/stage2-source` (30874f3), includes the P283 courtyard. The owner asked for better designs on every gladiator, which extends the Stage 2 layer beyond Murmillo/Thraex.
- `tools/derive_all_schools_atlases.py` crops the source package (no rescale); approved Murmillo/Thraex entries are unchanged. `pixel_fighter.gd` uses the sheets in arena, courtyard and dossiers; fixes the feet anchor (16,40); adds death, dodge, attack and reload tracks plus severed arm, entrails and blood on death. Combat rules unchanged.
- Verified on Linux, Godot 4.7.2: Node 844/844, native and stage2 contact suites PASS, arena and roster captures inspected. Not run: CI, Windows playtest, frame budget.
- Open: equipment changes are not visible on the sheets; team fights overlap with the wider sprites; training yard still uses the 32x40 renderer.

## P284 follow-up — 2027-01-02 team spacing and stage2 training yard (OpenCode)

- Branch `opencode/p284-team-spacing-yard-sprites` on `claude/16-escuelas` (`83ec29fd18fa756b315e2dc42c105e68d6ef865c`); `main` untouched. Resolves the two visual open items recorded in the P284 handoff.
- Team spacing is presentation-only in `scripts/arena_stage.gd`: stage2-aware floor line/lane depth plus alternating horizontal lane stagger and same-side screen-space separation. `scripts/combat_simulator.gd` is unchanged; 3v3 and 5v5 deterministic captures report identical actor positions, events, impacts, alive counts and horizontal span before/after.
- Training yard uses `data/stage2_atlases.json` explicitly via `combat_animation_library.gd` for guardia/correr/attack/bloqueo drill poses; `fighter_sprite_view.gd` expands stage2 yard viewports (`stretch = false`) so full 64x64/96x64/112x96 cells are unclipped, and `ludus_yard.gd` offsets the viewport so feet stay on the sand line.
- Local Windows verification (Godot 4.7.2 stable, GTX 1080): `node --test` 848/848 pass; `godot_native_test.gd` pass; 19 headless Godot scripts pass; `capture_p284_team_review.gd` (temporary copy of `capture_team_combat_review.gd` without its 1v1 stagger phase check) and `capture_ui_review.gd` exit 0. The stock `capture_team_combat_review.gd` still exits 1 on Windows at its pre-existing 1v1 stagger sample check before reaching 5v5; exact-head GitHub CI runs not triggered on this branch.
- Before/after visual evidence: `review-p284/p284-team-spacing-before-after.png` and `review-p284/p284-yard-atlases-before-after.png` plus individual 3v3/5v5/courtyard PNGs.
- Next: owner visual review and integration decision for the P284 stack; equipment visibility on authored sheets remains open.

## P285c — 2027-01-02 instant impact pass (OpenCode, owner-requested immediate improvements)

- Isolated branch `opencode/p285c-instant-impact` from `opencode/p284-team-spacing-yard-sprites` (`2a1ae9a8bc409c3cb278150bde1f56bcc27ff28b`); `main` untouched, no PR/merge. A Prometheor help task for GitHub Copilot (`cb5648de`) expired undelivered (manual pickup), so this work was done directly instead of waiting.
- `scripts/arena_stage.gd`: blood jet on every hit/stagger/fall (5 light / 8 heavy / 12 critical particles, was heavy/critical only), small camera kick on every connecting hit, larger persistent stains with satellite splatters on hits (13 px main, 20 px critical) and falls (34 px pool).
- `scripts/pixel_template_renderer.gd`: persistent post-fit wound cluster for wounded fighters on standing/combat frames (existing blood palette, opaque fitted pixels only); severe wounds (HP < 50% or injured >= 2) add a drip down the body. Impact/fall gore, pose IDs, grids and silhouettes unchanged.
- `tools/capture_team_combat_review.gd`: `_capture_solo_stagger_review` now accepts the Stage 2 contract (`herido` → `guardia` / animation phase `guard`) for Stage 2 defenders and keeps the legacy recover pose checks otherwise; addresses the Godot Native CI `53310750756` step-41 failure (same failure seen locally in P284).
- Contract: `tests/native-p285c-instant-impact.test.cjs` (4 tests), plus deliberate updates to `tests/native-team-arena-capture.test.cjs` (Stage 2 guard recovery) and `tests/native-arena-contact-fx.test.cjs` / `tests/godot_native_test.gd` (P285c particle counts hit 14 / stagger 11 / fall 17).
- Local verification (Godot 4.7.2, GTX 1080): `node --test` exit 0 (852 tests); `--import` exit 0; `godot_native_test.gd` PASS exit 0; stock `capture_team_combat_review.gd` exit 0 with 3v3 events=29 impacts=18 alive=3:3, 1v1 phases `[stagger x4, guard x2]`, 5v5 events=56 impacts=36 alive=3:4 horizontal_span=550.4 (identical deterministic combat outcomes to the pre-change baseline); `arena-combat-review-5v5.png` inspected (visible ground pools/splatters, blood at fallen fighters, separated lanes). Not run: Allegro/desktop exports, human manual playthrough, frame-budget profile; exact-head GitHub CI starts on push of this branch (record its result in the next checkpoint).
- Next: owner visual review of the stronger hit aftermath and wound stain; then push/integration decision for the P285c stack with the P284 branch. GitHub Copilot's local P285b commit (`3bf2c92`, unpushed in its own worktree clone) remains its own to push/review.
