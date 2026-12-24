# P269 — 3v3 lane-depth readability

Date: 2026-12-23
Repository: franfische-spec/sands-gladiatus
Branch: chatgpt/p266-native-window-scale
Base: P268 documentation checkpoint 6757ac6af62b033a99a129c0614e74a50e0fd19f

## Change

- Increased the screen-space lane-depth factor from 0.88 to 1.15 for the enlarged team view and moved the floor baseline from 80% to 82% of stage height. Three-row gladiator teams now separate further in the arena while maintaining exact foot contact.
- Kept 5v5 on its 3× scale, prior 0.88 lane projection and 80% floor baseline. Solo combat, combat coordinates, simulation timing and targeting are unchanged.
- Added a native regression requiring visibly separated 3v3 floor lanes and exact foot contact.

## Verification

- Focused arena contracts: 19/19. Full `node --test`: 813/813.
- Godot 4.7.2 `tests/godot_native_test.gd` passed locally when launched through `System.Diagnostics.ProcessStartInfo` with an explicit argument list.
- Ran `tools/capture_team_combat_review.gd` through the Windows compatibility renderer. Inspected the real 3v3 and 5v5 stills; 3v3 lanes are more distinct and 5v5 remains unchanged. The 3v3 fixture retained 3:3 survivors and its expected three matching lanes.
- `git diff --check` passed. Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51470836124) passed on Windows and Linux; [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51470836142) passed all steps and uploaded the [3v3 arena review](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51470836142/artifacts/17721705785).

## Verification correction

- The P268 handoff's local Godot statement was based on a PowerShell invocation that returned 0 without executing its `SceneTree` script. The P268 exact-head Godot Native CI did execute and pass. The correction is appended to `docs/ARGOS_HANDOFF_P268.md`; future local invocations use an explicit process argument list.
