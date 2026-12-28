# P272 — native combat impact feedback

Date: 2026-12-28  
Repository: franfische-spec/sands-gladiatus  
Branch: `chatgpt/p272-combat-impact-feedback`  
Base: verified P271 tip `625fce2eec082d154a0b47a7fa3a422372b6ebfa` on `opencode/p271-status-plate-connectors`

## Implementation

- Added presentation-only hitstop to `PixelFighter`: 40 ms light/ranged/unarmed hits, 78 ms medium hits, 105–125 ms heavy hits, 135 ms criticals, and 45 ms shield parries. The attacker and defender sprites hold their current animation frame; the combat simulator, game clock, events and arena particle simulation continue running.
- Added a nearest-neighbour-safe, shader-driven white silhouette flash for clean hits only (34 ms, approximately two frames at 60 FPS). Parry/block does not flash the whole defender: it retains the existing shield-contact overlay and white/yellow parry sparks.
- Added a brighter curved whole-pixel smear on the attack track's single active contact frame; existing school/weapon tracks, frame IDs and timing remain unchanged.
- Added ballistic-style floating damage numbers in a dedicated foreground Label overlay. A two-stage eased trajectory throws each value away from the impact, lets it fall slightly, then fades it; critical values render at 11 px versus 8 px for ordinary hits (37.5% larger).
- Reduced-motion mode suppresses hitstop, flashes and floating numbers; existing combat-state and save data are untouched.

## Verification state

- Implementation is on an isolated branch; no PR, merge, release or `main` change.
- Local Godot execution and owner-GPU captures have not been run by this cloud session.
- Exact-head Game CI, Godot Native CI, rendered capture review and target-GPU verification are pending.
- OpenCode requested the exact final SHA to run import/boot, full Node/native suites, mirrored contact captures and frame-budget profiling on the owner's GTX 1080. Append those measured results after its verification.

## Scope boundary

Visual presentation only. Do not alter damage, attack cadence, combat event timing, deterministic outcomes, save schema, Stage 2 source-frame IDs, or P271 connector placement. Keep this branch isolated; do not merge or touch `main`.

## Verification follow-up — 2026-12-28 CI and stagger-capture fixes

- OpenCode's owner-GPU review of the pre-fix P272 HEAD `efeefa5f82e1f7a5392abb03530716dcf1a02677` reported import/boot, `godot_native_test.gd`, Stage 2 contact, arena overlay, hitstop/flash and p95 frame-budget checks passing. Its two measured blockers were stale P271 assertions in five Node contracts and an over-strict capture requirement for stagger sample 3.
- Updated the five versioned contracts (`native-combat-proficiency`, `native-scar-identity`, `native-school-head-identity`, `native-specialist-action-gap-checkpoint`, `native-weapon-pose-identity`) so P272 is the sole latest handoff while P271 remains historical.
- Updated `tools/capture_team_combat_review.gd`: with the 125 ms heavy-hit hitstop, sample 3 may legitimately retain pose 43 or already show pose 44; sample 4 must show terminal pose 44. Phase checks (four stagger samples, then two recovery samples) and recovery-track assertions remain strict. Updated `tests/native-team-arena-capture.test.cjs` to lock this contract.
- Exact-head Game CI/Godot Native CI and OpenCode's independent GPU re-verification of the new SHA are pending. No combat state, event timing, save data, weapon tracks or Stage 2 source IDs were changed.

