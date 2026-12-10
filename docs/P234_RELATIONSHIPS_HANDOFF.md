# P234 — Deep Relationship History Handoff

## Scope

Branch: `chatgpt/p234-relationships`  
Base: `797d3ee7142f0592d23a6be839456d1cda7f1f81`

## Implemented

- Added role-specific deltas for asymmetric `betrayal` and `drill_conflict`, preserving the existing affinity/trust/respect/resentment/admiration/obligation dimensions and reciprocal bond records.
- Added a deterministic `drill_conflict` outcome when a strained pair is deliberately assigned to the same active training station. No random event roll is used.
- Added a persisted `lastDrillConflictDay` cooldown marker. It is serialized only after a conflict occurs, preserving the compact save shape for ordinary bonds; legacy history remains a fallback for cooldown checks.
- Expanded the relationship chronicle to show every bounded active/former bond and each bond's stored event history. Existing caps remain eight bonds per fighter and six events per bond.

## Tests added

- Source/target betrayal deltas and role-specific history.
- Deterministic strained-pair drill conflict and asymmetric resentment.
- Same-day repeated drill idempotency.
- Save/load for asymmetric betrayal and the drill-conflict cooldown marker.
- Updated Node static contract assertions for the complete relationship chronicle.

## Validation status

- 15/15 connector-side static contract checks passed against this branch.
- Node test runner was not executed: the repository could not be cloned in this environment (GitHub DNS/network unavailable).
- Godot import/parse/native runtime was not executed: Godot is not installed in this environment.
- No GitHub Actions runs are currently associated with the branch head.
- OpenCode's independent review task was not delivered because its app did not wake within Prometheor's start window; review remains pending.

## Handoff / safety

This branch is not merged. Do not merge until Godot Native CI, Game CI, and OpenCode's exact-head review are complete. The full list is currently rendered in one bounded view rather than paginated controls (maximum eight bonds and six events per bond).
