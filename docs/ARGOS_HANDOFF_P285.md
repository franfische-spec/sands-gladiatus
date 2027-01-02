# P285 — navigation icons and larger dossier portraits

Date: 2027-01-02
Repository: `franfische-spec/sands-gladiatus`
Branch: `claude/menus-visual`
Base: `83ec29fd18fa756b315e2dc42c105e68d6ef865c` (P284 on `claude/16-escuelas`)

## Scope

- Add ten compact 9x9 pixel navigation icons, separators between navigation groups, and a highlighted current tab.
- Map nested views to their parent tab: estate buildings to Estate, relationship history to Gladiators, and Lanista progression to Skill Trees.
- Render Stage 2 dossier portraits one integer-pixel step larger than the standard arena scale. Reset the portrait flag when a PixelFighter renderer is reconfigured so the adjustment cannot leak into later non-dossier use.
- Display fighter and Lanista skill points as whole numbers.
- Toggle the Stage 2 portrait viewport stretch while changing its width to avoid the SubViewport resize warning.

No combat simulation, balance, save schema, atlas indices, school data or P284/OpenCode worktree changes.

## Verification

- Added `tests/native-navigation-visual.test.cjs` for 9x9 icon shape, parent-tab selection, whole-number skill points and portrait-scale lifecycle.
- Registered `claude/menus-visual` with Game CI and Godot Native CI and included the navigation contract in the native workflow's Node test command.
- Exact-head Game CI and Godot Native CI: pending.
- Windows playtest, normal-scale portrait inspection and target-GPU frame-budget review: pending. No rendered visual result is claimed by the source-contract tests.

## Follow-up

- Re-check clickable courtyard buildings and shorter roster cards against the native Godot implementation. The earlier ChatGPT menu audit inspected legacy JavaScript/Electron views and is not evidence that these gaps exist in Godot.
- Keep the active `claude/16-escuelas` OpenCode branch isolated; reconcile it with this branch only after its own work is complete.
