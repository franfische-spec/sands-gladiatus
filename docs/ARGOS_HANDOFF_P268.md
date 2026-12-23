# P268 — Native 3v3 fighter scale

Date: 2026-12-23
Repository: franfische-spec/sands-gladiatus
Branch: chatgpt/p266-native-window-scale
Base: P267 verified commit 824e0ebd51d1813b39d516163150108e24df44dd

## Change

- Increased native team gladiator display scale from 4× to 5× nearest-neighbour for team sizes up to 3v3, improving visibility at desktop arena size.
- Preserved 6× solo fighters and 3× 5v5 fighters so larger team members retain spacing. Fighter positions still anchor to the same feet and lane depth.
- Updated source and native assertions. No combat math, timing, save data or sprite atlas indices changed.

## Verification

- Focused team-arena, profile, separation, arena-surface and frame-budget contracts passed 46/46.
- Full `node --test` passed 813/813.
- Godot 4.7.2 `tests/godot_native_test.gd` exited successfully with the 5× scale and floor-contact assertions.
- Exact-head Game CI and Godot Native CI are pending on the push for this checkpoint.
