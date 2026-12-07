## P77 — Stable lane-based arena perspective (2026-12-07)
- ArenaStage now derives a fixed scale from each combatant's teamLane index. Depth ratio 0.0–1.0 maps uniformly from 0.92× far lane to 1.08× foreground. It is assigned directly per update, not eased/interpolated, so scale does not pulse or shimmer during animation.
- Both scale axes use the same value; PixelFighter remains nearest-neighbour filtered. Position is recalculated as screen_floor minus 40×actor_scale, preserving the 32×40 sprite's foot contact. z_index remains the projected floor coordinate, preserving front-over-back draw order.
- Native test compares far/foreground lane scales, checks x/y aspect ratio, verifies both feet remain within 0.51 screen pixels of their assigned floor line, and asserts foreground z_index is greater. Node source contract covers the mapping.
- Reviewed new 3v3/5v5 stills and sequence strips: the foreground reads slightly larger than the rear lane; depth remains stable across six samples. The scale effect is intentionally restrained. Fighter sprites are still small against the arena and need a separate readability pass.
- Full Godot 4.7.2 import/native tests, pixel/animation/target/UI contracts, Allegro bitmap/alpha, atlas export/validation, 3v3/5v5 stills and six-frame strips, five UI screens and Windows/Linux builds passed in run 47810035146.
- Commit: bf5bc8e3e2952548afb2f7dd69892d5473be5e89. UI artifact: blood-and-laurel-native-ui-review (16055019173). 3v3 still+sequence: blood-and-laurel-native-3v3-arena-review (16054904598). 5v5 still+sequence: blood-and-laurel-native-5v5-arena-review (16055346506). Desktop: blood-and-laurel-godot-desktop (16055029256). Atlas: blood-and-laurel-godot-pixel-atlas (16054792870).
- Next: improve gladiator scale/readability against the arena at the 1440×810 capture size while retaining school silhouettes, 5v5 lanes and crowd/weapon-effect clarity. Do not claim visual/FPS sign-off yet.


## P78 — Target retention and CI triage (2026-12-07)
- Read the project rules before continuing: `AGENTS.md`, `INTEGRATION-STATUS.md`, `docs/ARGOS_HANDOFF.md`, `docs/DOMINA-NORTH-STAR.md`, `docs/GODOT-MIGRATION.md`, and `docs/SUMMER_ENGINE_WORKFLOW.md`.
- PR #26 (`feature/team-targeting-flank-balance`) raises previous-target retention hysteresis from 8 to 24 score points while retaining lane-match priority and allied engagement distribution. Deterministic native fixtures cover a marginal distance advantage and a substantially more accessible alternative.
- Verified PR head: `079af402fc5eed64bfdd485124bfd5483793c804`. Game CI target-distribution and weapon-trail source contracts pass on Ubuntu and Windows.
- Full CI is blocked: Godot Native CI run 47813766660 fails the early Node source-contract gate because `tests/summer-design-workflow.test.cjs` expects the retired `https://mcp.summerengine.com/chatgpt` URL while `docs/SUMMER_ENGINE_WORKFLOW.md` records the current `https://mcp.summerengine.com/mcp` endpoint. Later native boot, Godot tests, Allegro validation, atlas export and desktop exports were skipped.
- Game CI run 47813766424: Ubuntu 488/497 passed (9 failures); Windows 482/497 passed (15 failures). Besides the Summer endpoint test, failures include existing faction-marker, pixel-pose/articulation, sprite catalogue, flanking/recoil and silhouette contracts. Do not weaken legitimate art requirements to make tests pass; reconcile tests with intended current renderer behavior and inspect diffs first.
- PR #26 was updated with this evidence. Do not merge until the source-contract mismatch and wider renderer failures are triaged, and the complete Godot/Allegro/Windows/Linux pipeline is green.
- Next concrete task: inspect the failing source-contract tests against current `scripts/pixel_fighter.gd`, `scripts/pixel_template_renderer.gd`, `scripts/arena_stage.gd`, and `docs/SUMMER_ENGINE_WORKFLOW.md`; fix only verified stale expectations or real regressions, then rerun CI. Keep the Domina-like compact 32×40 pixel identity and continuous-combat direction intact.

## CI contract repair — Summer MCP endpoint (2026-12-07)
- Compared the PR branch against its actual base `migration/godot-4-runtime`. The base already documents the current Summer MCP endpoint `https://mcp.summerengine.com/mcp`, while the stacked PR branch retained an older `/chatgpt` connector contract. GitHub's merge-result CI therefore failed even though each branch's isolated files appeared internally consistent.
- Synced `docs/SUMMER_ENGINE_WORKFLOW.md` from the current Godot base and updated `tests/summer-design-workflow.test.cjs` to assert the current `/mcp` endpoint.
- Commits: `033993ff205eb8a1e82c1529117794baf5571811` (workflow doc), `1317a7ec3cb81f2fbdc44c460417fae56a8ff7f7` (contract test).
- This repairs the confirmed Summer endpoint mismatch only. The broader pixel-art and renderer contract failures still need triage against the Godot renderer; do not loosen the 32×40 pixel-art, articulation, silhouette, or continuous-combat requirements.
- Re-run full CI on the updated PR head before making any claim that the fix is verified.

## PR #26 integration status — 2026-12-07 17:14Z
- After the Summer contract repair, compared the complete PR branch to its base. The PR head is `6ff9006209a799285f585c2673c820bf76095d8f`; base is `2e930b215494d4495b08bf8b0352366bf8bd7183`.
- The branch is **166 commits behind** `migration/godot-4-runtime`; GitHub reports `mergeable=false`. No CI runs are attached to the updated head yet.
- Updated PR #26 description to accurately state this integration blocker and keep it draft. Do not attempt a blind merge or claim the new endpoint fix passed CI.
- Next safe step: reconstruct/rebase only the narrow targeting change and its tests onto the current base, preserving the current base's latest docs, renderer and gameplay changes. Re-run focused target tests, then the complete cross-platform Godot/Allegro/atlas/desktop pipeline.
