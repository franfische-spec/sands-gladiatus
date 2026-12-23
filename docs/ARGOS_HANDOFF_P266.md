# P266 — Native ludus visual scale

Date: 2026-12-23
Repository: franfische-spec/sands-gladiatus
Branch: chatgpt/p266-native-window-scale
Base: fetched P265 remote HEAD 6a440ac
Implementation commit: `9417564d91f284f764c5abeee834faa940603a72`

## Finding and change

- The project authored a 1600×900 viewport but launched in a 1280×720 window. On the reviewed 2560×1440 display this scaled the whole ludus interface and courtyard to 80%, making small navigation labels and fighter silhouettes harder to read.
- `project.godot` now starts at the authored 1600×900 size while preserving its logical viewport, canvas scaling, VSync, pixel filter and 60 Hz physics settings. The running estate visibly reports 1600×900 and the home header, top navigation, house panel, yard, fighter silhouettes and lower information panels were inspected at that size.
- Added a startup-size source contract in `tests/native-ludus-interface.test.cjs`. No art assets, gameplay data or balance values changed.
- Registered `chatgpt/p266-native-window-scale` with Game CI and Godot Native CI after verifying that neither workflow was configured to run on this new branch.

## Verification

- Installed official Godot 4.7.2; the release archive digest was checked against the published GitHub release asset digest.
- `node --test tests/native-ludus-interface.test.cjs`: 6/6 passed.
- Full `node --test`: 812/812 passed, including the P266 CI trigger and latest-handoff contracts.
- Godot 4.7.2 `--headless --path . --editor --quit` and `--script res://tests/ludus_interface_native_test.gd`: both exited 0.
- `git diff --check` passed.
- Live Windows render showed `1600x900` in the Godot debug window and preserved the complete estate layout. This verifies startup scale on the owner's 2560×1440 monitor, not a full playthrough or target-GPU performance.
- Exact-head Game CI [51342622947](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51342622947) passed 9/9 jobs on Ubuntu and Windows. Godot Native CI [51342622812](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51342622812) passed 58 steps; one optional diagnostics upload was skipped. The run includes native exports and captures. This does not replace smaller-screen review or owner-GPU performance validation.

## Limitation and next step

The larger startup window has only been reviewed on the owner's 2560×1440 display. Check smaller desktop sizes and windowed resizing before treating the layout as universal; continue the broader Domina-inspired visual pass on fighter identities and lived-in courtyard activity.

The Godot editor generated local `.godot/`, `.uid` and `.import` artifacts during import. They are not part of this change.
