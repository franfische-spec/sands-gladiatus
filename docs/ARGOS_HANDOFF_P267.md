# P267 — Native gladiator helmet readability

Date: 2026-12-23
Repository: franfische-spec/sands-gladiatus
Branch: chatgpt/p266-native-window-scale
Base: P266 verified commit 9f6e8eeea689db800eeeef11cef12cbf25772537

## Change

- Added a restrained two-tone light glint to rigid metal helmet crowns in `scripts/pixel_template_renderer.gd`.
- The three-pixel hard highlight reinforces the upper light-facing plane at the existing 32×40 sprite resolution. Cloth hoods are excluded. No silhouette mask, school identity, pose timing or atlas index changes.
- Added a focused source contract in `tests/native-pixel-detail.test.cjs`.

## Verification

- `node --test tests/native-pixel-detail.test.cjs tests/native-side-profile-art.test.cjs`: 11/11 passed.
- Full `node --test`: 813/813 passed.
- Godot 4.7.2 `--headless --path . --script res://tests/godot_native_test.gd`: exited 0.
- Godot 4.7.2 ran `tools/export_gladiator_atlas.gd` successfully; regenerated the fighter atlas and visually reviewed all schools and poses.
- Exact-head Game CI [51353543282](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51353543282) passed all 9 steps on Ubuntu and Windows. Exact-head Godot Native CI [51353543229](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51353543229) passed 58 steps with one optional diagnostics upload skipped, including atlas review captures and desktop exports.
