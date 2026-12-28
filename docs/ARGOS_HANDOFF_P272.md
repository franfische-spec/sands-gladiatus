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

## Final verification — 2026-12-28

Exact final implementation SHA: `664354ab422187d9aab9b642083a1ce913876ccd`.

- Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52300385589): **success**, Node `816/816` on Ubuntu and `816/816` on Windows.
- Exact-head [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52300385581): **success**. Godot import/parse, native pixel contracts, boot, the full native data/save/combat/pixel-renderer suite, Stage 2 contact, progression/equipment/injury/beast tests, Atlas export and Allegro validation, 1v1/3v3/5v5 arena captures, Arena frame-budget profiling, UI captures, and Windows/Linux desktop exports all completed successfully.
- OpenCode's GTX 1080 progress update for this exact SHA reports: import/boot, native tests and Node `816/816` PASS; `capture_team_combat_review` exit 0 with stagger poses `[41, 41, 43, 44, 13, 15]` and 5v5 capture complete; Stage 2 `4/4`; frame-budget PASS.
- The CI frame-budget artifact ran on Ubuntu Mesa/llvmpipe, not the owner's GTX 1080. Its p95 was 16.67 ms in both windows at 1v1/3v3/5v5; 5v5 window 2 had one 17.52 ms sample above 16.67 ms, while p95/p99 remained 16.67 ms. The owner-GPU check is the separate OpenCode result above.
- The new stagger oracle allows pose 43 or 44 in sample 3 while requiring pose 44 in sample 4; all four stagger-phase samples, both recovery-phase samples and recovery-track advancement remain required.
- OpenCode's full Prometheor result has not yet synchronized: its progress update reports the local checks complete, but its final status/report is awaiting manual pickup after the local run. No claim is made that a separate final result payload was delivered.

Implementation and verification remain isolated on `chatgpt/p272-combat-impact-feedback`; no PR, merge, release or `main` change.

## Scope boundary

Visual presentation only. Do not alter damage, attack cadence, combat event timing, deterministic outcomes, save schema, Stage 2 source-frame IDs, or P271 connector placement. Keep this branch isolated; do not merge or touch `main`.

## Verification follow-up — 2026-12-28 CI and stagger-capture fixes

- OpenCode's owner-GPU review of the pre-fix P272 HEAD `efeefa5f82e1f7a5392abb03530716dcf1a02677` reported import/boot, `godot_native_test.gd`, Stage 2 contact, arena overlay, hitstop/flash and p95 frame-budget checks passing. Its two measured blockers were stale P271 assertions in five Node contracts and an over-strict capture requirement for stagger sample 3.
- Updated the five versioned contracts (`native-combat-proficiency`, `native-scar-identity`, `native-school-head-identity`, `native-specialist-action-gap-checkpoint`, `native-weapon-pose-identity`) so P272 is the sole latest handoff while P271 remains historical.
- Updated `tools/capture_team_combat_review.gd`: with the 125 ms heavy-hit hitstop, sample 3 may legitimately retain pose 43 or already show pose 44; sample 4 must show terminal pose 44. Phase checks (four stagger samples, then two recovery samples) and recovery-track assertions remain strict. Updated `tests/native-team-arena-capture.test.cjs` to lock this contract.
- Exact-head Game CI/Godot Native CI and OpenCode's independent GPU re-verification of the new SHA are pending. No combat state, event timing, save data, weapon tracks or Stage 2 source IDs were changed.

