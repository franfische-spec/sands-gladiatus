# P271 — arena status plate connector visibility

Date: 2026-12-28
Repository: franfische-spec/sands-gladiatus
Branch: `opencode/p271-status-plate-connectors`
Base: P270 tip `c8f624bbadd0ea09621e24f78cd7eef565489604` on `chatgpt/p266-native-window-scale`

## Bootstrap and pre-fix verification on the owner's PC

- Fetched the live remote HEADs (no remembered SHAs), read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, the newest `docs/ARGOS_HANDOFF.md` section (P270) and the newest linked supplement from `ROADMAP.md` (P270). The owner asked to resume without the Prometheor plugin in this session; no Prometheor calls were used.
- Focused rule/agent contract tests at the base passed 25/25 (`tests/editor-agent-integrations.test.cjs`, `tests/native-weapon-pose-identity.test.cjs`). No rule repair was required.
- On `c8f624b` with official Godot 4.7.2 (Windows, NVIDIA GTX 1080 Compatibility renderer): headless import and boot exit 0; full Node suite 813/813; `godot_native_test.gd` PASS; `stage2_contact_native_test.gd` PASS; team-combat capture exit 0 reproducing the P270 fixtures (3v3: 140 frames, 18 impacts, 3:3 alive; 5v5: 180 frames, 36 impacts, 3:4 alive); Stage 2 contact capture 4/4 (before frame 4, contact frame 5 at exactly 280/300 ms, defender `guardia` → `herido`); frame-budget profile PASS with p95 16.67 ms in both windows for 1v1/3v3/5v5 and zero over-budget frames in window 2.

## Finding

P270's team-colored connector was drawn inline while a plate was placed. In an isolated SubViewport probe (three overlapping 80px plates on a solid background), later plates in the sorted stack painted over most of each earlier connector, leaving only the ~2px gap stub visible at arena scale. In the reviewed 3v3/5v5 captures, most apparently detached plates are actually back-lane home plates (no shift, hence no connector); the defect manifests in same-lane stacks where a plate shifts to a clear vertical row behind another plate.

## Change

- `scripts/arena_status_overlay.gd`: connectors are now collected during placement and drawn in a second pass after every plate, so the full 1px line from shifted plate to home row stays visible (alpha 0.68 → 0.85). Placement logic is unchanged (nearest clear vertical row, stable actor-ID order); it was extracted to the static `find_clear_status_center(center, width, occupied_plates, entry_count)` so it can be regression-tested without rendering.
- `tests/arena_status_overlay_native_test.gd`: placement cases — clear home row stays, horizontally disjoint plate does not shift, home-blocked plate moves to the nearest clear row, and the all-rows-blocked fallback above the stack.
- `tests/native-arena-status-overlay.test.cjs`: source contract that the connector pass runs after all plate drawing.

## Verification after the fix

- Isolated probe re-rendered: the connector is now a continuous line across the intervening plate instead of a gap stub.
- `tests/arena_status_overlay_native_test.gd`: PASS (`placement=true`).
- Team-combat capture on the GTX 1080: exit 0, expected fixtures unchanged. Arena frame-budget profile: PASS, p95 16.67 ms in both windows for 1v1/3v3/5v5, zero over-budget frames in window 2 (window 1 keeps isolated startup spikes, max 127–146 ms).
- Focused Node contract file: 4/4 PASS. Full Node suite on the final tree: 814/814 PASS (813 at the base plus the new connector contract). `godot_native_test.gd` and `stage2_contact_native_test.gd` re-passed on the final tree; `git diff --check` clean.

## Scope

- Connector draw order/alpha and the placement refactor only. Plate placement rows, status values, fighter positions, combat timing and scales are unchanged. No balance, save-schema, Stage 2 assets or `main` changes. No PR or merge.
