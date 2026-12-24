# P270 — clustered arena status plates

Date: 2026-12-23
Repository: franfische-spec/sands-gladiatus
Branch: chatgpt/p266-native-window-scale
Base: P269 verified checkpoint 7dd27b16c4ebcb9b10e9729d100a5acde67a4e13

## Change

- Added deterministic overlap avoidance to `scripts/arena_status_overlay.gd`. Plates are ordered by stable actor ID and choose the nearest clear vertical row in 20-pixel steps when their bounds would overlap.
- Added a fine team-colored connector from a shifted plate back to its fighter and strengthened the team stripe from two to three pixels. Health/stamina values and combatant world/screen positions are unchanged.

## Visual review

- Ran `tools/capture_team_combat_review.gd` with Godot 4.7.2 on the Windows NVIDIA OpenGL Compatibility renderer; the process exited 0 and produced fresh 1440×810 native captures and six-frame sequences.
- Inspected the 3v3 capture (140 frames, 18 impacts, 3:3 alive) and 5v5 capture (180 frames, 36 impacts, 3:4 alive). Plates remain associated with their fighters and separate when they crowd. These image files are generated locally under `art/generated/`.
- Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51473777330) passed on Windows and Linux. [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51473777270) passed and uploaded the [3v3](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51473777270/artifacts/17722947136) and [5v5](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51473777270/artifacts/17721384864) arena reviews.

## Scope

- Overlay placement only. Arena movement, targeting, combat timing, fighter scale and live status calculations are unchanged.
