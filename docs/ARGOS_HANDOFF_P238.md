# P238 — Semantic persistent-scar rendering

**Date:** 2026-12-15 (Argentina)  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p235-gladiator-design-pass`  
**P237 baseline:** `4074f947a19fe0a46cefe05db4299f173bcc76b8`

## Finding

CampaignStore already records five durable, typed scar IDs, but the native sprite renderer chose one of four generic marks from the scar array index. A fighter could therefore acquire a damaged knee yet display a mark somewhere unrelated, and the same scar could shift location when the order of the history changed.

## Implementation

- `scripts/pixel_template_renderer.gd` now maps the existing IDs to matching anatomical pixel regions: brow, knee, ribs, weapon hand/wrist and support arm.
- Scar placement is keyed by the stable scar ID, not list order.
- Unknown typed IDs remain in the career record without receiving an invented mark.
- Legacy non-dictionary string entries retain the previous generic fallback for compatibility with old fixtures.
- The acute-injury bandage overlay is unchanged. Scar rehabilitation still affects the existing stat penalty only; it does not erase the physical career mark.
- No campaign data, scar type, gameplay effect, frame index, 32×40 source dimension or production atlas schema changed.

## Tests

- `tests/godot_native_test.gd` now invokes the real renderer method for each of the five stable IDs and asserts pixel differences inside the corresponding anatomical region.
- `tests/native-scar-identity.test.cjs` checks the five renderer mappings, legacy fallback and native-image-test wiring.
- Existing legacy string scar and acute bandage checks remain in the native suite.

## CI and corrective continuity

The first exact-head push at `e173c319d12e63ea5c53c865053a0b5d40310aaf` exposed a pre-existing bootstrap requirement: `ROADMAP.md` must preserve the literal append-only handoff rule `preserve the historical docs/ARGOS_HANDOFF.md`. Game CI run [49678323011](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678323011) reported 708/709 tests passing; this continuity assertion was the sole failure. Godot Native CI run [49678322934](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678322934) stopped at the same bootstrap source contract before reaching the native renderer tests. Godot import/parse had passed, but the new five-region image checks were not yet executed in that run.

The corrected Roadmap restores the literal continuity rule, preserves the P237 supplement as historical, and links this P238 supplement as the newest checkpoint. The final exact-head CI rerun is pending.

## Scope and boundaries

No Arena-stage/performance source, combat rules, campaign save schema, scar stats, animation indexes, `main`, PR, merge or release was changed. Work stayed on the remote GitHub feature branch. OpenCode was not available to accept the Auto-Delegate request through Prometheor, so no delegation was queued; work continued directly in GitHub.

The manual owner-PC/target-GPU review from P237 remains open. CI-rendered images do not constitute live hardware or final art approval.

## Next 1–3 actions

1. Verify Game CI on Ubuntu and Windows and Godot Native CI on the final P238 code/documentation HEAD.
2. Confirm each semantic scar passes its real native pixel-region assertion and review any generated evidence.
3. Keep the manual PC/GPU review pending and wait for the owner before opening a PR or merging.
