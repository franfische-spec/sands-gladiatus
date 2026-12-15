# Blood & Laurel — P234 arena visual handoff

**Checkpoint date:** 2026-12-15  
**Repository:** `franfische-spec/sands-gladiatus`  
**Working branch:** `chatgpt/p234-arena-visual-pass`  
**Verified starting HEAD:** `dfcaa2f6e32f7875c0b11ec2dd6c29658b75ceca`  
**Integration base:** `migration/godot-4-runtime` at `62a2aed4de9bb1d8381def304aacca9acf2d86ec`  
**PR state:** No P234 PR opened. Existing PR #31 (P228–P233) remains open/draft/unmerged; do not merge without owner approval.

This is the latest focused handoff for the isolated P234 Arena presentation branch. Preserve the historical `docs/ARGOS_HANDOFF.md` as history and keep this supplement linked from `ROADMAP.md`.

## Session bootstrap and coordination

- Re-fetched the live branch list and current P234 HEAD before making changes.
- Read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, the latest `docs/ARGOS_HANDOFF.md` content, `docs/ARGOS_HANDOFF_P233.md`, `README.md`, the editor integration guide, the Node rule contracts and the Godot Native workflow.
- Rule-enforcement bootstrap is complete: repository-first bootstrap, low-interruption communication, Domina as the whole-game visual north star, Godot 4.7.2 as the only production runtime, original 32×40 pixel art, 60 FPS evidence gate, least-privilege/owner-approval rules and durable handoff requirements are present and checked by `tests/editor-agent-integrations.test.cjs`. The existing test currently points at the P233 supplement and must move with this checkpoint.
- Prometheor plugin: owner confirmed OpenCode was connected. A fresh `list_agents` at 2026-12-15T01:23:22Z confirmed **OpenCode on Frank's PC** as `online` and `ready=true`; Auto-Delegate remains on. The owner then explicitly asked this session to continue alone, so no OpenCode task was assigned. Re-check the live agent state if the coordination plan changes.
- This ChatGPT session has GitHub repository API access (admin/maintain/push/pull/triage reported). It does not have a local Godot editor, shell, export templates or direct access to the owner's desktop.

## P234 implementation already present

The branch contains the isolated Arena presentation pass on top of the P228–P233 runtime base:

- `scripts/arena_stage.gd`: varied pixel-scale audience heads/hair with restrained sway; deterministic rectangular sand wear; bounded low-contrast blood marks linked only to actual hit/fall/critical-stagger events with a valid target/position; cap of 90; clearing marks with fighter teardown. Fallen fighter/body/gear rendering remains owned by `PixelFighter`; no fabricated fallen props were added.
- `tests/native-arena-crowd-motion.test.cjs` and `tests/native-arena-surface-detail.test.cjs`: regression contracts for crowd motion, bounded aftermath and team-hook scope. The surface-detail source read normalizes CRLF to LF.
- P0 GDScript type-inference failure in the crowd palette was fixed at `scripts/arena_stage.gd:746` by declaring `var skin: Color` (commit `197e73f2be8be4a3aa5cf5a04b15e49275b7cbed`).
- A prior team-mode indentation/scope defect was fixed and covered by a regression assertion (commit `465bb8e074f5fa3b55e477faa38685835aefe4f9`).

No human/gladiator sprite, anatomy, silhouette or physique art was changed. The owner-paused human/gladiator visual contracts remain untouched.

## Verification evidence and exact limits

Reported by the prior local OpenCode validation recorded in `docs/DEVELOPMENT_LOG.md`:

- Godot 4.7.2 import/parse: exit 0, no error matches after the skin type fix.
- Godot headless boot: exit 0, no error matches.
- `tests/godot_native_test.gd`: exit 0.
- Focused Arena Node suite after CRLF normalization: 27/27 pass.
- Full Node suite before the CRLF contract fix: 689/699 pass. The nine known failures are the paused human/gladiator art contracts; the tenth was the CRLF artifact subsequently fixed. The full suite was not rerun after that fix, so do not claim a newer aggregate count.
- Real 1v1/3v3/5v5 review captures and sequence strips were generated and visually inspected by OpenCode. Its recorded review found subtle crowd detail, light sand wear, bounded blood marks beside fallen fighters and no duplicate fallen props. This handoff does not claim a new visual inspection in the current ChatGPT session.
- No GitHub Actions runs exist for this standalone branch at the verified HEAD. The workflow currently runs on `migration/godot-4-runtime`, pull requests targeting it, and manual dispatch; no P234 Actions pass is claimed.
- Frame probe on editor binary + `gl_compatibility` was VSync-quantized. Two 3v3 windows reported p95 16.67 ms; one included a 150 ms maximum hitch. The stock capture does not provide completed 5-second windows for 1v1 or 5v5. No 1v1/5v5 p95 result and no sustained 60 FPS claim exist.
- Manual playthrough on rendered Windows/Linux desktop builds and valid p95 ≤16.67 ms measurements remain pending.

## Current repository state at checkpoint

- Branch HEAD: `dfcaa2f6e32f7875c0b11ec2dd6c29658b75ceca`.
- Compared with integration base `62a2aed4de9bb1d8381def304aacca9acf2d86ec`: 176 commits ahead, 0 behind. This includes the P228–P233 base lineage and P234 work; it is not a small standalone visual-only branch.
- PR #31 remains a separate draft, open and unmerged. PR #30 remains a separate draft, open and unmerged.
- `main` remains on its older legacy-source checkpoint; no changes were made to `main`.
- No merge, release, publication or destructive action was taken.

## Next 1–3 actions

1. Keep `ROADMAP.md` linked to this P234 supplement and update the bootstrap regression contract so the newest supplement path is enforced.
2. Design a dedicated native Arena benchmark that runs sustained 1v1, 3v3 and 5v5 scenarios independently for enough frames to collect multiple full probe windows, without modifying combat balance or bypassing terminal-state behavior. Add deterministic Node/native contracts for scenario setup, sample counts and machine-readable output; do not claim results until executed.
3. Obtain exact-head CI and rendered Windows/Linux manual/profile evidence when the authorized validation route is available. Keep the P234 branch separate and do not merge/open a PR without the owner's approval.

