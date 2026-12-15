# Blood & Laurel — P234 arena visual handoff

**Checkpoint date:** 2026-12-15  
**Repository:** `franfische-spec/sands-gladiatus`  
**Working branch:** `chatgpt/p234-arena-visual-pass`  
**Verified starting HEAD:** `dfcaa2f6e32f7875c0b11ec2dd6c29658b75ceca`  
**Integration base:** `migration/godot-4-runtime` at `62a2aed4de9bb1d8381def304aacca9acf2d86ec`  
**PR state:** No P234 PR opened. Existing PR #31 (P228–P233) remains open/draft/unmerged; do not merge without owner approval.

This is the latest focused handoff for the isolated P234 Arena presentation branch. Preserve the historical `docs/ARGOS_HANDOFF.md` as history and keep this supplement linked from `ROADMAP.md`.

## Session bootstrap and coordination

- Re-fetched the live branch list and current P234 HEAD before making changes.
- Read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, the latest `docs/ARGOS_HANDOFF.md` content, `docs/ARGOS_HANDOFF_P233.md`, `README.md`, the editor integration guide, the Node rule contracts and the Godot Native workflow.
- Rule-enforcement bootstrap is complete: repository-first bootstrap, low-interruption communication, Domina as the whole-game visual north star, Godot 4.7.2 as the only production runtime, original 32×40 pixel art, 60 FPS evidence gate, least-privilege/owner-approval rules and durable handoff requirements are present and checked by `tests/editor-agent-integrations.test.cjs`. The existing test currently points at the P233 supplement and must move with this checkpoint.
- Prometheor plugin: owner confirmed OpenCode was connected. A fresh `list_agents` at 2026-12-15T01:23:22Z confirmed **OpenCode on Frank's PC** as `online` and `ready=true`; Auto-Delegate remains on. The owner then explicitly asked this session to continue alone, so no OpenCode task was assigned. Re-check the live agent state if the coordination plan changes.
- This ChatGPT session has GitHub repository API access (admin/maintain/push/pull/triage reported). It does not have a local Godot editor, shell, export templates or direct access to the owner's desktop.

## P234 implementation already present

The branch contains the isolated Arena presentation pass on top of the P228–P233 runtime base:

- `scripts/arena_stage.gd`: varied pixel-scale audience heads/hair with restrained sway; deterministic rectangular sand wear; bounded low-contrast blood marks linked only to actual hit/fall/critical-stagger events with a valid target/position; cap of 90; clearing marks with fighter teardown. Fallen fighter/body/gear rendering remains owned by `PixelFighter`; no fabricated fallen props were added.
- `tests/native-arena-crowd-motion.test.cjs` and `tests/native-arena-surface-detail.test.cjs`: regression contracts for crowd motion, bounded aftermath and team-hook scope. The surface-detail source read normalizes CRLF to LF.
- P0 GDScript type-inference failure in the crowd palette was fixed at `scripts/arena_stage.gd:746` by declaring `var skin: Color` (commit `197e73f2be8be4a3aa5cf5a04b15e49275b7cbed`).
- A prior team-mode indentation/scope defect was fixed and covered by a regression assertion (commit `465bb8e074f5fa3b55e477faa38685835aefe4f9`).

No human/gladiator sprite, anatomy, silhouette or physique art was changed. The owner-paused human/gladiator visual contracts remain untouched.

## Verification evidence and exact limits

Reported by the prior local OpenCode validation recorded in `docs/DEVELOPMENT_LOG.md`:

- Godot 4.7.2 import/parse: exit 0, no error matches after the skin type fix.
- Godot headless boot: exit 0, no error matches.
- `tests/godot_native_test.gd`: exit 0.
- Focused Arena Node suite after CRLF normalization: 27/27 pass.
- Full Node suite before the CRLF contract fix: 689/699 pass. The nine known failures are the paused human/gladiator art contracts; the tenth was the CRLF artifact subsequently fixed. The full suite was not rerun after that fix, so do not claim a newer aggregate count.
- Real 1v1/3v3/5v5 review captures and sequence strips were generated and visually inspected by OpenCode. Its recorded review found subtle crowd detail, light sand wear, bounded blood marks beside fallen fighters and no duplicate fallen props. This handoff does not claim a new visual inspection in the current ChatGPT session.
- No GitHub Actions runs exist for this standalone branch at the verified HEAD. The workflow currently runs on `migration/godot-4-runtime`, pull requests targeting it, and manual dispatch; no P234 Actions pass is claimed.
- Frame probe on editor binary + `gl_compatibility` was VSync-quantized. Two 3v3 windows reported p95 16.67 ms; one included a 150 ms maximum hitch. The stock capture does not provide completed 5-second windows for 1v1 or 5v5. No 1v1/5v5 p95 result and no sustained 60 FPS claim exist.
- Manual playthrough on rendered Windows/Linux desktop builds and valid p95 ≤16.67 ms measurements remain pending.

## Current repository state at checkpoint

- Branch HEAD: `dfcaa2f6e32f7875c0b11ec2dd6c29658b75ceca`.
- Compared with integration base `62a2aed4de9bb1d8381def304aacca9acf2d86ec`: 176 commits ahead, 0 behind. This includes the P228–P233 base lineage and P234 work; it is not a small standalone visual-only branch.
- PR #31 remains a separate draft, open and unmerged. PR #30 remains a separate draft, open and unmerged.
- `main` remains on its older legacy-source checkpoint; no changes were made to `main`.
- No merge, release, publication or destructive action was taken.

## Next 1–3 actions

1. Keep `ROADMAP.md` linked to this P234 supplement and update the bootstrap regression contract so the newest supplement path is enforced.
2. Design a dedicated native Arena benchmark that runs sustained 1v1, 3v3 and 5v5 scenarios independently for enough frames to collect multiple full probe windows, without modifying combat balance or bypassing terminal-state behavior. Add deterministic Node/native contracts for scenario setup, sample counts and machine-readable output; do not claim results until executed.
3. Obtain exact-head CI and rendered Windows/Linux manual/profile evidence when the authorized validation route is available. Keep the P234 branch separate and do not merge/open a PR without the owner's approval.



## Session update — 2026-12-15 — P234 CI and sustained Arena benchmark

**Verified code/test HEAD:** 36361d8cd076be9a24afaa51c35f28d81edff2ce.  
**Working branch:** chatgpt/p234-arena-visual-pass.  
**Integration base:** migration/godot-4-runtime at 62a2aed4de9bb1d8381def304aacca9acf2d86ec; 183 commits ahead, 0 behind.  
**Coordination:** Prometheor listed OpenCode on Frank's PC as online/ready. The owner explicitly asked this chat to continue solo; no task was delegated.

### Changes made

- Enabled push-triggered Game CI and Godot Native CI on this branch only, preserving existing main/master and Godot migration triggers. Markdown-only pushes do not trigger the native workflow.
- Updated the bootstrap test to enforce the P234 handoff pointer and both branch triggers.
- Normalized CRLF/LF to LF inside tests/editor-agent-integrations.test.cjs before checking workflow fragments. This fixed the Windows-only P234 trigger-test failure without changing game code or workflow contents.
- Added named frame-budget sampling to scripts/arena_stage.gd and the sustained benchmark tools/profile_arena_frame_budget.gd. It runs 1v1, 3v3 and 5v5 combat for 11 seconds each, requires two report windows per scenario and mirrors the regular live simulation accumulator.
- Added source contracts and wired the benchmark and its uploaded report into Godot Native CI.

### Exact verification

- Godot Native CI run [49439218432](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49439218432) passed on code/test head 6e31be2a74fe7ba0fea7a0b1140d32dffa0d3b41. All 47 workflow steps completed successfully (the failure-only diagnostics upload was skipped). Godot 4.7.2 import/parse/boot, native gameplay/save/combat/progression suites, Allegro build/self-test/atlas validation, Arena/Ludus/UI captures, benchmark, Windows/Linux desktop exports and uploads all passed.
- Exact-head Game CI run [49440095106](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49440095106) on 36361d8cd076be9a24afaa51c35f28d81edff2ce reports 693/702 passed on both Windows and Ubuntu. The P234 bootstrap and branch-trigger contract passes on both platforms. The remaining nine failures are the previously owner-paused anatomy/physique contracts: one in combat-articulated-poses.test.cjs, six in native-body-articulation.test.cjs, one in native-physique-profiles.test.cjs and one in native-physique-silhouettes.test.cjs. No paused sprite, art assertion or test was weakened.
- The exact-head Godot Native CI rerun [49440095224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49440095224) was still running at this checkpoint. At last poll, import/parse, Node pixel-art/material contracts and headless boot passed; Allegro was running. Re-fetch before claiming an exact-HEAD native pass.
- An earlier native attempt [49439113380](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49439113380) failed because of a one-character GDScript indentation error in the new frame report. It was fixed before the successful 49439218432 run.

### Arena benchmark results

Artifact [blood-and-laurel-arena-frame-budget, ID 16832028792](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49439218432/artifacts/16832028792) contains arena-frame-budget.txt. Each scenario ran about 11 seconds, produced two windows and remained active.

| Scenario | Window | Samples | p95 | p99 | Max | Frames over 16.67 ms |
|---|---:|---:|---:|---:|---:|---:|
| 1v1 | 1 | 288 | 16.67 ms | 16.67 ms | 150.00 ms | 2 |
| 1v1 | 2 | 301 | 16.67 ms | 16.67 ms | 16.67 ms | 0 |
| 3v3 | 1 | 288 | 18.06 ms | 23.64 ms | 139.97 ms | 91 |
| 3v3 | 2 | 279 | 18.75 ms | 19.21 ms | 19.34 ms | 256 |
| 5v5 | 1 | 271 | 18.52 ms | 21.18 ms | 137.73 ms | 261 |
| 5v5 | 2 | 278 | 18.75 ms | 19.15 ms | 20.20 ms | 253 |

The runner used Mesa llvmpipe software rendering (OpenGL 4.5); it reported that VSync changes are unsupported. These values are useful software-render regression evidence, not target-GPU measurements. The 3v3 and 5v5 p95 values exceed the 16.67 ms budget in this environment. No 60 FPS sign-off is made until measured on the owner's rendered Windows/Linux builds and target GPU.

### Visual and desktop artifacts

- Native UI artifact [ID 16831534224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49439218432/artifacts/16831534224) was downloaded and visually inspected in this session: entry-screen.png, arena-fight.png (3v3), ludus-step8-architect-expansion-1600x900.png (50-fighter Ludus), and skill-trees.png.
- The captures show the live Roman pixel-art courtyard, staged 3v3 fight with crowd and arena floor, entry screen and skill dossier. They are CI captures, not a manual desktop playthrough.
- Native 1v1 [artifact 16831743894](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49439218432/artifacts/16831743894), 3v3 [16832008598](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49439218432/artifacts/16832008598), 5v5 [16831054625](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49439218432/artifacts/16831054625), pixel atlas [16831109478](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49439218432/artifacts/16831109478), 50-fighter Ludus [16831169524](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49439218432/artifacts/16831169524), beast review [16831179533](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49439218432/artifacts/16831179533), and Windows/Linux desktop package [16832951612](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49439218432/artifacts/16832951612) were uploaded successfully.

### Boundaries and next actions

- Human/gladiator anatomy, physique and silhouette art remains paused. Do not change those assets or weaken the nine associated contracts.
- Manual playthrough and target-GPU p95 profiling remain pending. A successful CI export does not mean either binary was launched on the owner's PC.
- No P234 PR was opened; no merge, release or publication occurred; main was not changed. PR #31 and #30 remain separate open/draft/unmerged work.
- Next actions:
  1. Re-fetch and finish checking exact-head native run 49440095224; record its final status and artifact IDs.
  2. Run exported Windows/Linux builds on target hardware, exercise the actual game screens/combat, and measure p95 under 1v1/3v3/5v5.
  3. Keep the paused art task parked until the owner explicitly resumes it.

## 2026-12-14 (Argentina) / 2026-12-15 UTC — P234 Arena backdrop cache, independent crowd layer and final verification

- Replaced repeated full-scene Arena background drawing with a one-shot native-size SubViewport cache for the stable sky, city, stone seating, track wall and sand. ArenaStage continues to draw live fighter movement, health/stamina overlays, contact shadows, blood stains and combat effects separately.
- Added `scripts/arena_crowd_overlay.gd` as an independent transparent layer, refreshed at 12 Hz. It retains the six spectator tiers, whole-pixel bob/sway, sparse cheers and waves, front arcade details, house banners, torch flicker and reduced-motion support. The draw order places the arcade recesses behind the spectator pixels so the audience remains readable while staying visually subordinate to fighters.
- Added regression coverage in `tests/native-arena-frame-budget.test.cjs`, `tests/native-arena-crowd-motion.test.cjs` and `tests/native-arena-surface-detail.test.cjs` for static backdrop caching, update cadence, crowd layering/order, resize/environment invalidation and reduced-motion propagation.
- Exact-head Godot Native CI [49464500264](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500264) passed **47/47 workflow steps** on branch head `45d571c1216342d18b1877fe1fddd56858dc899c`. Godot 4.7.2 import/parse/boot, native gameplay/save/combat/progression/Ludus/relationship suites, Allegro build/self-test/atlas validation, Arena/Ludus/UI captures, sustained benchmark and Windows/Linux desktop exports all passed.
- Exact-head Game CI [49464500234](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500234) reports **695/704 passed on Ubuntu and Windows**. The only nine failures are the previously owner-paused human/gladiator anatomy/physique/silhouette contracts. No paused artwork, data or tests were edited or weakened.
- Benchmark artifact [blood-and-laurel-arena-frame-budget, ID 16843234231](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500264/artifacts/16843234231) records three 11-second active combat scenarios with two report windows each:

| Scenario | Window | Samples | p95 | p99 | Max | Frames over 16.67 ms |
|---|---:|---:|---:|---:|---:|---:|
| 1v1 | 1 | 285 | 16.67 ms | 60.02 ms | 144.74 ms | 7 |
| 1v1 | 2 | 301 | 16.67 ms | 16.67 ms | 16.67 ms | 0 |
| 3v3 | 1 | 294 | 16.67 ms | 16.67 ms | 139.11 ms | 1 |
| 3v3 | 2 | 301 | 16.67 ms | 16.67 ms | 16.67 ms | 0 |
| 5v5 | 1 | 293 | 16.67 ms | 16.67 ms | 150.00 ms | 5 |
| 5v5 | 2 | 301 | 16.67 ms | 16.67 ms | 16.67 ms | 0 |

- The runner used Godot 4.7.2 with Mesa llvmpipe software rendering (OpenGL 4.5); VSync changes are unsupported and audio fell back to the dummy driver. Stable-window p95/p99 meet the 16.67 ms target in this CI environment, but first-window maxima show startup/warmup spikes. **This is software-render regression evidence, not target-GPU or owner-PC 60 FPS sign-off.**
- The updated 3v3 capture/sequence artifact [ID 16844780933](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500264/artifacts/16844780933), 1v1 [16844885609](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500264/artifacts/16844885609), 5v5 [16844721011](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500264/artifacts/16844721011), native UI [16842819546](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500264/artifacts/16842819546), pixel atlas [16844621096](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500264/artifacts/16844621096), 50-fighter Ludus [16844760946](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500264/artifacts/16844760946), and Windows/Linux package [16843353297](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49464500264/artifacts/16843353297) were uploaded. The 3v3 still and six-frame motion strip were downloaded and visually inspected; spectators remain small distant pixel details and do not compete with the fighters.
- The experiment that refreshed the entire cached background at 12 Hz was rejected: exact-head Native CI [49462707077](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49462707077) produced second-window p95 values of 18.06 ms (1v1), 20.14 ms (3v3) and 18.06 ms (5v5). Splitting the spectator animation into its own layer recovered the stable 16.67 ms result without freezing the audience.
- Current branch `chatgpt/p234-arena-visual-pass` remains isolated from `main`; no P234 PR, merge, release or publication was made. The branch was 201 commits ahead and 0 behind `migration/godot-4-runtime` at this checkpoint.
- Next actions: run the exported Windows/Linux builds on the owner's target hardware, manually exercise the management screens and 1v1/3v3/5v5 Arena, and measure p95 on the actual GPU; keep the nine owner-paused art contracts untouched until explicit permission to resume them.
