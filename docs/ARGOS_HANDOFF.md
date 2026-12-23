## P77 — Stable lane-based arena perspective (2026-12-07)
- ArenaStage now derives a fixed scale from each combatant's teamLane index. Depth ratio 0.0–1.0 maps uniformly from 0.92× far lane to 1.08× foreground. It is assigned directly per update, not eased/interpolated, so scale does not pulse or shimmer during animation.
- Both scale axes use the same value; PixelFighter remains nearest-neighbour filtered. Position is recalculated as screen_floor minus 40×actor_scale, preserving the 32×40 sprite's foot contact. z_index remains the projected floor coordinate, preserving front-over-back draw order.
- Native test compares far/foreground lane scales, checks x/y aspect ratio, verifies both feet remain within 0.51 screen pixels of their assigned floor line, and asserts foreground z_index is greater. Node source contract covers the mapping.
- Reviewed new 3v3/5v5 stills and sequence strips: the foreground reads slightly larger than the rear lane; depth remains stable across six samples. The scale effect is intentionally restrained. Fighter sprites are still small against the arena and need a separate readability pass.
- Full Godot 4.7.2 import/native tests, pixel/animation/target/UI contracts, Allegro bitmap/alpha, atlas export/validation, 3v3/5v5 stills and six-frame strips, five UI screens and Windows/Linux builds passed in run 47810035146.
- Commit: bf5bc8e3e2952548afb2f7dd69892d5473be5e89. UI artifact: blood-and-laurel-native-ui-review (16055019173). 3v3 still+sequence: blood-and-laurel-native-3v3-arena-review (16054904598). 5v5 still+sequence: blood-and-laurel-native-5v5-arena-review (16055346506). Desktop: blood-and-laurel-godot-desktop (16055029256). Atlas: blood-and-laurel-godot-pixel-atlas (16054792870).
- Next: improve gladiator scale/readability against the arena at the 1440×810 capture size while retaining school silhouettes, 5v5 lanes and crowd/weapon-effect clarity. Do not claim visual/FPS sign-off yet.

## P78 — Toolchain audit and connection handoff (2026-12-07)

- Verified that the GitHub connection has write access: branches, file commits, pull requests, workflow runs, job logs and CI artifacts can be managed from this session. Figma is connected with Code Layers enabled. Patch asset/Blender tools are available, but the account has no Patch projects. Prometheor currently has no connected agents or delegated workers.
- **OpenCode** is already configured in `opencode.json` with project commands for `/arena-visual-review`, `/combat-playtest` and `/godot-regression`. The local `gdai-godot` server is intentionally disabled until its addon is installed on the user's machine.
- **Ziva is the preferred live Godot editor/playtest integration** for the existing stock Godot 4.7.2 project. Install Ziva into the existing project locally, then use its Godot dock to install `ziva-godot` in OpenCode. Its normal MCP can inspect scenes, run the project, read errors and capture screenshots. Full Game Playtest Agent is Pro/Ultra, runs sequentially on a background copy, and must be started from Ziva's in-editor chat rather than external MCP.
- **GDAI MCP is the alternative, not a parallel writer.** It requires local `uv`, the untracked `addons/gdai-mcp-plugin-godot/` addon, the Godot dock server and the exact client config shown by that dock. Do not enable GDAI and Ziva as concurrent editor writers. Keep both editor agents and local config out of production exports.
- **Summer Engine** remains optional for art research, asset search and reference generation, not a replacement runtime. The current official MCP URL for supported apps including ChatGPT is `https://mcp.summerengine.com/mcp`; the older `/chatgpt` endpoint documented here previously has been removed from this setup note. Current CLI docs require Node.js 20+. OpenCode setup: `npx -y summer-engine@latest setup opencode --yes`; local install/login/doctor commands are documented in `docs/SUMMER_ENGINE_WORKFLOW.md`. The custom MCP catalog is broad (assets, engine, store, analytics and publishing), so restrict use to read-only research/asset search. No credit-consuming generation, publishing, price change, auto-top-up or permission change without explicit owner approval. Godot 4.7.2 remains canonical.
- **Pixelorama** is a candidate local pixel-art authoring companion: its current v1.2.2 release was built with Godot 4.7.2 and exports Aseprite files. If the owner already owns Aseprite, its CLI can batch-export sprite sheets and JSON metadata. Neither editor is installed or wired into the production renderer in this session; integrate only through a reviewed 32×40 export/import pipeline.
- **Runway** was suggested in ChatGPT as an optional connected tool for motion-reference studies. It is not confirmed connected. Use only for reference video/concepts, not production sprites; its generation features can consume credits and require explicit approval per batch.
- **Patch asset search** did not find suitable gladiator sprites; results were generic platformer pixel creatures and low-poly Mini Arena props. Do not import these into the production sprite pipeline. Patch Blender/asset search remain optional reference tools.
- **Current local-setup blockers:** Ziva/GDAI/Summer/OpenCode and Pixelorama require changes on the user's machine/account; this session cannot silently install local desktop software or authorize external accounts. To connect a compatible agent through Prometheor, the owner must install/connect Prometheor in that agent's own chat and say `Connect to Prometheor.`.
- **Target-retention experiment:** draft PR [#26](https://github.com/franfische-spec/sands-gladiatus/pull/26), head `9ef2e059d9bec5a24913b3c8fa6714240e008778`. Preserves the existing lane-match penalty (140) and increases prior-target retention from 8 to 24; native regression checks preserve matching 3v3 lanes, avoid switching for a minor distance advantage, and still reassess a materially better target. Do not merge until the latest Godot and Game CI are green. Earlier CI attempts on this branch exposed an upstream sword-trail source-contract failure and eight unrelated Game CI failures in faction-marker/pixel-pose renderer tests; re-check current runs before acting.
- **Next:** complete the tool connections with the owner, get a clean CI result for PR #26, and use Ziva for evidence-driven in-editor visual QA. Keep fighter readability, 32×40 authored art, arena staging and Domina-like combat legibility ahead of adding visual effects.

## P79 — Opt-in toolchain doctor and CI confirmation (2026-12-07)

- OpenCode now has a `/toolchain-doctor` read-only command. It checks Godot 4.7.2, Node.js 20+, `uv`, MCP connection states, local Ziva/GDAI addon presence and Pixelorama/Aseprite discoverability. It must not install software, authenticate, enable servers, print secrets, generate paid assets or modify project files.
- `opencode.json` now has two explicit opt-in placeholders: `gdai-godot` (local, disabled until the addon is installed) and `summer-engine` (remote `https://mcp.summerengine.com/mcp`, disabled until the owner connects/authenticates). OpenCode's config supports remote MCP entries with `disabled: true`; the entry does not connect or authorize itself.
- Native CI run 47813904511 passed after updating the Summer endpoint contract and opt-in config tests. Full Godot Native CI run 47813958968 passed on toolchain-doc commit d7c9fcbb510b47eb18a3b7068e4891e3d35fbe7e, including screenshots of the entry, villa, skill tree, market and combat screens. Run 47814066862 passed after the six-frame live-attack capture update.
- The latest three toolchain-doctor/config/doc commits are in CI as runs 47814359897, 47814371493 and 47814386857; do not mark this addition complete until the newest run concludes successfully.
- PR #26 remains a draft and is not merge-ready. Its branch was created before several later renderer, capture and integration-contract changes. The last run exposed stale branch tests and the unrelated 8-case Game CI renderer/faction test failures. Rebase/replace it from the current runtime head before considering merge; do not merge it as-is.
- Next toolchain action for the owner: install Ziva into the existing Godot project and connect its dock to OpenCode. Keep GDAI disabled unless deliberately choosing it instead. Summer, Pixelorama, Runway and Prometheor all require owner-side setup/authentication; no local software or paid generation has been started by this session.


## P80 — Prometheor, Summer, Ziva and GDAI integration (2026-12-07)

- Initialized the Prometheor plugin for this ChatGPT session; this normal chat is connected but cannot stay awake for background jobs. Added the hosted Prometheor MCP to `opencode.json` so the local OpenCode project can join as a second agent. OpenCode still needs owner-side OAuth (`opencode mcp auth prometheor` or `/mcps`) and the one-time `Connect to Prometheor.` prompt in a fresh project chat; the account currently reports no registered agents.
- Enabled `summer-engine` as a remote MCP server in `opencode.json` at `https://mcp.summerengine.com/mcp`. OAuth is not complete from this session. Owner action in the local OpenCode project: `opencode mcp list`, then `/mcps` → `summer-engine` → sign in, or `opencode mcp auth summer-engine`.
- Added `/summer-reference-search` and OpenCode permission enforcement: deny all `summer-engine_*` tools, then allow only `summer-engine_summer_search` (last matching rule wins). If Summer's live tool name differs, keep it blocked until reviewed. Generation, engine, publishing, price, metadata and account tools are denied. Do not install Summer's separate desktop engine; Godot 4.7.2 remains the sole runtime.
- Ziva is the preferred live Godot editor MCP. On Windows the official installer is `irm https://ziva.sh/install.ps1 | iex`; select the existing Blood & Laurel project, sign in in its Godot dock, then Settings → Models & Providers → Ziva as an MCP server → Running → OpenCode → Install. Restart OpenCode and verify `ziva-godot`. This remains owner-side because this session has no access to the user's desktop.
- GDAI MCP remains a disabled alternative. Install its addon locally, install `uv`, start GDAI from Godot's dock, then enable `gdai-godot` only when Ziva is not active. The GDAI dock's generated command/path takes precedence over assumptions. Never run Ziva and GDAI as concurrent editor writers.
- Corrected Summer setup docs to the official OpenCode remote OAuth flow; Node.js 20+ applies only to the optional local CLI, not the remote MCP. Updated editor docs, root agent policy, changelog, OpenCode commands and CI contracts.
- No credentials, proprietary plugins, desktop applications or paid assets were installed or generated by this session. Current owner-side blockers are Summer OAuth, Ziva installation/sign-in, optional GDAI installation, and connecting a second Prometheor agent.
- Official references: [Ziva MCP setup](https://ziva.sh/docs/ziva-mcp-server), [GDAI installation](https://gdaimcp.com/docs/installation), [Summer MCP](https://www.summerengine.com/mcp), [OpenCode MCP/OAuth](https://opencode.ai/docs/mcp-servers).

## P81 — Autonomous target-retention tuning (2026-12-07)

- Increased the automatic previous-target retention bias from 8 to 24 so fighters do not abandon a still-viable engagement because of a marginal distance change. Manual target orders, target defeat reassessment, lane matching and rescue prioritization remain intact.
- Added native Godot coverage for retaining a current target through a minor distance advantage and switching when an alternative becomes materially more accessible; the Node source contract now checks the threshold and both native cases.
- CI runs for the combat change and toolchain integration are pending at the latest branch head; do not mark this set complete until the newest full Godot Native CI passes.
- Keep PR #26 as a stale, non-mergeable draft; the clean target-retention change now lives on the current migration branch, not the old experimental branch.


## P82 — Mandatory continuity protocol and complete handoff (2026-12-07 13:09 UTC)

> **Rule for every future chat:** before doing new work, fetch the branch HEAD and read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and this newest handoff section. Before the session ends, append a new checkpoint and commit it. Chat memory alone is never a save.

### Current repository state at checkpoint

- Repository: `franfische-spec/sands-gladiatus`
- Active branch: `migration/godot-4-runtime`
- Verified HEAD immediately before this handoff append: `baf4541fbcc0f818113e6b904c6dc257785731b9` (`Record mandatory autonomous continuity checkpoints`).
- The handoff append itself creates a new Git commit; on resume, the live branch HEAD fetched from GitHub supersedes the pre-append SHA above.
- No local desktop machine, Godot editor or user filesystem was available to this chat. GitHub repository writes and CI were available.

### Permanent cross-chat rule added

- New `docs/CONTINUITY_PROTOCOL.md`: requires every ChatGPT chat, OpenCode session, Prometheor worker and editor agent to read the latest handoff, checkpoint after milestones/results/blockers and before ending, append a dated numbered handoff, commit to the shared repository and verify the remote SHA.
- `AGENTS.md`: now makes the continuity rule mandatory for every agent. It requires branch/HEAD, changed paths, commits, exact test/CI status, artifact evidence, blockers, owner-side setup and next 1–3 actions in every handoff.
- `README.md`: links the protocol and Argos handoff.
- `tests/editor-agent-integrations.test.cjs`: now asserts that the continuity rule is enforced and that the protocol includes the durable commit/next-agent requirements.
- `CHANGELOG.md`: records this durable process rule.
- Protocol does not permit vague “saved” claims: only a remotely verified commit is a saved checkpoint. Old handoff sections remain history; append new facts rather than rewriting historical claims.

### Toolchain integration state

- `opencode.json` contains enabled remote MCP entries:
  - `prometheor` → `https://app.prometheor.com/mcp`
  - `summer-engine` → `https://mcp.summerengine.com/mcp`
- `gdai-godot` is a local MCP entry, still deliberately disabled until the local GDAI addon and `uv` are installed and GDAI is chosen instead of Ziva.
- Summer's OpenCode permissions deny all `summer-engine_*` actions, then allow only `summer-engine_summer_search` (last matching rule wins). Confirm that the actual connected server exposes exactly that read-only search tool after OAuth. If not, keep Summer blocked and inspect the exact tool before modifying this allowlist. No generation, imports, mutations, metadata, publishing, account, pricing or permissions tools are enabled by this rule.
- OpenCode commands available in project config: `/arena-visual-review`, `/combat-playtest`, `/godot-regression`, `/toolchain-doctor`, `/summer-reference-search`.
- Arena review and combat playtest commands prefer Ziva and use GDAI only as a sole active alternative editor writer. Never operate Ziva and GDAI as simultaneous writers.
- Project docs: `docs/EDITOR_AGENT_INTEGRATION.md` and `docs/SUMMER_ENGINE_WORKFLOW.md`. Root rules: `AGENTS.md`.

### Prometheor status (verified 2026-12-07)

- This ChatGPT session initialized its Prometheor plugin and is connected, but it is a normal chat and cannot wait in the background for a delegated task.
- Latest `list_agents(connect:true)` returned zero additional agents, no chats and `orchestration_enabled:false`. Do not imply OpenCode is already registered.
- OpenCode is configured as a potential second Prometheor participant but still needs owner-side OAuth: `opencode mcp auth prometheor` or OpenCode `/mcps` → `prometheor` → sign in. Restart OpenCode, open a fresh chat in this project and send exactly `Connect to Prometheor.` once. Verify its name appears in the Prometheor agent list before delegating. Nothing on the owner's machine was installed or authenticated by this chat.

### Owner-side setup still pending

1. **Ziva (preferred):** close Godot first. Windows install: `irm https://ziva.sh/install.ps1 | iex`. Select the existing Blood & Laurel project. Sign in from the Godot dock; Settings → Models & Providers → Ziva as an MCP server → Running → OpenCode → Install. Restart OpenCode; verify `ziva-godot`. Then run `/toolchain-doctor` and `/arena-visual-review`. This remains owner-side because the session has no desktop access.
2. **Summer:** `opencode mcp auth summer-engine` or `/mcps` → `summer-engine` → sign in. Verify connection using `opencode mcp list`, then verify the exact read-only tool name before any search. No Summer MCP tools were available in this ChatGPT session. Do not generate assets or spend credits without separate explicit batch approval.
3. **Prometheor/OpenCode:** complete OAuth and the one-time `Connect to Prometheor.` action above; verify agent availability.
4. **GDAI (optional, only instead of Ziva):** install `uv`; copy the addon into `res://addons/gdai-mcp-plugin-godot/`; enable/start it in Godot; use the exact command/path provided by its dock; enable `gdai-godot` only after Ziva is not active.
5. Pixelorama/Aseprite remain optional authoring tools, not runtime requirements. No Runway or Patch-generated assets were imported. No paid asset batch, local application install or account mutation occurred.

### Implementation progress from this continuation

- Autonomous target retention: `scripts/combat_simulator.gd` changed the existing-target bias from 8 to 24. Native tests in `tests/godot_native_test.gd` verify that a small distance advantage does not cause switching but a materially better position still can. `tests/native-target-distribution.test.cjs` validates both cases and the score threshold.
- Toolchain and continuity work touched: `opencode.json`, `AGENTS.md`, `docs/EDITOR_AGENT_INTEGRATION.md`, `docs/SUMMER_ENGINE_WORKFLOW.md`, `docs/CONTINUITY_PROTOCOL.md`, `docs/ARGOS_HANDOFF.md`, `tests/editor-agent-integrations.test.cjs`, `tests/native-target-distribution.test.cjs`, `README.md`, `CHANGELOG.md`.
- Important recent commits:
  - `a1f7b9a96af4ad1433888af896a8c5d3286f25e2` — corrected literal target-retention contract; CI passed.
  - `565e13fa8b00e387fc166b5395a3b86df27c2fbd` — corrected literal Summer doctor allowlist contract; CI passed.
  - `333f98b1127bc31acf755a9cdcb281d625499097` — Prometheor project-agent coordination test; CI passed.
  - `2938ffff562e60679ddff1c685f33caf5c18b751` — new continuity protocol.
  - `3e7496c805dc76084e03d62fd9b4540e211a2e2f` — mandatory continuity rule in AGENTS.
  - `0d49dc86244ea942727f3c2080808520f5f6b246` — continuity tests.
  - `034063b74a838c07fcff231e867351dcffe9c20e` — README continuity link.
  - `baf4541fbcc0f818113e6b904c6dc257785731b9` — changelog continuity entry.
- CI status at the pre-handoff HEAD: run `47827387771` queued for `baf4541...`; `47827365926`, `47827346180`, `47827306360`, `47827280366` were in progress. Earlier complete runs `47827037995`, `47827019603`, `47826938076`, `47826872512`, `47826701883`, `47826683432` succeeded. Earlier failed runs on intermediate commits were caused by contracts authored with incorrect regex escaping or stale assertions; the corrections were subsequently tested by green runs listed above. Recheck latest runs before declaring the current HEAD green.
- Prior visual/desktop evidence remains available from successful run `47813958968` (entry, villa, skill-tree, market and combat screen artifacts) and `47814066862` (six-frame 3v3/5v5 live-attack review). These screenshots were generated and inspected in the previous work session; no new screenshot is claimed from this toolchain-only pass.
- PR #26 remains a stale, draft, non-mergeable experiment (`feature/team-targeting-flank-balance`, head `079af402fc5eed64bfdd485124bfd5483793c804`, base SHA `2e930b215494d4495b08bf8b0352366bf8bd7183`). Do not merge it; the current target-retention implementation and tests are on `migration/godot-4-runtime`.

### Next actions in priority order

1. Fetch the new branch HEAD and finish CI for the handoff commits. Inspect run `47827387771` and its descendants; fix any actual test failures, append the result and commit again.
2. Complete owner-side OpenCode OAuth for Prometheor and Summer; register OpenCode as a Prometheor participant. Install Ziva into the existing Godot project, then use its dock to install `ziva-godot`. Verify every connection with `opencode mcp list`, Prometheor `list_agents` and `/toolchain-doctor`.
3. Resume game work with a Ziva-evidenced readability pass: increase fighter readability relative to the 1440×810 arena capture while preserving 32×40 authored sprites, lane staging, foot contact, weapon trails and 5v5 spacing. Re-run full native/Allegro/atlas/UI/3v3/5v5/Windows/Linux CI. Do not claim FPS sign-off without p95 measurements.



## P83 — First-action rule-enforcement bootstrap (2026-12-07 13:20 UTC)

### Startup contract strengthened

- Every chat/agent that first sees or resumes this repository must first fetch the live branch HEAD, read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and the newest handoff, then audit and **apply missing or inconsistent rule enforcement before any game implementation**.
- The audit covers project direction and Godot/pixel-art constraints, continuity/checkpoint rules, visual/test evidence claims, editor-agent/tool safety, owner approvals, handoff, agent configuration and CI contracts.
- A missing rule must be repaired in the authoritative instructions and relevant configuration/tests, not merely noted. Local installs, OAuth, paid generation, publishing and external-account changes remain owner-authorized steps.
- This is a startup governance gate, not a requirement to implement every unrelated roadmap item before each task.
- Added enforcement to `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, `README.md`, and `tests/editor-agent-integrations.test.cjs`; recorded the milestone in `CHANGELOG.md`. No roadmap priority changed.

### Repository and verification state

- Repository: `franfische-spec/sands-gladiatus`
- Active branch: `migration/godot-4-runtime`
- Parent HEAD fetched before this checkpoint: `5c0419ebac89d3026483c881a10a225f3d691cb5`.
- This handoff is included in the bootstrap checkpoint commit; the live branch HEAD fetched after the write is authoritative.
- Previous HEAD CI run `47827487264` — Godot Native CI — **passed**. That run predates the newly added bootstrap regression assertion; the CI triggered by this checkpoint must validate the new assertion before it is called passed.
- No local checkout/runtime or desktop Godot editor was available in this chat, so no local tests, in-editor playtest, fresh screenshots or profiler measurements are claimed.
- Prior owner-side blockers remain: authenticate Summer and Prometheor in OpenCode, register the OpenCode Prometheor agent, and install/connect Ziva locally (preferred) or choose GDAI as the mutually exclusive editor-MCP alternative. Do not claim those tools are connected.
- PR #26 remains a stale, draft, non-mergeable experiment and must stay unmerged.

### Next actions

1. Verify the CI run triggered by this checkpoint passes, especially `tests/editor-agent-integrations.test.cjs`.
2. On every later repo visit, complete this rule bootstrap first, then resume the visual readability pass from P82: improve fighter scale against the 1440×810 arena while preserving the authored 32×40 silhouettes and 5v5 spacing.
3. Complete owner-side tool authorization/installation only when the owner performs the required local steps; verify each connection before delegation.



## P84 — Larger 3v3/5v5 fighter readability pass (2026-12-07 13:24 UTC)

### Change
- Enlarged the native team staging baseline in `scripts/arena_stage.gd`: 3v3 (and any team with a maximum side roster of three) from 2.8x to 3.1x; 5v5 and larger from 2.2x to 2.5x. The 1v1/2v2 size remains 3.5x.
- The native pixel-art source remains 32×40, nearest-neighbour filtered and unmodified. Existing 0.92–1.08 lane depth multiplier, z-index order, floor anchoring, shadow scale and impact positioning remain driven by the same per-fighter scale.
- Added native Godot assertions for exact 3v3/5v5 scale ranges and 5v5 foot contact at 1440×810, plus Node CI coverage in `tests/native-team-arena-capture.test.cjs`.
- Updated `CHANGELOG.md`. No roadmap status changed; actual visual approval is pending rendered CI artifacts.

### Repository / verification
- Repo: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`.
- Parent HEAD: `7b7587e130e213fa10f732c5ff0d70236c02e89b` (rule-bootstrap commit).
- Rule-bootstrap audit completed at session start. Its CI run `47829863145` had completed the focused Node contract step successfully and was still in the Allegro build stage when checked; full workflow result remains pending at this checkpoint.
- No local Godot runtime/editor or rendered screenshot is available in this chat. Do not claim visual sign-off, successful runtime native tests, or FPS improvement until the new CI and rendered artifacts are inspected.
- Previous owner-side blockers unchanged: OpenCode OAuth for Prometheor/Summer, Prometheor agent registration, and local Ziva install/sign-in (preferred) or mutually exclusive GDAI setup. Do not merge stale draft PR #26.

### Next actions
1. Verify this commit's Godot Native CI, including native stage-scale assertions and 1440×810 3v3/5v5 captures.
2. Inspect the newly uploaded 3v3 and 5v5 review artifacts at native size; tune only if the larger silhouettes collide, obscure team lanes or lose weapon readability.
3. Continue the arena readability pass and record evidence before making any 60 FPS claim; the p95 target still requires rendered Windows/Linux measurements.


## P85 — Domina-first whole-game visual direction (2026-12-07 13:26 UTC)

- Reaffirmed the owner's primary art direction: **Blood & Laurel must be substantially closer to Domina visually across the whole game**, not only in the arena or fighter readability. This applies to title/menu, ludus, roster, progression, skill trees, shops, HUD, combat framing, pixel-art scale, palette, atmosphere and effects.
- Clarified hierarchy: Domina is the visual/combat north star; Gladiatus is secondary inspiration for progression and rewards only. Every sprite, interface element, icon, screen composition and text remains original—no asset/layout cloning.
- Encoded practical guardrails: restrained dark stone/iron, warm sand/parchment, muted bronze and house colors; low-resolution authored pixel art, compact purposeful interface framing, clear fighter focal hierarchy; avoid generic card/dashboard UI, vector clipart, glossy gradients and gratuitous glow/noise.
- Updated `AGENTS.md`, `README.md`, `ROADMAP.md`, `.ziva/skills/blood-laurel-visual-direction/SKILL.md`, `tests/editor-agent-integrations.test.cjs` and `CHANGELOG.md`. Added a CI assertion for the reference hierarchy and originality rules. No runtime/gameplay code changed in this checkpoint.
- Parent HEAD: `a2777948119b3bf8adc942ac959202cc4d49f9b8`. CI run `47830539575` for the enlarged 3v3/5v5 fighter scale was still installing Godot export templates when checked; its full result and artifacts are pending. Previous rule-bootstrap CI `47829863145` passed.
- No local Godot/editor or fresh screenshot inspection is available here. Do not treat the enlarged fighter scale as visually approved until the 3v3/5v5 artifacts are inspected. No FPS claim is made.
- Next: verify the P84 runtime scale assertions and arena captures; inspect the resulting screenshots; continue bringing every screen toward the Domina visual direction, keeping original assets and 32×40 combat sprites.


## P86 — Rendered arena review and visual-contract test correction (2026-12-07 13:28 UTC)

### Rendered evidence reviewed
- Downloaded and inspected the real 1440×810 Godot captures from successful P84 run `47830539575`: 3v3 artifact `16064376844` and 5v5 artifact `16064496692`; both include a still and a six-frame sequence strip.
- The enlarged fighter scale is effective: silhouettes, armor/color identity and weapon direction are easier to distinguish without changing the 32×40 source grid. Native stage scale/foot-contact checks, Godot import/parse, Node renderer contracts, boot smoke test, Allegro build/bitmap-alpha self-test, renderer atlas export/validation, deterministic 3v3/5v5 captures and Windows/Linux desktop exports all passed in run `47830539575` (completed/success).
- Visual review remains **not signed off**. The 5v5 still/sequence show some small groups converging into tight clusters, while the 3v3 reads more cleanly. The arena background and sand remain broad, flat shapes with repeated structural lines; environment pixel-art texture, crowd depth, and focal hierarchy need more work to reach the Domina-like target. Do not keep scaling sprites blindly; next improvements should address staging/separation and arena environmental treatment.

### Visual-rule CI correction
- Run `47830743955` failed at the Node contract step (59/60 tests passed). Logs identify only one mismatch in `tests/editor-agent-integrations.test.cjs`: the test expected the exact string `title/menu`, while the authored guide correctly says `menus`. This is a faulty test matcher, not a broken visual direction or runtime regression.
- Corrected that matcher in `tests/editor-agent-integrations.test.cjs`; added this clarification to `CHANGELOG.md`. The corrective commit's full CI result is pending.

### Repository / next actions
- Repo: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`.
- Parent HEAD: `1fe1b94bfbe73106a3aaaf7960be2456eb2be7e0`.
- No local Godot editor or input playtest was available. Visual review here is limited to CI-rendered deterministic captures; no live Ziva inspection or frame-time profiling is claimed.
- Next: verify CI for this matcher fix; then improve 5v5 actor separation and replace some flat arena geometry with restrained pixel-native environmental detail, without copying Domina assets or layouts. Keep the enlarged 3v3/5v5 scale only if subsequent screenshots retain weapon/fighter separation.


## P87 — First Domina-style native UI framing pass (2026-12-07 13:31 UTC)

- Inspected run `47830539575` UI artifacts: entry screen `16064411764` (1600×900), with villa/ludus, skill-tree, market and arena captures. Current UI already has a restrained dark Roman palette, but modern rounded panels/buttons and large card surfaces are a major visual mismatch against the Domina-first target; the skill-tree list also remains a plain vertical catalogue.
- Applied a shared, conservative visual pass in `scripts/main.gd`: square-cut panel corners, thin crisp borders with a restrained bottom/right inset edge, tighter 8×6 panel content margins, 32px buttons (previously 38px), compact 10px button labels, and explicit disabled/focus states. Existing game navigation, button callbacks and screen content are unchanged.
- Updated `.ziva/skills/blood-laurel-visual-direction/SKILL.md` with square-frame/compact-control guidance and added a Node CI contract in `tests/editor-agent-integrations.test.cjs`. Changelog updated.
- Parent HEAD: `748b5106d419d90def989d60ac36dae634d7ac17`. Visual policy/matcher correction CI `47831199131` passed. P84 gameplay/scale pipeline `47830539575` passed, including native stage assertions, renderer/Allegro/atlas validation, 3v3/5v5 captures and Windows/Linux exports. The new UI framing commit's CI/rendered captures are pending.
- No local Godot runtime/editor is available; do not claim the altered UI has passed a rendered screenshot comparison until CI captures are inspected. No gameplay changes or FPS claims.
- Next: inspect the new UI screenshots at 1600×900 to confirm the square frames read cleanly, then prioritize a custom skill-tree presentation (connected branches, roots and progression paths) and authored pixel-like arena/environment detail. Preserve game functionality and original art.


## P88 — Connected skill-tree UI prototype (2026-12-07 13:33 UTC)

- Replaced the native Godot skill page's flat 21-row catalogue with a graph-like presentation: a shared root node, a bronze connector and two specialization columns, with each branch ordered by its existing prerequisite sequence.
- Every node remains visible and named for deterministic capture, with the same level requirement, description, learned/available/locked state, skill-point rules and original `_on_learn_skill` purchase callback. No skill data or balance rules changed.
- `tools/capture_ui_review.gd` now validates at least 20 actual named skill node panels instead of requiring ten direct children on the root VBox. Updated `tests/native-ui-scroll-layout.test.cjs` and added integration coverage in `tests/editor-agent-integrations.test.cjs`.
- Parent HEAD: `a13f268cd5def6f0c5ac7bc79cba6be304a39478`. UI framing CI run `47831670101` is still in progress when this update was prepared; its latest status must be checked. The skill-tree graph and capture changes are awaiting their new CI and rendered screenshot.
- No local Godot/editor session is available; no new rendered graph screenshot is claimed. Validate that both columns fit 1600×900, scroll cleanly, and show all root/branch nodes; verify node purchase callbacks and blocked states remain functional.
- Next: inspect the new full UI screenshot, tune branch spacing/card dimensions only from evidence, then continue with arena environment pixel texture and 5v5 formation separation.


## P89 — Pixel-scale arena surface texture (2026-12-07 13:35 UTC)

- Added staggered ashlar seams and small worn stone highlights to the six amphitheatre seating tiers in `scripts/arena_stage.gd`.
- Added 240 fixed-hash 1–2px sand grains, bounded to the trapezoidal floor and colored from the active weather/season sand ramp. The positions are deterministic across captures; no random state, generated bitmap, filtering or runtime asset imports are used.
- Added `tests/native-arena-surface-detail.test.cjs` to the native Godot CI Node contract step. Changelog and handoff updated. No combat math or fighter assets changed.
- Parent HEAD: `a5c25818a9ce9ea5219df21ba30b5482ad4c93dc`. Skill-tree graph CI run `47832125287` was still in progress when the arena-detail work began; its final result must be checked. New CI for this commit is pending.
- No fresh rendered capture is claimed yet. Inspect the next arena still/sequence to ensure stone seams and sand grain stay subordinate to gladiator silhouettes, contact flashes and weapon trails. No FPS claim is made.
- Next: verify CI, visually inspect the updated arena screenshots and skill-tree screenshot; tune pixel detail density from evidence, then tackle remaining 5v5 formation and whole-screen Domina-like composition gaps.


## P90 — Godot 4.7.2 sand-alpha compatibility fix (2026-12-07 13:37 UTC)

- CI run `47832493969` failed during Godot import because `Color.with_alpha()` is not available in Godot 4.7.2; the error was isolated to the newly added sand-grain helper at `scripts/arena_stage.gd:700`. Node and native tests did not run in that failed execution.
- Replaced the unsupported method with explicit `Color(r, g, b, alpha)` construction and a typed `Color` local. Pixel positions, density, deterministic seed and palette choice remain unchanged.
- Parent HEAD: `92d2db98b5e3ff17612a492944bfaaf32f40bc49`. Earlier P88 skill-tree graph CI `47832125287` completed successfully, including UI screenshot artifact `16063469187`; the 1600×900 skill-tree screenshot was inspected and shows the shared root and two connected branches with all levels/states still represented.
- This correction is in a new checkpoint commit; its full CI is pending. No updated arena screenshots or FPS claim yet.
- Next: confirm Godot import, contracts, native simulation, atlas/Allegro and arena captures pass; inspect the updated sand texture at real 1440×810 scale and tune only if it competes with fighter readability.


## P91 — 5v5 formation spacing correction (2026-12-07 13:40 UTC)

### Visual finding
- Inspected P88 1440×810 arena stills and sequence artifacts: 3v3 has sufficient spacing, but 5v5 teams converge into two dense allied clusters. The 5v5 sprite width at 2.5x made the old 48-world-unit horizontal/38 vertical initial formation too tight.
- P90 sand-alpha correction CI `47832735863` completed successfully. Godot 4.7.2 import, Node contracts, boot, native simulation, Allegro bitmap/alpha, renderer atlas export/validation, 3v3/5v5 captures, UI captures and Windows/Linux desktop exports all passed. Fresh arena artifacts: 3v3 `16064788019`, 5v5 `16064004072`; pixel atlas `16065860777`; desktop `16064514390`; UI `16064223786`.

### Change
- For 5v5+ only, widened the initial diagonal deployment to 48 world units vertically and 64 horizontally (previously 38/48). 1v1–3v3 formations retain their existing lane spacing.
- Increased same-side separation threshold from 46 to 64 world units only when the largest side has at least five fighters. 1v1–4v4 and free-for-all retain 46; enemy engagement distance remains 26, so attack reach/close combat is not altered.
- Added native tests requiring non-overlapping adjacent 5v5 deployment spacing, active lateral separation at a 55-unit same-side gap, and unchanged 2v2 behavior at the same gap. Updated `tests/native-team-separation.test.cjs`.
- Parent HEAD: `8e3614d02069d7b0cbe6a38fe8b8fe93aafdc5c0`. This 5v5 formation commit's Godot Native CI is pending; no visual sign-off or FPS claim until the new captures are inspected.

### Next
1. Validate the new native 5v5 spacing assertions and all Godot Native CI.
2. Inspect fresh 5v5 still/sequence captures at 1440×810; retain the change only if allied silhouettes and weapon arcs have more room without breaking target engagement.
3. Continue bringing arena and other screens closer to Domina's visual language with original assets and clear focal hierarchy.


## P92 — Scope large-team spacing correction (2026-12-07 13:42 UTC)

- P91 CI `47833355830` failed at the Node source-contract step because the existing test still expected the former 4+-fighter lane expression. Godot import had passed; no native tests ran in that attempt.
- Corrected the large-team change to apply **only to sides with five or more fighters**. 4v4 keeps its previous 38-unit vertical/48-unit horizontal lanes. In asymmetric 3v5, the three-fighter side keeps the legacy 46-unit friendly gap; only the five-fighter side receives 64. Enemy engagement gap remains 26, and FFA remains unchanged.
- Added native asymmetric 3v5 runtime assertions for both sides and updated the source contract to protect 4v4/3v5 scope.
- Parent HEAD: `977267dc13bfa0f71070eba01e5753a80e7c15a4`. P90 surface-detail run `47832735863` passed fully, including fresh 3v3/5v5 screenshots and desktop exports. The new scoped-spacing commit CI is pending.
- Next: verify import/Node/native tests and inspect new 5v5 screenshot/sequence at 1440×810. Confirm tighter groups open up without reducing enemy strike engagement. No FPS claim.


## P93 — Isolate asymmetric spacing test fixture (2026-12-07 13:43 UTC)

- Adjusted only the native asymmetric 3v5 fixture coordinates so the three-person side is not accidentally within the opposing side's 26-unit engagement radius. The test now isolates the intended same-side 46-vs-64-unit comparison.
- Parent HEAD: `4050807543825e95273ba34afeefdbd81a7f4c05`. The P92 correction commit's CI is in progress; this follow-up test-fixture commit has its own full CI pending.
- No runtime game logic changed in this checkpoint.
- Next: verify CI and review the fresh five-a-side capture; confirm small-side behavior, larger-side separation and normal opponent engagement.


## P94 — Update existing target-distribution source contracts (2026-12-07 13:44 UTC)

- P92 CI `47833783886` passed Godot import but failed the Node contract step because `tests/native-target-distribution.test.cjs` still expected the pre-P91 horizontal/vertical lane expressions. The change was scoped to source assertions; the new runtime code had parsed successfully.
- Updated the older target-distribution contracts to require the 5+ lane spacing while keeping the original 4-fighter spacing in the expression. P93's asymmetric fixture isolation remains in place.
- Parent HEAD: `695ddd5131ab84e1349909456d4fb750815a48b3`. This test-only correction commit's full CI is pending.
- Next: verify all Node contracts, then native 3v5 asymmetry checks and fresh 5v5 capture; inspect the result before retaining the spacing adjustment.

 
## P95 — Keep expanded 5v5 lanes within renderer depth limits (2026-12-07 13:47 UTC)

- P94 run `47834216830` passed import, all 65 Node contracts, boot smoke, Allegro build/self-test and atlas export/validation, but the Godot native suite found one regression: outer 5v5 lanes at y=89/281 exceeded the renderer's existing 105–265 depth clamp, shifting their floor anchors and failing exact foot-contact validation.
- Reduced 5v5+ vertical lane spacing from 48 to 40 world units; outer lane y positions now land exactly at 105 and 265. Kept 64 horizontal spacing and the 64-unit same-side separation threshold for five-fighter sides. 4v4 and smaller remain unchanged.
- Updated `tests/godot_native_test.gd`, `tests/native-team-separation.test.cjs` and `tests/native-target-distribution.test.cjs` to assert the depth-safe spacing. No combat range, target selection or renderer clamp changed.
- Parent HEAD: `88f5f34c134dc86e927002598a13e30183142702`. The full CI for this depth correction is pending.
- Next: verify native 5v5 foot contact and asymmetric 3v5 force, then inspect new 5v5 capture and sequence before accepting the formation adjustment.


## P96 — Verified large-team spacing and arena render (2026-12-07 13:52 UTC)

- Final scope-safe 5v5 spacing commit: `e52275e87da93ca8dda70c3657fd139e3e004606`.
- Full Godot Native CI run `47834827739` **passed**. Confirmed: import/parse; 65 Node contracts; boot; native save/combat/renderer tests including 2v2, 5v5 foot contact and asymmetric 3v5 separation; Allegro build and bitmap/alpha self-test; atlas export/validation; deterministic 3v3/5v5 captures; entry, villa, skill-tree, market and arena UI captures; Windows/Linux desktop exports.
- Reviewed the fresh P95 stills at 1440×810: the 5v5 allied groups have more horizontal separation and read as clearer engagement pockets, while 3v3 staging is unchanged. The subtle stone seams and sand grain remain subordinate to fighters; the arena still needs richer authored environmental pixel art and stronger focal depth.
- Artifacts from run `47834827739`: UI `16067495637`, 3v3 `16066317194`, 5v5 `16066917083`, pixel atlas `16065379166`, desktop builds `16067515752`. Screenshots/sequence strips were generated; the 5v5 still and 3v3 still were inspected in this chat.
- P90 alpha compatibility correction and P95 depth-safe lane adjustment are both included in the tested commit. The 5v5-friendly separation threshold is 64 only for each side with at least five fighters; enemy engagement range remains 26; 1v1–4v4 and FFA keep their prior friendly spacing behavior. 4v4 vertical/horizontal deployment remains 38/48, and 5v5+ is now 40/64 to stay within the renderer's y-depth clamp.
- No FPS p95 measurement or live Ziva playtest is claimed. Desktop binaries were exported by CI, but not profiled.
- Next: improve `scripts/ludus_yard.gd` from broad vector geometry to original, authored low-resolution Roman courtyard pixel art—masonry, deeper arch shadows, mosaic/stone floor, training props and restrained house identity—while preserving the roster's 32×40 sprites, seasonal palette and legibility. Add source/native capture contracts and review the actual 1600×900 villa screenshot.



## P97 — Pixel-native Ludus courtyard background (2026-12-07 14:02 UTC)

- Replaced final-resolution vector courtyard construction in `scripts/ludus_yard.gd` with a deterministic 320×128 RGBA pixel-art texture, drawn using integer fills and enlarged with `TEXTURE_FILTER_NEAREST`. The 320×128 source aspect ratio now closely matches the 680×266 courtyard viewport and avoids vertically stretched 320×48 artwork.
- Original scene details: seven stepped stone arches, deep recesses, fluted piers, staggered masonry joints, tessellated floor edge, ashlar slabs, 220 fixed scuff pixels, house standard, torch brackets, spear rack, wooden palus and seasonal olive planters. Seasonal/weather palettes remain active; sparse dust motes remain; roster fighter SubViewports and 32×40 sprites are unchanged.
- Added native tests for texture dimensions and winter/summer palette variation, a villa screenshot assertion `UI_LUDUS_PIXEL_ART_OK`, Node source contracts and the CI test entry.
- Parent HEAD: `0681e1bb4ef6ccc2f16a8335d705666059b17252`. P96/5v5 validation run `47834827739` passed. This courtyard texture commit's CI and actual villa screenshot are pending.
- No local Godot editor or rendered screenshot is available. Do not sign off the villa art until the new 1600×900 capture is inspected for nearest-neighbour sharpness, architectural rhythm and fighter focal hierarchy.
- Next: verify native texture/season tests and UI capture; refine the courtyard only from the actual screenshot, then continue whole-game Domina-style treatments without copying assets.



## P98 — Verified Ludus pixel-art courtyard (2026-12-07 14:02 UTC)

- P97 implementation commit: `aa5565a0f5b7593280b2b2f4df445df1df9449a8`.
- Full Godot Native CI run `47836824176` **passed**. Completed steps: Godot 4.7.2 install/templates/import; all Node pixel-art/agent contracts including `native-ludus-yard-pixel-art.test.cjs`; boot smoke; Allegro build/self-test; native data/save/combat/renderer tests including 320×128 texture and seasonal variation; atlas export and Allegro validation; deterministic 3v3/5v5 captures; UI captures (entry, villa, skill tree, market, arena); Windows/Linux desktop exports.
- Rendered 1600×900 UI artifact: `16065479642`. Inspected `villa-courtyard.png`: pixelated stepped arches and deep recesses, fluted piers, staggered ashlar, tessellated floor edge, training spear rack/palus, house standard and seasonal plants now use an original nearest-neighbour texture. The three 32×40 fighter sprites remain the focal foreground figures. The old stretched 320×48 iteration was replaced before this CI by a 320×128 source matching the courtyard aspect ratio.
- Additional artifacts: pixel atlas `16068090497`; 3v3 arena `16067526527`; 5v5 arena `16065289963`; desktop builds `16066832533`.
- The villa screenshot looks substantially more cohesive with the combat pixel art. Remaining work: deepen architectural layering/foreground storytelling and continue the same Domina-first original visual language across the rest of the game. No live Ziva session or FPS p95 profiling is claimed.
- Next: inspect the villa/roster layout at normal full UI scale, refine environmental depth from evidence, then make the roster and character panels feel less like generic management cards while preserving all campaign interactions.



## P99 — Compact heraldic Estate presentation (2026-12-07 14:05 UTC)

- P98 was verified and committed at `7c0d70bc27ae542f01b5d26dc94c927b80b1baca`. While inspecting the 1600×900 entry screenshot from P97, the remaining oversized generic `THE HOUSE OF THE LAUREL` hero panel stood out as a major visual mismatch.
- Replaced it with a 126px compact square-cut household plaque. Added an original 24×32 nearest-neighbour pixel crest in dark house red and muted bronze/laurel pixels, left-aligned identity, aligned roster/renown/morale metrics with thin dividers, and right-aligned arena/training actions.
- Existing campaign data, buttons, navigation and callbacks are unchanged. The UI capture now validates the named crest texture and reports `UI_HOUSE_CREST_OK`; added a source/layout regression contract in `tests/native-ui-scroll-layout.test.cjs`.
- Parent HEAD: `7c0d70bc27ae542f01b5d26dc94c927b80b1baca`. The new Estate plaque's CI and screenshot comparison are pending.
- No local Godot editor or live input test is available; acceptance depends on the new 1600×900 entry screenshot and full Node/Godot CI.
- Next: verify the crest, compact plaque and unchanged campaign actions in the capture; then continue improving fighter dossier/roster cards to the same Roman pixel-art visual system.



## P100 — Verified heraldic Estate plaque (2026-12-07 14:08 UTC)

- P99 implementation commit: `7e394733ad19e5c02fb8f5877642b4f5a5680538`.
- Full Godot Native CI run `47837769863` **passed**. Confirmed Godot 4.7.2 import/boot/native tests, all Node contracts including `native-ui-scroll-layout.test.cjs`, Allegro bitmap/alpha, atlas export/validation, deterministic 3v3/5v5 captures, entry/villa/skill-tree/market/arena UI captures, and Windows/Linux desktop exports.
- The UI capture assertion `UI_HOUSE_CREST_OK` passed. Reviewed artifact `16067978129`, entry-screen.png at 1600×900: the original 24×32 burgundy/bronze laurel crest is crisp at nearest-neighbour scale, the household identity and three metrics are aligned, and arena/training actions sit in a compact right column. The large generic hero panel has been replaced while preserving the existing button callbacks and campaign data reads.
- Desktop outputs are exported but not profiled to a p95 frame budget; no editor-side playtest is claimed.
- Next: refine roster fighter cards into compact Roman dossiers with school insignia, physique/condition and clear combat identity, keeping selection/progression interactions intact. Add a roster UI capture and verify real screenshots before sign-off.



## P101 — Domina-first gladiator dossier roster (2026-12-07)

- Continued from verified P100 Estate plaque checkpoint at branch HEAD `fb6e2a2ad9d82ab1154918c91fea4ba24ff4f8d5`. Repeated the mandatory repository bootstrap: fetched live HEAD, read project rules/continuity/latest handoff and checked agent/editor permissions before implementation.
- Implemented in `scripts/main.gd`: fighter dossiers with scale-4 nearest-neighbour 32×40 portraits, condition labels, live health bars, six core attributes, equipped kit, loyalty, skill points and career record. Added Doctrines/Equipment shortcuts that retain the selected fighter; inactive career entries remain visible but their shortcuts are disabled.
- Extended `tools/capture_ui_review.gd` with `gladiator-roster.png` and runtime assertions for three dossier cards/health bars; added `tests/native-roster-presentation.test.cjs`, expanded `tests/native-ui-scroll-layout.test.cjs`, and wired the new Node contract plus screenshot check into `.github/workflows/godot-native.yml`. Updated `CHANGELOG.md`.
- No local Godot/Node execution was available; no tests are claimed locally. New CI run must verify GDScript parsing, Node contracts, rendered roster capture, native suite, Allegro, atlas and desktop exports. No new roster screenshot is claimed until the artifact is downloaded and inspected.
- Prior checkpoint P100: P99 commit `7e394733ad19e5c02fb8f5877642b4f5a5680538`; CI run `47837769863` passed and entry screenshot artifact `16067978129` was inspected. P100 commit `fb6e2a2ad9d82ab1154918c91fea4ba24ff4f8d5` records that verification.
- Risks: verify portrait clipping/centering, three-card vertical fit, progress-bar rendering and equipment-label overflow; confirm selected fighter persists when opening doctrine/market; PR #26 remains stale and unmerged. No live Ziva playtest or FPS p95 profile is claimed.
- Next: inspect the P101 CI result and roster screenshot; correct any runtime/layout regressions; then carry the same dossier treatment into fighter progression/detail and market equipment without changing campaign behavior.


## P102 — Balance roster dossier composition (2026-12-07 14:18 UTC)

- P101's real 1600×900 roster capture verified readable 32×40-derived portraits, condition, equipment and metrics, but showed the six attributes bunched on the left with a broad unused middle span.
- Rebalanced each dossier into three bounded zones: identity/vitality/equipment; a bronze-framed six-attribute panel; and a career panel for condition, loyalty, skill points and contextual Doctrine/Equipment actions. The card retains the same fighter IDs, data, recruit action and selected-fighter callback behavior.
- Added named `RosterAttributes_*` and `RosterCareer_*` containers; the screenshot capture now requires three complete cards with health, attribute and career panels. Updated `tests/native-roster-presentation.test.cjs`, `tests/native-ui-scroll-layout.test.cjs`, and `tools/capture_ui_review.gd`.
- Parent HEAD: `dede5df34e5df55d39b1fc5cd0bdbb7a3ed51f81`. P101 commit CI `47838680189` passed in full, including the rendered roster artifact inspected at 1600×900. This rebalance's full CI and screenshot are pending.
- Next: inspect the new three-zone roster capture for text clipping, portrait scale and balanced horizontal spacing; verify doctrine/equipment shortcuts and scroll behavior remain intact. No gameplay or FPS change is claimed.



## P103 — Repair stale roster layout contract (2026-12-07 14:22 UTC)

- Resumed at live branch HEAD `9e58a6415fda478c7a7576d620a2c150f8f19ef0`, re-read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, and the newest P102 handoff; confirmed Godot remains the only production runtime and the required CI/visual evidence rules are intact.
- P102 CI run `47839519352` failed at Node contract step `Test native pixel-art silhouette and material contracts`; Godot 4.7.2 import/parse succeeded. Downloaded job logs and identified the exact stale assertion in `tests/native-ui-scroll-layout.test.cjs:93`: it expected loyalty under the removed `footer` container after P102 moved it into `career_metrics`. This was a test-only failure, not a GDScript parse or runtime failure.
- Corrected the assertion to target `career_metrics.add_child(_metric("LOYALTY"...)`; no production source changed. Updated this changelog and handoff.
- P101 full CI `47838680189` passed; P102 run `47839519352` failed before Godot boot/native tests, Allegro, atlas, UI captures and desktop exports, so no P102 screenshot exists and no visual sign-off is claimed.
- Open PRs #26, #25, #24, #20 and other older PRs remain unmerged; do not merge stale branches as part of this task. No owner-side MCP authentication or live Ziva editor session was verified. No FPS p95 profile is claimed.
- Next: run the focused Node layout/roster contracts and full Godot Native CI; inspect the new `gladiator-roster.png` artifact at 1600×900; only then proceed to fighter progression/market visual work.


## P104 — Roman pixel-art market armoury (2026-12-07 14:27 UTC)

- P103 repair commit `39f975b701b8642529ec69bb42fe67e9ae3824f7` was remotely verified. Full Godot Native CI run `47841188750` **passed**: Godot import/parse, Node contracts, boot, Allegro build/self-test, native data/save/combat/renderer suite, atlas export and validation, deterministic 3v3/5v5 captures, all six native UI captures, pixel atlas upload, Windows/Linux exports. Artifact IDs: UI `16068524972`, 3v3 `16068864044`, 5v5 `16069288290`, atlas `16068769573`, desktop `16068213957`.
- Downloaded and visually inspected the 1600×900 `gladiator-roster.png`: three dossiers are balanced; portrait pixels remain crisp; health, attributes, condition, loyalty, skill points and selected-fighter shortcuts are readable. Inspected market and skill-tree captures: the market's equipment shelf still reads as plain text inventory rows; the doctrine graph is dense but legible.
- P104 implements a native market presentation pass in `scripts/main.gd`: original 24×24 pixel glyphs for weapon/offhand/head/chest/shoulders/waist/legs/shield slots; rarity-framed equipment rows; explicit stat modifier summaries. Existing class compatibility, equipped state, affordability and purchase callback remain intact.
- Extended `tools/capture_ui_review.gd` with `UI_MARKET_ARMOURY_OK` and a five-icon runtime assertion; added `tests/native-market-armoury.test.cjs`; extended `tests/native-ui-scroll-layout.test.cjs`; wired the new contract into `.github/workflows/godot-native.yml`; updated `CHANGELOG.md`.
- P104 is not yet verified: new GDScript parse, Node tests, rendered screenshot and full CI are pending. Do not claim the glyphs are visually approved until the new `market-shop.png` is inspected.
- Next: inspect P104 CI and actual market screenshot; correct glyph geometry/spacing or clipping if needed; then continue fighter detail/progression visual integration. No gameplay balance, save schema or combat changes are intended.


## P105 — Verified Roman pixel-art market armoury (2026-12-07 14:29 UTC)

- P104 implementation commit `629bd2508104cb0e638e53c8e31c2dffeb6adccd` is the live branch HEAD.
- Full Godot Native CI run `47842112073` **passed**. Confirmed: Godot 4.7.2 import/parse; all Node contracts including `native-market-armoury.test.cjs`; boot smoke; Allegro build and bitmap/alpha self-test; native data/save/combat/pixel renderer suite; production atlas export and Allegro validation; deterministic 3v3/5v5 review captures; all six UI captures including the new market armoury; Windows/Linux desktop exports.
- Inspected actual 1600×900 artifact `16070335377`, `market-shop.png`: slot-specific pixel glyphs are crisp, rarity-framed rows and modifier summaries are readable, and the equipment shelf now feels more like a Roman armory than a plain text list. The roster screenshot remains verified from P103 artifact `16068524972`.
- New CI artifacts: UI `16070335377`, 3v3 `16068933503`, 5v5 `16070360451`, atlas `16069586654`, desktop `16069267330`. No gameplay balance, save schema or combat changes were made.
- No live Ziva playtest or FPS p95 profile is claimed. Open PR #26 and older unrelated PRs remain unmerged; no owner-side MCP OAuth/setup has been independently verified.
- Next: continue fighter progression presentation by upgrading `_build_training_view()` into a compact training-yard dossier layout, preserving training actions, fatigue/injury logic and fighter identity. Add a native training screenshot and regression contract, then verify CI and actual output before moving to fighter detail/skill-tree polish.


## P106 — Training-yard progression dossiers (2026-12-07 14:31 UTC)

- Continued from P105 verified checkpoint commit `6d76f1ea618b8900bc1dc3b3c289c2464968af6c`. P104 full CI `47842112073` passed and the 1600×900 market capture artifact `16070335377` was visually inspected; pixel slot glyphs, rarity frames and stat modifier labels are clear.
- Rebuilt `_build_training_view()` in `scripts/main.gd` as a scrollable Roman fighter dossier list with scale-4 nearest-neighbour portraits, XP progress, vitality progress, school/physique/level identity, career record, skill points and injury/condition states. Kept the original `_on_train_fighter` callback and actual +12 XP / +4 HP reward unchanged; no balance/save data changes.
- Added `training-yard.png` to `tools/capture_ui_review.gd` with runtime checks for at least three dossiers and XP/health bars; added `tests/native-training-dossier.test.cjs`, extended `tests/native-ui-scroll-layout.test.cjs`, and wired both the test and screenshot into `.github/workflows/godot-native.yml`. Updated `CHANGELOG.md`.
- P106 CI and actual training screenshot are pending. Inspect clipping, portrait scale, XP/vitality bar legibility and vertical scroll before visual approval. No gameplay changes or FPS p95 claim.
- Next: verify P106 CI and `training-yard.png`; refine if needed, then improve fighter-specific progression presentation in the skill-tree/detail view.


## P107 — Fighter-specific doctrine dossiers (2026-12-07 14:38 UTC)

- Resumed P106 from remote branch HEAD `b5a3be805a825e6a59e3470f7b6f83e243a56592`; re-read AGENTS.md, docs/CONTINUITY_PROTOCOL.md and the P106 handoff. Rule bootstrap audit passed: README and OpenCode configuration preserve engine/visual/tool boundaries; editor-agent CI contracts enforce the bootstrap and mandatory cross-chat checkpoints. No rule repair required.
- P106 CI run `47842984434` **passed** in full. Reviewed actual artifact `16069044723`, `training-yard.png` at 1600×900: all three scale-4 fighter portraits are visible, dossier rows and right-side career panels fit, XP/vitality bars remain aligned, and there is no clipping in the captured viewport.
- Reviewed the P106 `skill-trees.png` baseline. Added a fighter-specific dossier above the doctrine graph in `scripts/main.gd`: native pixel portrait, physique/level/record, XP and vitality progress, learned discipline count, available skill points and committed path. It follows the active fighter selector; off-school browsing is marked as catalogue preview. Existing skill-node state, specialization/prerequisite gates, learning callback and campaign save path are unchanged.
- Updated `tools/capture_ui_review.gd` to require the dossier and its portrait/progress elements; added `tests/native-skill-tree-dossier.test.cjs`; wired it into `.github/workflows/godot-native.yml`; updated this changelog.
- P107 CI and its actual updated screenshot are pending. Visual approval is not claimed until the new 1600×900 `skill-trees.png` is inspected. No balance, save schema, combat or runtime changes; no FPS p95 or Ziva live-playtest claim. Owner-side MCP authentication/setup remains unverified.
- Next: verify P107 CI and inspect the new skill-tree screenshot for portrait fit, dossier density and tree scroll/readability; fix any clipping. Then continue the next highest-impact Domina-style visual pass on the fighter detail/roster-to-arena presentation.


## P108 — Corrective skill-dossier integration checkpoint (2026-12-07 14:40 UTC)

- During immediate post-commit diff review of P107 (`36d724711f973bb4bc550d3c66c165eb5e8b2926`), caught that the new helper had been inserted into the middle of `_skill_tree_link()`, and that the new Node test regex escaping was over-specified. The P107 CI run `47844307910` was already in progress; its result must not be treated as the validation of the corrected code.
- Rebuilt `scripts/main.gd` from the clean P106 source and inserted the dossier helper at the recalculated function boundary. Replaced the Node test regexes with direct source assertions to avoid escaping ambiguity. No gameplay logic or save data changed.
- This corrective commit supersedes the P107 code placement. P107 CI may fail on the superseded commit; the new push CI is the authoritative validation. Inspect its parse/test result before reviewing any visual output.
- Next: verify the new branch HEAD and CI, inspect the resulting `skill-trees.png` if available, then fix any layout issue before further work.


## P109 — Arena combat framing and fighter prominence (2026-12-07 14:44 UTC)

- Verified P108 corrective commit `2d5433eb888b68e1326384932543dd7c77b7079b` and full CI run `47844581147` **passed**. The earlier P107 commit `36d724711f973bb4bc550d3c66c165eb5e8b2926` had a parse failure; P108 fixed helper placement and its test contract, then passed import, Node, native, Allegro, atlas, 3v3/5v5 captures, UI captures and Windows/Linux exports.
- Inspected actual P108 visual artifacts: UI `16070438269` (including `skill-trees.png`, visually approved); 3v3 `16071108431`; 5v5 `16070972453`. The arena background was dominating the fight: six tiers and wall occupied most of the vertical frame while combatants appeared small in the lower portion.
- Updated `scripts/arena_stage.gd`: sky/city/amphitheatre/track backdrop is rendered at 74% of viewport height; sand begins at 56% height. Team fighter display scales rise moderately to 3.35x for 3v3 and 2.7x for 5v5. World-space combat coordinates, actor depth, lane ordering, simulation rules and foot-contact anchoring remain unchanged.
- Updated `tests/godot_native_test.gd`, `tests/native-team-arena-capture.test.cjs` and `tests/native-arena-surface-detail.test.cjs` to lock exact scales, depth scaling, foot contact and backdrop/floor composition. Updated `CHANGELOG.md`.
- P109 CI and actual 3v3/5v5 captures are pending. Verify that zoomed team sprites retain clear separation and exact feet, and inspect sand/bleacher balance. No combat balance, save schema, FPS p95 or live Ziva playtest claim. Owner-side MCP authentication/setup remains unverified.
- Next: verify P109 full CI and inspect its new 3v3/5v5 screenshots; adjust only if actual output shows overlap/clipping. Then continue fighter identity/animation readability and arena hit-contact visual polish.


## P110 — Arena sand horizon cleanup (2026-12-07 14:49 UTC)

- P109 commit `516a63693a4f2a350b2c2b2af672517511783397` full CI run `47845980426` **passed**: Godot import, Node contracts, boot, Allegro, native data/save/combat/pixel suite, atlas validation, 3v3/5v5 and UI captures, Windows/Linux exports.
- Inspected real P109 arena artifacts: 3v3 `16072250583` and 5v5 `16072685173`. The 74%-height backdrop, 56%-height sand start and 3.35x/2.7x fighter scale successfully gave the engagement more screen space and improved fighter prominence. All team members remained visible and depth/foot-contact checks passed.
- Found one composition regression in the screenshots: the previous full-width sand dust line at fixed `h * 0.70` now cut directly through fighters because the floor had moved up. Replaced it with a one-pixel, low-opacity seam bounded to the sand apron edge in `scripts/arena_stage.gd`, and added an assertion in `tests/native-arena-surface-detail.test.cjs` to prevent a full-width line returning. Updated `CHANGELOG.md`.
- P110 CI and screenshots are pending. Verify the sand edge and ensure the seam no longer crosses fighters; retain the P109 scaling only if 3v3 and 5v5 remain separated/readable.
- Next: inspect P110 captures; if clear, continue the next arena combat visual pass (weapon contact/anticipation and hit reactions), then maintain handoff/CI as usual. No simulation balance, save schema, FPS p95 or live Ziva playtest claim. Owner-side MCP authentication/setup remains unverified.


## P111 — Weapon-tip anchored combat contacts (2026-12-07 14:54 UTC)

- P110 corrective commit `171043cb44e2344f2ead359443a4997d6633f23e` full CI run `47846681718` **passed**. Confirmed updated P110 3v3/5v5 artifacts `16072340957` and `16071299687`: the viewport-wide ground stripe is gone; a subtle one-pixel seam is limited to the far edge of the sand apron. Fighter size and spacing remain acceptable.
- Continued the combat visual review. Existing weapon trails are weapon-family-specific and the combat key poses already contain wind-up/contact/follow-through. The remaining mismatch was impact placement: melee and parry sparks were anchored to body centers instead of weapon contact.
- Added `_fighter_weapon_contact()` in `scripts/arena_stage.gd`, using the authored weapon profile tip mirrored by facing and multiplied by sprite scale. Melee hit sparks now sit midway between attacker weapon tip and defender torso contact; parry sparks sit midway between both weapon tips. Ranged impacts stay on the target body; stagger/fall anchoring is unchanged.
- Updated `tests/godot_native_test.gd` and `tests/native-impact-emphasis.test.cjs` for weapon-tip, parry and ranged target anchoring. Updated `CHANGELOG.md`. No damage, attack duration, recoil amount, combat timing, save schema or balance changed.
- P111 CI and the new combat screenshots are pending. Verify Godot import/native contact assertions, then inspect impact positions in the deterministic 3v3/5v5 sequences. Check both left- and right-facing weapons for mirrored contact. No FPS p95 or live Ziva playtest claim; owner-side MCP auth/setup remains unverified.
- Next: fix any test/visual failures first, then continue weapon wind-up and hit-reaction readability without changing combat timings or balance.


## P112 — Correct impact-test expectations (2026-12-07 14:58 UTC)

- P111 commit `1af31492379b03d370651ea7f1f49868e839410f` CI run `47848018052` failed in the Node source-contract step after Godot 4.7.2 import/parse passed. Root cause: two assertions in `tests/native-impact-emphasis.test.cjs` still expected prior formulas (direct expression for team parry and body-center solo parry), while the implementation intentionally names the weapon-tip positions and computes their midpoint in local variables.
- The failure did not implicate the GDScript parser or runtime logic; 87 of 89 Node tests passed, with both failures limited to those stale impact-contract expectations.
- Updated the assertions to require the actual variables and midpoint formulas for both team and solo parry, as well as the solo melee weapon-tip-to-body midpoint. No product source or gameplay behavior changed.
- P112 CI is pending; this corrective test commit must pass import and the complete Node/native suite before any visual approval. Then inspect deterministic 3v3/5v5 combat sequence artifacts for strike/parry spark placement, including left-facing mirrored weapons.
- Next: fix any remaining test or visual failure, then continue impact/weapon readability without touching combat balance or save schema. No FPS p95 or live Ziva playtest claim; MCP owner-side auth/setup remains unverified.


## P113 — Pose-aware combat contact anchors (2026-12-07 15:00 UTC)

- P112 corrective test commit `1b4c6274e1dbe4a44441b9c7f58158a222393933` full CI run `47848361756` **passed** (89/89 Node contracts, Godot import/boot/native suite, Allegro, atlas validation, 3v3/5v5/UI captures and Windows/Linux exports).
- Inspected real P112 3v3 and 5v5 stills and contact sheets: 3v3 artifact `16072398673`, 5v5 artifact `16072726565`. Weapon-tip hit and two-weapon parry sparks are visible in the engagement; teams remain readable and the P110 sand seam remains clear. Close crops reviewed at `/mnt/data/p112-3v3-combat-crop.png` and `/mnt/data/p112-5v5-combat-crop.png`.
- Found a remaining spatial accuracy gap: `_fighter_weapon_contact()` and target-body contact projection used the fighter's root position and scale but omitted the animated `pose_offset` applied to the child Sprite2D during lunge/recoil. Updated team weapon tips, team body contacts and solo impact anchors to include the live pose offset before scale.
- Extended `tests/godot_native_test.gd` to exercise explicit shifted source/target poses, melee/parry/ranged positions and an opposite-facing mirrored weapon tip. Updated the Node impact contract and `CHANGELOG.md`.
- P113 CI/screenshots pending. Verify GDScript import and all native shifted-pose assertions; then review new 3v3/5v5 sequences. No damage, combat timing, weapon cadence, saves or balance changed. No FPS p95 or live Ziva playtest claim; MCP owner-side setup remains unverified.
- Next: validate P113 end-to-end. If clean, continue character reaction polish only where the actual captures show a readability issue.


## P114 — Align pose-aware diagnostic contract (2026-12-07 15:04 UTC)

- P113 commit `a928c43766d64661b73fc462b161dc7a70d50af6` CI run `47849309018`: Godot import passed and 88/89 Node contracts passed. One remaining failure was only an outdated expected diagnostic string in `tests/native-impact-emphasis.test.cjs`; the native test itself now uses the newer wording that includes the animated weapon tip.
- Updated that diagnostic expectation. Pose offset projection, mirrored facing check and native expected coordinates are unchanged.
- P114 CI pending; verify all Node contracts, then the native Godot suite and arena artifacts.
- Next: validate P114 end-to-end, inspect weapon sparks while sprites lunge/recoil, and make further renderer changes only if captures show a visible mismatch. No combat balance/timing/save changes; no FPS p95 or live Ziva claim.


## P115 — Align ranged impact diagnostic contract (2026-12-07 15:06 UTC)

- Resumed from P114 and re-fetched the live migration/godot-4-runtime branch. The latest prior code commit was b618f78a4b5aa40781d0ba85311653030f168ffd (Update pose-aware impact test diagnostics).
- Repeated the mandatory bootstrap: read AGENTS.md, docs/CONTINUITY_PROTOCOL.md and the newest handoff; audited README, OpenCode configuration and CI rule contracts. The mandatory Domina-first whole-game direction, Godot-only runtime, 32×40 pixel-art constraints, owner approvals, evidence standards and durable checkpoint tests remain present. No rule repair or owner-side tool authorization was needed.
- CI run 47849558798 failed at the Node contract stage after Godot 4.7.2 import/parse passed. 88/89 Node contracts passed. The sole failure was a stale expected string in tests/native-impact-emphasis.test.cjs: it expected the ranged-impact diagnostic to say “anchored to the defender”, while the native test correctly says “anchored to the animated defender”. This is a test wording mismatch, not a GDScript or gameplay defect.
- Corrected that assertion in commit 7fcca67ab728c9b816cfbb1ac49d7792a2cb7350; updated CHANGELOG.md in commit 0696699e657aa8f6869da9515f150990e4656948. No production source, combat behavior, timing, balance or save data changed.
- Final code/test correction commit `7fcca67ab728c9b816cfbb1ac49d7792a2cb7350` passed full CI run `47849764853` (22 steps, including Godot import, all 89 Node contracts, boot, Allegro, native suite, atlas validation, UI/3v3/5v5 screenshots and Windows/Linux exports). The later changelog and handoff-only commits culminated in HEAD `df2740d9ab3f518b2c63fda017adc1dbec368091`; that exact HEAD also passed full CI run `47849813937` (22 steps, no failures).
- Reviewed P115 3v3 artifact `16073378295` and 5v5 artifact `16073123250`, including six-frame sequence sheets. Weapon-tip contacts, parry flashes and ranged target impacts remain visible while fighters lunge/recoil; both team formations remain readable and the arena seam is confined to the sand apron.
- No FPS p95 measurement or live Ziva playtest is claimed. Prometheor has no connected agents; Ziva/Summer/GDAI owner-side authentication/setup remains unverified. PR #26 and other stale PRs remain unmerged.
- Next: inspect weapon-family contact profiles (blade, thrust, heavy, rapid and projectile) against authored strike/recoil sequences; improve hit-reaction readability only where a concrete rendered mismatch is found. Keep combat cadence, damage and saves unchanged unless a separate design decision explicitly requires it.

## P116 — Final verification of pose-aware combat contacts (2026-12-07 15:09 UTC)

- Final source/test correction commit `7fcca67ab728c9b816cfbb1ac49d7792a2cb7350` passed run `47849764853`; the final live branch HEAD `df2740d9ab3f518b2c63fda017adc1dbec368091` also passed run `47849813937`. Both full workflows completed all 22 steps with no failures, including Windows/Linux builds.
- P113 pose-aware contacts are now verified end-to-end: team and solo impact anchors include live `pose_offset` before sprite scaling; facing mirrors weapon-tip contacts; melee, parry and ranged contact tests are included in the Godot native test and Node contracts.
- Actual deterministic combat captures reviewed: P115 3v3 artifact `16073378295`, 5v5 artifact `16073123250`; close sequence sheets show the weapon contact effects track attack/recoil movement without visible misplacement. Team members remain distinguishable and grounded.
- Latest main branch HEAD at checkpoint: `df2740d9ab3f518b2c63fda017adc1dbec368091` on `migration/godot-4-runtime`. Repo state is committed and CI-verified; no dirty local workspace exists in this workflow.
- Next priority: audit all weapon-family authored tip coordinates against their actual strike pose frames. Focus on blade, thrust/spear, heavy and rapid classes; keep projectile impacts body-anchored. Then improve the clarity/strength of parry, heavy-hit and knockdown reactions only where captures support it. Preserve simulation and balance during visual-only passes; update tests, screenshot review and handoff.
- No FPS p95, live Ziva session, or owner-side MCP authorization is claimed.


## P117 — Pose-authored weapon contact geometry (2026-12-07 15:14 UTC)

- Bootstrap re-audited at current HEAD `1f3beaa24bfe54fa69d5939ee88b9d919970afd0`; continuity and AGENTS rules remain consistent. P116 head-only CI run `47850690077` passed.
- Weapon-family audit found that impact contact used fixed blade/thrust/heavy/rapid tip coordinates while `pixel_template_renderer.gd::_draw_weapon()` computed the actual line endpoint from current authored pose fields (body, torso lean, weaponArmX/Y, bodyY and weaponPose). During lunge/recoil those endpoints diverged; attack frames could also extend beyond the 32px sprite edge.
- Added shared `_weapon_pose_geometry()` in `scripts/pixel_template_renderer.gd`; `_draw_weapon()` and public `weapon_tip_for_frame()` use the same hand/base endpoint. Frame lookup maps exact texture indices across the existing 24 core, 8 locomotion, 8 retreat and 6 impact frames without changing atlas indices. Style-aware contact selects final visible pixels for curved/hooked blades, katana, hammer/club, heavy heads, spear/trident, cestus, bow/crossbow and lasso; edge-clipped lines use the final in-bounds pixel.
- Updated `scripts/pixel_fighter.gd::_weapon_trail_profile()` to resolve the active texture index using the same `animation_frames` mapping as Sprite2D, request the actual weapon tip and shift the slash trail path to that endpoint. Fixed crossbow render-family precedence so crossbows use the crossbow rail.
- Added Node and Godot native contracts for dynamic pose tips, texture-index mapping and shared render/contact geometry. No combat damage, timing, cadence, simulation or saves changed.
- P117 CI and visual captures are pending. Verify GDScript parser/native weapon-profile tests first; then inspect 3v3/5v5 sequences for left/right-facing blade, spear, heavy, rapid and projectile families. If contact tips remain clipped, adjust only after inspecting rendered evidence.
- Next: validate P117 end-to-end and review actual pixel outputs; then improve parry/heavy-hit/knockdown reactions only where captures reveal a concrete readability gap. No FPS p95 or live Ziva/MCP owner authorization claims.


### P117 validation correction
- First P117 CI run `47852596851`: Godot project import passed, all 23 Node contracts passed, Allegro self-test passed. The native test script then failed to parse because `strike_texture_index` used inferred typing from a Variant array value.
- Corrected the test declaration to `var strike_texture_index: int = int(...)`. No production renderer or combat logic changed in this correction. New CI must pass the native suite and exports before visual approval.


## P118 — Correct armed fixture in weapon-contact tests (2026-12-07 15:25 UTC)

- Resumed from P117 and verified live branch history. P116 checkpoint CI run 47850690077 passed. New P117 production changes were present in commits 6de6c7a and 121d8774; the latter fixed a GDScript frame-index typing issue.
- CI run 47853004057: Godot 4.7.2 import/parse, silhouette/material contracts, native boot smoke test, Allegro inspector build and Allegro bitmap/alpha tests all passed. Native suite then failed five weapon-contact assertions.
- Root cause: the new test calls passed lean_physique, whose gear intentionally sets weapon=__disarmed__, to weapon_tip_for_frame. The renderer correctly returns Vector2.ZERO for disarmed fighters; this invalid fixture caused the apparent pose geometry and atlas lookup failures. It was a test fixture defect, not evidence of production renderer failure.
- Updated tests/godot_native_test.gd in commit 1632fe24c4f3650813e0de26e7183a4a9e5243e5 to make a separate gladius-equipped duplicate for wind-up/strike/thrust, locomotion/impact lookup and active trail-profile assertions. Existing physique fixture and production code remain untouched. CHANGELOG updated accordingly.
- Latest validation of this correction is pending. Do not claim weapon geometry fully validated until the new native suite passes. CI run 47853004057 failed before atlas exports, 3v3/5v5 captures, UI captures or desktop exports; none are newly verified by P117.
- Next: verify the new run; if any further native failures occur, inspect exact diagnostics and fix the real mismatch rather than weakening assertions. Once green, inspect captured 3v3/5v5 and UI screens before visual polish. No FPS p95 or live Ziva session claim.

## P119 — Pose-authored weapon contacts verified (2026-12-07 15:31 UTC)

- P118 corrective commit `1632fe24c4f3650813e0de26e7183a4a9e5243e5` changed only the native test fixture: a separate gladius-equipped duplicate now exercises weapon contacts while the original disarmed physique fixture remains unchanged. Documentation/checkpoint commits `b1ad3cfa` and `dc4577a` retain that fix.
- Latest branch HEAD `dc4577a24d0b5cec090d4383db8ef6f15951230a` full CI run `47854179738` **passed 22/22 steps**: Godot import, all Node contracts, native boot, Allegro build/bitmap pipeline, native suite, atlas export and Allegro atlas validation, deterministic 3v3/5v5 sequences, UI screenshots, Windows/Linux desktop exports.
- Native weapon-contact checks now pass with an armed gladius fixture: wind-up/strike/thrust produce frame-specific tips, atlas lookup resolves locomotion and impact frames, and the active trail profile matches the renderer's authored strike endpoint. Crossbow branch precedence is corrected; no balance, timing, damage or save changes.
- Inspected P117 artifacts: UI `16073784882` (entry, villa, roster, training, skill tree, market and arena); 3v3 `16075154294`; 5v5 `16074949767`; atlas `16076300609`. Skill-tree dossier is legible and fits its scroll area. Combat sequence sheets show consistent team silhouettes, grounded feet, no visible weapon endpoint clipping, and impacts remain present through the reviewed sequence. Visual claims are limited to these deterministic captures.
- One known coverage gap: native runtime tests currently use an armed gladius fixture for frame-dependent endpoint checks. Node source contracts cover family branches, but there is not yet a rendered screenshot/test matrix proving the actual endpoint for spear, heavy, rapid, curved/falx, bow and crossbow. Do not assume all weapon families are visually approved from the gladius test.
- Next: add a deterministic weapon-family contact sheet and native matrix for gladius/blade, spear/trident, axe/mace/hammer, rapid/dagger/sica, falx/curved, bow/crossbow and unarmed/cestus. Check left/right facing, wind-up/strike/follow and the final visible pixel on the drawn silhouette. Preserve current 32×40 nearest-neighbour pixel renderer and combat cadence; fix only verified family mismatches.
- Latest branch HEAD at handoff: `dc4577a24d0b5cec090d4383db8ef6f15951230a`. No FPS p95, live Ziva session, or external owner-side MCP authorization is claimed.


## P120 — Expand native weapon-family contact matrix (2026-12-07 15:44 UTC)

- Re-fetched branch and re-audited `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and the P119 handoff before project work. The P119 next task was a family-wide weapon contact audit.
- Renderer commit `10ac1c755713bebafbaba7f342db8524692e7492` updates `scripts/pixel_template_renderer.gd`: pike/lance/javelin now share spear contact/draw classification; hand-wraps use the cestus contact/render family; sling receives a dedicated drawn loop and endpoint; lasso contact resolves to the actual end of its drawn loop. This keeps contact coordinates tied to visible authored pixels.
- Test commit `6df8d26d93b861ae7c9df1123bb45f03c5191529` updates `tests/godot_native_test.gd`: iterates every weapon entry in `database.sprites.equipmentVisuals`, verifies family resolution, 32×40 bounds and that the resolved contact point lands on a nontransparent pixel in an isolated rendered weapon probe. Coverage threshold requires at least 30 authored variants.
- `CHANGELOG.md` updated in commit `3f9f2aa7015c0d117f8cef3bf66dd7acc433e55e`. No damage, cadence, simulation, balance or save behavior changed. No contact-sheet screenshot has yet been produced or visually approved.
- Current branch HEAD: `6df8d26d93b861ae7c9df1123bb45f03c5191529`. Full Godot Native CI runs `47857417895` (renderer commit) and `47857422061` (native matrix commit) were **in progress** at checkpoint; run `47857422061` had passed Godot import/parse, Node contracts and native boot, with Allegro inspector build still running. Do not claim the native matrix or desktop exports passed until the newest run finishes.
- P119 artifact review also showed that 3v3/5v5 combatants still occupy compact clusters against the arena floor; after family validation, return to fighter scale/spacing/readability at capture size without changing combat simulation. The UI captures were inspected but not modified.
- Next: (1) poll run `47857422061` and inspect native test diagnostics if it fails; fix actual family mismatches without weakening assertions; (2) after green, produce/inspect family-specific rendered evidence including both facings and wind-up/strike/follow; (3) improve 3v3/5v5 fighter scale and spacing only against measured captures. No FPS p95, live Ziva session or owner-side MCP authorization is claimed.


## P121 — Correct clipped weapon contact fallback (2026-12-07 15:47 UTC)

- P120 family matrix exposed a production edge case, not a fixture problem. Several strike poses place the custom weapon-head extension beyond the 32×40 frame. The old `_last_visible_line_point()` returned a clamped off-screen endpoint when a segment had no in-bounds samples; that coordinate was not necessarily a drawn pixel.
- Renderer commit `8084de1d42d8d28b99f6d4cd70a99362d15ea064` changes the helper to return an explicit invisible sentinel when no pixel on the segment is inside the frame. New `_weapon_contact_with_fallback()` then uses the final in-bounds point on the always-drawn hand-to-base shaft. Family-specific geometry still wins whenever its authored segment has visible pixels.
- Diagnostic test commit `7a61e0992c74648fb4b9fb9ca9a9665444fea479` enriches matrix failures with tip coordinates, used rect and alpha; keep the diagnostic until the matrix passes, then simplify only if useful. No test assertions were weakened.
- P120 native matrix runs `47857422061`, `47857644003` and `47857687268` failed at the weapon-contact pixel assertions; import, Node contracts, boot and Allegro build/self-test passed before the native suite. Renderer-only run `47857417895` passed. The failure was isolated to the new family matrix and prevented exports/captures/builds.
- Current branch HEAD when this checkpoint was written: `8084de1d42d8d28b99f6d4cd70a99362d15ea064`. Full CI run `47858237183` was in progress (Godot import/parse and native boot completed; Allegro inspector build running). Debug run `47858053711` was also in progress and contains the diagnostic output from the pre-fallback behavior. Documentation commit may trigger another run; always poll the latest HEAD's run.
- Changelog updated in commit `3a53f0b9bc39c0c0832fa201f58d3af5c5793725`. No family-wide visual sign-off or contact-sheet artifact yet. No damage, cadence, balance, simulation or save changes.
- Next: (1) verify native family matrix on latest HEAD; (2) inspect diagnostic logs if any weapon still fails and fix the actual drawn endpoint; (3) once green, add/inspect family contact-sheet evidence and return to 3v3/5v5 scale/spacing readability. No FPS p95, live Ziva session or owner-side MCP authorization is claimed.


## P122 — Improve team-combat sequence evidence (2026-12-07 15:51 UTC)

- Re-checked continuity bootstrap and the P121 checkpoint before work. Latest verified full CI before this change: run 47858474192, commit a6b9aca9ed3de49828f26444de9837ca855389cf, success. It passed Godot import/parse, pixel-art contracts, native boot, Allegro inspector/bitmap-alpha tests, native data/save/combat/pixel-render tests (including all authored weapon families), Godot atlas export + Allegro validation, 3v3/5v5 captures, UI captures and Windows/Linux desktop exports.
- Downloaded and inspected the successful run's actual artifacts: UI review (entry, villa, roster, skill trees, market, arena fight, training yard), 3v3 and 5v5 arena stills and six-frame sequence strips, plus 32×40 sprite atlases. UI structure and Roman arena presentation are consistent. The arena stills show the combatants are readable but the 3v3 scrum is dense; 5v5 separates into several engagements. The old sequence strips sampled every 3 simulation frames (0.05 s), so the panels were near-duplicates and did not provide useful action readability evidence.
- Commit 1c128998fb126a3aab07583f990462a265d8d757 updates tools/capture_team_combat_review.gd: sequence sample cadence is now 12 simulation frames (0.20 s), still six panels per strip, and _sequence_shows_motion() requires every later panel to differ meaningfully from the trigger frame in the arena region. This is capture/QA tooling only; no runtime combat, positioning, spacing, balance, saves or rendering changed.
- Changelog updated in commit ee79e6b0fb15482f94b50130269dc6f178efa519. Current branch HEAD after documentation commit: pending confirmation from branch API; CI must be polled for latest HEAD. The new cadence and pixel-difference gate are not yet validated. If the gate is too strict or fails, inspect logs and actual sequence artifacts; adjust sampling only based on measured evidence, never remove the motion check just to green CI.
- Next: validate the new 3v3/5v5 sequence captures and inspect them. Then improve 3v3 ally separation only if a new capture confirms actual sprite overlap; do not alter combat spacing/targeting without tests for target selection, engagements, flanking, rescue and deterministic outcomes. Maintain Domina-first pixel-art visual target. No FPS p95 or live Ziva session is claimed.


## P123 — Align capture contract tests (2026-12-07 15:54 UTC)

- P122 changed the 3v3/5v5 sequence sample cadence from 3 to 12 simulation frames and added a visible-motion gate. CI run 47859418551 (commit 1c128998fb126a3aab07583f990462a265d8d757) failed in Node native pixel-art contracts before Godot runtime tests: tests/native-team-arena-capture.test.cjs still asserted the old `% 3 == 0` capture cadence. This is a stale contract expectation, not a Godot parse/runtime failure.
- Commit e57be2ad2206cb743eb258c1e7af97022d12b276 updates the contract to `% 12 == 0` and asserts the sequence motion helper, pixel-change threshold and cadence marker. Changelog updated in commit ad30fb607fff192de8bfb211b6b0f195a19a733e.
- Latest branch HEAD should be confirmed after this checkpoint commit; CI runs for the code/test/changelog/handoff commits are expected. Do not claim the new sequence evidence is validated until the latest run completes, all capture steps pass, and new strips are inspected.
- Next: poll latest CI. If Node contracts pass but Godot capture motion gate fails, inspect sample diagnostics and adjust cadence or comparison threshold only on evidence. Then inspect refreshed 3v3/5v5 strips. The combatant spacing gap remains a candidate only if refreshed captures confirm overlapping allies. No runtime combat behavior changed in P122/P123.


## P124 — Fix Godot sequence color-delta API (2026-12-07 15:56 UTC)

- P123 Node contract alignment is now in place. CI run 47859672901 (commit e57be2ad2206cb743eb258c1e7af97022d12b276) reached the arena capture and failed because Godot 4.7.2 does not provide Color.distance_to(); the sequence script failed to parse. This was an API misuse in the new QA helper, not a combat or renderer regression.
- Renderer/capture commit 392cd4cab50f17f65461fecc0feaf3852b30ac1e replaces Color.distance_to() with explicit RGBA channel deltas; motion threshold remains 0.36 combined channel difference per sampled pixel, 12 changed sample pixels per frame, 6 frames, cadence 12 simulation ticks. Changelog updated in commit 1f11eaa4a873c434f20b2a35310049d09eac8512.
- The previous latest-head CI run 47859729323 was still in progress at the time of this fix (Allegro inspector build). Poll the latest run for current branch HEAD after the code and documentation commits. The motion gate and refreshed 3v3/5v5 sequence evidence remain unverified.
- Next: confirm Godot import/parse, Node contracts, arena sequence captures and motion gate; inspect new strips; only then consider runtime spacing changes. No combat simulation, positioning, damage, balance, save or rendering behavior changed. No FPS p95 or Ziva playtest claimed.


## P125 — Consecutive 3v3/5v5 motion evidence (2026-12-07 16:13 UTC)

- P124 CI fully passed in run 47860088557, final checkpoint commit 362f09ee974ebbc51c89354d521591ef7c8adcd6. Every job step succeeded: Godot 4.7.2 import/parse, native pixel contracts, boot smoke, Allegro inspector and bitmap/alpha tests, native data/save/combat/renderer suite, atlas export + Allegro validation, 3v3/5v5 capture, UI capture, Windows/Linux desktop exports and artifact uploads.
- Downloaded and visually inspected artifacts: UI artifact 16077987021 (entry, roster, villa, skill tree, shop, training, solo arena); 3v3 artifact 16077729970; 5v5 artifact 16078336673. Sequence strips show six samples each at 12 simulation ticks (0.20 s) cadence. CI logs: 3v3 `SEQUENCE_MOTION_OK distinct_samples=5`; 5v5 same. Both strips show clearly changing actor positions/poses, though the formations still read as relatively linear engagements. No spacing/targeting change made based on this capture review.
- P125 changes: `tools/capture_team_combat_review.gd` now compares every sequence frame to its immediately preceding frame, instead of always comparing to the trigger frame; the 12-tick cadence, six-frame count and 12 changed sampled-pixel threshold remain. `tests/native-team-arena-capture.test.cjs` enforces predecessor comparison, failure wording and success marker. Commits: renderer/capture 860ba20e26b8858cd65ee7cffc1bb1058ef6819b; native contract 0bdf5c8c59f68a316531d73303548cc9210b2bd3; changelog 09bc3f55edbc0fe54bf3ecf248dbdc6c06693320.
- P125 CI is pending; do not claim the stricter consecutive-motion check passed until a run for the latest HEAD succeeds. The earlier P124 full CI success is verified and remains valid for its commit. Headless CI logs include expected virtual display/audio-driver warnings; capture and export steps nevertheless succeeded.
- Next: poll CI for current branch HEAD; if successful, inspect new strips and only then investigate formation/spacing with simulator invariants (lane target selection, flanking, rescue, deterministic outcomes) preserved. No production combat behavior changed. Summer Engine, GDAI MCP, OpenCode, Ziva and Prometheor agent connections remain unverified/owner-side; do not claim integration.

### P125 CI correction
- CI run 47864007612 (commit 09bc3f55edbc0fe54bf3ecf248dbdc6c06693320) parsed/imported the Godot project successfully, then failed in the Node pixel-contract job because the newly added regex assertion escaped `[` and `]` one level too far. This is a test assertion failure, not a runtime or capture-script parse failure; remaining workflow steps were skipped.
- Fixed the regex in `tests/native-team-arena-capture.test.cjs`, commit 46684db8805e2db9aee5a361860db7ec5cf65175. Changelog note commit 88c682ee3261c33eef12003c360bbd8dd5cf0f39. The corrected assertion still requires the renderer helper to compare `frames[sample_index - 1]`.
- Poll the new run and confirm the strict consecutive-motion helper passes actual 3v3/5v5 capture. Do not call P125 verified until that run is green.

### P125 verification completed
- Latest branch-head run 47864264387 for commit `2e1e65d906893aecebff7087597d353a7871bf4e` completed successfully. All workflow jobs passed, including Node contracts, Godot import/parse and boot, native combat/data/render tests, Allegro atlas checks, 3v3/5v5 captures, UI captures and Windows/Linux desktop exports.
- Strict consecutive-motion logs: `3v3_SEQUENCE_MOTION_OK consecutive_motion_samples=5 cadence_frames=12`; `5v5_SEQUENCE_MOTION_OK consecutive_motion_samples=5 cadence_frames=12`. Downloaded and inspected refreshed sequence artifacts: 3v3 artifact 16078609451 and 5v5 artifact 16079603823. Both six-panel strips show successive changes in fighter positions/poses; 3v3 retains three readable engagements, while 5v5 shows multiple shifting clusters and flanks. Formation is currently acceptable; no simulator spacing/targeting changes justified by these captures alone.
- P125 is verified. Latest branch HEAD at this checkpoint is `2e1e65d906893aecebff7087597d353a7871bf4e`. Next work should prioritize combat readability/identity and UI/art polish, not speculative formation changes. Keep all existing target distribution, flanking, rescue, separation and deterministic simulation tests intact.

### P125 visual QA and post-checkpoint CI
- Reviewed the complete P125 UI capture artifact 16078988590: `entry-screen.png`, `villa-courtyard.png`, `gladiator-roster.png`, `training-yard.png`, `skill-trees.png`, `market-shop.png`, `arena-fight.png`. The shared dark stone/bronze palette and compact pixel-art framing remain coherent across screens; the skill-doctrine screen presents the shared root and two specialization columns, and roster/training portraits are legible. The arena screen keeps the fight as the dominant panel. No visual regression found that warrants an ungrounded broad rewrite.
- Arena stills/strips: 3v3 artifact 16078609451; 5v5 artifact 16079603823. Current 3v3 image shows three distinguishable engagements across the sand; 5v5 image shows shifting multi-fighter clusters and flanking space. Current formation is readable enough to preserve the simulator's lane and targeting logic. Continue to prioritize contact/impact readability and individual school/physique identity rather than changing initial deployment geometry speculatively.
- No `ARENA_FRAME_BUDGET` p95/p99 output was produced by the headless capture workflow. The 60 FPS goal remains configured, not performance-certified; still need measured Windows/Linux p95 <=16.67 ms under 1v1, 3v3 and 5v5.
- Post-handoff full CI run 47865100866 for commit `b13ae0c85218032a577a4cf80a354ebe0536ba8b` completed successfully, including all Node contracts, Godot native tests, Allegro checks, UI and team-arena captures, atlas exports, and Windows/Linux desktop exports. This confirms the P125 documentation-only follow-up checkpoint is clean.


## P126 — Directional pixel contact flashes (2026-12-07 16:31 UTC)

- Re-fetched the live branch and completed the mandatory bootstrap review: `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and the latest P125 handoff. Branch: `migration/godot-4-runtime`; starting HEAD: `79ce0203a777414b36ed5132c28ff247c3ff1625`. P125 follow-up CI run `47865570804` completed successfully.
- `scripts/arena_stage.gd`: impact particles now carry their normalized incoming heading. The central hit flash draws a short, pixel-aligned two-tone slash in the impact direction; impacts without a reliable direction draw a compact cross glint. Existing critical rays remain.
- `tests/native-arena-contact-fx.test.cjs`: added contracts for heading propagation, directional slash rendering and the directionless fallback. No particle counts, lifetimes, force, contact coordinates, reduced-motion behavior, damage, combat cadence, targeting or balance changed.
- `CHANGELOG.md` records P126. Implementation commit `37c2171f9fb05e8bc58810994f894fd295637db3`; test commit `b245509e0c96bdba0795ec8cf4da2e21b3fea342`; changelog commit `abd3e90f67afa6f82591f0c352285dda5fdb0751`. This handoff append is a separate checkpoint commit. CI run `47867817951` for the renderer commit was in progress when this note was written; the final branch-head run must be polled. Rendered captures and Windows/Linux export verification remain pending. No live Ziva playtest or 60 FPS performance certification is claimed.
- External setup remains owner-side: Summer Engine OAuth, Ziva installation/sign-in, optional GDAI installation (not concurrent with Ziva), OpenCode MCP authentication and a second Prometheor agent connection. No external tool connection is newly claimed.
- Next: (1) inspect final-head CI logs and fix any real contract/parse issue; (2) inspect refreshed arena screenshots and confirm the slash reads clearly at native capture scale without obscuring sprites; (3) proceed to school/physique silhouette differentiation with native atlas tests and visual evidence.

 
## P127 — Low-interruption communication rule (2026-12-07 16:39 UTC)

- Fetched current branch HEAD `053ffe43315be46dde3477cab30da27e4e71159b`; re-read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and the latest P126 handoff before changing rules. P126 implementation/test CI: runs `47867817951` and `47867826895` passed; run `47867836451` for the P126 changelog commit was still in progress at this checkpoint.
- Added a mandatory low-interruption communication standard to `AGENTS.md` and `docs/CONTINUITY_PROTOCOL.md`: minimize routine interruptions and progress narration, keep owner-facing explanations short and outcome-focused, avoid unnecessary questions/confirmations, and communicate at meaningful milestones or real blockers.
- Updated the first-action bootstrap to audit this rule, and added the same instruction to `README.md`. The rule explicitly preserves full technical tests, evidence, changelog entries and handoffs; only user-facing narration is minimized.
- `tests/editor-agent-integrations.test.cjs` now asserts the new standard in the instructions, continuity protocol, README and bootstrap requirements. GitHub Actions verification is pending for this checkpoint; no local test execution is claimed.
- Next: verify CI for this rules checkpoint. Apply the low-interruption style going forward while preserving durable technical checkpoints.


 
## P128 — Distinct school body silhouettes (2026-12-07 16:45 UTC)

- Resumed from verified HEAD `d51e1ddd4cd3009bab8ee0c0bd140c6bc41c3b34`; re-read the mandatory rule bootstrap files and confirmed low-interruption communication is present. P127 full branch-head CI run `47869427604` passed. An earlier intermediate test-only commit `38f80ec2` failed because it preceded the README rule update; the full head includes the README and test together and is green.
- `scripts/pixel_template_renderer.gd`: strengthened the sixteen `CLASS_SILHOUETTE_OFFSETS` so school identity shapes the actual 32×40 body, not only helmets/weapons. Profiles now more clearly distinguish broad/heavy, lithe/long-legged, compact, and arm-specialist builds, while combining with each recruit's own physique.
- `tests/godot_native_test.gd` and `tests/native-silhouette-contract.test.cjs`: native matrix now requires all sixteen schools to produce distinct body-proportion signatures under each of the four recruit physiques (lean, athletic, stocky, heavy). Existing full rendered silhouette uniqueness checks remain.
- `CHANGELOG.md` records P128. Tests/builds and new native atlas/screenshots are pending. No combat mechanics, simulation, damage, attack cadence, save state or balance changed.
- Next: run and inspect the full Godot Native CI, especially physique/silhouette atlas and left/right fight screenshots; adjust any profile that looks exaggerated or loses identity; then move to animation-weight polish. FPS performance certification remains separate and unclaimed.


 
### P128 verification completed
- Final branch-head commit `f4f4e924bd10329c7cfb560c13705e626aea7683` passed Godot Native CI run `47870811935`. Godot 4.7.2 import/parse, native pixel contracts, boot smoke, Allegro inspector and bitmap/alpha tests, native data/save/combat/pixel-render tests, atlas export and Allegro validation, 3v3/5v5 review captures, UI captures, and Windows/Linux desktop exports all completed successfully. Diagnostic artifact step was skipped because no failure diagnostics were needed.
- Artifact IDs: physique/production/impact/locomotion/silhouette atlases `16081798034`; UI screens `16083290675`; 3v3 still and sequence `16082970993`; 5v5 still and sequence `16081918076`; Windows/Linux builds `16081878176`.
- Inspected the 16-school × four-physique atlas and pure-black silhouette atlas. The profile matrix visibly varies school body widths, shoulders, arms, waists and leg proportions; some differences are naturally muted by armour layers. The best next step is more expressive stance and animation weight, not indiscriminate body enlargement.
- Inspected the 3v3/5v5 stills and six-sample sequence strips. Both retain consecutive motion and readable engagements; no combat spacing, lane, target-selection or damage change is justified by these captures.
- No frame-budget p95/p99 was emitted. The 60 FPS desktop target remains configured, not performance-certified.



## P129 — Weight-aware pixel combat motion (2026-12-07 16:49 UTC)

- Resumed from live HEAD `74fb41452d3b5a3d1454775f8b32ed79b545080f`; verified the rule bootstrap and P128 verification checkpoint. P128 full CI run `47870811935` passed; UI/arena/atlas/desktop artifacts were inspected. Some school anatomy distinctions are still subtle under armour, so this task continues the animation-weight direction recorded in P128.
- `scripts/pixel_fighter.gd`: replaced the fixed `22.0` pose-offset interpolation response with bounded `_pose_motion_response()`, using recruit physique, weapon family and reaction phase. Heavy weapon swings and staggers settle more deliberately; rapid cuts, parries and evasions respond faster; knockdowns settle slowly.
- `tests/godot_native_test.gd` and `tests/native-combat-animation-tracks.test.cjs`: added native and source contracts for rapid/blade/heavy response ordering, heavy-vs-lean physique weight, stagger-vs-evade response and safe response bounds.
- `CHANGELOG.md` records P129. No authored atlas pose index, sprite frame cadence, combat simulation, damage, targeting, balance or save data changed. Godot/Node/Allegro and rendered capture verification are pending.
- Next: verify the full CI and inspect 1v1/3v3/5v5 combat captures for controlled weight without sluggish reaction or foot sliding. Then continue to stance/locomotion timing refinement. Do not claim 60 FPS without measured desktop frame-time evidence.



### P129 CI correction — explicit native test types
- CI run `47871890659` (test commit `43716913226a6833992f2c23e27472c26dc51251`) passed import, Node contracts and boot, then failed when Godot 4.7.2 could not infer the types of six motion-response locals because `fighter_view` is dynamically loaded. This was a native test-script parse issue, not a production renderer error. The fix declares each returned response as `float`; no assertions are removed or weakened.

 
### P129 verification completed
- Full branch-head Godot Native CI run `47872293250` passed on commit `d70b212194dd399df1edeea40394441028c4e0f0`. Godot 4.7.2 import/parse, Node pixel-art contracts, native boot, Allegro inspector and bitmap/alpha pipeline, native data/save/combat/renderer tests, production atlas export + Allegro validation, 3v3/5v5 captures, UI captures, Windows/Linux desktop exports and artifact upload all passed. Diagnostics were skipped because the workflow had no failures.
- An earlier intermediate native-test commit `43716913226a6833992f2c23e27472c26dc51251` failed because Godot could not infer six values returned through a dynamically loaded script. The test now declares them as `float`; no assertions were weakened. The final full-head run passed the native suite.
- Artifact IDs: UI screens `16081629322`; 3v3 still/sequence `16081289961`; 5v5 still/sequence `16084605037`; atlases `16083746071`; Windows/Linux builds `16083032074`.
- Inspected the refreshed arena UI screenshot and 3v3/5v5 sequence strips at native capture scale and zoomed fighter crops. Both formations preserve readable engagements and successive motion; the new easing did not make the sampled movement look sluggish. These six-frame strips are not a substitute for a live high-frame-rate playtest, so continuous interpolation quality is not fully certified yet.
- No `ARENA_FRAME_BUDGET` p95/p99 was emitted. 60 FPS remains a configured target, not a measured performance claim.
- Next: refine stance-specific footwork and locomotion cadence using the current 8-frame advance/retreat catalogue; preserve the new weapon/physique motion response, 32×40 pixels and native frame indices. Capture a dedicated 1v1 motion review when the workflow supports it.



## P130 — Stance-weighted gladiator footwork (2026-12-07 16:59 UTC)

- Resumed from live HEAD `e432e93a9cf21ecd60ad6728e87fd568ec994da5`, re-read the rule bootstrap files, and confirmed the P129 verification checkpoint. P129 code CI run `47872293250` passed all native/Godot/Allegro, capture and Windows/Linux export steps.
- `scripts/pixel_fighter.gd`: added per-stance advance/retreat offsets and interpolation response. Mobile/hunter fighters drive forward; wide/compact fighters stay planted; ranged fighters use a short advance and longer guarded backpedal. All offsets remain mirrored by facing direction.
- `tests/godot_native_test.gd` and `tests/native-combat-animation-tracks.test.cjs`: added native and source contracts for stance distance ordering, ranged backpedal emphasis, response ordering and left/right mirroring.
- `CHANGELOG.md` records P130. The eight advance/retreat atlas frames, frame indices, phase animation speed, damage, targeting, simulation, balance and save data were not changed. CI and rendered captures are pending.
- Next: validate the native matrix and inspect new 3v3/5v5 sequences; reject any stance profile that causes sliding, unnatural lunges or breaks spacing. Keep the 32×40 pixel grid and the new P129 weapon/physique momentum response.


 
### P130 CI correction — update locomotion contract to stance profiles
- CI run `47873462742` on initial P130 head passed Godot import/parse, then failed the Node source-contract suite because `tests/native-locomotion-cycle.test.cjs` still required the old fixed 0.28 advance offset. Production code now correctly reads the stance profile. Replaced the obsolete literal assertion with direct checks for stance-profile-driven advance/retreat offsets and the native mobile/hunter/wide/ranged matrix; no test coverage was removed.



### P130 CI status at checkpoint
- Latest implementation/test head before this status append: `075fbf18934d4022de7a5b5948fd2ba170fb1bae`.
- CI run `47873820272` is **in progress**. Godot 4.7.2 import/parse, Node pixel-art/source contracts (including the corrected stance-aware locomotion contract), and native boot smoke have passed. Allegro inspector build is currently running; native Godot matrix, atlas validation, captures and desktop exports have not yet run.
- Do not mark P130 visually approved or CI-complete until the full run passes and refreshed 3v3/5v5 strips are inspected.



### P130 verification completed — 2026-12-07 17:19 UTC
- Re-fetched the current migration branch instructions and continuity protocol before resuming. P130 implementation head: `075fbf18934d4022de7a5b5948fd2ba170fb1bae`.
- Godot Native CI run **47873820272** completed successfully. Godot 4.7.2 import/parse, Node contracts (including stance-aware locomotion), native boot, Allegro inspector build and bitmap/alpha checks, native data/save/combat/pixel renderer suite, atlas export and Allegro validation, deterministic 3v3/5v5 and UI captures, and Windows/Linux desktop exports all passed.
- Artifacts: 3v3 review `16085425666`; 5v5 review `16082499975`; UI review `16084286774`; pixel atlas `16084507899`; Windows/Linux desktop builds `16084762519`.
- The run's capture artifacts exist, but their image contents were not opened/visually inspected in this session. Therefore P130 has automated verification, not new visual sign-off. No manual desktop playtest or sustained 60 FPS certification is claimed.
- No gameplay balance, damage, target selection, simulation cadence or save schema changed in P130. The current PR #26 remains draft, open and non-mergeable; it is still 166 commits behind the migration base and is not part of this branch's verified result.
- Next: inspect the P130 arena/UI/atlas artifact images; if any foot-contact or stance pacing defect is visible, fix it with a narrow native test. Then continue animation/locomotion polish without changing atlas indices or weakening visual contracts.


## P131 — Retire superseded target-retention PR (2026-12-07 17:22 UTC)

- Re-read the current rule bootstrap and resumed from the P130 verification checkpoint. Compared PR #26's exact patches against the live `migration/godot-4-runtime` base before changing PR state.
- Confirmed the current base already contains the entire functional change: `scripts/combat_simulator.gd` uses the 24-point target-retention penalty (no 8-point legacy penalty); `tests/godot_native_test.gd` contains both minor-distance retention and substantial-opportunity reassessment fixtures; `tests/native-target-distribution.test.cjs` asserts the same; and `tests/native-weapon-trails.test.cjs` contains the PR's multi-point trail and geometry contracts.
- Current-base CI run **47873820272** passed end-to-end on implementation head `075fbf18934d4022de7a5b5948fd2ba170fb1bae`, including native combat, Node contracts, Allegro, atlas validation, 3v3/5v5 and UI capture generation, and Windows/Linux exports.
- Added the supersession evidence to PR #26 and closed it as superseded. No functional changes were discarded; the old branch's 166-commit divergence is no longer a blocker or a candidate for merging. PR comment ID: 7490216237. PR state after update: closed; merged: false.
- P130 artifacts exist (3v3 `16085425666`, 5v5 `16082499975`, UI `16084286774`, atlas `16084507899`, desktop `16084762519`), but image contents still need visual inspection. No manual desktop playtest or measured 60 FPS certification is claimed.
- Next: inspect the P130 image artifacts and continue the next visual/animation milestone on the current migration branch. Keep combat targeting stable and avoid reopening the stale PR.


## P132 — Domina-style arena grounding pass (2026-12-07 17:31 UTC)

- Resumed from P131, fetched the live branch HEAD and re-read AGENTS.md, docs/CONTINUITY_PROTOCOL.md, the newest handoff, INTEGRATION-STATUS.md, docs/DOMINA-NORTH-STAR.md, docs/GODOT-MIGRATION.md and docs/SUMMER_ENGINE_WORKFLOW.md before project work.
- Closed PR #26 was rechecked: state closed, unmerged; its targeting change is already present on the migration branch. No stale branch work was reopened.
- Inspected actual Godot review artifacts from CI run 47873820272: entry/Ludus, villa courtyard, roster, skill trees, market, arena, 3v3/5v5 stills and six-frame sequence strips, plus the 32×40 production and locomotion atlases. The screens are genuine native captures. The 3v3/5v5 sequences show successive movement and lane-based engagements; sparse samples do not certify live animation pacing or sustained 60 FPS. No manual desktop playtest is claimed.
- Visual finding: large circular faction/selection rings under team fighters read as tactical overlays rather than grounded pixel-art staging. scripts/arena_stage.gd now draws compact flattened contact shadows and a short faction-color ground pip; solo and team fighters share the shadow treatment. This is a presentation-only change; combat simulation, targeting, damage, cadence, sprite atlas indices and saves are untouched.
- tests/arena-faction-markers.test.cjs now matches the current typed faction-hash implementation and asserts the elliptical shadow/compact marker contract, including removal of circular target arcs.
- Commits: 836d7b4ba9fb5e67a41a9a2a8ed24aae1099982e (renderer) and c5ab47e2e3a5da46b27d3e073882a70f81a52fb4 (test). Live branch HEAD verified remotely as c5ab47e2e3a5da46b27d3e073882a70f81a52fb4.
- Previous head d4659a9311a2f00ac622ac3484e1d339c0dbac6e passed full Godot Native CI run 47879399228 (all 21 workflow steps successful; diagnostics skipped). No workflow run is associated with the P132 head yet, so the new renderer/test change is pending CI and fresh rendered capture review. Do not call it verified until a run on c5ab47e2e3a5da46b27d3e073882a70f81a52fb4 passes.
- Next: trigger/obtain Godot Native CI for the current head; inspect the refreshed arena captures for the new shadow shape and marker visibility at 1v1/3v3/5v5; adjust only if the native output supports it. Then continue animation/impact-to-recovery polish. Keep the Domina visual north star and do not claim 60 FPS without p95 frame-time evidence.


### P132 integration-table correction
- Updated INTEGRATION-STATUS.md to claim arena presentation/native runtime work on the active Godot migration branch and record the live PR relationships: PR #26 closed unmerged as superseded; #25 remains stacked on #24; #16/#18/#20/#24 remain unmerged legacy lines.
- Commit: 95337009d87e5767852b2deb4bf2c67e23c68f80. This corrects the stale P40/P41 active-work rows without rewriting historical notes.


## P133 — Arena sand wear and combat-ground readability (2026-12-07 19:37 UTC)

- Continued from P132 on live branch migration/godot-4-runtime. Confirmed repository bootstrap, Godot 4.7.2-only runtime, Domina visual north star, continuity rules and CI contract are present; no owner-side tools or services were enabled.
- Inspected P130 native captures directly: arena 3v3 still/sequence (artifact 16085425666), 5v5 (16082499975), UI/arena screen (16084286774) and pixel/locomotion atlas (16084507899), all from CI 47873820272. Visual issue: the large central sand circle visually cuts through active combat and reads as a tactical target radius, not a worn arena floor.
- scripts/arena_stage.gd: removed the prominent central circle and replaced it with fourteen deterministic, perspective-positioned, low-contrast two-tone scrape marks. No random seed, gameplay state or combat calculations are used.
- tests/native-team-arena-capture.test.cjs: added a source contract ensuring the sand floor uses the scuff pass and has no central draw_arc; validates mark count and both restrained color ramps. Workflow explicitly runs this test.
- Commits: renderer e730a20a7ace8731b824f8585dba2f2cd3bd7b1d; test 2e9b294b5b17adbfa7b2ba616fd3f8e4f6e3daf4. These changes sit on top of P132 (grounded actor shadows) and do not alter combat, target selection, damage, simulation cadence, sprite indices, progression or saves.
- P132 workflow attempt 47900882955 completed with startup_failure; GitHub returned no workflow jobs, so no project test step started. This is not a code-test failure and is not a successful validation. The current P133 head has not yet been associated with a new CI run.
- P132 integration/status updates remain committed (95337009d87e5767852b2deb4bf2c67e23c68f80, fbf52382cb86da483fdc2172aefddd1917aa8c48). PR #26 is closed unmerged as superseded; its target-retention behavior is present in the migration branch.
- No P133 runtime capture exists yet. Do not claim visual approval, manual desktop playtest or sustained 60 FPS until the updated CI produces and the new images are inspected.
- Next: obtain a fresh full Godot Native CI run on the P133 head; inspect refreshed 3v3/5v5/solo arena captures for the shadow, scuff density, fighter contact and weapon trails; then continue phase transition and impact-to-recovery polish only where capture evidence warrants it.


### P133 CI contract audit correction
- Found that tests/arena-faction-markers.test.cjs (including P132 shadow/marker assertions) was not in the explicit Node test list in .github/workflows/godot-native.yml. Added it to the Godot Native CI command so the P132 regression is actually enforced alongside the P133 sand-scuff test.
- Source-contract spot checks were run in the tool runtime and passed for the typed faction hash, elliptical shadow, compact ground marker, removal of fighter target arcs, deterministic two-tone sand scuffs, centre-ring removal and both workflow test entries. This is a manual source-contract audit, not a local Node/Godot execution.
- Workflow file commit: ca3434a70989f0ed77e5eb654136cffc4a3b2ef1. Active-work/CI note: fbcc1287726386f414d7547016d0ee9c329f21a5.
- The GitHub Actions queue remains blocked: run 47900958307 is queued on older commit 95337009d87e5767852b2deb4bf2c67e23c68f80 with no jobs; run 47900882955 is startup_failure with no jobs. No local clone or Godot binary is available in this execution environment (GitHub clone DNS failed; node exists but cannot access repository files). Treat full CI and rendered P133 captures as pending.


### P133 end-of-session checkpoint — 2026-12-07 19:44 UTC
- Live branch before this checkpoint: migration/godot-4-runtime at 01d199cd9eade9e767f58c901f2321f9a6d32ccb.
- P132 renderer/test commits: 836d7b4ba9fb5e67a41a9a2a8ed24aae1099982e, c5ab47e2e3a5da46b27d3e073882a70f81a52fb4.
- P133 renderer/test/workflow commits: e730a20a7ace8731b824f8585dba2f2cd3bd7b1d, 2e9b294b5b17adbfa7b2ba616fd3f8e4f6e3daf4, ca3434a70989f0ed77e5eb654136cffc4a3b2ef1.
- Checkpoint/doc commits: P132 integration/hand-off 95337009d87e5767852b2deb4bf2c67e23c68f80, P133 handoff eab2195b610c9f1bf32068f2cd7538547710ead4, CI audit/status fbcc1287726386f414d7547016d0ee9c329f21a5, final changelog/handoff e9754a13c21f6f604adf58bfa40c0bd67f32d641, 01d199cd9eade9e767f58c901f2321f9a6d32ccb.
- Source-contract audit in the tool runtime passed 12 explicit checks covering faction colors/hash/fallback, ellipse shadows, compact marker, no selection arcs, 14 deterministic sand marks, removed centre ring and CI test-list entries. This is not a Node test-runner result or Godot runtime validation.
- Godot Native CI run 47900882955 ended startup_failure with no jobs. Run 47900958307 is queued on older head 95337009d87e5767852b2deb4bf2c67e23c68f80, with no jobs; it cannot certify P133. No new run is attached to current P133 code yet.
- Local full test execution is unavailable: this runtime has Node 22 but no Godot binary, and GitHub clone access failed DNS resolution. The project CI is the required full verification path.
- PR #26 remains closed unmerged as superseded. PR #25 remains open and stacked on unmerged #24; #16/#18/#20/#24 remain legacy open lines. No PR was merged in this pass.
- Next actions: (1) obtain a new successful Godot Native CI run on the current branch HEAD; (2) inspect fresh 1v1/3v3/5v5 and UI captures for P132/P133; (3) continue animation phase transitions/impact-to-recovery only after inspecting those captures. Never claim FPS certification without p95 frame-time evidence.


## P134 — CI queue recovery and P132 visual review (2026-12-07 19:47 UTC)

- Re-read the mandatory bootstrap files and checked the live branch before work. Active branch: migration/godot-4-runtime. Current HEAD at checkpoint: 73f8cf89fe4a3d7818fce82476daf67387602ebf (empty-tree retry commit, parent 01d199cd9eade9e767f58c901f2321f9a6d32ccb; used only to retrigger the push workflow without changing game content).
- P132 renderer commit 836d7b4ba9fb5e67a41a9a2a8ed24aae1099982e passed Godot Native CI run 47902720621 end-to-end. All 21 substantive workflow steps passed: Godot 4.7.2 import/parse, Node pixel contracts at that historical head, native boot, Allegro compile/self-test, native Godot data/save/combat/renderer tests, five atlas exports/validations, 3v3/5v5 captures, seven UI captures, Windows/Linux desktop exports and artifact uploads.
- Inspected the newly generated P132 outputs rather than relying on the older P130 artifact: UI artifact 16097492293, 3v3 artifact 16095564387 and 5v5 artifact 16096782547. The new flattened shadows read naturally and remove the large tactical rings under fighters. The large central arena circle is still present in P132 output; it is the direct visual reason for P133's sand-scuff pass.
- Run 47902712676 on docs/status commit fbcc1287726386f414d7547016d0ee9c329f21a5 also passed end-to-end. Run 47902858852 on P132 handoff commit d8ccae21dbd9fa0e9ae211171df3d03b0b06bda6 was still in progress at UI artifact upload during this check. Run 47900958307 on 95337009d87e5767852b2deb4bf2c67e23c68f80 was still in progress at desktop artifact upload. These historical runs do not include all P133 changes.
- P133 implementation remains on the current branch: renderer e730a20a7ace8731b824f8585dba2f2cd3bd7b1d; sand test 2e9b294b5b17adbfa7b2ba616fd3f8e4f6e3daf4; workflow inclusion of the faction-marker test ca3434a70989f0ed77e5eb654136cffc4a3b2ef1. P132 faction-shadow renderer/test commits remain 836d7b4ba9fb5e67a41a9a2a8ed24aae1099982e and c5ab47e2e3a5da46b27d3e073882a70f81a52fb4.
- Source-level audit passed the 12 checks already recorded in P133. This is not a substitute for Node/Godot CI. Local full test execution is unavailable (no Godot binary and GitHub DNS unavailable in the local container).
- The push retry commit is 73f8cf89fe4a3d7818fce82476daf67387602ebf, verified as live HEAD. No workflow run for that exact SHA had appeared at the time of this checkpoint; earlier queued push events were still draining. P133 must not be called validated until a full run on current P133 source completes and new captures are inspected.
- Next: poll the exact current-head workflow; inspect new arena/UI/atlas artifacts after successful completion; then continue impact-to-recovery animation refinement from rendered evidence. No 60 FPS certification is claimed.


## P135 — Bootstrap consistency: Godot runtime in README (2026-12-07 19:50 UTC)

- Mandatory first-action audit found a real contradiction: README's opening paragraph still described Electron as the installable production game, while AGENTS.md and docs/GODOT-MIGRATION.md establish Godot 4.7.2 as the sole production runtime on migration/godot-4-runtime.
- Updated README.md to describe Godot 4.7.2 as the canonical runtime on this branch and Electron/browser as temporary compatibility references during gameplay, presentation and save parity.
- Added a regression to tests/editor-agent-integrations.test.cjs. It rejects the retired Electron-shipping wording and requires the migration-branch Godot/compatibility language. Existing Godot Native CI already includes this editor-agent contract test.
- Commit containing README and regression: e1bff7f8e95b4155ab83e7b873be04777881ae1c. Live branch HEAD was verified at that SHA before this documentation checkpoint.
- P133 validation is advancing:
  - Run 47903571058 on source/test commit 2e9b294b5b17adbfa7b2ba616fd3f8e4f6e3daf4 had passed import/Node contracts/boot and was building Allegro. This includes the deterministic arena scuff contract.
  - Run 47903804838 on workflow update ca3434a70989f0ed77e5eb654136cffc4a3b2ef1 had passed import and the Node contract step, including arena-faction-markers.test.cjs, then was building Allegro.
  - Run 47903580959 on renderer commit e730a20a7ace8731b824f8585dba2f2cd3bd7b1d had generated 3v3/5v5 captures and was in the UI capture step.
  - Run 47903686302 on docs commit 9eff76759eb41afb0777247712360a5beb846152 was in the arena capture step.
  These were in-progress at the time of this checkpoint; no full P133 completion is claimed.
- P132 full renderer CI succeeded: run 47902720621 on 836d7b4ba9fb5e67a41a9a2a8ed24aae1099982e. Inspected UI artifact 16097492293, 3v3 16095564387, 5v5 16096782547; the grounded shadows are visually quieter. The broad sand circle remained in P132 and was removed only in P133.
- Next: complete/inspect P133 CI and its fresh arena/UI captures; then proceed to evidence-led impact-to-recovery and multi-fighter spacing polish. Manual desktop launch and measured 60 FPS remain unverified.


## P136 — Individual native pixel signatures for all schools (2026-12-07 19:59 UTC)

- Revalidated repository bootstrap, low-interruption/continuity rules, Godot 4.7.2-only runtime, original Domina-inspired visual direction, and Summer/Ziva/GDAI approval boundaries before implementation. Live branch: migration/godot-4-runtime.
- Inspected the 16-school production atlas and current 32×40 renderer. Six classes had authored signature details while the remaining schools relied mainly on their kit equipment/palette/body profile. Expanded scripts/pixel_template_renderer.gd so all 16 class IDs now receive a small native signature detail: Murmillo crest ridge, Secutor neck plates, Thraex curved greave, Hoplomachus baldric, Provocator shoulder guard, Retiarius net bundle, Dimachaerus blade profile, Bestiarius hide mantle/horns, Laquearius lasso, Scissor arm guard, Samurai sode lames, Norse fur mantle, Sagittarius quiver/fletching, Ballistarius bolt case, Pugilist hand wraps and Spartan Lambda.
- All details use existing 32×40 drawing primitives, integer pixel positions and material palettes. No external art, smooth scaling, atlas index changes, combat logic, weapon geometry, save data, skill data or balance values changed.
- tests/native-silhouette-contract.test.cjs now requires an authored signature for each of the 16 schools and the key equipment treatments. tests/godot_native_test.gd rasterizes the signature layer independently for each school and requires all 16 masks to be nonempty and unique; the existing full pure-black silhouette uniqueness matrix remains active.
- Implementation/test commit: 15e467a894721ad06d290d6163728d3bbadd1afa. The current native CI run 47905501846 is in progress on this exact head. At checkpoint, Godot import/parse and the Node pixel-art/material contract step (including the expanded 16-school source contract) passed; Allegro inspector build is running; the native Godot signature-mask matrix and atlas/capture/export steps have not completed yet. Do not claim the native matrix has passed until that run finishes.
- Bootstrap consistency correction P135: README.md now describes Godot 4.7.2 as the production runtime on this branch and Electron/browser only as temporary compatibility references. tests/editor-agent-integrations.test.cjs protects the wording. Godot Native CI 47904993214 passed end-to-end on e1bff7f8e95b4155ab83e7b873be04777881ae1c, including the README rule test and all native/artifact/export steps.
- P133 remains verified: runs 47903580959, 47903571058, 47903686302 and 47903804838 completed successfully; latter includes the faction-shadow regression in the explicit Node list. P133 image artifacts inspected: 3v3 16098716079, 5v5 16097692983, UI 16097423760. No central sand circle remains; grounded shadows and subdued scuffs are readable.
- P132 renderer verification remains successful: run 47902720621 and screenshots UI 16097492293, 3v3 16095564387, 5v5 16096782547.
- Next: finish run 47905501846; inspect the 16-school production/silhouette atlas and refreshed 3v3/5v5 captures at native and nearest-neighbour scale. Fix any clipping or over-decoration before accepting the signatures. Continue impact/recovery polish only after this art gate. No manual desktop launch or sustained 60 FPS certification is claimed.


## P137 — Roadmap update for sixteen school identities (2026-12-07 20:00 UTC)

- Owner requested the newly identified school-specific visual identity points be added to ROADMAP.md.
- Added P78 — Distinctive 32×40 visual identities for all sixteen schools with the class-by-class details, implementation/source-test completion, native raster-mask gate, and explicit 1×/4× atlas plus left/right 3v3/5v5 visual review still pending.
- Source implementation remains commit 15e467a894721ad06d290d6163728d3bbadd1afa; the prior P136 checkpoint is 98bf195565f7bfc21d3188e26101ce9b1e561e30.
- At roadmap update time, Godot Native CI run 47905501846 targeted the implementation commit; Node silhouette/material contracts and boot/import stages passed, Allegro inspector build was active, and the native signature-mask suite/atlas/captures/exports had not yet completed.
- Documentation commit updates ROADMAP.md, CHANGELOG.md, and this handoff only. No gameplay, asset-renderer or combat code changed in this checkpoint.
- Next: poll run 47905501846; if green, inspect all-school production/silhouette atlas and 3v3/5v5 visuals at native and nearest-neighbour 4× scale; correct any collisions/clipping before marking P78 complete.


## P138 — P78 validation and attached legacy test report (2026-12-07 20:02 UTC)

- Bootstrapped against live branch migration/godot-4-runtime at HEAD 7a3e061321d972f57e3e68acf611546eceba96ba. Re-read AGENTS.md, docs/CONTINUITY_PROTOCOL.md and this handoff; additionally audited README.md, opencode.json, tests/editor-agent-integrations.test.cjs, .github/workflows/godot-native.yml, docs/GODOT-MIGRATION.md and docs/SUMMER_ENGINE_WORKFLOW.md.
- Rule audit remains consistent: README and migration docs identify Godot 4.7.2 as production runtime; the Electron/browser layer is explicitly temporary compatibility. The editor integration regression exists and is in Godot Native CI. GDAI server remains disabled in OpenCode config; Summer is remote-enabled but default-denied except the read-only summer_search allow rule. No Summer or editor MCP tools are available in this ChatGPT session; owner-side OAuth/local editor setup remains unverified and was not attempted.
- P78 implementation/test commit remains 15e467a894721ad06d290d6163728d3bbadd1afa; roadmap checkpoint commit remains 7a3e061321d972f57e3e68acf611546eceba96ba.
- Godot Native CI run 47905501846 targets the exact P78 implementation commit. As of 20:02 UTC, 7 steps completed successfully (Godot 4.7.2 setup/templates, import/parse, Node native pixel-art/material contract including P78 school-signature source checks, native boot). The runner remains in Build Allegro pixel atlas inspector; every subsequent step is pending. Run has not failed, but has not advanced since 19:56:39 UTC; no artifacts are available yet. Attempting to read active job logs returned GitHub BlobNotFound, so there is no evidence to diagnose the Allegro step yet. Do not claim the native mask matrix, atlas, captures or desktop exports passed.
- The additional user-provided /mnt/data/test-results.txt reports npm test with 322 pass / 0 fail. It has no repository commit, branch or workflow ID, and its test names include Electron packaging/browser compatibility and older 10/12-school references. Treat it only as a supplied legacy Node-suite report; it is not proof of the Godot P78 16-school raster-mask or atlas gates.
- P133 continues fully verified: CI runs 47903580959, 47903571058, 47903686302 and 47903804838 all succeeded. Current P133 captures inspected: UI artifact 16097423760, 3v3 16098716079, 5v5 16097692983; centre ring is removed and sand scuffs/shadows remain subdued. P135 README runtime alignment passed CI run 47904993214.
- PR state refreshed: #25 remains open/unmerged, stacked on feat/birthright-titan-ffa-events-06; #26 remains closed/unmerged as superseded. No legacy PR is merged.
- Next: (1) poll/recover run 47905501846 and require the Allegro + native Godot steps to finish; (2) inspect the fresh 16-school production/silhouette atlas and 3v3/5v5 captures at native and 4× nearest-neighbour scale, checking signatures for clipping/over-decoration; (3) only after this gate, resume impact-to-recovery animation polish. Keep P78 incomplete until native and visual evidence exists; no 60 FPS claim without p95 timing.


## P139 — Validate school signatures through the animation set (2026-12-07 20:05 UTC)

- Inspected the P136 signature drawing positions against the 24 descriptors in data/sprites.json. Pose composition changes body/bodyY by integer offsets; to ensure small school identity marks survive actual motion, expanded the native Godot fixture to rasterize each of the sixteen signature layers at all 24 authored body/bodyY offsets and require at least four visible pixels per pose.
- Added Node source-contract assertions for the 24-pose guard. Files: tests/godot_native_test.gd and tests/native-silhouette-contract.test.cjs. Commit: 151b8642117b312eb0624713465d41fb12a59f12.
- Updated ROADMAP.md P78 with this additional regression gate and clarified CI status. CHANGELOG.md records the test enhancement. This is test coverage, not a claim that the renderer has passed the new matrix.
- CI run 47907044793 targets the exact P139 commit; at 20:05 UTC it had passed runner setup/checkout/Godot 4.7.2 install and was installing export templates. It had not reached import, Node contracts, native tests, Allegro, atlas or exports yet. Run 47905501846 on the earlier P136 commit remains in progress at the Allegro inspector build with no progress since 19:56:39 UTC; run 47906910875 on the P138 checkpoint also remained at that same Allegro step. Treat those two as stalled/inconclusive, not failures.
- Separate user-uploaded test-results.txt reports 322 legacy Node tests passed and 0 failed, but it references Electron packaging and 10/12-school legacy contracts and has no commit/workflow provenance; it does not satisfy P78.
- Next: monitor run 47907044793 through source contracts and Godot-native pose-mask execution; inspect fresh 16-school atlas and 3v3/5v5 images after completion; correct any visual collisions/clipping before marking P78 complete.


## P140 — P78 complete: native CI and art review (2026-12-07 20:07 UTC)

- Live branch before documentation update: migration/godot-4-runtime at 76dd414438b37008ab3c4dd5d3773f4be26e8e21. P78 code/test commit: 151b8642117b312eb0624713465d41fb12a59f12. P78 roadmap/validation doc updates are in this checkpoint commit.
- Full Godot Native CI run 47907044793 completed successfully on 151b8642117b312eb0624713465d41fb12a59f12; all 22 steps succeeded. This includes Godot 4.7.2 import/parse and boot, Node pixel-art/source contracts, the Godot-native sixteen-class signature mask and 24-pose persistence matrix, Allegro build/self-test, production/physique/locomotion/impact/silhouette atlas export and validation, deterministic 3v3/5v5 captures and six-frame strips, seven UI captures, Windows/Linux desktop exports and artifact uploads.
- Artifacts: production/locomotion/physique/impact/silhouette atlas bundle 16099351396; 3v3 still+sequence bundle 16099316421; 5v5 still+sequence bundle 16099870189; UI bundle 16099675698; desktop exports 16098888023.
- Visual review performed on the actual native output: 32×40 production atlas at 1× and 4× nearest-neighbour; pure-black silhouette review at native and 4× high-contrast; 16-school first-pose contact sheet at 8×; 1440×810 3v3 and 5v5 stills; six-frame 3v3/5v5 sequence strips; entry screen, villa courtyard, skill trees, market and live arena. Review found no clipping of the added school signatures, no destructive occlusion or over-decoration, and readable left/right team orientation. The captured 3v3 fixture covers Murmillo, Retiarius, Thraex vs Secutor, Hoplomachus and Norse raider; 5v5 additionally covers Scissor, Samurai, Sagittarius, Ballistarius and Pugilist. The atlas also shows all sixteen class rows.
- P78 is now complete in ROADMAP.md. Some smallest ornamental marks remain naturally subtle at battle scale; future visual work should favor silhouette/equipment cues rather than adding pixel noise.
- Manual desktop launch and measured p95 ≤16.67 ms under 1v1/3v3/5v5 were not run; no sustained 60 FPS claim is made.
- The separate user-provided test-results.txt reports 322/322 legacy Node tests passed but is not used as P78 evidence because it has no commit/workflow provenance and covers Electron/browser compatibility plus older school counts.
- PR #25 remains open/unmerged and PR #26 remains closed/unmerged. No unrelated PR merge performed.
- Next: continue the planned impact-to-recovery animation polish, starting with the native phase transitions and comparing strike/recoil/fall/recovery strips at 1v1, 3v3 and 5v5. Preserve 24-pose indices and weapon-specific timing; rerun complete native CI and inspect fresh strips after changes.


## P141 — Stagger terminal hold and recovery handoff (2026-12-07 20:12 UTC)

- Live branch migration/godot-4-runtime; code/test commit 3ae497a233316cb5d0a896389609e551ef99233d.
- Visual inspection of the P78 3v3/5v5 six-frame strips and the 32×40 impact atlas confirmed the prior stagger animation used [41,42,43,42,44] as a looping track. The 0.38s combat stagger is longer than one pass through the five-frame track, causing the deep final pose 44 to loop back to the earlier, more upright pose 41 before recovery.
- scripts/pixel_fighter.gd: removed stagger from the looping phase set. It now reaches and holds terminal pose 44 until the simulator transitions to recover. The existing finite recover track [12,13,14,15,16,17] restarts at frame zero on the transition; no atlas indices or combat simulator timings changed.
- tests/godot_native_test.gd: advances the native fighter through the entire stagger track, asserts terminal frame 44 is reached and held, then asserts recovery resets to its finite first frame. tests/native-combat-animation-tracks.test.cjs protects the phase-loop and transition contract.
- Code/test commit: 3ae497a233316cb5d0a896389609e551ef99233d. Godot Native CI run 47908620528 targets this exact SHA. At 20:12 UTC it was in progress at Checkout after runner setup; Node contracts, Godot native suite, Allegro, atlas, capture and desktop-export steps had not yet completed. Do not claim the change is validated until CI passes and new captures are inspected.
- P78 remains complete: full CI run 47907044793 passed all 22 steps on 151b8642117b312eb0624713465d41fb12a59f12. P78 atlas and 3v3/5v5 visual inspection remains the accepted baseline.
- Next: poll run 47908620528; inspect new 3v3/5v5 strips for stagger pose continuity and recovery restart. If visual output is clean, decide whether dedicated solo 1v1 transition capture is needed before closing P79. No measured 60 FPS claim is made.


## P142 — Correct inherited stagger-loop contract (2026-12-07 20:14 UTC)

- P79 code commit 3ae497a233316cb5d0a896389609e551ef99233d changed stagger to a finite terminal-hold track and added native cursor assertions. First CI run 47908620528 failed at the Node source-contract step before native tests.
- Retrieved the failed job log: the failure was in tests/native-locomotion-cycle.test.cjs, test 'the pixel renderer accepts a pose override without changing the combat atlas indexing'. Two assertions still required the old animation loop list containing stagger. This was a stale test contract, not a GDScript parse/runtime failure.
- Updated both expectations to the new living loop list (idle, guard, approach, retreat) and added a direct regression check that stagger remains finite and holds its terminal frame. File: tests/native-locomotion-cycle.test.cjs. Commit: bb8c3402082d07729d10f25bda7dda8beef86610.
- The replacement Godot Native CI run 47909041583 targets the corrected test commit. At checkpoint, it had passed runner setup, checkout and Godot 4.7.2 installation and was installing export templates; Node/native/Allegro/capture/export steps were pending.
- P79 implementation remains presentation-only; the combat simulator's 0.38s stagger timer, weapon timings, combat results and 24-pose indices are unchanged. No visual capture has yet been generated for the changed stagger behavior.
- Next: poll 47909041583 through Node and native Godot; inspect fresh 3v3/5v5 sequence strips for stagger-terminal hold and stagger→recover restart; then mark P79 status accurately.


## P143 — Dedicated native 1v1 stagger/recovery capture (2026-12-07 20:25 UTC)

- Live branch migration/godot-4-runtime at code/test/workflow commit 6d20f3d85e369d0c143c9b1fc0563e7042bbea7e.
- Added `_capture_solo_stagger_review()` to tools/capture_team_combat_review.gd. It creates a stable 1v1 roster using production GameDatabase data, triggers a real hit and balance-loss stagger through CombatSimulator._perform_attack(), then advances the live simulator in six 0.1s sample intervals while ArenaStage and PixelFighter render through Godot. The fighter's automatic `_process` is disabled and stepped directly at 60Hz so the capture's sample timestamps and authored frame indices are deterministic.
- The fixture requires four consecutive `stagger` samples, two `recover` samples, terminal impact pose 44 held for both late stagger samples, and recovery to restart at 12/13 before advancing. It saves `art/generated/arena-combat-review-1v1.png` plus `arena-combat-sequence-review-1v1.png`.
- Added the 1v1 still/strip checks and native CI artifact `blood-and-laurel-native-1v1-arena-review` to .github/workflows/godot-native.yml; Node contract coverage added to tests/native-team-arena-capture.test.cjs. Existing 3v3/5v5 capture and uploads are unchanged.
- Remote verification: branch HEAD `6d20f3d85e369d0c143c9b1fc0563e7042bbea7e`; Godot Native CI run `47911006696` is in progress on this exact commit. At first poll, setup/checkout/Godot install/templates completed and project import was active; native capture and artifact upload had not yet run.
- P79 implementation is still code-validated but not visually signed off. The preceding full CI run `47909182109` passed all 22 steps with the finite stagger fix and 3v3/5v5 sequence strips; it did not contain the dedicated 1v1 capture.
- Next: monitor run `47911006696`; inspect the new 1v1 still/strip and refreshed 3v3/5v5 strips; if the actual sampled phases/poses match the capture assertions and no visual pop is visible, close the P79 roadmap review. Manual desktop launch and p95 FPS profiling remain separate gates.


## P144 — Correct solo capture cadence and isolate one stagger cycle (2026-12-07 20:29 UTC)

- Current code/test commit: 5356a7ea181bcf7b2a13b5a6d386b118e6091e9c on migration/godot-4-runtime.
- CI runs 47911006696 (code commit 6d20f3d85e369d0c143c9b1fc0563e7042bbea7e) and 47911263407 (checkpoint commit b781ff1e1df91869b5e0dbc7f7e4a344485d580f) both passed setup, Node contracts, native Godot suite, Allegro, atlas export/validation and 3v3 capture, then failed inside the new 1v1 section of the arena capture tool. No UI/desktop exports or capture artifacts were uploaded for those attempts.
- Retrieved the exact capture log from run 47911263407. It reported: samples phase/pose = (stagger,41), (stagger,43), (recover,14), (guard,19), (stagger,43), (recover,13), then failed because sample 3 had already left stagger. Root cause: CombatSimulator.MIN_STEP is 0.05s and `step()` clamps input with `clampf(delta_seconds, MIN_STEP, MAX_STEP)`. The fixture passed 1/60s and repeated six simulation steps per sample, unintentionally advancing 0.30s of combat while only advancing the sprite renderer 0.10s. After the target left stagger it could return to guard and be engaged again.
- Corrected `tools/capture_team_combat_review.gd`: each 0.10s sample now advances the combat simulator twice at 0.05s, then advances PixelFighter three times at 1/60s after each simulator step. The original attacker remains in hold with cooldown 2.0; the staggered target is explicitly autonomous with cooldown 10.0, so it can transition to/hold the recovery phase and regain balance without initiating another strike. The pose/phase assertions remain strict: four stagger samples, two recover samples, terminal pose 44 held twice, recover starting at 12/13 and advancing.
- Updated `tests/native-team-arena-capture.test.cjs` to require the true simulator cadence and render cadence. Commit: 5356a7ea181bcf7b2a13b5a6d386b118e6091e9c.
- Replacement Godot Native CI run 47911926999 targets the corrected code/test commit. At 20:29 UTC it had completed setup/checkout/Godot 4.7.2/templates and was running project import/parse; Node/native/Allegro/capture/export steps had not completed. Do not treat this correction as validated until CI passes and the 1v1 still/strip are actually inspected.
- Next: monitor run 47911926999; inspect the uploaded `blood-and-laurel-native-1v1-arena-review` still and six-sample strip; if the sampled phases/poses are correct and the terminal hold reads cleanly, finish P79 review and update the roadmap.


## P145 — P79 completed: 1v1 and team capture review (2026-12-07 20:32 UTC)

- Active branch `migration/godot-4-runtime`. Current code/test commit `5356a7ea181bcf7b2a13b5a6d386b118e6091e9c`; this documentation checkpoint follows it.
- The solo capture cadence correction was necessary because CombatSimulator.MIN_STEP is 0.05s. The fixture now advances two 0.05s simulation steps per 0.10s sample, while rendering three 1/60s PixelFighter ticks after each simulation step. The impacted target is explicitly autonomous with cooldown 10.0, allowing stagger expiry and balance recovery without a second attack; the source attacker is held with cooldown 2.0.
- Full Godot Native CI run `47911926999` completed successfully on code commit `5356a7ea181bcf7b2a13b5a6d386b118e6091e9c`. All 23 active workflow steps passed: Godot 4.7.2 import/boot, Node contracts, native data/save/combat/renderer tests, Allegro compile/self-test, five atlas exports/validations, deterministic 1v1/3v3/5v5 capture, UI screenshots, Windows/Linux exports and uploads. `Upload Godot diagnostics` was skipped; no test/export failed.
- Artifacts: 1v1 still+sequence `16100726928`; 3v3 still+sequence `16100043043`; 5v5 still+sequence `16100622037`; UI `16100796829`; five pixel atlases `16101615792`; Windows/Linux desktop builds `16101685732`.
- Native capture log recorded the solo timeline exactly: phases `[stagger, stagger, stagger, stagger, recover, recover]`; authored pose IDs `[41,43,44,44,13,15]`. This confirms terminal stagger pose 44 is held across two samples and recovery begins at pose 13, advancing to 15.
- Inspected `/mnt/data/p79_final_review/1v1/arena-combat-review-1v1.png` and its six-frame sequence strip at native and 3× nearest-neighbour crop, plus refreshed 3v3/5v5 six-frame strips. The 1v1 target visibly sinks into the terminal stagger pose, holds it, then returns through recovery without an upright bounce. Team sequence strips retain spacing and readable weapon/school silhouettes; no obvious phase pop or clutter was observed.
- P79 is complete in ROADMAP.md. No gameplay timing, weapon cadence, damage, simulation outcome or atlas index changed in this visual correction. First two 1v1 capture attempts failed because the fixture advanced simulation at 0.05s while expecting 1/60s; the cause and fix are preserved in P144. The successful rerun supersedes them.
- Manual desktop launch and measured p95 ≤16.67ms under 1v1/3v3/5v5 were not performed. Do not claim sustained 60 FPS.
- Next: continue evidence-led weapon-specific impact / recovery and reaction polish from the reviewed atlas and sequence captures, preserving the current finite stagger hold and 24-pose indices. Re-run full native CI and image review on any subsequent changes.


## P146 — Weapon-family trail signatures (2026-12-07 20:38 UTC)

- Active branch `migration/godot-4-runtime`; code/test commit `00b1f5e8b5047ed3e638d283302e6d19f32ee59c`.
- Inspected the existing `_weapon_trail_profile()` and `_draw()` family routing. Single `sica` was grouped with twin/dagger rapid cuts and received the secondary echo; cestus fell through to the generic sword slash; scissor had no dedicated trail. Updated `scripts/pixel_fighter.gd` to add `curved` (single hooked sica, no echo), `scissor` (short crescent/catch), `punch` (short cestus/hand-wrap path with compact shock ticks), and `short` (single pugio/dagger). Only `twin` retains `rapid` echo.
- Kept existing projectile/thrust/heavy/blade/twin profiles. No simulation timing, hit resolution, damage, balance, stamina or pose-index changes.
- Added native Godot profile tests for Thraex sica, Scissor, Pugilist cestus and single pugio in `tests/godot_native_test.gd`; extended Node source contracts in `tests/native-impact-emphasis.test.cjs`.
- Added P80 to ROADMAP.md. Code/test CI `47913428157` targets this exact commit; when checked, Godot setup/templates were complete and project import/parse was in progress. Node contracts, native Godot trail assertions, Allegro, atlases, combat captures and desktop exports were pending. Do not claim P80 validated yet.
- P79 remains complete with full CI `47911926999` and reviewed 1v1/3v3/5v5 sequence captures.
- Next: monitor `47913428157`; fix any native test/profile parse failures; inspect fresh strike/riposte captures for curved/scissor/punch trails in both facings and at 3v3/5v5 density; only then close P80.


## P147 — P80 regression contract correction (2026-12-07 20:40 UTC)

- Live branch `migration/godot-4-runtime`, active code commit `00b1f5e8b5047ed3e638d283302e6d19f32ee59c`; test correction commit `567a3ac3b3e76f27644629db23ea346e42204cd3`.
- CI run `47913428157` passed Godot 4.7.2 project import/parse, then failed in the Node source-contract step (native Godot/Allegro steps skipped). Exact failures: new test in `tests/native-impact-emphasis.test.cjs` referenced undefined `nativeTests` (the file binds it as `native`); existing `tests/native-weapon-trails.test.cjs` expected the old border-width family list `blade/thrust/rapid`, not new `curved/scissor` families.
- Corrected the binding references and updated the border/family/path source contracts; no renderer changes were required for those test failures. Verified branch commit `567a3ac3b3e76f27644629db23ea346e42204cd3`.
- Replacement CI run `47913796737` is in progress on the exact corrected test commit. Godot import/parse, full Node source-contract step and native boot passed; Allegro inspector build is active. Native profile assertions, atlas, arena captures and Windows/Linux exports remain pending.
- P80 still includes four separate effects: curved sica, crescent scissor, punch/cestus and short single-pugio; paired/twin weapons alone retain the rapid echo. Combat sim timings/damage/balance/atlas indices are unchanged.
- Next: poll `47913796737`; diagnose any native trail-profile assertions, then inspect fresh 3v3/5v5 strips for the curved/scissor/punch families before marking P80 complete.


## P148 — P80 native verification and Scissor capture fixture correction (2026-12-07 20:47 UTC)

- Live branch before docs update: `migration/godot-4-runtime` at `85f9952e6259e9bf721d7bf938fce51d2b24eb51`.
- P80 renderer change: `00b1f5e8b5047ed3e638d283302e6d19f32ee59c`; source/native test correction: `567a3ac3b3e76f27644629db23ea346e42204cd3`; corrected team-review fixture: `85f9952e6259e9bf721d7bf938fce51d2b24eb51`.
- Full CI run `47913796737` passed all 23 workflow steps on the corrected trail tests. The full native profile matrix passed for single sica (curved/no echo), scissor (crescent), cestus (compact punch), and pugio (short single-blade), alongside blade/spear/heavy/twin profiles. Allegro build/self-test, five atlases, deterministic 1v1/3v3/5v5 captures, UI screenshots and Windows/Linux exports also passed. Run `47914164196` passed all 23 active steps on docs commit `64bd0ff8bc59fc540c31b5d0db84d7e74651d593`.
- Inspected P80 artifacts from run 47914164196: 1v1 `16100489740`, 3v3 `16101103768`, 5v5 `16102371802`, UI `16100744188`, pixel atlases `16101683201`. The 3v3 fixture uses Thraex + sica and 5v5 uses Pugilist + leatherCestus. Visual review of the 5v5 lineup showed the Scissor class was incorrectly equipped with broadSpatha, so the `scissor` trail family had no actual in-fight representation despite passing native profile tests.
- Corrected `tools/capture_team_combat_review.gd`: Scissor now equips `scissorBlade`, its catalog-defined signature weapon; added a contract in `tests/native-team-arena-capture.test.cjs` to prevent reverting that pairing. Commit `85f9952e6259e9bf721d7bf938fce51d2b24eb51`.
- Fresh Godot Native CI run `47915070300` is in progress on the corrected fixture commit. It had completed setup/checkout and was installing templates at the first check. The refreshed 5v5 still/sequence must be inspected before P80 can close.
- P80 remains presentation-only; weapon damage, strike windows, stamina, combat outcomes and atlas indices remain unchanged. No manual desktop launch or measured 60 FPS profiling is claimed.
- Next: monitor `47915070300`; inspect the 5v5 Scissor trail at native and 3×/4× nearest-neighbour scales and confirm sica/cestus trail readability remains intact; close P80 after that review.


## P150 — P80 complete: weapon-family trails and corrected 5v5 review (2026-12-07 20:49 UTC)

- Live branch `migration/godot-4-runtime`; renderer commit `00b1f5e8b5047ed3e638d283302e6d19f32ee59c`; Node contract corrections `567a3ac3b3e76f27644629db23ea346e42204cd3`; corrected team-review fixture `85f9952e6259e9bf721d7bf938fce51d2b24eb51`.
- `scripts/pixel_fighter.gd` now routes single sica to a curved hook stroke without a rapid echo; scissor to a compact crescent/catch trail; cestus/hand wraps to a short punch trail with knuckle shock ticks; pugio/dagger to a compact single-blade slash. Rapid echo is reserved for `twin` weapons. The 5v5 capture script equips the Scissor school with its legal `scissorBlade`, not `broadSpatha`; the Node arena-capture contract locks this class/weapon pairing.
- Native trail-profile tests cover blade, spear, heavy, twin rapid, curved sica, scissor, punch/cestus and short pugio. Node source contracts cover family branches, colors, width and impact ticks.
- Full Godot Native CI run `47915070300` succeeded on `85f9952e6259e9bf721d7bf938fce51d2b24eb51`: all 23 active steps passed (Godot 4.7.2 import/boot, Node contracts, native GDScript data/save/combat/renderer and trail profiles, Allegro build/self-test, five atlas exports and validations, 1v1/3v3/5v5 captures, seven UI review screenshots, Windows/Linux exports and artifact upload). Diagnostic upload was skipped; no failures.
- Artifacts: 1v1 `16102797903`; 3v3 `16102549031`; corrected 5v5 signature-weapon review `16102807883`; UI `16102242642`; five atlases `16102554044`; desktop builds `16102289613`.
- Visual inspection: reviewed 3v3 still/sequence plus 2× crop; corrected 5v5 still/sequence plus 3× crops of active clusters. The curved sica/scissor paths remain distinct in the live fights, and cestus effects stay tight to the hand without obscuring the fighter. No clipping, destructive occlusion or excessive trail density found. Pugio's short single-blade profile passed the native renderer profile matrix but is not present in the 5v5 capture fixture; do not claim it was visually sampled in team play.
- P80 is complete in ROADMAP.md. No combat timing, attack cadence, weapon damage, stamina, balance, hit resolution or atlas indices changed. No manual desktop launch or measured p95 ≤16.67ms profile was run.
- Next high-value visual task: add defensive/contact response signatures for shield checks, scissor catches and net/trident control beats (outstanding P54 intent), preserving authored attack timing and native pixel constraints. Capture fresh 1v1/3v3/5v5 strips and validate on full CI.


## P151 — Defensive parry contact signatures (checkpoint, 2026-12-07 21:16 UTC)

- Branch: `migration/godot-4-runtime`; implementation HEAD `17f20b3fea849655bde9e8de011e536493be6cbc`.
- Added parry-only visual response for shield-bearing schools (`shield_check`), Scissor with `scissorBlade` (`scissor_catch`) and Retiarius with trident/net (`net_control`). Effects are presented by `scripts/pixel_contact_overlay.gd`, a separate nearest-neighbour `Node2D` child with `z_index=1`, to guarantee contact marks render above the fighter `Sprite2D`. Parent sprite source stays 32×40.
- `scripts/arena_stage.gd` triggers the mark only on the actual `parry` event source (defender), gated by reduced-motion. Marks are short-lived and mirrored by facing; no attack frame, recovery window, simulation, damage, stamina, save state, atlas index or balance change.
- Native and Node regressions cover real defender routing, shield/scissor/net profile geometry, trident-tip anchoring, overlay child order, mirrored anchor, fade/expiry, reduced-motion gating, and fixture upload paths.
- Deterministic capture helper `tools/capture_team_combat_review.gd` runs a real CombatSimulator bout for Murmillo/Gladius, Scissor/scissorBlade and Retiarius/barbedTrident, loops the attack resolver until each actual `parry` event is observed, checks the matching overlay profile on the defender and emits one still plus a six-frame strip per case.
- Validation: run `47918526341` passed full CI with actual real-parry captures (before foreground layer); run `47919645039` passed all active CI gates with foreground overlay, Windows/Linux exports and capture artifacts. Its front-layer 1v1 artifact is `16104643737`; shield and Scissor marks were visually confirmed. The first visible net lattice overlapped the Retiarius face, so final commit `17f20b3...` tightens it to the current trident tip plus (1,2) and reduces the lattice footprint. Latest exact-HEAD CI run `47920395439` remains in progress at the Allegro inspector build step; status last checked at 21:16 UTC and no failure was reported. No final-HEAD artifact has been produced/reviewed yet.
- Next action: poll run `47920395439`; when it completes, download its refreshed 1v1 review artifact and inspect all three defensive stills and sequence strips at native and 4× nearest-neighbour crops. Confirm the compact Retiarius grid no longer obscures the face while shield/Scissor remain clearly visible. Only then close P151 and mark the P54 defensive-contact sign-off item complete.
- Keep P54's separate trail timing/length review at 2.2×, 2.8× and 3.5× sprite scales open. No manual Windows/Linux app launch or measured p95 ≤16.67 ms profiling has been performed; do not claim sustained 60 FPS.


## P152 — P151 visual sign-off and next arena-readability handoff (2026-12-07 21:26 UTC)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`.
- Live branch HEAD at resume: `dea7faeb948273495d25fb158bad22ad318a388c` (P151 checkpoint commit; implementation parent `17f20b3fea849655bde9e8de011e536493be6cbc`).
- Re-read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and the latest handoff. Startup rule bootstrap is present and enforced in project instructions/config/tests; no missing enforcement was found. Focused rule CI is included in the successful exact-implementation run below.
- P151 exact implementation CI: Godot Native CI run `47920395439` completed successfully. Job `godot` concluded `success`; active steps passed. This includes Godot import/boot/native checks, Node contracts, Allegro and atlas validation, deterministic arena/UI captures, and Windows/Linux desktop exports.
- Final artifacts inspected: 1v1 defensive-contact package `16105258735` (shield-check, Scissor-catch and net-control stills and six-frame strips); 3v3 package `16104653004`; 5v5 package `16106265231`. All three defensive stills were inspected at native resolution and 2× nearest-neighbour crops. The final Retiarius lattice is correctly anchored to the trident tip, remains legible, and no longer obscures the face; shield and Scissor marks are also distinct. The 5v5 overview still shows some locally crowded groups, so do not consider team formation readability finished.
- P151 is complete and marked complete in `ROADMAP.md`; `CHANGELOG.md` records the exact CI and artifact evidence. No gameplay/combat/save/atlas behavior changed in this documentation checkpoint.
- Remaining limitations: no local desktop launch or Ziva live-editor session; no measured p95 frame-time profile, so sustained 60 FPS is not signed off. P54's separate attack-trail timing/length review at 2.2×, 2.8× and 3.5× remains open. Owner-side OpenCode OAuth for Prometheor/Summer and Ziva install/sign-in remain pending; GDAI stays the mutually exclusive alternative editor writer.
- Next actions: (1) improve 5v5 formation separation and arena environmental pixel detail without further blind sprite scaling; (2) capture/inspect 1v1, 3v3 and 5v5 plus UI regression artifacts and rerun full Godot/Allegro/atlas/desktop CI; (3) separately finish P54 trail timing review and obtain real Windows/Linux p95 ≤16.67 ms profiling before any 60 FPS claim.


## 2026-12-07 — P153 Ludus Phase 1, Step 2: empty logical canvas

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; verified implementation HEAD: `e6abe272a671c803feaa395297667eea00a6754d`.
- Followed `CHATGPT-GUIDE.md` Phase 1, Step 2 only. Added `scenes/ludus.tscn` and `scripts/ludus_scene.gd`: a 480×270 logical canvas with nearest filtering, integer scale (3× at 1600×900; 4× at 1920×1080), centered without stretching, and only six flat zone bands (top HUD, sky, upper floor, ground floor, yard, bottom navigation). No architecture, characters, room props, UI labels, interactions or old-view replacement were added.
- Added `tools/capture_ludus_canvas.gd` to capture both requested resolutions, `tests/native-ludus-empty-canvas.test.cjs` for the scene/layout/scaling contract, and updated `.github/workflows/godot-native.yml` to run the contract and upload both screenshots as `blood-and-laurel-ludus-empty-canvas`.
- Relevant commits: scene script `560026d6e379dc83cfa3f2d6ccfb7d80c6111532`; scene `9173055277748ce2826b2d6b3021518b2ef078f8`; capture tool `4d11849def61fce6389d196f796db9ec197fde27`; test `c4b587e7dbcfb270a884d7ad4dc02e7038039bbd`; workflow `996af0ac244913f6c803548594b14dc3501652d0`; explicit Rect2 conversion `d003c27f0ec810b77672d4c9e345b7cda756799b`; corrected test assertion `e6abe272a671c803feaa395297667eea00a6754d`.
- CI: exact latest checkpoint run `47924322448` is in progress. Earlier intermediate runs `47924135358` and `47924203231` failed only at the new Node contract due to an incorrect assertion checking for `get_canvas_rect` in the capture helper rather than the scene script; the assertion was corrected in `e6abe272`. Latest run has progressed through Godot import and is executing Node contracts; capture step is still pending. Do not claim screenshots exist or visual acceptance has passed until artifacts are uploaded and inspected.
- `ROADMAP.md` intentionally unchanged; Step 2 remains pending visual evidence. The scene is not wired into the live game; the existing Ludus view remains untouched, as required by this step.
- Next actions: (1) monitor run `47924322448`; (2) inspect both screenshot artifacts for exact dimensions, crisp edges, centered composition and no stretch; (3) record Step 2 as complete only if both captures and relevant CI checks pass. Do not begin Step 3 without the owner's next instruction.


## P154 — Ludus Phase 1 Step 3 architecture layers (checkpoint, 2026-12-07)

- Repository: franfische-spec/sands-gladiatus; branch: migration/godot-4-runtime. Verified source checkpoint before this documentation update: 553c7983cf180db07b0400fc780a3034d2c8fd4d.
- Repository bootstrap rechecked: active branch/HEAD fetched; AGENTS.md, docs/CONTINUITY_PROTOCOL.md and the latest handoff were read. The existing first-action bootstrap, Godot/Domina direction, reduced-interruption rules, editor tool boundaries, and mandatory continuity/checkpoint rules remain in place; no bootstrap repair was needed.
- Step 2 is complete. Dedicated empty canvas remains 480×270 with six flat zones, nearest filtering and centered integer scaling. Capture bug fixed by rendering each requested size in an isolated SubViewport; the original project viewport remains untouched. Actual Godot PNGs inspected from artifact 16106758237: 1600×900 at 3× (centered with 80 px left/right and 45 px top/bottom unused margins), 1920×1080 at 4× (full-frame 16:9). Hard rectangular pixel bands are crisp and undistorted. Full CI run 47925673532 passed; subsequent repaired capture-contract/full workflow run 47926162914 also passed.
- Step 3 code: scripts/ludus_scene.gd now calls independent _draw_sky, _draw_roof, _draw_upper_floor_walls, _draw_columns, _draw_banners and _draw_balustrade functions after the base zone bands. The source follows ludus_mockup.py's 480×270 coordinates and palette, including deterministic seed-7 skyline variation, four cypresses, roof courses/cornice, six columns, two house standards and the limestone balustrade. Draw operations remain flat native-grid rectangles. No text, people, curtains, rooms, lower-floor props, yard fixtures, HUD or navigation integration were introduced.
- Tests: tests/native-ludus-empty-canvas.test.cjs now covers the six original bands, separate architecture functions and draw order, exact reference coordinates/palette, and both exact-size capture viewports. The node --test contract gate succeeded in exact Step 3 run 47926312714.
- CI state: Step 3 run 47926312714 (HEAD 553c7983...) has passed Godot 4.7.2 import/script parsing, native pixel-art/Node contracts, and native boot smoke; Allegro inspector build is currently in progress and the native Ludus capture/desktop export gates are not yet complete. A second architecture-code run 47926265285 (HEAD a113c4dd...) is also in progress; it does not include the final Step 3 contract test. Do not claim Step 3 complete until final-run screenshots and remaining CI gates pass.
- Changes made for Step 2/3: scenes/ludus.tscn, scripts/ludus_scene.gd, tools/capture_ludus_canvas.gd, tests/native-ludus-empty-canvas.test.cjs, .github/workflows/godot-native.yml; docs updated in this checkpoint. Relevant commits: canvas script 560026d6..., scene 91730552..., initial capture 4d11849..., capture SubViewport fix 5b0c83e..., contract fix 3744051a..., Step 3 architecture a113c4dd..., Step 3 contracts 553c7983....
- Limitations: LUDUS-VISUAL-PLAN.md and the mockup PNG are not in the accessible repo branch; the attached screenshot and the supplied ludus_mockup.py were used. Do not infer missing design-plan details. The scene is still standalone and is not connected to main.gd; the old Ludus view and saves are untouched.
- Next actions: (1) monitor 47926312714, inspect its 1600×900 and 1920×1080 screenshots and compare the new architecture against ludus_mockup.py; (2) correct any visual mismatch before marking Step 3 complete; (3) only then await the owner's next instruction for Step 4 Dominus tribune. Do not start Steps 4–8 pre-emptively.

## P155 — Ludus Phase 1 Step 3 visual sign-off (2026-12-07)

- Step 3 is complete. Exact implementation commit: a113c4dd1a3042f3af14444cb5cdce8463ccce4f. Full Godot Native CI run 47926265285 completed successfully, including Godot import/boot, Node contracts, Allegro, atlas validation, deterministic combat captures, Ludus 1600×900/1920×1080 capture, UI review capture and Windows/Linux exports.
- Inspected both native images from artifact 16107828131 at 1600×900 and 1920×1080. The scene has the intended sunset bands and skyline, four cypresses, tiled roof and limestone cornice, upper-floor wall surface, six columns, two house banners and the full balustrade. The 1600 capture is centered at 3× with even unused margins; 1920 is full-frame at 4×. Pixel blocks are crisp, layer edges are sharp and proportions are consistent with the 480×270 mockup coordinates.
- Follow-up run 47926312714 (test-only commit 553c7983cf180db07b0400fc780a3034d2c8fd4d) passed Godot import/script parsing, Node contracts including Step 3 architecture coordinates and draw order, and native boot smoke. At last check, the Allegro inspector build was still in progress; the capture and export gates in this test-only run had not yet completed. The implementation's own full CI run 47926265285 is green, so no Step 3 code blocker remains.
- Phase 1 Step 3 scope preserved: no Dominus/attendant or curtains; no tablinum/triclinium interiors; no ground-floor rooms/cells; no yard props/roster; no text HUD/navigation; and no integration replacing main.gd's existing view. Those are intentionally separate later steps.
- Changed production paths: scripts/ludus_scene.gd; regression path: tests/native-ludus-empty-canvas.test.cjs. Step 2 capture infrastructure is in scenes/ludus.tscn, tools/capture_ludus_canvas.gd and .github/workflows/godot-native.yml. Step 3 commits: a113c4dd1a3042f3af14444cb5cdce8463ccce4f (architecture), 553c7983cf180db07b0400fc780a3034d2c8fd4d (architecture contracts).
- Next action: Step 4 — add curtains, Dominus, domina and attendant as separate elements/nodes at the same native character pixel density. Do not advance to Step 5 or beyond until Step 4 screenshots are reviewed and the owner gives the next step instruction.


## P156 — Ludus Phase 1 Step 4 Dominus tribune (implementation checkpoint, 2026-12-07)

- Repository: franfische-spec/sands-gladiatus; branch: migration/godot-4-runtime; source HEAD before this documentation update: 962399e95b2d8b99346aac52402de358bca98743. Re-fetched live branch and re-read AGENTS.md, docs/CONTINUITY_PROTOCOL.md, and the latest handoff before implementation; startup rule audit found the expected Domina-first direction, concise/low-interruption rule, permissions boundaries and checkpoint requirements already enforced. Focused rule/agent contracts remain part of Godot Native CI.
- Scope: CHATGPT-GUIDE.md Phase 1 Step 4 only. No rooms/interiors (Step 5), yard fixtures/roster (Step 6), HUD/navigation (Step 7), or replacement of main.gd's old Estate view (Step 8).
- Production code: scripts/ludus_scene.gd. Added a central dark recessed tribune backdrop, a nested native Node2D TribuneElement class, independent left/right curtain nodes (right curtain mirrored), distinct Dominus/domina/attendant nodes, and a foreground balustrade rail node. The three people are drawn directly from hard-edged rectangles on 32×40 local pixel grids; they are not high-resolution generated art or copies of Domina. Dominus is centered at the frontmost character depth with laurel wreath, layered ivory toga and red stripe; domina has a teal stola and bronze trim; attendant has an ochre tunic. Actor layer uses the same centered integer scale as the scene. The rail draws above the character layer so feet/lower legs are occluded consistently with the reference.
- Capture and tests: tools/capture_ludus_canvas.gd now produces ludus-tribune-step4-1600x900.png and ludus-tribune-step4-1920x1080.png using exact-size SubViewports. .github/workflows/godot-native.yml publishes artifact blood-and-laurel-ludus-tribune-step4. tests/native-ludus-empty-canvas.test.cjs asserts roles, node identities, 32×40 grid marker, draw order and screenshot names. tests/godot_native_test.gd instantiates the actual scene and asserts all six nodes, actor roles, Dominus depth, curtain mirroring and integer canvas scale.
- Commits: actor implementation 7313b92f687927256babaab8519b054d37c12fb2; grid declaration 641199531f70b5c018fc9b73deefb2e664f0c1bf; Step 4 source contracts d6df1ed4a138857741c39c50ffd5bba04a218ee5; native composition checks 1563175343adb0311f76f10b430d92a5c1d6c682; capture naming b0f90949737356b3721d9972351f3cc397355423; workflow artifact naming 5932efab11d4df9a8b924e7984e5511f025abff9; screenshot-path test 962399e95b2d8b99346aac52402de358bca98743.
- CI: exact final test/capture commit run 47927984640 is in progress. Earlier exact commits completed Godot import and native boot with no reported errors; the Node contract step also passed. At checkpoint time the Allegro inspector build is still in progress, so the Godot native suite and captures have not yet executed. Do not claim Step 4 passes until the run completes and the two native screenshots are inspected.
- Known risk/check: this nested scripted art has been import-tested but not yet visually reviewed at desktop scale. The first rendering may need adjustments to facial visibility, Dominus prominence, curtain silhouette and rail occlusion. No animation loop is added yet; independent nodes make later animation possible.
- Next actions: (1) monitor CI run 47927984640; (2) inspect artifact blood-and-laurel-ludus-tribune-step4 at both resolutions; (3) adjust only Step 4 visuals if the Dominus is not the first focal point or figure pixels/occlusion are poor; (4) mark Step 4 complete only after native scene checks and visual review. Do not proceed to Step 5 until then.

## P157 — Ludus Phase 1 Step 4 visual sign-off (2026-12-07)

- Repository: franfische-spec/sands-gladiatus; branch: migration/godot-4-runtime. Implementation checkpoint before docs: 819cf0d50928713a720d88abdb581a85e4d5b8da. Re-read startup rules and latest handoff before implementation; no bootstrap repair was necessary.
- Step 4 is complete. Exact full Godot Native CI run 47928378702 passed. This includes Godot import/script checks, native boot and scene composition tests, Node contracts, Allegro inspector/pixel validation, Ludus tribune screenshot capture and artifact upload, full UI review capture, and Windows/Linux desktop exports.
- Final screenshot artifact: 16109140442 (blood-and-laurel-ludus-tribune-step4). Inspected both PNGs at 1600×900 and 1920×1080. Composition is centered, 3× and 4× nearest-neighbour respectively. The Dominus reads first due to centered placement, larger height, ivory toga/red stripe and olive laurel. The domina's teal stola and bronze trim and attendant's ochre tunic are visually distinct. Curtain nodes are independent and mirrored; the front rail correctly covers lower legs. Pixels remain hard-edged and no stretching is visible.
- Runtime Godot test in tests/godot_native_test.gd confirms six separate nodes (left/right curtain, Dominus, domina, attendant, foreground balustrade), actor roles, depth priority, right-curtain mirroring, and integer-scale inheritance. Node source contract in tests/native-ludus-empty-canvas.test.cjs verifies 32×40 grid marker, independent drawing functions and named capture outputs.
- Production changes: scripts/ludus_scene.gd. Tests: tests/native-ludus-empty-canvas.test.cjs and tests/godot_native_test.gd. Capture: tools/capture_ludus_canvas.gd. CI artifact naming/path correction: .github/workflows/godot-native.yml. All relevant source and test commits are in the recent branch history; latest implementation/test/capture path commit `819cf0d50928713a720d88abdb581a85e4d5b8da`.
- Capture-artifact note: the first post-rename run 47927970508 rendered both PNGs but the dedicated artifact upload referenced stale filenames; the PNGs were present in the broader native UI review artifact. Workflow paths were corrected in commit 819cf0d5. The follow-up run 47928378702 produced the separate valid artifact 16109140442; no screenshot evidence is being inferred from logs alone.
- Scope preserved: no ground-floor rooms/barracks cells, no yard props or real roster, no HUD/navigation integration and no `main.gd` live Estate replacement. These remain subsequent guide steps. Existing working Ludus view and saves remain untouched.
- Next guide step is Step 5: ground-floor facilities and barracks read from data/ludus_layout.json, with rooms shown only when facility upgrade level > 0 and locked slots represented as bricked doors. Do not begin Step 5 until the owner gives the next instruction.

## P158 — ART-SPEC 1.1 Ludus visual corrections signed off (2026-12-07)

- Read the uploaded `ART-SPEC.md` in full and applied section 1.1 before Step 5, with sections 2–4 as scene-wide constraints. Reference: original owner file; the stored design notes preserve the original terminology and palette.
- Updated `scripts/ludus_scene.gd`: confined the red facade to x=46..434; drew distant hills and the outer stone wall in x=0..40 and x=440..480; restored independent side curtains and gold tiebacks; added hard-banded warm stage light, a high-backed chair and red awning; furnished tablinum with desk/scrolls/strongbox/oil lamp and triclinium with couches/table/fruit/amphora.
- Added Node contracts in `tests/native-ludus-empty-canvas.test.cjs`. Updated `tools/capture_ludus_canvas.gd` and `.github/workflows/godot-native.yml` to save the two-size `blood-and-laurel-ludus-art-spec-1-1` artifact.
- Exact full Godot Native CI run `47930388924` passed (commit `e7706b425f08b45da83be28e6e9288b1aa148782`). Inspected artifact `16108537971`: 1600×900 and 1920×1080. The facade no longer bleeds into the margins; side rooms and curtain tiebacks are present, and the Dominus has an elevated chair, warm backdrop and awning. Art uses sharp horizontal/rectangular bands, integer scaling and no smoothing.
- Historical intermediate runs `47930358572` and `47930380965` failed only because the older Node contract still expected the previous Step 4 capture filename. The expectation and output names were aligned; the later exact run `47930388924` is green.

## P159 — Ludus Phase 1 Step 5: ground floor and barracks (2026-12-07)

- Repository `franfische-spec/sands-gladiatus`; branch `migration/godot-4-runtime`; exact implementation/test checkpoint `d9b5c1de9bd01e97b2831afe1bbc2cd45857112c`.
- Added `data/ludus_layout.json` as the sole coordinate source for the six lower-floor bays at x=8, 70, 132, 290, 352 and 414 (all 58×67) and the central barracks at x=193, y=105, 94×67, with their exact frame/interior/header rectangles. This follows the supplied `ludus_mockup.py` 480×270 geometry.
- `scripts/ludus_scene.gd` loads the JSON and binds room state to the existing saved `upgrades` keys: `medicus`, `kitchen`, `granary`, `armory`, `baths`, `doctore`, `barracks`. Each room with level 0 is rendered as a bricked doorway; the baths slot is intentionally an open, buildable plot while level 0 and becomes a bathhouse after an upgrade. Built spaces have distinct furniture and wall layers; medicus/kitchen/granary/armory/doctore/baths have small two-pose worker loops and the granary has a flicking cat tail. Barracks cells use upgrade-driven iron bars and simple bunks.
- Existing upgrade IDs, upgrade effects, save schema and `main.gd` live Estate view are untouched. `configure_campaign_state` accepts a campaign state's current upgrade dictionary; the screenshot tool uses a review-only fixture with medicus II, kitchen I, granary I, barracks II, armory I and doctore I. No save is modified. Room labels are deliberately deferred to Step 7 per the guide's interface phase.
- Tests: `tests/native-ludus-ground-floor.test.cjs` verifies coordinate source, bay order and exact geometry, mapping to existing catalog upgrade IDs, bricked-door logic, buildable bathhouse plot, worker loops and capture fixture. `tests/godot_native_test.gd` instantiates the real scene and checks default locked rooms, plot state, room positions and campaign-level updates. `tests/native-ludus-empty-canvas.test.cjs` tracks the current capture path.
- Capture artifact `16110541928` (`blood-and-laurel-ludus-ground-floor-step5`) was inspected at 1600×900 and 1920×1080. The six bays and central bars fit the frame; pixel blocks remain crisp at 3×/4×. The built-room content, character placement, cell grid and empty construction parcel are legible. Labels are not present yet; they belong to Step 7.
- Full exact CI run `47931579179` passed, including Godot import/boot, native campaign tests, Node contracts, Allegro/atlas validation, room captures, arena/UI captures and Windows/Linux desktop exports.
- Next guide action: Step 6 — draw the yard sand, palus posts, sparring, weights and stable; place the real roster at 1× on the logical canvas, depth-sorted by Y; check shadows and foot contact. Do not proceed to Step 7 or Step 8 until Step 6 has its screenshots and tests.

## P160 — Owner-requested Ludus buildings and training additions (2026-12-07)

- Updated `docs/DESIGN-LUDUS-VILLA-EXPANSIONS.md` with the owner's requests: optional sanctuary and prayer/remembrance visits; architect's office and staffed works yard for plans, materials, wages and construction time; limited private chambers explicitly assigned to named gladiators; a physical, visitable Hall of Champions reusing existing memorial/legacy records; and buildable specialized stations for Palus technique/weapon handling, log-carry strength/endurance, footwork agility/balance and shield-wall defence.
- Existing game data already provides the legacy/memorial foundation for champion honours and the Hall; no duplicate memorial state or extra campaign schema was added. These additions are designed and tracked in `ROADMAP.md`, but are not yet implemented as playable facilities.
- Design commits: `ee2e4e3d09d844c25e1c28a02a70756d78330ea9` (design spec), `a22fc45a730f978a23092e8ade06ac959fdc5a15` (roadmap).

- Next immediate visual guide step remains Step 6; estate buildability/assignment implementation remains a later estate systems task after its data-driven foundation.

## P161 — Separate Stables screen and Skip Fight integration (2026-12-07)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; implementation baseline before this checkpoint: `0635f2ba197ffd636b9d5b80ee2cbab8cc5ef533`.
- The stable facility is now a separate destination view. `scripts/main.gd` adds the Ludus `VISIT THE STABLES` button and a `stables` view route. `_build_stables_view` renders `StablesInterior`, facility status and tier, plus `RETURN TO THE LUDUS` and `HOUSE IMPROVEMENTS`. `scripts/stables_scene.gd` draws the native pixel-art stable interior with three stall bays, feed/water, tack and stablehand. Architecture follows the current `campaign.state.upgrades.stable` level (0–3); no mount inventory, animal capacity or horse assignments are invented because those campaign systems do not yet exist.
- Capture and routing regression: `tools/capture_ui_review.gd` now returns from Training to the Ludus, finds the actual `VISIT THE STABLES` button, emits its `pressed` signal, checks `active_view == "stables"`, validates the interior/status, then captures `stables-area.png`. `tests/native-stables-screen.test.cjs` verifies that the review goes through this button rather than calling `show_view("stables")` directly. The actual entry and Stables images were inspected from artifact `16110582703`.
- Exact final route-test CI: run `47934641082`, commit `0635f2ba197ffd636b9d5b80ee2cbab8cc5ef533`, **completed success**. It passed Godot import/parse, Node contracts, boot smoke, native data/save/combat/renderer tests, the two-size Ludus ground-floor capture, real Stables-button UI capture, arena/UI review captures, Allegro pixel validation and Windows/Linux desktop exports. Artifact `16110582703` contains `entry-screen.png` and `stables-area.png`; both were inspected at 1600×900.
- Intermediate CI notes: `47934389919` failed because the first capture edit searched for the button while the review app was still on Training; `47934396163` reproduced that issue. The harness was corrected to return to `estate` before pressing the button; run `47934641082` is the exact green run after that fix.
- Skip Fight patch: the current branch already contains the uploaded patch's behavior in `scripts/combat_simulator.gd`, `scripts/battle_report.gd`, `scripts/main.gd`, `tests/godot_native_test.gd` and `tests/native-skip-fight.test.cjs`. Watched and skipped bouts use the same 0.05 s step; Skip Fight invokes the same deterministic simulator and shared reward/result pipeline, and every completed bout displays a read-only report. Watched-versus-skipped equality runs `47933543638` and `47933592427` passed; integrated full CI `47933682750` passed.
- Skip Fight limitation: persistent injuries/death from native bouts are not yet applied to campaign state. The report records HP before/after, downed opponents, rewards, morale, falls and rival events; do not claim persistent injury/death consequences until implemented and tested.
- Product rule for future work: **the Stables remain a separate screen, not a courtyard prop or part of the Ludus canvas**. Step 6 should render the yard sand, Palus posts, sparring ring, weights and real roster only; keep stables out of that courtyard. The next implementation task remains Ludus guide Step 6, with fighters at 1× on the 480×270 canvas, Y-sorted, shadows and feet in contact with the sand.
- Owner-requested sanctuary, architect, private chambers, Hall of Champions and specialized training stations remain design/roadmap tasks; they are not made playable by this screen checkpoint.



## P162 — Godot runtime remains authoritative; Electron handoff superseded (2026-12-07)

- Owner explicitly confirmed: **Godot is retained**. Godot 4.7.2 remains the only production runtime on `migration/godot-4-runtime`; no architecture rollback or switch to Electron is authorized.
- Reviewed the uploaded `_tree.txt` and `CHATGPT_HANDOFF_SANDS_GLADIATUS.md`. They describe the recovered JavaScript/browser/Electron project tree and an earlier architectural snapshot. Their statements that Electron is the target desktop runtime and that the browser is only a preview are historical context predating the Godot migration. Do not use them to override current repository instructions.
- Current source of truth was rechecked: `AGENTS.md` states Godot 4.7.2 is canonical; `project.godot` sets the application entry to `scenes/main.tscn`; `scenes/main.tscn` attaches `scripts/main.gd`; `README.md` describes Electron/browser as temporary compatibility reference only.
- Updated `docs/ARCHITECTURE.md` with the current native runtime path, build/verification boundaries, Allegro's auxiliary role and a clearly historical description of Iteration 07 JavaScript/Electron files. Updated `PROJECT_CONTEXT.md` with an authoritative current-runtime section and relabelled the recovered Iteration 07 baseline/import notes as historical. Updated `CHANGELOG.md`.
- Added an architecture regression contract to `tests/editor-agent-integrations.test.cjs`; the existing Godot Native workflow already runs this test file, so no workflow change is required.
- No production runtime, gameplay, save schema or player data were changed. The existing Godot project configuration remains untouched.
- Verification to perform on this checkpoint: Node contract suite via the Godot Native CI; CI must confirm the architecture contract and all existing Godot build/tests. No local test claim is made here.
- Next task remains the Ludus guide's Step 6: implement yard sand, Palus posts, sparring ring, weights and real-roster placement at 1×, Y-sorted on the 480×270 canvas, with shadows/foot contact. Keep Stables as a separate screen. Preserve the user's Domina-first visual direction.



## P163 — Ludus Phase 1 Step 6: native training yard validated (2026-12-07)

- Repository `franfische-spec/sands-gladiatus`; branch `migration/godot-4-runtime`; verified implementation HEAD before this documentation checkpoint: `f5421469745144a2d63efb7a86d2ff12167888a2`.
- Implemented `scripts/ludus_training_yard.gd` as a separate 480×78 Node2D yard strip, placed at logical y=172 under the ground-floor edge by `scripts/ludus_scene.gd`. Native pixel details: compact sand scuffs/footprints, twin Palus posts, stepped sparring ring, iron weight bar/plates, water trough and weapon rack. Seasonal palettes cover spring/summer/autumn/winter and wet-weather adjustments. No stable/horse art is drawn in this yard.
- Real roster rendering: creates up to nine eligible fighter actors using `scripts/pixel_fighter.gd::configure_yard_preview`, with only the active pose track prebuilt, at exact 1× pixel scale. A dedicated child Node2D has `y_sort_enabled`; fighters have two-band contact shadows and an explicit rendered foot offset check. Fallen/freed/executed fighters are excluded.
- Integration in `scripts/ludus_scene.gd`: `configure_campaign_state` feeds the actual `roster`, `season`, `weather` and sprite catalogue into `TrainingYardLayer`; the layer is scaled and positioned using the shared integer canvas transform.
- Tests: `tests/ludus_training_yard_native_test.gd` verifies real DB fighter creation, Y-sorted actor layer, one-fighter stable ordering, exact 1× scale, bounded preview textures, contact shadow/foot alignment, absence of Stables from the yard and seasonal texture differences. `tests/native-ludus-training-yard.test.cjs` validates pixel-grid/station draw functions, campaign integration and both capture sizes. The capture script `tools/capture_ludus_canvas.gd` renders three real database fighters at 1600×900 and 1920×1080.
- Exact full CI run `47941912122` on commit `f5421469745144a2d63efb7a86d2ff12167888a2` **completed success**. It passed Godot import/parse, all source contracts, boot smoke, native data/save/combat/renderer suite, dedicated Step 6 yard test, Allegro self-test and atlas validation, 3v3/5v5 arena captures, both Ludus Step 6 capture sizes, the native UI review, arena review artifacts and Windows/Linux desktop exports.
- Screenshot artifact `16114082465` (`blood-and-laurel-ludus-step6-training-yard`) was downloaded and both `ludus-step6-yard-1600x900.png` and `ludus-step6-yard-1920x1080.png` were visually inspected. The arcade, ground-floor rooms, central barracks, yard stations and three real gladiators are present; logical pixels remain crisp at 3× and 4×. The two images are captured from the dedicated `scenes/ludus.tscn` preview, not yet from the live `main.gd` Estate route.
- Intermediate Step 6 CI failures were corrected before the green run: yard texture drawing parameter scope, weight loop scope, explicit sand shadow argument, test/capture foot-contact assertion, and removal of a Control-only resize notification from a Node2D. Do not reopen these unless a later regression reproduces them.
- Remaining Phase 1 order per the user's `CHATGPT-GUIDE.md`: Step 7 adds a screen-space HUD, bottom bar, live campaign values, buttons and clickable Tablinum/Triclinium, while keeping all current screens reachable; Step 8 then makes the new scene the first/live Estate view and removes `scripts/ludus_yard.gd` only after migrating its tests and capture coverage.
- Current next action: implement Step 7 only, using `ludus_mockup.py` for 480×270 placement, with text at actual screen resolution and button navigation signals mapped to existing `main.gd` view IDs. Do not start Phases 2–7 or Phase 8 without the owner's explicit approval.



## P164 — Ludus Phase 1 Step 7: campaign HUD and navigation validated (2026-12-07)

- Repository: `franfische-spec/sands-gladiatus`; production branch: `migration/godot-4-runtime`; production runtime remains Godot 4.7.2. Code changes: `394a28df7c2affbe2db9d943192619bad3c62146`; missing interface-layer declaration corrected in `0d74e563de42774ebdbedf9901e064600a1916ae`.
- Completed the existing `scripts/ludus_interface.gd` overlay rather than creating a duplicate. Top HUD shows live year/week/season, denarii, renown, grain stock (`food`) and morale. HUD and nav text are 16 screen pixels, with screen-space panel/button styling over the unchanged nearest-filtered 480×270 canvas.
- Bottom navigation now connects all ten existing views: `estate`, `roster`, `training`, `arena`, `skills`, `improvements`, `market`, `stables`, `rivals`, and `legacy`, plus End Week. Tablinum hotspot routes to House Improvements; Triclinium routes to Household/Legacy.
- `scripts/main.gd` now offers the new scene as `NEW LUDUS`; connects `navigation_requested` to the existing view IDs and `advance_week_requested` to the normal campaign week handler. Initial startup deliberately remains `show_view("estate")`. **Do not perform Step 8 or replace the old Estate view without explicit owner approval.**
- Tests: `tests/ludus_interface_native_test.gd` validates live values, all ten routes, both hotspots, End Week signal, and 3×/4× scaling. `tests/native-ludus-interface.test.cjs` protects the source/navigation contract. `tools/capture_ludus_canvas.gd` captures both resolutions and asserts the live fixture fields and ten routes.
- Exact full CI run `47943937132` completed **success** on `0d74e563de42774ebdbedf9901e064600a1916ae`. It passed Godot import/parse, Node contracts, boot, native campaign/save/combat/render tests, dedicated Step 6 and Step 7 tests, Allegro self-test and atlas validation, Ludus captures, 1v1/3v3/5v5 review captures, and Windows/Linux exports.
- Downloaded and visually inspected both Step 7 images from artifact `16115294547`: `ludus-step7-interface-1600x900.png` and `ludus-step7-interface-1920x1080.png`. Both show the full Ludus, live five-part HUD, ten destination buttons and End Week; 3× and 4× pixel scaling remain crisp. Screenshots are captures of the dedicated `scenes/ludus.tscn` preview, not the main application's shell; the main shell route is source/native-boot covered through `NEW LUDUS`.
- A latent issue found during CI was corrected: `scripts/ludus_scene.gd` referenced `_interface_layer` without declaring it. The first Step 7 CI run exposed this parse error; the declaration was added in `0d74e563`, and the full subsequent CI passed.
- Phase 1 Steps 2–7 are now complete. Next roadmap action is Step 8 only: adopt the new native Ludus as the live/initial Estate view, migrate/retire legacy `scripts/ludus_yard.gd` only after its tests/capture coverage are carried over. Wait for the owner's explicit approval before making that live-entry change.

## P165 — Architect construction and courtyard housing to 50 (2026-12-07)

- Repository: franfische-spec/sands-gladiatus; branch: migration/godot-4-runtime; verified code HEAD before this documentation checkpoint: 2fa120b4b592bdf37621f1c1fa2a37ad4a971229.
- Implemented across commits: dbf1e4788acefd893dffe57dcbb6cae617079318 (save schema, capacity methods, construction catalog), 0a00a1a6ba78f8d6e308f19e58276764b0d3d471 (architect sprite/hotspot scene and expanded yard renderer), c3e8fe0beefadf59de44f29b6b65d18379bdb682 (architect office, chamber assignments and recruitment gate), 2dca78b6aa2d63f96af49039130c724e0326180d (native tests, capture and CI), cc2578d6a648511c4efcc8b8fd169b22ad70d1a2 (design/roadmap contract notes), and 2fa120b4b592bdf37621f1c1fa2a37ad4a971229 (corrected affordability-test setup).
- Changed runtime/data paths: scripts/campaign_store.gd, data/catalog.json, scripts/ludus_scene.gd, scripts/ludus_training_yard.gd, scripts/ludus_interface.gd, scripts/main.gd. Added the upper-floor architect as an original 32×40 pixel character beside the Domina; the architect hotspot opens the dedicated construction office. Optional extra buildings are bought with denarii there: sanctuary, up to four private chambers, Hall of Champions, extra palus posts, log-carry station, footwork lanes and shield-wall station. Private rooms can be assigned/vacated per chosen gladiator and these assignments persist.
- New campaigns start with 15 housing places. Seven progressively priced courtyard works add five places per level; together with retained barracks capacity bonuses the hard cap is 50. Recruitment is prevented above the current housing count. The yard uses campaign upgrades/buildings and can render up to 50 actual database-generated fighters at the unchanged 32×40 preview scale on its Y-sorted layer. Existing 480×270 Ludus canvas and nearest filtering remain unchanged.
- Tests/capture paths: tests/ludus_architect_native_test.gd, tests/native-ludus-architect.test.cjs, updated tests/godot_native_test.gd, tests/ludus_interface_native_test.gd, tests/native-ludus-interface.test.cjs, tests/native-ludus-training-yard.test.cjs, tools/capture_ludus_architect.gd, .github/workflows/godot-native.yml.
- Exact full CI run 47958927216 completed SUCCESS on code commit 2fa120b4b592bdf37621f1c1fa2a37ad4a971229: Godot import/parse and boot, Node contracts (137 passed, 0 failed), native data/save/combat/pixel renderer tests, dedicated Step 6/7/architect tests, Godot atlas export, Allegro validation, 3v3/5v5 arena captures, Step 6/7 Ludus captures, 50-fighter Ludus capture at 1600×900 and 1920×1080, general UI/arena review captures, Windows/Linux exports. Run: https://github.com/franfische-spec/sands-gladiatus/actions/runs/47958927216.
- Inspected the two actual 50-fighter captures from artifact 16122503467: ludus-step8-architect-expansion-1600x900.png and ludus-step8-architect-expansion-1920x1080.png. The full yard, all 50 real fighters, upper tribune, architect and HUD are present; integer 3×/4× presentation remains crisp. The yard is densely occupied at maximum capacity.
- Failed CI experiments were corrected before the successful full run: earlier test revisions still expected six tribune actors after adding the architect, and the affordability test initially gave the supposedly unaffordable purchase 12,000 denarii. The native suite now expects seven tribune actors and tests insufficient funds at zero before restoring the test treasury. Both defects are fixed in the verified branch state.
- Open limitations: the sanctuary, Hall of Champions and training fixtures are persistent and visible, but prayer events, dynamic champion/memorial records and palus/log-carry/footwork/shield-wall training-stat effects are not yet wired into the gameplay loop. The architect is part of the optional NEW LUDUS scene; the original Estate remains the initial view. Do not replace the live Estate view / perform the guide's Step 8 until the owner explicitly approves it.
- Next actions: (1) connect commissioned training fixtures to real training choices and balanced stats with save-safe tests; (2) add sanctuary interactions and link Hall of Champions to living/fallen champion history; (3) improve expanded-courtyard crowd/station readability while retaining all 50 fighters and the hard pixel grid.


## P166 — Commissioned training stations become playable (2026-12-07)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; parent HEAD: `e4abbac25df85ba0039fd10d38751b05309806a5`. Rule bootstrap completed before implementation: fetched the live branch and CI state; reread `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and P165; audited the README, OpenCode roles/permissions, tool safety rules and the CI-enforced `tests/editor-agent-integrations.test.cjs` contract. No rule repair was required. Last docs CI run `47959386753` completed success.
- `scripts/campaign_store.gd`: added save-safe `trainingAssignments`; validates station ownership, active roster membership and capacity during legacy-save normalization. Assignment helpers expose the current station/progress/fatigue and enforce two assigned gladiators per commissioned station level. Weekly simulation advances specialist practice: Palus → technique, log carry → strength, footwork → agility, shield wall → defence. Training is gated by injuries/low HP, fatigue forces recovery weeks, progression is limited to one point per completed cycle and each attribute is capped at 10.
- `scripts/main.gd`: Training dossier now lets the player assign, change or remove each gladiator's specialist station and shows current progress, fatigue and attribute value. End Week refreshes the screen so weekly results are immediately visible; the existing focused XP/HP drill remains available to eligible fighters.
- Added `tests/ludus_facility_training_native_test.gd` and `tests/native-training-facility-progression.test.cjs`; extended `tests/native-training-dossier.test.cjs` and `.github/workflows/godot-native.yml` so the new contracts and native save/progression suite run in CI.
- Updated `ROADMAP.md` to mark playable training stations complete while sanctuary prayer and dynamic Hall of Champions remain open. Added this milestone to `CHANGELOG.md`.
- Verification at handoff creation: implementation is committed in the following checkpoint; GitHub Actions status is pending and must be read from the exact run for the final commit. No local Godot runtime execution is claimed. The dedicated CI capture of the Training view should be inspected after the workflow finishes.
- Remaining limits: weekly station practice currently has no staffing/wage model; station capacity is fixed at two trainees per built level; no separate trainer assignment exists yet. Sanctuary and Hall of Champions behavior remain unimplemented. The original Estate is still the startup view; do not replace it / perform Step 8 without explicit owner approval.
- Next actions: (1) verify all new native/Node tests and full Windows/Linux CI; inspect the actual Training screenshot; (2) implement optional sanctuary prayer/remembrance; (3) bind Hall of Champions to the existing verified legacy/memorial records.


## P167 — Sanctuary and Hall of Champions gameplay integration (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; current implementation parent before this checkpoint: `58ee2cd66636c7c0ec7ddc5a1dbdee5210d8c2fd`.
- Rule bootstrap completed: fetched live branch, reread `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and the latest handoff; audited README, OpenCode roles/permissions and the CI-enforced editor-agent contract. No rule repair was required. Domina remains the whole-game visual reference, original art only; Godot 4.7.2 remains the sole production runtime. Estate startup / Step 8 remains unchanged and is not approved.
- P166 training implementation was committed in `50c7bb89e3177dc807c49c7c680705d9be6664a9` and full CI run `47964057270` passed (145 Node tests, Godot import/boot, native campaign/save/combat/render and Ludus tests, Allegro/atlas validation, scene/UI captures, Windows/Linux exports).
- P167 backend: `ced167556cb2c7769a757c684e57088bd58cf85b` adds voluntary sanctuary prayers (courage: fear −2; gratitude: loyalty +2; rest: specialist fatigue −1), one personal visit per seven in-game days, +1 capped morale per visit and provenance in career/history. It adds one-time memorial remembrance for fallen gladiators and synchronizes the architect Hall building with the legacy memorial ledger in both save-migration directions.
- P167 visual/model integration: `ludus_training_yard.gd` and `ludus_scene.gd` now pass campaign memorial records into the physical yard Hall; its three plinths draw the actual plaque/bust/statue forms with living/fallen material variation. The full list is intended to be displayed in the dedicated Hall view.
- P167 UI: `d00a308d2ab6b28f051eca9958b0e0ad4e49785c` adds the Sanctuary and Hall screens, direct links from Architect/Household, prayer intention selection, per-fighter cooldown status and monument commissioning navigation. `58ee2cd66636c7c0ec7ddc5a1dbdee5210d8c2fd` fixes the null legacy `builtDay` conversion that the architect native test exposed in run `47967684943`; safe conversion now preserves valid days and falls back to the current in-game day for null/invalid values.
- Dedicated tests: `tests/ludus_sanctuary_hall_native_test.gd` covers architect purchase, prayer cooldown and intention effects, active-bout blocking, fallen remembrance, living/fallen champion commissions, save migration, save/load and actual yard monument IDs. `tests/native-sanctuary-hall.test.cjs` covers source/workflow contracts. CI workflow and UI capture now require the new suite plus `sanctuary.png` and `hall-of-champions.png`.
- Run `47967684943` failed in the architect suite because legacy `hall.builtDay` may be null. The fix is in `58ee2cd...`; do not describe the earlier run as passing. Full CI on the fixed code and final UI/capture checkpoint is pending at this handoff.
- Remaining limits: the physical Ludus Hall facade has three plinths and renders the first three saved monuments; the Hall screen lists the whole saved ledger (bounded at 80). Sanctuary effects are deliberately modest and grant no combat attribute increases. There is no compulsion to pray. The original Estate remains the startup view.
- Next actions: (1) verify full CI and inspect both new UI captures; (2) improve max-capacity courtyard/station readability without hiding any of the 50 gladiators; (3) continue the broader Ludus/villa progression and career-history systems.


## P168 — Readable fifty-gladiator courtyard (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; parent HEAD: `c94de29caaacb17b92bd7aef61567cf99f714f32`. Rule bootstrap completed again: live branch fetched; `AGENTS.md`, continuity protocol and newest handoff read; visual direction, Godot-only runtime, agent permissions and CI contracts audited. No rule changes required.
- P167 full Godot Native CI run `47968278000` passed, including Sanctuary/Hall native tests, Node contracts, Godot import/boot, Allegro/atlas validation, actual sanctuary/Hall captures, arena/Ludus captures and Windows/Linux exports. Artifact `16127171089` was visually inspected; both new screens rendered correctly. The prior full-yard capture showed heavy overlap among the fifty 32×40 sprites.
- `scripts/pixel_fighter.gd`: added `compact_yard_preview`, resizing all authored frames to exact 16×20 ImageTextures with nearest-neighbour interpolation. PixelFighter nodes remain at Vector2.ONE scale.
- `scripts/ludus_training_yard.gd`: starter/medium rosters retain the full 32×40 preview; above 26 visible fighters, the yard uses 13 columns and four compact rows at maximum capacity. All fifty remain real, sorted and visible; compact shadows, sprite bounds and foot-contact accessors added.
- Updated native Step 6 and maximum-roster tests, Node contracts and the real two-resolution architect screenshot fixture to require full-size starter sprites and fifty exact 16×20 previews, with bounds and foot-contact assertions.
- Verification at handoff: code/test and documentation checkpoint is committed; full CI and visual inspection of the new 50-fighter captures are pending. Do not claim the crowd readability improvement as visually verified until both images are inspected.
- Next actions: check full CI and inspect both 50-fighter captures; adjust preview scale/spacing if still crowded while retaining fifty actors and nearest-neighbour pixels; continue Ludus/villa progression.



## P169 — Compact 50-fighter yard visually verified; contracts corrected (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; code HEAD: `737892363dc9a2b2229ea309b982c726fd10682e`. The live branch was re-fetched before this documentation checkpoint. Rule bootstrap remains satisfied: `AGENTS.md`, continuity protocol and the latest handoff were read; Domina whole-game art direction, Godot 4.7.2-only runtime, low-interruption rules, tool boundaries, CI contracts and remote handoff requirements were audited.
- P168 implementation commits remain in history. The final P168 test-contract correction is `737892363dc9a2b2229ea309b982c726fd10682e` (`tests/native-ludus-training-yard.test.cjs`): contact height is now derived from `fighter_visual.sprite.texture.get_height()`, and the maximum-roster assertions read `tests/ludus_architect_native_test.gd` (the dedicated fifty-fighter test) rather than the one-fighter Step 6 fixture.
- Intermediate failed runs: `47969468665` exposed the stale 40px foot-contact source contract; `47969618588` still failed because that same fixed-height assertion remained and the new 50-fighter phrases were being searched in the Step 6 test file. Neither was a gameplay/runtime failure. The source and test assertions were updated in `7378923`.
- Final full verification: GitHub Actions run `47973374892` — **success** on exact code SHA `7378923...`. Passed Godot 4.7.2 install/templates, project import/parse, native boot, all Node silhouette/material contracts, Allegro bitmap pipeline, native campaign/save/combat/render tests, Step 6 yard, Step 7 interface, 50-fighter architect/persistence suite, commissioned training progression, sanctuary/Hall save suite, Godot atlas export and Allegro atlas validation, deterministic 3v3/5v5 captures, Ludus Step 6/7 captures, full architect-built 50-fighter captures, native UI captures and Windows/Linux desktop exports.
- Artifact `16129785278` (`blood-and-laurel-ludus-architect-expansion-50`) was downloaded and both actual images were inspected: `ludus-step8-architect-expansion-1600x900.png` and `ludus-step8-architect-expansion-1920x1080.png`. At each size, all 50 real gladiators are visible as distinct 16×20 nearest-neighbour previews, the 13-column/four-row placement remains within the yard, feet align with shadows/sand, no actor is omitted, and the commissioned training fixtures remain identifiable. The maximum-capacity yard is intentionally dense, but the previous 32×40 sprite overlap is resolved. Starter/small rosters retain their original 32×40 art.
- No runtime or startup-screen migration was done. The Estate remains the initial view; Step 8 remains unapproved.
- Next actions: (1) continue Ludus/villa/career-history progression, prioritizing the owner's requested family adoption and champion reward flows; (2) keep the maximum-capacity yard and construction visuals legible as additional content is added; (3) preserve all existing campaign saves while adding any family/legacy progression.


## P170 — Native reciprocal gladiator bonds and personal relationship history (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; code/test parent before this documentation checkpoint: `a54a6c9c5ccd5fb5ba5ca7298037d076f29a1ba0`.
- Mandatory bootstrap completed against the live branch: `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, newest handoff, README, OpenCode/editor-agent permissions and CI enforcement contracts rechecked. No rule repair was needed. Godot 4.7.2 remains the sole production runtime; Domina remains the whole-game visual target with original art only.
- `scripts/campaign_store.gd`: `f2b874f8c5c8b1a0843568593f356e50a11ebad1` added safe legacy relationship normalization, the five dimensions, reciprocal bounded event application, top-partner query, weekly effort/morale logic and paired training events. `e5db874b8f1353340234c25214dcb17cd59b367d` restored training unassignment and restricted respect events to fighters who really completed that week's station session. `6a6e62603d04c8650bb8181072aa038ab242d0c9` made training modifiers reciprocal-only and carries fractional effort across daily ticks.
- `scripts/main.gd` commit `7a4a1a00ca72c57b62d04a8b91e57207239ef054`: per-fighter shortcut and dedicated BONDS & SHARED HISTORY screen. It shows the three strongest active partners, all five dimensions, four recent events and former companions. Actual team victories/rescue records are routed through CampaignStore.
- `scripts/combat_simulator.gd` commit `5d46274644b75a12b545a844b627d3aa1c19020d`: reciprocal trust/respect/resentment now informs rescue priority and focus relief; actual successful rescue intervention emits a 10-second cooldown-limited `bond-rescue` battle event.
- `tests/relationship_bonds_native_test.gd`, `tests/native-relationship-bonds.test.cjs`, `.github/workflows/godot-native.yml` and `tools/capture_ui_review.gd` were added/updated in commit `a54a6c9c5ccd5fb5ba5ca7298037d076f29a1ba0`. The screen capture `relationships.png` uses only an in-memory review fixture and does not alter a saved campaign.
- First full Node-contract CI attempt `47976745196` failed on three stale/missing contracts: native test wording for fractional effort, Phase 02 heading not yet appended, and the existing rescue-priority contract still expecting the unmodified fixed return statement. The underlying source/UI relationship contracts passed. The rescue baseline remains 190; bond support is an additive bonus. The three contract/documentation corrections are committed after this handoff section; full CI on the corrected HEAD is pending.
- Adoption and champion rewards already existed in native legacy/campaign views, so this slice did not duplicate them.
- Remaining event sources: drill-conflict/betrayal choices, Medicus care, fair reward consequences and formal partner death remain disconnected until their true native gameplay decisions exist; no synthetic UI-only events were added.
- Next: verify the exact current SHA through full Godot Native CI, fix every native parser/test/capture issue, inspect `relationships.png`, then update this P170 checkpoint with the passing run and artifact.



## P171 — Companion-assisted Medicus care and P170 verification (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; code commit: `30487a11571e80e5045c3b1a6e9762c67f0aa498`; parent HEAD: `30487a11571e80e5045c3b1a6e9762c67f0aa498`.
- Mandatory bootstrap: live branch fetched; `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, newest P170 handoff, README, OpenCode roles/permissions and CI agent contracts reviewed. No rule repair required. Domina is still the whole-game visual north star; Godot 4.7.2 remains the only production runtime.
- P170 is fully verified on the prior exact SHA `54f632e4fa2794c6072ed97eecdf94e5a7a832fc`: GitHub Actions run `47977218595` completed success (single Godot job). UI artifact `16129689770` was downloaded and `relationships.png` at 1600×900 inspected. It shows the live selected gladiator, reciprocal partner, five dimensions and recent event provenance. One-bond layout has spare vertical space; no functional problem observed.
- P171 `scripts/campaign_store.gd`: `use_consumable` accepts optional stable `companion_id`. Only salve treatment accepts a companion. Both fighters must be active and already have reciprocal bond records. Successful care preserves normal healing/injury reduction, then records the bounded `medicus_care` event and both career-history entries. Solo salve use does not mutate relationships. Invalid/self/inactive/unbonded/missing/manual companion combinations are rejected without consuming inventory.
- P171 `scripts/main.gd`: Market exposes `MedicusCareCompanionSelector`, listing active reciprocal companions and defaulting to `TREAT ALONE`; the chosen stable ID is passed only on the salve action.
- P171 `tests/relationship_bonds_native_test.gd` and `tests/native-relationship-bonds.test.cjs`: cover solo and companion care, symmetric trust/history, career provenance, inactive/unbonded rejection, no inventory or healing on rejected choices and manual-item restriction.
- P171 `tools/capture_ui_review.gd`: market review fixture stages an injured fighter and a real reciprocal relationship in memory, then asserts the selector offers that companion. It does not save or modify any player's campaign.
- P171 `docs/PHASE-02-RELATIONSHIPS.md`, `ROADMAP.md`, `CHANGELOG.md`: mark the actual Medicus care source complete and keep fair-reward/betrayal decisions and permanent partner-death resolution open until their native gameplay sources exist.
- Verification: P171 code is committed; full Godot Native CI and the refreshed Market screenshot are pending on the exact current HEAD. Do not claim P171 validated until its exact run passes and artifact is inspected.
- Next actions: (1) run/verify full CI and inspect the Market recovery companion selector; (2) connect fair-reward relationship consequences once individual reward allocation is a real player decision; (3) add drill conflict/betrayal and partner-death events only when their corresponding native gameplay decisions/resolution exist.



## P172 — Isolate Medicus review fixture from the subsequent Arena capture (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; parent HEAD: `8da80e8e576ea6a54be18300e525dbbc3c617e08`; implementation/harness fix commit: `8da80e8e576ea6a54be18300e525dbbc3c617e08`.
- Re-fetched branch HEAD and re-read mandatory agent rules, continuity protocol and P171 handoff before changing the capture pipeline. No rule repair required.
- Exact prior CI run `47978399854` passed Node contracts, Godot import/parse and boot, core/native save/combat/render tests, Ludus Steps 6/7/architect/50, training-facility progression, sanctuary/Hall, native relationship/Medicus tests, atlas export/Allegro validation and arena 3v3/5v5 plus Ludus screenshots. The final broad UI capture generated the entry, villa, roster, relationships, skill tree, market, training, sanctuary, Hall and Stables images successfully, then failed at the three-a-side format assertion. The Arena itself had not lost its format.
- Root cause: the Market review fixture intentionally lowers the first gladiator's HP and raises injury severity to prove the optional companion-assisted salve selector. The same in-memory campaign is reused for the later 3v3 Arena capture; the temporary injury correctly made that gladiator ineligible, leaving only two deployable fighters. This was a review-fixture state leak, not a gameplay/campaign rule defect.
- `tools/capture_ui_review.gd`: after successfully saving `market-shop.png` with the injured patient and companion selector visible, restores that review-only patient's HP to max and injury to zero before Training and Arena captures. The captured Market screenshot remains unchanged.
- `tests/native-relationship-bonds.test.cjs`: adds a contract ensuring the review harness captures Market first, restores temporary medical state, then later reaches the Arena capture.
- Verification: code/harness commit `8da80e8...` is remotely verified. New full Godot Native CI run is pending; no pass claim for P172 until its exact run finishes and the refreshed Market artifact is inspected.
- Next actions: (1) verify full CI including the Arena capture and Windows/Linux exports; (2) inspect `market-shop.png` and confirm the companion choice is visible; (3) then continue the next relationship source only when an actual campaign decision exists.



## P173 — Explicit companion visible in the Market review screenshot (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; capture/test commit: `4fc34fca3ae8241bf0d3bad8c9b8c7083b420197`; parent HEAD: `4fc34fca3ae8241bf0d3bad8c9b8c7083b420197`.
- Verification of the P172 capture-fixture fix: GitHub Actions run `47978924577` passed on exact HEAD `58a9b82de8c509f455bedc2d6398f664e1a8131a`, including all native/Node tests, arena and Ludus captures, UI review, Allegro validation and Windows/Linux exports. Code-run attempt `47978878293` for SHA `8da80e8...` also completed success. UI artifact `16130294945` was downloaded; `market-shop.png` was inspected at 1600×900. The new recovery selector was present and defaulted to `TREAT ALONE`; the harness had already asserted at least one existing companion option was available.
- P173 improves proof quality rather than changing gameplay: `tools/capture_ui_review.gd` now reads the second, known reciprocal companion option, validates its stable ID is distinct from the patient and its label starts with `WITH · `, selects it for the review-only Market screenshot and prints `UI_MEDICUS_COMPANION_OK`. The actual game default remains `TREAT ALONE`; player choice remains explicit and optional.
- `tests/native-relationship-bonds.test.cjs` now requires the selected companion to be visible in the capture while asserting the production Market still adds `TREAT ALONE` first. No campaign simulation or saved-game data is changed by the fixture.
- Verification: implementation/test commit `4fc34f...` is remotely committed. Full Godot Native CI on the exact latest HEAD and the refreshed Market screenshot artifact are pending; do not claim this new capture proof passed until inspected.
- Next actions: (1) verify the exact HEAD CI; (2) inspect `market-shop.png` and confirm the capture visibly selects `WITH · <partner>`; (3) resume the next relationship-source feature only when it has a real native campaign decision.


## P174 — Wait for the rendered companion selection before Market capture (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; code/harness fix: `95e3cca4b094fb441a93c88be65ac8260319807b`; parent HEAD: `95e3cca4b094fb441a93c88be65ac8260319807b`.
- Reconfirmed P173 exact run `47979455825` completed success on HEAD `bb77d973fcdba20b5301657f4538b4cc43e96cda`. All native and Node suites, arena/Ludus/UI captures, Godot atlas/Allegro validation and Windows/Linux exports passed. Artifact `16130299866` was inspected: the Market image still displayed the default text even though its fixture logged `UI_MEDICUS_COMPANION_OK WITH · Dama of Antioch`.
- Root cause: the UI fixture changed the OptionButton selection and immediately captured the viewport before the subsequent draw frame. It verified the option metadata, not the rendered selected label.
- `tools/capture_ui_review.gd`: after selecting the reciprocal partner option, it now waits two frames and asserts both `selected == 1` and the actual visible `OptionButton.text` equals the companion label before saving `market-shop.png`. This ensures a screenshot cannot pass while still showing `TREAT ALONE`.
- `tests/native-relationship-bonds.test.cjs`: now requires the frame wait and visible-label check. The production game remains unchanged: its selection defaults to `TREAT ALONE`, and only player selection changes the care recipient's companion.
- Verification: P174 code/harness commit `95e3cca...` is remotely committed. Full Godot Native CI for the exact updated HEAD is pending; do not claim the new screenshot proof has passed until the image is visually inspected.
- Next actions: (1) run full CI and inspect the refreshed Market screenshot; (2) then continue fair-reward relationship events only through actual player-directed reward decisions; (3) keep conflict/betrayal and partner-death events gated on real decision/persistent outcome systems.


## P175 — Fair champion honours enter reciprocal relationship history (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; live HEAD when documenting: `8838c5ec0f0fe6a982be3231a77a9d55fa8336b5`.
- Rule bootstrap: fetched current branch, read `AGENTS.md`, continuity protocol and P174 handoff, and audited README/OpenCode role permissions and CI contracts. No rule repair required. Godot 4.7.2 is the only production runtime; Domina remains the whole-game visual north star; Estate startup remains unchanged.
- P174 final visual proof: CI run `47980199004` passed on exact SHA `cbde797045238e82a5b687a975f01600802020b9`; artifact `16131099526` was inspected at 1600×900. The Market screenshot visibly displays `WITH · Dama of Antioch` after the review harness waits for the UI redraw and asserts the rendered selected label. User-facing default remains `TREAT ALONE`.
- P175 backend commit: `ee5b6c84f70fb5f175ffb6d19539ff22ce17823e` (`scripts/campaign_store.gd`). Champion reward grants now run `_record_same_day_fair_reward_pairs` after the real purse/laurel/retirement award is successfully applied. A second active reciprocal bond member must already have received the same reward kind on the exact in-game day. The pair/day key uses sorted stable IDs, and `legacy.sharedHonors` stores the reward type/day. Both bond records receive the existing bounded `fair_reward` event and both career histories record provenance. Solo awards, unbonded/nonreciprocal/inactive pairs and different-day awards do not change bonds. One event per pair/day is enforced across reward types.
- P175 UI/tests commit: `8838c5ec0f0fe6a982be3231a77a9d55fa8336b5`. `scripts/main.gd` shows a `FAIR PAIR HONOURS` ledger count and an explanation in Household & Legacy / Champion Honours. `tests/relationship_bonds_native_test.gd` covers one-sided award, matching same-day pair award, symmetric trust/history, correct individual reward/cost, duplicate same-day types, different days, unbonded pairs, legacy migration and save/load. `tests/native-relationship-bonds.test.cjs` enforces the event source and persistence contracts.
- Existing CI runs for the P175 code and tests: `47980840165` on `ee5b6c84...` and `47980943303` on `8838c5ec...` were both in progress at handoff update; query exact run status before declaring success. P175 full visual/native regression and Win/Linux exports remain pending until the run for exact latest HEAD is complete.
- Remaining relationship event sources: drill conflict/betrayal decisions and permanent partner-death outcomes remain deliberately unconnected until their actual gameplay decisions and persistent death resolution are authoritative. Do not create events from UI visits.
- Next actions: (1) finish exact-HEAD CI and fix any fair-reward regression it exposes; (2) inspect the latest UI review artifact if required; (3) connect drill conflict/betrayal only through an explicit player/native training decision, and partner death only after permanent death is saved.

## P176 — P175 exact-HEAD verification and native visual review (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; authoritative production branch: `migration/godot-4-runtime`; verified code HEAD before this checkpoint: `44b7d0cbc1d335c40285b97d8e1b1d22f945bbe5`.
- Mandatory bootstrap: fetched live branch/HEAD and read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, and the newest P175 handoff. The required Domina-wide visual direction, Godot-only runtime, concise/low-interruption communication, checkpoint rules, safety boundaries, visual evidence standards and CI requirements are present and consistent. No bootstrap repair was required.
- P175 exact-HEAD verification: GitHub Actions Godot Native CI run `47981173362`, run #1024, completed `success` on the exact HEAD above. Its single Ubuntu job completed every required step, including Godot 4.7.2 import/parse and boot, native pixel-art contracts, Node/native save/combat/renderer tests, Ludus Steps 6/7/architect/50-fighter and commissioned training-station progression, sanctuary/Hall persistence, reciprocal relationship/morale/arena cooperation, Godot atlas export, Allegro validation, deterministic 3v3/5v5 arena review captures, full UI captures, and Windows/Linux desktop exports. Desktop export and artifact upload both completed successfully. This is CI/export evidence, not a measured 60 FPS profile or a manual interactive playtest.
- Downloaded and visually inspected actual CI images: 5v5 arena review and six-frame combat sequence from artifact `16133276088`; Ludus architect expansion capture at 1920×1080 from artifact `16133125392`. The arena sequence shows both teams converging and forming multiple engagements; the Ludus image shows the populated courtyard, upper villa facade, service rooms and navigation. These are real native review captures, not concept art. The broader UI artifact `16133125392` also contains entry, villa, roster, champion hall, market, relationships, skill trees, sanctuary, stables and training-yard captures; not all were individually inspected in this checkpoint.
- Latest documented gameplay slice remains P175: fair champion honours enter reciprocal relationship history only when both active reciprocal partners actually receive the same reward kind on the same in-game day. Solo/unbonded/different-day rewards remain unaffected. The new CI verifies its native and Node regression coverage.
- Open work / blockers: overall Domina-level visual overhaul remains an explicit unfinished roadmap pillar; current captures show progress but do not establish the final target quality. Sustained 60 FPS still requires measured p95 ≤16.67 ms on rendered Windows/Linux builds under 1v1, 3v3 and 5v5 load. Drill-conflict/betrayal and permanent partner-death relationship events remain gated on real native player decisions and persistent death resolution. Prometheor currently reports no connected agents and orchestration disabled; do not assume Codex/OpenCode/Ziva/GDAI/Summer Engine is available or authenticated. Owner action to enable Prometheor delegation: connect an AI in its project/chat by saying `Connect to Prometheor.` No local editor/playtest session was available in this chat.
- Open PR #25 (household adoption/champion honours) remains open; do not merge it merely to synchronize this branch. The verified production implementation currently lives on `migration/godot-4-runtime`; check branch/PR relationships before any integration.
- Next actions: (1) continue the highest-priority visual pass on the native Ludus/arena scenes, improving fighter scale/identity, pixel-art detail, depth, lighting and combat contact while preserving the 32×40 nearest-neighbour pipeline; (2) capture and inspect the actual revised scenes at 1600×900 and 1920×1080, then run the full native CI and desktop exports; (3) profile rendered 1v1/3v3/5v5 builds and record p95 frame time before making any 60 FPS performance claim.


## P177 — Scale down Ludus facility attendants (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; starting HEAD: `1620158523834296f371f5ef087ca6b23b15f939`.
- Mandatory rule bootstrap: re-fetched live branch/HEAD; read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and the full newest P176 handoff. Audited README, OpenCode MCP safety configuration and the CI-backed `tests/editor-agent-integrations.test.cjs` / `tests/summer-design-workflow.test.cjs` contracts. Domina-wide originality, Godot-only runtime, low-interruption communication, continuity, evidence and external-tool boundaries are present and consistent; no rule repair required.
- Re-verified P176 GitHub Actions run `47981602599` (run #1025) completed `success` on starting HEAD `1620158523834296f371f5ef087ca6b23b15f939`.
- `scripts/ludus_scene.gd`: facility workers in the Medicus, kitchen, granary, armory, baths and Doctore rooms now render at 0.5 source scale (16×20 screen-space pixels), matching the compact courtyard gladiator footprint. Their placement is lower-right and floor-anchored; existing tunic palettes and work-pose animation remain intact. The local CanvasItem transform is explicitly reset after each worker so subsequent room details are unaffected.
- `tests/native-ludus-ground-floor.test.cjs`: added source contracts for the 16×20 worker scale, bottom/right anchoring and transform reset.
- `CHANGELOG.md`: records the visual adjustment.
- Verification: implementation and focused contract are committed together below. Full Godot Native CI, the refreshed 1600×900 / 1920×1080 Ludus captures and visual inspection of the new artifact are pending; do not claim the rendered result is verified until the new screenshot is inspected.
- Risks: source-level scale matches the compact fighter's 16×20 footprint, but final visual balance must be confirmed in the native screenshots. No fighter sprite, arena actor, upper-floor household figure, room geometry or campaign state was changed.
- Next actions: (1) verify full CI on this exact commit; (2) inspect the refreshed Ludus Step 8 screenshots at both desktop sizes; (3) adjust only if the on-screen staff/gladiator proportion still reads too large, then continue the arena/Ludus visual pass.


## P178 — Retreat drills animate the living Ludus yard (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; verified starting HEAD: `ebfe183c799f21130fe412dcdf157d080648cd99`.
- Mandatory bootstrap: re-fetched branch and exact HEAD; re-read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and full P177 handoff. Re-audited Godot-only production runtime, Domina-wide original pixel-art direction, low-interruption communication, continuity/checkpoint rules, OpenCode permissions, Summer read-only boundary and CI-backed agent integration contracts. No rule repair required.
- P177 verification: GitHub Actions run `47982006251` / #1026 completed `success` on exact implementation commit `ac121f6f8a916c42261248708af3b2338b434c33`. All Godot import/parse, native and Node tests, Allegro validation, captures, and Windows/Linux exports passed.
- P177 visual review: downloaded and inspected artifact `16133680021` at 1600×900 and 1920×1080. The Medicus, kitchen, granary, armory, baths and Doctore attendants now read smaller than the courtyard gladiators, with their lower-right floor contact preserved. Also inspected 5v5 artifact `16131998629`, including its six-frame sequence; both formations converge into multiple engagements, with room for a later arena framing/contact pass.
- P178 implementation commit: `55d3b0034e2b80688ffeacc02eaf38aa54060ac5`; native-test indentation correction: `ebfe183c799f21130fe412dcdf157d080648cd99`.
- `scripts/ludus_training_yard.gd`: added two deterministic retreat/footwork entries to `STATION_LAYOUT`. The yard now distributes looping approach, guard, idle and retreat poses across starter and large rosters; the native 32×40 source and 16×20 nearest-neighbour compact previews are unchanged.
- `tests/native-ludus-training-yard.test.cjs`: requires at least two retreat/footwork assignments and confirms the 8-frame retreat track loops.
- `tests/ludus_training_yard_native_test.gd`: covers retreat assignments in both starter and compact expanded layout results.
- `CHANGELOG.md`: records the additional Ludus movement variety.
- Verification state at checkpoint: corrected exact HEAD CI run `47983486735` was `in_progress` at the last query (Godot installation completed; project import/parse was starting). Earlier intermediate run `47983458151` targets the pre-correction commit `55d3b003`; it is not authoritative after the native test whitespace fix. Do not claim P178 passed until run `47983486735` completes successfully and its fresh Ludus screenshot is inspected.
- Risks: retreat frames are looped through the existing native PixelFighter animation track; visual intensity at full expanded-yard capacity still needs confirmation from the refreshed CI capture. No combat resolution, attributes, progression or save schema changed.
- Next actions: (1) verify exact-HEAD P178 CI and inspect the refreshed 1600×900 / 1920×1080 Ludus captures; (2) continue arena staging/contact visual review from the 5v5 sequence; (3) measure p95 frame time on rendered Windows/Linux builds under 1v1, 3v3 and 5v5 before claiming the 60 FPS floor.
- External/editor status: Prometheor delegation remains unavailable until at least one agent connects; do not assume Ziva/GDAI or a local live editor session is active.


## P179 — Restore crisp integer-scaled arena gladiators (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; starting live HEAD: `a9950d9c9586cc42f71f1724699be432f98d29fe`.
- Mandatory bootstrap: fetched live branch/HEAD, read `AGENTS.md`, continuity protocol and P178 handoff; audited README, OpenCode tool roles, Summer read-only permission boundary and CI regression contracts. No rule repair required. Godot 4.7.2 remains the only production runtime; pixel art remains original and 32×40.
- P178 exact-HEAD verification: GitHub Actions run `47983633355` / #1029 completed success on `a9950d9c9586cc42f71f1724699be432f98d29fe`; the single job passed import/parse, native and Node suites, Allegro atlas validation, Ludus/arena/UI captures, Windows/Linux desktop exports.
- Visual diagnosis: inspected the P178 1v1 arena capture (artifact `16133168268`) and the exported physique atlas (artifact `16134126793`). The native atlas source pixels are hard-edged and nearest-neighbour; the arena's team path introduced fractional scales: 3.5× / 3.35× / 2.7× combined with a 0.92–1.08 per-lane multiplier. This caused uneven source-pixel footprints even though `PixelFighter` already uses `TEXTURE_FILTER_NEAREST`.
- `scripts/arena_stage.gd`: team fighters now use a uniform integer-only 4× scale for up to two fighters per side and 3× for larger team battles. Removed fractional lane scale interpolation. Perspective remains in each fighter's floor position and z-order; all sprite transforms remain axis-aligned, screen positions rounded, and feet planted on their assigned floor line.
- `tests/native-team-separation.test.cjs` and `tests/native-team-arena-capture.test.cjs`: source contracts now require integer-only scales, nearest-neighbour filtering, rounded placement and unchanged depth/contact expectations.
- `tests/godot_native_test.gd`: 3v3/5v5 rendered stage fixtures now reject fractional scale, confirm the new 3× team scale, and retain foot-contact/depth-order checks.
- `CHANGELOG.md`: records the pixel-sharpness correction.
- CI chronology: first run `48108510172` / #1030 on implementation commit `6a8f553547d402d22d6ac4b25fc9a406d1659b41` reached the Node contracts and failed because `tests/native-arena-surface-detail.test.cjs` still asserted the removed 3.35× / 2.7× fractional scale values (161/162 Node tests passed). Follow-up contract correction commit: `b5903347d0fab051448d07d16e2d98cc1bbc39d2`.
- Open visual work: sprite identity/detail still needs a separate art pass after the scaling correction; do not conflate authored 32×40 pixel design shortcomings with interpolation blur. The P179 change does not alter combat simulation, roster data, progression, saves or atlas indices.
- Next actions: (1) verify exact-commit full CI and inspect the refreshed arena captures; (2) compare left/right-facing light/heavy school sprites at native scale and nearest-neighbour enlargement, then refine original anatomy/material details as evidence supports; (3) continue Windows/Linux rendered frame-time profiling for 1v1/3v3/5v5.
- External/editor status: Prometheor still requires owner-side participant connection; no Ziva/GDAI live editor session is assumed.


## P180 — Verify crisp integer-scaled arena gladiators (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; current verified HEAD: `b5903347d0fab051448d07d16e2d98cc1bbc39d2`.
- Rechecked the mandatory repository rules and P179 checkpoint. P179 implementation commit is `6a8f553547d402d22d6ac4b25fc9a406d1659b41`; the stale arena-framing contract correction is `b5903347d0fab051448d07d16e2d98cc1bbc39d2`.
- Exact-HEAD GitHub Actions run `48108780273` / #1031 completed `success` on `b5903347d0fab051448d07d16e2d98cc1bbc39d2`. Godot 4.7.2 import/parse, native pixel-art and boot checks, all Node/native gameplay/render tests, Allegro alpha/atlas validation, deterministic 1v1/3v3/5v5 review captures, Ludus and UI captures, and Windows/Linux desktop exports passed. Diagnostics were correctly skipped on success.
- Downloaded and visually inspected fresh native arena captures: 1v1 artifact `16188423530`, 3v3 artifact `16188054316`, 5v5 artifact `16190810000`; each review capture is 1440×810. Team-fight sprites now use exact integer scales and their source-pixel edges remain hard. The 5v5 figures are modestly larger than the earlier 2.7× average. The 1v1 path remains on its existing 4× scale. Depth continues through floor placement and z-order; native foot-contact tests passed.
- The art review confirms that the 32×40 source atlas is already discrete nearest-neighbour pixel art; P179 removes the fractional display transforms that were unevenly distributing source pixels in team combat. It does **not** complete the wider gladiator-art overhaul: body silhouettes, facial readability, armor/material definition and distinct school identity still merit a dedicated source-art pass. Do not mistake the scale fix for completion of the character redesign.
- No combat rules, stats, injuries, equipment data, save formats or atlas indexing changed. No sustained-FPS claim is made; p95 ≤16.67 ms still requires rendered measurements on Windows/Linux for 1v1, 3v3 and 5v5.
- Next actions: (1) begin a measured 32×40 sprite-art refinement for anatomy, face/helmet readability, armor material contrast and class-specific silhouettes while preserving original art and nearest-neighbour rules; (2) export and inspect enlarged comparison sheets for representative light/heavy schools and all four physiques; (3) profile the rendered Windows/Linux builds under 1v1/3v3/5v5.
- External/editor status unchanged: Prometheor needs owner-side participant connection; do not assume Ziva or GDAI live editor is active.


## P181 — Character material pass and closer arena framing (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; verified implementation HEAD: `43fe7f0fb194e968c68c1fb98628a68d6844e077`.
- Rule bootstrap: fetched branch HEAD and read `AGENTS.md`, continuity protocol and the previous P180 handoff. Re-audited README visual direction, OpenCode permissions and CI contracts. No rule repair required. Godot 4.7.2 remains the only production runtime; original 32×40 nearest-neighbour pixel art remains mandatory.
- Implementation commits: `cd9927fcaf0518dca25c221282d9eae1e94a10cd` (art and arena change), `4c796339015f3799f5d87e04a13cd445668a236e` (align stale Node contracts), and `43fe7f0fb194e968c68c1fb98628a68d6844e077` (preserve armour wear after silhouette fitting).
- Arena: team combat now uses 4× integer scale, galleries compress from 74% to 64% backdrop height, the sand horizon moves forward from 56% to 52%, and amphitheatre arches receive recessed inner openings and an extra stone rim. The 1v1 path remains 4×.
- Fighter art: Pugilist bare torso is drawn with skin-ramp anatomy instead of a generic tunic; leather/hide receive seams and clasps; plate, segment, scale/lamellar, mail, mesh and leather/hide now have distinct authored pixel finish passes; exposed faces have stronger brow/eye/nose planes and seed-specific beard/stubble variants. Persistent armour-damage marks now apply after silhouette fitting so the damage remains legible.
- Test/CI chronology: CI #1033 `48112628240` on `cd9927...` caught two outdated source contracts (armor-family grouping and scale error wording). Commit `4c7963...` fixed those expectations. CI #1034 `48112878268` caught the real issue that armour-damage marks could be weakened by post-render silhouette fitting. Commit `43fe7...` moved the persistent damage mark to the post-fit pixel pass.
- Exact-HEAD CI #1035 `48113342300` completed `success` on `43fe7f0fb194e968c68c1fb98628a68d6844e077`. Godot 4.7.2 import/parse and boot, all 163 Node contracts, native pixel/data/save/combat tests, Allegro build/self-test and atlas validation, native 1v1/3v3/5v5 captures, Ludus and full UI capture and Windows/Linux desktop exports all passed. This is test/export evidence, not a measured frame-time profile or manual interactive playtest.
- Visually reviewed the fresh captures: arena artifacts `16191339260` (1v1), `16191623288` (3v3), and `16191881309` (5v5), all 1440×810; sprite atlas artifact `16192540525`. 1v1 and 3v3 read larger and the arena gives the sand more space. The 5v5 image is too congested around melee engagements at 4×; do not preserve that scale blindly for all team sizes.
- The atlas review shows the deeper unresolved visual defect: many class poses still read front-facing and symmetrical, with both shoulders/eyes and a wide-legged stance. The material pixels and palette differentiation help, but they do not yet reach the intended Domina-like side-facing combat language. P181 is a first art pass, **not** acceptance of the overall art direction.
- Next actions: (1) build an original side-facing combat base pose with one readable eye/profile head, near/far shoulder and arm layering, staggered hips/legs and weapon silhouette aligned to the fighting side; carry it across guard/advance/strike/recoil/knockdown and both directions; (2) retain 4× for 1v1 and test 4× 3v3 / 3× 5v5 (integer scales only) with collision/overlap checks; (3) capture all 16 schools at nearest-neighbour enlargement and visually inspect the actual 5v5 sequence before keeping the scale; (4) start a unified visual-frame pass for entry, Ludus, roster and market after the combatants read convincingly.
- Performance: no 60 FPS claim. A rendered Windows/Linux p95 ≤16.67 ms profile under 1v1, 3v3 and 5v5 is still required.
- External/editor status: Prometheor participant connection remains owner-side; do not assume Ziva/GDAI live editor tools are active.


## P182 — Side-facing gladiator base and 5v5 scale separation (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; exact verified implementation HEAD: `44fb364486355ff13289461db6d7bb1c65f11d09`.
- Mandatory bootstrap: fetched current branch HEAD, read `AGENTS.md`, continuity protocol and P181 handoff; re-audited README, original-art rules, OpenCode agent permissions and native CI contracts. No rule repair required. Godot 4.7.2 remains the only production runtime; all production character art remains original 32×40 pixel art with nearest-neighbour filtering.
- P182 implementation commit: `43fe5ef29ed7cfd669a1077b478a516f9560f559`; follow-up helper correction: `44fb364486355ff13289461db6d7bb1c65f11d09`. The first P182 CI run #1037 (`48116607784`) failed at Godot import because the new profile-head helper had an invalid stray return and omitted its face-detail call. The follow-up removes the invalid return and invokes the face pass; no gameplay logic was implicated.
- `scripts/pixel_template_renderer.gd`: native character composition now uses an authored right-facing base profile, narrower ribcage and waist, staggered hips and feet, a darker recessed far leg and support arm, and a brighter near leg and forward weapon arm. A profile head adds a narrow jaw, one opponent-facing eye and projecting nose; exposed-face variants retain seed-specific moustache/beard/stubble. Existing class kit, armour/weapon families, scars, injuries, class signatures, Titan sizing, rival tint and 24 authored combat poses remain connected to the same renderer. Sprite2D mirrors the right-facing source for opposing directions.
- `scripts/arena_stage.gd`: integer team scale is now 4× for 1v1 and up to 3 fighters per side; 5v5 uses 3× to reduce crowding while preserving integer pixel blocks and foot anchoring.
- Regression coverage: added `tests/native-side-profile-art.test.cjs` to the native CI Node command; updated body-articulation, pixel-detail, silhouette, arena scale and Godot native tests. Native rendering now rejects a symmetric front-facing fighter image and confirms the one-eye/profile-nose layout; 5v5 rejects any return to 4× crowding.
- CI chronology: run #1037 `48116607784` on the first implementation commit failed only at import on the helper error. Run #1038 `48116792290` completed `success` on the exact final SHA `44fb364486355ff13289461db6d7bb1c65f11d09`. The job completed all 34 success-bearing steps: Godot import/parse and boot, Node contracts (including the new side-profile test), native save/combat/render suites, Allegro build/self-test, production atlas export and validation, 1v1/3v3/5v5 arena and sequence captures, Ludus/UI captures and Windows/Linux desktop exports. No 60 FPS claim is implied by CI.
- Downloaded and visually inspected the new captures: 1v1 artifact `16192568188`, 3v3 artifact `16193921185`, 5v5 artifact `16192438442`, and full native sprite atlas artifact `16192273720`. An enlarged nearest-neighbour guard-pose comparison for all 16 school rows was generated at `/mnt/data/p182-review/all-schools-profile-guard.png`. The profile silhouette is now visibly asymmetrical across the school sheet, with the weapon arm projecting forward and the far limbs dimmed/recessed. The 5v5 3× image and six-frame sequence are less congested than the P181 4× result; some clustered melee contacts still need spacing/readability work.
- Quality status: this is the first successful side-profile base pass, **not** completion of the gladiator redesign or whole-game art direction. Next pass must improve profile anatomy per school (helmet/jaw, shoulder armour, bent elbows, knee shapes and weapon grips) and review every locomotion/strike/recoil/fall track at 8× nearest-neighbour enlargement. Then continue unified entry/Ludus/roster/market framing and arena camera/contact staging. Keep the explicit Domina visual north star and original-art restriction.
- No combat resolution, stats, roster data, save schema, progression or atlas indexing changed. Continue measuring, not assuming, the effect of the 5v5 scale adjustment on real combat. Windows/Linux rendered p95 ≤16.67 ms under 1v1/3v3/5v5 remains unmeasured.
- External/editor status: Prometheor still requires owner-side participant connection; no Ziva/GDAI editor session is assumed active.

## P183–P184 — Human proportions, distinct school identities and arena focus (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; exact verified code HEAD before this documentation checkpoint: `ef9e2555741082204629306f3f6ae86dcbb78445`.
- Mandatory bootstrap was completed: live branch/HEAD, `AGENTS.md`, continuity protocol and previous P182 handoff were checked before implementation. Godot 4.7.2 remains the only production runtime; 32×40 original pixel art, nearest-neighbour scaling and Domina as the primary visual reference remain mandatory.

### What changed

- `scripts/pixel_template_renderer.gd`: refined all 16 school anatomy profiles across lean, athletic, stocky and heavy physiques. Narrowed ribcage/waist and arm/leg masses, lengthened legs, moved the near arm from a fixed-width block to the actual school-specific width, compacted the head/helmet, and reduced oversized footwear. The 16 school body-profile vectors are now required to remain distinct for all four physiques.
- The class-specific 32×40 equipment/signature pass now gives every school its own profile cues: Murmillo fish-fin crest; Secutor enclosed mask and throat guard; Thraex curved greave; Hoplomachus Attic crest and baldric; Provocator parmula; Retiarius one-sided galerus and weighted net; Dimachaerus paired blades; Bestiarius ragged animal-hide mantle; Laquearius rope loop; Scissor manica; Samurai sode lames; Norse fur mantle and axe; Sagittarius quiver; Ballistarius bolt case; Pugilist wrapped hands; Spartan crest and Lambda mark.
- `data/sprites.json`: changed Provocator's visual kit shield from scutum to parmula. This is a renderer/catalogue distinction only; it does not change combat statistics or equipment mechanics.
- `scripts/arena_stage.gd`: 1v1 presentation is now integer 6×; 3v3 remains 4× and 5v5 remains 3×. Source-pixel edges stay nearest-neighbour, with floor/center anchors updated and tested. The earlier P183 floor pass also fills the arena wedge, adds worn stone retaining shoulders and soft sand rake bands.
- `tests/godot_native_test.gd`: all 16 body profiles must remain different across four physiques; compact head geometry is checked on a rendered native image; class signatures must remain visible through all 24 base poses; every pair of standalone school-signature masks must differ by at least 16 pixels; every pair of complete black silhouettes must differ by at least 40 pixels.
- `tests/native-silhouette-contract.test.cjs`, `tests/native-side-profile-art.test.cjs`, `tests/native-body-articulation.test.cjs`, `tests/native-team-arena-capture.test.cjs`: source contracts now cover the distinct class motifs, compact anatomy, Provocator shield, Bestiarius mantle, six-times 1v1 scale and minimum silhouette-distance gates.

### Main implementation commits

- Body proportions and class profiles: `0526bc5964daf290a9028f2d8faf05a75305e0b7`, with follow-up weapon-hand placement `eb2e0f6292747fe9f21cc13457871391a45854f5`.
- Class signatures and profile shields: `dfd8393b7b6d304efcf8b6325483fc5858b16b3e`, `abcc7637737e833e42756fd3a20c9ce6dd661fb`.
- Four-physique profile collision correction: `6942e4ce8266156aade6c122db030ae17cde76c3`.
- Compact head/feet: `fef23ad7d19242c4f137ca61cee5896548634270`.
- Provocator parmula / Bestiarius hide mantle: `4b25039c1e3cd0e787f284f2c0cfa43b855229bf`, `5591164052a66129fa7b344cf4510366efe6e2bb`.
- Murmillo/Secutor helmet separation: `0869eee0058b7fa998b8b319fc3ace709a0a0c27`.
- Full-body 40-pixel silhouette gate and Node contract: `e93fec44ed03e937c44611284701fd41fed5d822`, `ef9e2555741082204629306f3f6ae86dcbb78445`.
- 1v1 integer 6× presentation and anchor verification are in `e5022f781b973ff2614aefe8abb45f563b01b66c`, `a6ceff0bda15eac59054a8099a64f6810fe6fa70`, and `9eeba6d0b4f40ca661e7ad8d7a37a33b9ee199e2`. The arena ground/perimeter pass is in `10d372e4961a2b5cdf2c3b53c15a10de519af2cd`.

### Verification and visual evidence

- CI #1065 `48139120696` passed on `6942e4ce8266156aade6c122db030ae17cde76c3`: unique 16-school profiles across all four physiques plus the native combat/render and campaign suites.
- CI #1067 `48140145126` passed the rendered compact-head geometry gate.
- CI #1072 `48140756845` passed the 1v1 6× scale, both fighters' floor/center anchors, native suites, captures and Windows/Linux desktop exports.
- CI #1073–#1076 (`48141590968`, `48141601670`, `48141670480`, `48141680114`) passed the Provocator parmula, Bestiarius mantle and related source/native regressions.
- CI #1078 `48141939180` passed the pairwise 16-pixel class-signature distance gate. CI #1079 `48142911254` passed the Murmillo/Secutor helmet silhouette pass. CI #1081 `48143230600` passed the stricter 40-pixel full-body silhouette distance gate.
- **Exact current code HEAD verification:** CI #1082 `48143300168` completed `success` on `ef9e2555741082204629306f3f6ae86dcbb78445`. The exact-HEAD job passed Godot import/parse/boot, Node contracts, native combat/render/save/progression tests, dedicated Ludus Step 6/7 and architect tests, sanctuary/Hall of Champions/relationship tests, Allegro build/self-test, Godot atlas export and Allegro validation, 1v1/3v3/5v5 and UI/Ludus captures, and Windows/Linux desktop exports.
- Inspected exact-HEAD artifacts: pixel atlas `16206762422`; 1v1 `16205888219`; 3v3 `16206617484`; 5v5 `16206557501`; UI `16205683280`; expanded 50-fighter Ludus `16205943075`; Step 6 yard `16207382480`; Step 7 interface `16207406799`; desktop builds `16206797445`.
- Generated and visually inspected 12× nearest-neighbour comparison sheets for all 16 schools from the exact-HEAD atlas. The closest complete black-silhouette pair is Dimachaerus/Pugilist at 71 differing pixels; the regression floor is 40. The closest standalone class-signature pair also clears the 16-pixel floor. The side-profile guard and gear marks remain readable in the real atlas.
- The 1v1 capture shows increased fighter presence at 6× without fractional interpolation. 3v3 at 4× and 5v5 at 3× retain integer pixel blocks and grounded floor placement.
- Intermediate CI failures were caught and corrected rather than ignored: stale tests still expected 5× when 1v1 moved to 6×, one rival floor-anchor assertion still used 5×, and earlier class-profile values collided after clamping. The exact-HEAD CI above passed after those corrections.

### Quality status and next work

- This is a meaningful anatomy and school-recognition improvement, **not final art approval** and not a claim that the whole game has reached Domina's visual quality. The game remains original; no Domina assets or compositions were copied.
- Continue improving muscular/joint articulation, school-specific attack/retreat/recoil/fall silhouettes, weapon grips and contact; inspect all animation tracks and both facing directions at native and nearest-neighbour enlarged scale. Continue the wider entry/Ludus/roster/market/skill-tree UI unification and improve 5v5 contact spacing after real captures.
- No combat outcome, attributes, equipment stats, class acquisition, save schema, progression or atlas indices were changed by this art pass. The Provocator shield change is visual kit data only.
- Do not claim sustained 60 FPS: rendered Windows/Linux p95 ≤16.67 ms under 1v1/3v3/5v5 remains unmeasured.

- Next 1–3 actions: (1) refine 24-frame animation silhouettes and joint articulation across the 16 schools; (2) unify the remaining management screens with the same compact stone/parchment/pixel visual language; (3) measure Windows/Linux p95 frame time under 1v1/3v3/5v5 and manually launch the exported builds.
- External/editor status remains unchanged: Prometheor still requires owner-side participant connection; do not assume a Ziva or GDAI live editor session is active.


## P185 — Grounded knockdown recovery pose (2026-12-08)

- Active branch: `migration/godot-4-runtime`. This slice modifies only the terminal descriptor in `data/sprites.json` and visual regression coverage; it does not change combat resolution, damage, attributes, weapon stats, save data, progression, or atlas indices.
- Re-authored impact frame 6 (existing atlas index 45) as the settled prone hold: knees unbent, both feet grounded, arms brought back alongside the torso, and body weight retained low after impact. The preceding five impact frames and the `[43, 44, 45]` finite fallen animation remain in place.
- `tests/godot_native_test.gd` now validates all six adjacent hit/stagger/knockdown frames across all 16 schools × four physiques, with a 24-pixel minimum visual difference gate, and checks the terminal pose's knee, foot and arm settling.
- `tests/native-combat-animation-tracks.test.cjs` locks the final prone descriptor and existing fallen-track indices.
- Code commits: `d759fccb49952ce4a3c96b56904baf4b2d250750` (pose data), `67446e039ec89882c955c2826c33f4a0bae2ed` (native all-school visual coverage), `f95ba3aff7804f2f37de37cc63f200023e97d2c5` (Node animation contract), `501dd73e5357c81814297fa563ac3b88db982240` and `8a9f624d43b9b0edd00b63c82c1e9ce31dbfaa50` (intermediate assertion fixes), and `67410bb50749c79142e0fb449f8daf0b580e5461` (final simplified fallen-track contract).
- Exact-commit verification: Godot Native CI run `48146549971` completed `success` on the P185 code head `67410bb50749c79142e0fb449f8daf0b580e5461`. Godot import/parse/boot, Node contracts, the full native combat/render/save/progression suite, dedicated Ludus/architect/sanctuary/relationship tests, Allegro build/self-test, production atlas export, and Allegro validation all passed.
- The same run successfully captured 1v1, 3v3 and 5v5 arenas; entry, roster, relationships, training yard, sanctuary, Hall of Champions, stables, villa, skill tree, market and combat UI; plus Ludus yard/50-fighter expansion screens. Windows and Linux desktop exports completed successfully. Artifacts: pixel atlas `16207873489`; 1v1 `16207908506`; 3v3 `16208208413`; 5v5 `16209470454`; UI `16209590451`; desktop builds `16209985212`; Step 6 `16207568473`; Step 7 `16210000177`; 50-fighter Ludus `16207028530`.
- Visual QA: inspected the regenerated impact atlas at enlarged nearest-neighbour scale for Murmillo, Retiarius, Provocator and Spartan, applying the same 90-degree fall orientation used by the in-game sprite transform. The terminal pose reads more settled: the knees open, both feet return to ground level and the arms rest closer to the body. The 1v1 capture verifies the arena stage, but it does not contain a live knockout moment; do not claim a captured in-game fall sequence.
- Remaining QA: manually launch the Windows/Linux exports, measure p95 frame time under 1v1/3v3/5v5 against the 16.67 ms target, and continue refining the full strike/retreat/recoil/fall tracks, weapon grips and contact. Sustained 60 FPS is still unverified.


## P186 — Articulated shoulder, elbow and weapon wrist (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; active branch: `migration/godot-4-runtime`; exact verified code HEAD: `184a6c218ff920690eab83e0c80376887f4af557`.
- Mandatory bootstrap was repeated before implementation: live branch HEAD, `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, this handoff, README, editor integration config and the current Ziva visual-direction skill were reviewed. Godot 4.7.2 remains the sole production runtime; Allegro remains an auxiliary atlas validator. No owner-side MCP authentication or editor session was assumed.

### Implementation

- `scripts/pixel_template_renderer.gd`: removed the rigid `near_arm_rows` arm block. The shoulder is now anchored to the profile torso; the upper arm and forearm are rendered independently through `shoulder → elbow → wrist` pixel-grid segments. Each segment uses integer interpolation with a dark outline, skin mass and restrained highlight. The wrist position deliberately reuses `_weapon_pose_geometry()`'s hand coordinate, preserving the grip/haft/contact relationship.
- `data/sprites.json`: added integer `weaponElbowX` / `weaponElbowY` offsets to the existing 24 `templates.frames` combat descriptors (14 distinct offset pairs). Existing frame order, indices, locomotion/retreat/impact tracks and legacy `poseFrames` summary remain unchanged.
- `tests/godot_native_test.gd`: added a rendered-image check that holds the shoulder and wrist fixed, changes only the elbow bend, and requires a visible pixel difference in the arm region.
- `tests/native-side-profile-art.test.cjs`: now checks the fixed torso shoulder anchor, articulated two-segment renderer, 24 integer elbow offsets, at least eight distinct bend values and the native elbow regression.

### Commits and CI

- Core implementation and native test: `27f396e9073d6310c276ad9ec232c3fb9ddf185d`.
- Node contract updates / corrections during CI hardening: `7305fe1319d7cfe6e3095954551dd978f6347c0a`, `6727cab810237d88aa063884dd769df3b1dc3e26`, `adfcc71a30a68c7b2770065707aeeb1d29e578f7`, and final corrected contract `184a6c218ff920690eab83e0c80376887f4af557`.
- Exact-head Godot Native CI run `48150065540` completed `success` on `184a6c218ff920690eab83e0c80376887f4af557`. Godot import/parse/boot, pixel-art Node contracts, native combat/render/save/progression tests (including the fixed-shoulder/fixed-wrist elbow test), Ludus Step 6/7, architect/50-fighter courtyard, training-facility, sanctuary/Hall of Champions and relationship tests all passed. Allegro built and passed self-test; the production atlas exported and validated.
- The same run passed deterministic 1v1/3v3/5v5 captures, Ludus yard/ground-floor/50-fighter captures, entry/roster/relationships/training/sanctuary/Hall/stables/villa/skill-tree/market/combat UI captures, and Windows/Linux desktop exports.
- Artifacts: pixel atlas `16209573957`; 1v1 `16210741308`; 3v3 `16210876284`; 5v5 `16210363692`; UI `16210438504`; Windows/Linux desktop `16210298718`; Ludus Step 6 `16210946116`; Step 7 `16210248588`; 50-fighter courtyard `16210621371`.

### Visual review and remaining QA

- Inspected the regenerated 32×40 atlas and 10× nearest-neighbour pose strips for Murmillo and Retiarius across guard/wind-up/strike/follow-through. The hard pixel edges remain crisp; the shoulder is fixed relative to the torso while the arm line changes through the elbow offsets. This is atlas-level visual review, not a claim of a manual in-game playtest or a final art approval.
- Continue refining elbow shape/material articulation for each school and weapon family; review both facing directions and all physiques at actual gameplay scale. Improve contact, retreat/recoil/fall transitions and 5v5 spacing.
- Windows/Linux exports exist, but manual launch remains unverified. p95 frame-time profiling under 1v1/3v3/5v5 against 16.67 ms remains open; do not claim sustained 60 FPS.

### Next actions

1. Refine weapon-family-specific elbow silhouettes and shield-side arm overlap without moving the grip/contact anchor.
2. Inspect both-facing 1v1/3v3/5v5 running captures at native desktop scale and correct any clipping/contact issues.
3. Manually launch Windows/Linux exports and profile p95 frame time under 1v1/3v3/5v5.


## P187 — Physique volume and weapon-family elbow articulation (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; active branch: `migration/godot-4-runtime`; exact verified code HEAD: `dc14a51c70baedc51cea8e327ca0318111ffc711`.
- Continued from P186 without changing engine/runtime boundaries. Godot 4.7.2 remains the only production runtime; Allegro remains an auxiliary atlas validator. The branch's mandatory bootstrap and owner/editor permission boundaries remain in force.

### Implementation

- `scripts/pixel_template_renderer.gd`: arm cross-section width now follows `profile_arm_width` across 3, 4 and 5 hard pixels, with outline/skin midtone/highlight clusters. The shoulder and wrist remain fixed to the body and weapon-hand geometry.
- Added `_weapon_elbow_bias()` to distinguish thrusting spear/trident handling, ranged bow/crossbow draw, heavy axe/mace/club loading, rapid twin/scissor/dagger cuts, and cestus/unarmed posture. Biases alter only the elbow line; they do not move the grip or weapon-contact anchor.
- `tests/godot_native_test.gd`: added exact assertions for all three arm widths and the gladius, spear/trident, heavy axe, bow and twin-blade elbow biases.
- `tests/native-side-profile-art.test.cjs`: asserts the physique-width and family-bias helpers and their use by the articulated arm renderer.
- No combat resolution, damage, attributes, weapon statistics, saves, class availability, atlas frame order or frame indices were changed.

### Commits and verification

- Implementation/native tests: `a9326ea398f14608479b80a2616f2e9996b8b240`.
- Final source-contract signature alignment: `dc14a51c70baedc51cea8e327ca0318111ffc711`.
- Exact-commit Godot Native CI run `48151433675` completed `success` on `dc14a51c70baedc51cea8e327ca0318111ffc711`. Godot import/parse/boot, all Node pixel-art/editor contracts, full native combat/render/save/progression tests (including physique arm width and weapon-family elbow bias), dedicated Ludus Step 6/7, architect/50-fighter courtyard, training-facility, sanctuary/Hall of Champions and relationship tests passed. Allegro build/self-test, renderer atlas export and all Allegro atlas checks passed.
- The same run passed native 1v1/3v3/5v5 and UI/Ludus captures and Windows/Linux desktop exports.
- Artifacts: pixel atlas `16211810471`; 1v1 `16211481955`; 3v3 `16211351946`; 5v5 `16211805520`; UI `16211765417`; Windows/Linux desktop `16211422030`; Ludus Step 6 `16211351922`; Step 7 `16211381953`; 50-fighter courtyard `16211247039`.
- Visual review: inspected the regenerated atlas at 12× nearest-neighbour for Murmillo, Norse raider, Retiarius, Sagittarius, Dimachaerus and Pugilist, comparing guard, wind-up, strike and follow-through. Pixel edges remained crisp; arm mass and elbow line now vary by physique and weapon family while keeping the weapon-hand anchor. This is atlas review, not a manual in-game playtest or final art approval.

### Remaining QA and next actions

1. Refine arm/shoulder layering and weapon-side contact under live arena overlap, including both facing directions and 1v1/3v3/5v5 formations.
2. Continue school-specific forearm guards, manica/greave overlaps and strike/recoil/fall continuity without changing weapon contact geometry.
3. Manually launch exported Windows/Linux builds and measure p95 frame time under 1v1/3v3/5v5 against 16.67 ms. Sustained 60 FPS remains unverified.


## P187 — Physique volume and weapon-family elbow articulation (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; active branch: `migration/godot-4-runtime`; exact verified code HEAD: `dc14a51c70baedc51cea8e327ca0318111ffc711`.
- Continued from P186 without changing engine/runtime boundaries. Godot 4.7.2 remains the only production runtime; Allegro remains an auxiliary atlas validator. The branch's mandatory bootstrap and owner/editor permission boundaries remain in force.

### Implementation

- `scripts/pixel_template_renderer.gd`: arm cross-section width now follows `profile_arm_width` across 3, 4 and 5 hard pixels, with outline/skin midtone/highlight clusters. The shoulder and wrist remain fixed to the body and weapon-hand geometry.
- Added `_weapon_elbow_bias()` to distinguish thrusting spear/trident handling, ranged bow/crossbow draw, heavy axe/mace/club loading, rapid twin/scissor/dagger cuts, and cestus/unarmed posture. Biases alter only the elbow line; they do not move the grip or weapon-contact anchor.
- `tests/godot_native_test.gd`: added exact assertions for all three arm widths and the gladius, spear/trident, heavy axe, bow and twin-blade elbow biases.
- `tests/native-side-profile-art.test.cjs`: asserts the physique-width and family-bias helpers and their use by the articulated arm renderer.
- No combat resolution, damage, attributes, weapon statistics, saves, class availability, atlas frame order or frame indices were changed.

### Commits and verification

- Implementation/native tests: `a9326ea398f14608479b80a2616f2e9996b8b240`.
- Final source-contract signature alignment: `dc14a51c70baedc51cea8e327ca0318111ffc711`.
- Exact-commit Godot Native CI run `48151433675` completed `success` on `dc14a51c70baedc51cea8e327ca0318111ffc711`. Godot import/parse/boot, all Node pixel-art/editor contracts, full native combat/render/save/progression tests (including physique arm width and weapon-family elbow bias), dedicated Ludus Step 6/7, architect/50-fighter courtyard, training-facility, sanctuary/Hall of Champions and relationship tests passed. Allegro build/self-test, renderer atlas export and all Allegro atlas checks passed.
- The same run passed native 1v1/3v3/5v5 and UI/Ludus captures and Windows/Linux desktop exports.
- Artifacts: pixel atlas `16211810471`; 1v1 `16211481955`; 3v3 `16211351946`; 5v5 `16211805520`; UI `16211765417`; Windows/Linux desktop `16211422030`; Ludus Step 6 `16211351922`; Step 7 `16211381953`; 50-fighter courtyard `16211247039`.
- Visual review: inspected the regenerated atlas at 12× nearest-neighbour for Murmillo, Norse raider, Retiarius, Sagittarius, Dimachaerus and Pugilist, comparing guard, wind-up, strike and follow-through. Pixel edges remained crisp; arm mass and elbow line now vary by physique and weapon family while keeping the weapon-hand anchor. This is atlas review, not a manual in-game playtest or final art approval.

### Remaining QA and next actions

1. Refine arm/shoulder layering and weapon-side contact under live arena overlap, including both facing directions and 1v1/3v3/5v5 formations.
2. Continue school-specific forearm guards, manica/greave overlaps and strike/recoil/fall continuity without changing weapon contact geometry.
3. Manually launch exported Windows/Linux builds and measure p95 frame time under 1v1/3v3/5v5 against 16.67 ms. Sustained 60 FPS remains unverified.


## P188 — Shield-side arm connected to inner grip (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; exact implementation head: `ff800a7395704ff681adab8eca413e80949cab88`. Godot 4.7.2 remains the sole production runtime; Allegro remains an auxiliary atlas validator. The root rules and editor-writer boundaries remain in force.

### Implementation

- `scripts/pixel_template_renderer.gd`: shield-bearing schools now draw a recessed shoulder-to-elbow segment behind the ribs and an elbow-to-grip forearm over the inner shield face. The new layer order prevents the torso and shield from hiding the complete support-arm articulation. Net, lasso and shieldless schools preserve the compact rear-arm fallback.
- Added `_shield_origin()`, `_shield_grip_point()` and `_draw_shield_support_hand()`. The grip resolves against the silhouette: scutum and hoplon/round anchors are inside the inner rim, and parmula uses its own inset. Shield placement and support wrist use the same origin; the weapon-side arm, weapon hand, haft/blade and contact point are unchanged.
- `data/sprites.json`: each of the 24 combat descriptors now has integer `supportElbowX/Y` offsets, with varied elbow bends. The original 24-frame order/indices and locomotion, retreat and impact tracks are unchanged.
- `tests/godot_native_test.gd`: checks exact scutum/parmula/hoplon grip anchors, requires a visibly different support-elbow bend with fixed shoulder/grip and verifies the weapon-side region does not move.
- `tests/native-side-profile-art.test.cjs`: checks shared shield-origin/grip calculations, the forearm's post-shield draw order, support-hand layer and 24 integer pose offsets.
- No combat resolution, damage, attributes, equipment stats, class availability, saves or frame indices changed.

### Commits and verification

- Main P188 renderer/data/native-test implementation: `59385bb5469095f88242f38f18636f2ecb545adc`.
- Contract alignment for the grip assignment: `4c3be4d68fa757f3e0ef29b3ce067652d12d0dab`.
- Forearm layered above the shield inner face: `b2bb6ea168223e44b55013fcc49553c95b592ecd`.
- Native elbow regression uses a clearly distinct bend: `e3cc57ba76252136cdd77ac0f13eda9f7cdb82dd`.
- Final Node layer-order contract: `ff800a7395704ff681adab8eca413e80949cab88`.
- Exact-final-code-head Godot Native CI run `48167703162` completed `success` on `ff800a7395704ff681adab8eca413e80949cab88`. Godot import/parse/boot; 170 Node pixel-art/editor contracts; native combat, renderer, save and progression tests; Ludus Step 6/7, architect/50-fighter courtyard, commissioned training stations, sanctuary/Hall of Champions and relationship suites passed. Allegro compiled, its self-test passed, the production atlas exported and all Allegro atlas checks passed.
- The same run captured native 1v1/3v3/5v5 arena and entry/villa/skill-tree/market/combat UI, Ludus Step 6/7 and the fully expanded 50-fighter courtyard; Windows and Linux desktop exports completed successfully.
- Artifacts: pixel atlas `16219109081`; 1v1 `16218804251`; 3v3 `16221865966`; 5v5 `16220259013`; UI review `16219039135`; Windows/Linux desktop builds `16221851038`; Ludus Step 6 `16221736028`; Step 7 `16222025690`; fully expanded 50-fighter courtyard `16222180462`.
- Visual QA: downloaded and inspected `gladiator-atlas-32x40.png` and an 8× nearest-neighbour crop sheet of guard, wind-up, strike, committed strike, follow-through and recovery for Murmillo, Thraex, Hoplomachus, Provocator and Spartan. The 32×40 pixel edges remain crisp; the forearm is now readable over the inner shield face and the support elbow offsets vary while the shield grip stays anchored. This is atlas review only, not a live in-game playtest or final art approval.
- Earlier P188 CI attempts exposed stale source-contract expectations and an obscured support forearm; those were corrected in the commits above. The final exact-head run is green; do not report earlier failed attempts as unresolved code failures.

### Remaining QA and next actions

1. Continue school-specific forearm protection/manica and shield-rim overlap so equipment reads by school without turning the 32×40 sprites into bulky silhouettes; inspect all shield classes and four physiques.
2. Inspect both facings and shield/weapon contact during actual arena overlap in 1v1/3v3/5v5 captures; atlas review alone is not a live playtest.
3. Manually launch the exported Windows/Linux builds and measure p95 frame time in 1v1/3v3/5v5 against 16.67 ms. Those checks remain open; sustained 60 FPS is not confirmed.


## P189 — School-specific forearm protection (in progress at 2026-12-08)

- Repository: franfische-spec/sands-gladiatus; branch: migration/godot-4-runtime; exact code HEAD before this tooling-policy checkpoint: 12f64ba5f4e3f4d1455e66e2c88c0723efd9d40d.
- scripts/pixel_template_renderer.gd: added _draw_profile_weapon_arm_guard() and _draw_profile_arm_guard_band(). Guard details are drawn along the distal weapon forearm as whole-pixel bands, preserving the wrist/grip endpoint; variants cover metal/lamellar plates, hide/leather, archer bracers, cloth wraps and cestus wraps.
- data/sprites.json: all 16 school kits now carry their own distinct armGuard style: segmented-bronze, scale-splint, leather-metal, linen-wrap, plate-vambrace, heavy-manica, dual-wrap, hide-bracer, cord-wrap, steel-manica, lamellar-bracer, iron-fur-wrap, archer-bracer, crossbow-bracer, cestus-wrap and bronze-vambrace.
- tests/godot_native_test.gd: native rendered-image coverage checks visible protection on Murmillo, Retiarius, Sagittarius, Pugilist and Spartan while preserving the weapon wrist coordinate.
- tests/native-side-profile-art.test.cjs: requires all 16 school styles to be unique and verifies that the forearm guard renderer is used.
- Commits: main P189 renderer/data/test change f367e98410217724edd96313aa37ff7afad4bb2f; strict GDScript Color annotation 7af128f9822a740a6d0d3fcb363302145fc372a3; compact cestus forearm and expanded native proof region 12f64ba5f4e3f4d1455e66e2c88c0723efd9d40d.
- Exact-HEAD Godot Native CI run 48169359794 is in progress on 12f64ba5f4e3f4d1455e66e2c88c0723efd9d40d. Import/parse, Node silhouette/material contracts and native boot passed; the job was building the Allegro atlas inspector when last checked. Do not mark P189 complete until this exact run and its required downstream steps finish. The earlier run on 7af128f failed the Pugilist forearm visibility assertion; the latest commit widens the guard's minimum segment allowance and the native comparison region to include compact wrists. Its result remains pending.
- Prior art checkpoint P188 is fully green on exact code head ff800a7395704ff681adab8eca413e80949cab88, CI 48167703162. P188 artifacts remain available as recorded above.

## Tooling audit — maximize every relevant connected capability (2026-12-08)

The owner asked to audit and use the available tools at maximum useful capacity. This is now a mandatory rule in AGENTS.md, docs/CONTINUITY_PROTOCOL.md, README.md and CI-enforced tests/editor-agent-integrations.test.cjs. Read the new section 8 of docs/EDITOR_AGENT_INTEGRATION.md before attempting any newly documented integration. Principle: maximize relevant capabilities, not call volume; load mandatory skills, verify scopes and never bypass owner consent/cost controls.

### Verified account and connector state

- GitHub authenticated access has admin-level repository permissions on franfische-spec/sands-gladiatus (admin/maintain/push/pull/triage). Remote branch and commit operations are available; this does not grant local desktop or local Godot shell access.
- Figma is connected with a Full team seat and Code Layers enabled. Use its design/code-layer tools and mandatory Figma skills when an explicit design output or UI review warrants them.
- Patch is connected with read and publish scopes. Its asset/job tools and cloud Blender APIs are available. Blender sessions are billed by the minute (small 50 credits/hour, medium 100, large 200; optional L40S GPU adds 200 credits/hour). No Blender session or render was started; obtain explicit approval of a concrete credit budget first. Patch browser-game publishing is not the Godot desktop release path.
- GameGene health check returned gamegene mcp ok. Use its source-backed records for mechanics precedents, game design lineages, creator intent, balancing and originality research.
- Prometheor settings: ChatGPT task access is allowed in ask mode and chat reading is on, but global orchestration is off and the live agent list is empty. An owner-confirmation request was created to switch orchestration on; the owner must confirm it in their account before any orchestration change takes effect. No agent is yet available for delegation. The owner must also connect OpenCode/another coding agent by saying Connect to Prometheor once in its fresh project chat.
- Superpowers and Context7 plugin suggestions were issued; both still require the owner's installation/connection action. Superpowers can contribute planning/TDD/debugging; Context7 can fetch current upstream technical documentation. Do not assume either is installed.
- Automations are available but no automation/alert was created in this audit.
- Ziva, GDAI MCP, OpenCode and Summer Engine require their documented owner-side local installation/authentication/connection before use from the local machine. Ziva remains the preferred live Godot editor writer; GDAI is an alternative, never a concurrent second writer. Summer remains read-only search.
- Current ChatGPT session can use GitHub and CI artifacts but cannot manually launch the owner's Windows/Linux desktop builds or run a local frame-time profiler. p95 profiling and live desktop playtest remain unverified.

### Owner actions still pending

1. Open the Prometheor confirmation link delivered in chat to turn global orchestration on; the repository does not contain that private confirmation URL.
2. In a fresh OpenCode/Claude Code/Codex project chat, say Connect to Prometheor once and then verify that the agent appears in the live Prometheor agent list.
3. Connect Superpowers and Context7 from the plugin suggestions if approved; only then use their capabilities.
4. Install/authenticate Ziva and OpenCode on the Windows development machine for live editor/playtest/local-build access. Keep GDAI disabled unless chosen as the sole active editor bridge.

### Next actions

1. Check the exact-head P189 CI 48169359794; fix any real failure and do not close P189 before the full pipeline is green.
2. Review the regenerated native atlas for all 16 school guard variants and four physiques; keep any accepted designs native 32×40 and nearest-neighbour.
3. Continue shield-rim/manica layering, then use Ziva for live game capture and OpenCode for desktop launch/p95 profiling once the owner-side tools are connected. Sustained 60 FPS remains unverified.


## P189 — School-specific forearm protection: verification closure (2026-12-08)

This section closes the P189 implementation status recorded above. The earlier pending CI state and failed experiments remain preserved as history.

### Final correction

- Final code commit: `639736b19ea188f92dd57f41a54089d9dba4ff60` — `fix: keep cestus forearm wraps clear of the fist`.
- The Pugilist's cestus fist is intentionally drawn over the wrist. Its school-specific linen wraps therefore use two whole-pixel bands closer to the elbow (25% along the articulated forearm), while every other guard family retains its own positions/band pattern. The fist, wrist, weapon geometry and combat contact anchor do not move.
- Updated the Node contract to require this Cestus-specific placement rather than relying only on a rendered pixel threshold.

### Exact verification

- Godot Native CI run `48172862446` completed `success` on the exact code HEAD `639736b19ea188f92dd57f41a54089d9dba4ff60`.
- Godot import/parse/boot passed; Node suite reported **172 tests, 172 passed, 0 failed**; the native combat/render/save/progression suite and dedicated Ludus Step 6/7, architect/50-fighter courtyard, commissioned training, sanctuary/Hall of Champions and relationship suites all passed.
- Allegro compiled and both its bitmap/alpha self-test and production-atlas validations passed. Godot exported the 32×40 production atlas plus physique, locomotion, silhouette and impact review atlases.
- CI produced native 1v1/3v3/5v5 arena captures; entry/villa/skill-tree/market/combat UI captures; Ludus Step 6 and 7 captures; maximum 50-fighter courtyard captures; and Windows/Linux desktop builds. Export completion does not prove manual desktop launch.
- Artifacts: production pixel atlas `16223626626`; 1v1 `16223711434`; 3v3 `16222837815`; 5v5 `16222907915`; UI review `16223831393`; Windows/Linux desktop builds `16223297501`; Ludus Step 6 `16223716432`; Step 7 `16223042796`; fully expanded 50-fighter courtyard `16223212663`.
- Visual QA: downloaded `gladiator-atlas-32x40.png`; inspected the complete 16-school row contact sheet at 8× nearest-neighbour and Murmillo, Retiarius, Sagittarius, Pugilist and Spartan at 24×. Pixel edges remain crisp; the guard families are readable as compact material/equipment details, and the Cestus wraps are visible on the distal forearm without hiding the fist. This is atlas-only review, not a live arena playtest or final art approval.

### Remaining

1. Continue improving guard/armour overlaps and anatomy at gameplay scale, checking both facings, all four physiques and live 1v1/3v3/5v5 contact. Current evidence is the exported atlas and deterministic CI captures, not manual input-driven playtest.
2. Manually launch the exported Windows/Linux builds and profile p95 frame time for 1v1/3v3/5v5 against 16.67 ms. These owner-machine checks remain pending; sustained 60 FPS is not confirmed.
3. Next visual pass: connect school-specific forearm protection and manica/greave details into shield-rim overlap, recoil and fall continuity without changing the fixed wrist/contact geometry.



## P190 — Retiarius support-side manica placement: verification closure (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; implementation commit: `8677b676d027fe5c3e080b33e84bbf1ec641168e`.
- `scripts/pixel_template_renderer.gd`: separated `heavy-manica` from `steel-manica`. Retiarius' three manica bands now sit at 25% along the support forearm, nearer the elbow and clear of the near weapon arm. Steel-manica retains its prior distal placement. The authored elbow, trident support grip, weapon wrist, weapon geometry and contact anchors are unchanged.
- `tests/native-side-profile-art.test.cjs`: added a source contract requiring the Retiarius heavy-manica elbow-side placement; retained the Pugilist cestus-wrap placement contract.
- No combat resolution, damage, stats, save schema, equipment rules or animation frame indices changed.
- Exact-head Godot Native CI run [48176877835](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48176877835) completed `success` on `8677b676d027fe5c3e080b33e84bbf1ec641168e`. Godot import/parse/boot, native combat/render/save/progression and dedicated Ludus suites passed; Node reported **173 tests, 173 passed, 0 failed**. Allegro compiled, the bitmap/alpha self-test and production-atlas validations passed, and the Godot production atlas exported.
- CI also captured the Ludus Step 6/7 and 50-fighter expansion, entry/villa/skill-tree/market/combat UI, and 1v1/3v3/5v5 arenas. Windows and Linux desktop exports completed and were uploaded. Artifact IDs: atlas `16224367968`; UI `16224842072`; 1v1 `16224567533`; 3v3 `16224462786`; 5v5 `16224333008`; Ludus Step 6 `16224882080`; Step 7 `16224153241`; 50-fighter Ludus `16224212998`; Windows/Linux builds `16224053234`.
- Visual inspection of the actual CI images covered the entry/Ludus, skill tree, market, arena fight, 1v1 combat and pixel atlas. The revised Retiarius support-manica pixels are present in the regenerated atlas and stay within the native crisp pixel grid. This is screenshot/atlas review, not manual input-driven gameplay or local desktop launch. The overall UI and combat composition still need substantial work to reach the Domina-inspired target; fighter scale/readability and the panel-heavy management screens remain major visual priorities.
- Open verification: manually launch Windows/Linux builds on the owner's machine and profile p95 frame time in 1v1/3v3/5v5 against 16.67 ms. Sustained 60 FPS is **not** confirmed.
- Prometheor: the owner's explicit `Connect to Prometheor.` completed the ChatGPT app setup. The current session is a normal chat, not an always-on worker. Live settings show ChatGPT task access in ask mode, chat reading on, global orchestration off, and no other connected agents. No global setting or permission was changed. OpenCode still requires its own owner-side OAuth and one-time `Connect to Prometheor.` in a fresh project chat; Ziva/GDAI/Summer local/editor setup remains unverified. Do not delegate until a suitable agent appears in the live list and orchestration is enabled by the owner.
- Next actions: (1) refine the overall Domina-inspired screen composition and fighter proportions/readability using native-size screenshots; (2) continue shield/manica/greave overlap checks for both facings and all four physiques; (3) complete owner-machine desktop launch and p95 profiling when local editor access is available.


## P191 — Roster portrait diagnosis and TDD setup (2026-12-08)

- Exact base: \`759729e616d32979f85fc96d564cb56fe7778acc\` on \`migration/godot-4-runtime\`.
- Read and enforced the repository bootstrap rules, newest handoff, ART-SPEC.md §5, CI contracts and current tool limits.
- ART-SPEC discrepancy confirmed: the roster currently uses FighterSpriteView on the 32×40 combat renderer, enlarged to 4× inside a 144×164 frame. ART-SPEC requires independent 64×64 authored busts and a connected solid silhouette.
- Added an approved-by-owner-continuation design/implementation plan for an independent native 64×64 PixelTemplateRenderer portrait API plus a dedicated nearest-neighbour TextureRect, used only in the roster. No combat frames, atlas indices, save fields or combat rules will change.
- TDD setup: added ten Node contracts in \`tests/native-roster-portrait-art.test.cjs\`, updated the roster presentation contract to require authored 64×64 portraits, and wired the new contract into Godot Native CI. These are expected-red tests until Tasks 2–3 are implemented; they have not been claimed as passing.
- Historical Node failure audit to complete against the exact failed-run logs; current exact-head Godot Native CI at base run \`48177832606\` passed on \`759729e616d32979f85fc96d564cb56fe7778acc\`. The saved old \`test-results.txt\` reports 322/322 passing and does not contain ten failures.
- No local Godot CLI or repository clone is available in this host; implementation and verification will use committed sources and GitHub CI. Actual roster capture must be inspected after CI exports it.
- Next: implement connected bust rendering, dedicated view and capture assertions; then run exact-head CI and append the final numbered closure with ten historical failure explanations and current-state evidence.


### P191 test harness correction — 2026-12-08

- CI run `48181567157` intentionally reached the RED Node contract but the two new test modules aborted during module initialization because they unconditionally read the not-yet-created `scripts/fighter_portrait_view.gd` file (`ENOENT`). That tested filesystem setup, not the missing portrait behavior.
- Corrected both test modules to treat the absent production view as an empty source string, so their actual assertions fail with a clear missing-view contract. This is a test-only correction; no production renderer was added in this commit.
- Exact expected-red rerun will verify a normal assertion failure before implementing the view and renderer.


### P192 CI contract alignment — 2026-12-08

- Exact-head CI run `48182480332` parsed/imported Godot successfully, then exposed three stale Node source assertions introduced by the portrait TDD contract: expression tests looked inside the call-site wrapper rather than the expression renderer; view tests used the pre-normalized argument names `fighter/expression` rather than `fighter_data/portrait_expression`; and `native-ui-scroll-layout.test.cjs` still required the removed 32×40 combat-sprite configure call.
- Updated these assertions to follow the actual implementation boundaries while retaining 64×64 output, nearest-neighbour rendering, dedicated TextureRect use, and native roster capture checks. No production behavior changed in this correction.

## P193 — Roster/gladiator visual work paused by owner (2026-12-08)

- Owner decision: pause all work to improve gladiator models, sprites, silhouettes and portraits because the visual task is being delegated to another AI. Do not continue, revise or compete with that work until the owner explicitly reopens it.
- The diagnosis remains useful context: ART-SPEC §5 calls for an independently authored 64×64 connected bust portrait; the previous roster used the 32×40 combat sprite enlarged inside a 144×164 frame. This was only a diagnostic observation, not owner approval of a new portrait design.
- Correction to P191 wording: the owner had asked to continue the project, but had NOT explicitly approved the proposed portrait design. Treat the design and implementation plan as an abandoned proposal, not as an approved specification.
- The temporary experiment commits were 2cf770dc6903f0576b8f9b910d9bf22bdb23988e, 482df34a83f48cc91aebea8dabc4d5c5650c246f, 15704ac394cc209a3861a329ce557d88a4de098f and b616e5050a8206a02c7212e440dfcaa30b530e99. They are retained in Git history for audit, but the working tree has been restored to the exact pre-experiment game source at 759729e616d32979f85fc96d564cb56fe7778acc. The temporary portrait renderer/view, Node contracts and design/plan files are removed from the active tree; no partial portrait work remains in production.
- CI on the temporary experiment commit b616e5050a8206a02c7212e440dfcaa30b530e99 was still running when the pause was requested; its result does not verify an accepted product change. The restored-source checkpoint has its own CI run and must be checked before declaring the branch green.
- Resume other Blood & Laurel work from the latest handoff and ROADMAP, avoiding the delegated gladiator-art area. Do not ask the owner to repeat the pause instruction.


## P194 — Native solo-ranged port scope (2026-12-08)

- Restored-source CI run 48182878408 passed on checkpoint 00cf947d0b247bef9f726c24d5180042fd58cfbe: Godot import/boot, native suites, dedicated Ludus/progression/relationship tests, Allegro/atlas validation, screenshot captures and Windows/Linux exports all completed successfully. Artifacts are listed under run 48182878408; no temporary portrait changes remain in the source tree.
- Investigated Issue #13 and its unmerged draft PR #18. That PR targets the old JavaScript runtime; it must not be merged into the Godot-only production branch. The native continuous simulator already contains basic bow/crossbow range bands, ammunition, crossbow reload and weather drift, but it does not port the solo-specific offhand sidearm command/fallback or explicit ranged/reload orders. Native team combat must remain unchanged.
- Current task: port the missing solo-only sidearm state and manual orders into CombatSimulator.gd, surface them through the existing Arena Command, and add deterministic native coverage. Preserve primary bow/crossbow ammunition when using a sidearm; when projectiles run out, switch to an equipped compatible offhand sidearm or an unarmed close fallback rather than treating a bow/crossbow as a melee weapon. No fighter art/sprite/animation changes are in scope.
- The initial TDD contract is being added in tests/native-ranged-sidearm.test.cjs and the Godot Native CI Node list. It is expected to fail until the native implementation and direct Godot tests are added.
- Next: complete active-weapon state and validation in combat_simulator.gd; pass compatible offhand item metadata from main.gd; add Arena Command options/HUD readout; add direct native tests for manual/automatic fallback, reload order and team isolation; run exact-head CI and update Issue #13 without merging old-runtime PR #18.


## P195 — Native solo ranged sidearm controls and HUD (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; implementation head before this documentation checkpoint: `7da7055e1bda711c95eba406d0df38486e69b528`.
- User-directed scope respected: no gladiator model, sprite, silhouette, portrait, animation or other character-art changes were made. The previously delegated visual work remains paused and P193 still governs it.
- Changed gameplay sources:
  - `scripts/combat_simulator.gd`: separate primary and active weapon state; solo-only sidearm/ranged/reload order validation; compatible sidearm transition; automatic transition on depleted ammunition; unarmed fallback; manual crossbow reload; active-weapon damage/event metadata. Team battles and FFA do not enter the sidearm path.
  - `scripts/main.gd`: pass compatible offhand sidearm data into the actor; add Arena Command options for DRAW SIDEARM, RANGED MODE and RELOAD CROSSBOW; disable invalid options by combat format, weapon and loaded/ammo state; show live target distance/range band, active weapon and ammunition in the HUD.
  - `tests/godot_native_test.gd`: direct runtime checks for sidearm command, ammunition preservation, exhausted-ammo sidearm/unarmed fallback, rejection for melee fighters, manual crossbow reload completion and team isolation.
  - `tests/native-ranged-sidearm.test.cjs` and `tests/native-impact-emphasis.test.cjs`: source/CI contracts for sidearm availability, range/HUD readout, valid commands and active-weapon impact metadata.
  - `ROADMAP.md` and `CHANGELOG.md`: record the partial native port and remaining scope.
- Relevant commits, in order: `af8cfe5a38893ed3fa51e430502ac338df1ca5ec` (TDD contract); `8c2007bc2619b7d340f2e42e9ca0951d87e76488` (initial sidearm port); `12df23a65a456ebbaf017d41cab0e145f9ece0b0` (type/static test corrections); `082f2ee901490d3fcabb9272c6025828d4c76d42` (active weapon payload); `b5826b43a5983f4b6b6cdc5a86ea3f792971164a` (impact metadata); `e8ac514325c4fbadc195f8b4a74055bb6807ea73` (range HUD and invalid-order gating); `755d48ca4f3cdd9b3699f9540e3ee139fd914eba` (test contract alignment); `e2a2485bd2f78326505658d337e3e72c42d6b90d` (GDScript indentation fix); `39c31fedb7a031b1f08a67c8dc8ac9901187b0bd` (active weapon metadata test correction); `7da7055e1bda711c95eba406d0df38486e69b528` (manual reload and melee eligibility runtime tests).
- Verification: exact-head GitHub Actions run **48185242575** completed with conclusion **success** on `7da7055e1bda711c95eba406d0df38486e69b528`. Godot import/parse and boot passed; all Node contracts passed; native combat/save/renderer suite passed, including new sidearm/manual reload tests; dedicated Ludus/training/architect/sanctuary/relationship tests passed; Allegro self-tests and atlas validation passed; native 1v1/3v3/5v5, Ludus and UI screenshot captures passed; Windows/Linux desktop exports and artifact upload passed.
- CI artifacts: desktop builds `16227573685`; native UI review `16227598734`; 1v1 arena `16227049149`; 3v3 arena `16226964286`; 5v5 arena `16226754454`; Godot pixel atlas `16227803490`. The run uploaded these artifacts successfully. This is build/capture evidence, not a hands-on desktop playtest.
- Issue #13 remains **open/partially addressed**. Do not merge legacy PR #18: it targets the retired JavaScript runtime. Remaining work is to port the school-specific ranged signature techniques and between-opponent ammunition resupply into the Godot single-fighter campaign flow. Issue #19 remains a separate weather-sensitive Sagittarius balance investigation; do not adjust weapon damage/ammo constants until its baseline is isolated.
- Remaining verification: manually play the Arena Command controls in exported Windows/Linux builds when a local desktop runner is available. Bespoke reload animation/art review is still paused under P193 because the owner delegated gladiator visual improvements to another AI.
- Next 1–3 actions: (1) inspect the Godot campaign/bout sequencing and port safe between-opponent ammo recovery with save/compatibility tests; (2) port Sagittarius/Ballistarius signature shots with deterministic continuous-combat tests, without tuning baseline damage; (3) preserve the owner's visual delegation boundary and request no art changes.


## P196 — Native ranged signature-shot port (TDD setup, 2026-12-08)

- Follow-up investigation: current Godot production arena offers one bout per `BEGIN BOUT`; it has no persisted multi-opponent event-card state or between-bout transition. The legacy PR #18's `next-bout` recovery code therefore has no equivalent native flow to attach to. Do not silently refill ammo at every new bout or add a speculative persistent ammo field; implement resupply only with a future explicit chained-card feature and save lifecycle.
- Legacy PR #18 does define native class signatures: Sagittarius with a bow uses **Piercing Volley**, Ballistarius with a crossbow uses **Crushing Bolt**. This follow-up is limited to one solo-duel signature action per bout, native Arena Command validation/readout and deterministic tests. Team battles/FFA remain unchanged.
- Balance safety: keep the existing bow/crossbow base damage formulas, six-arrow/four-bolt capacities and ammo consumption unchanged. Distinguish the two techniques through tactical effects only (shot accuracy for Piercing Volley; balance pressure for Crushing Bolt), then test the one-use/one-projectile rule. Do not tune baseline damage or drift while Issue #19's weather-sensitive Sagittarius cause remains unresolved.
- TDD setup commit adds `tests/native-ranged-signatures.test.cjs` to the Godot Native CI Node contract list. This is expected to fail until the Godot simulator/UI/native test implementation is added.
- Next: add signature identity/eligibility to the combat actor; validate a solo `signature` order; consume one normal projectile; add the distinct precision/balance effects without changing base damage; surface the command and readiness/used state; add native tests for both schools, one-use, ammo preservation and team isolation; run exact-head CI.


## P197 — Native ranged signatures verified and checkpointed (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; implementation source head: `6ea2f34ccc224de5b8078497ebeb00817ab9bacc`.
- Owner boundary respected: no gladiator model, sprite, silhouette, portrait, animation or other character-art changes were made. The P193 delegation pause remains active.
- Production changes:
  - `scripts/combat_simulator.gd`: assigns the native signature by exact class/weapon pairing; adds one-use-per-bout signature readiness; validates a solo-only signature order; consumes one ordinary projectile; adds Piercing Volley precision (+0.10 hit probability) or Crushing Bolt balance pressure (+14); returns the fighter to ranged mode; emits signature technique metadata in combat events. Existing base damage formulas and ordinary ammo capacities remain unchanged.
  - `scripts/main.gd`: adds SIGNATURE SHOT to Arena Command, gates it by solo format, native class signature, ammo, crossbow loaded state and used state; the live HUD shows signature name and READY/USED state.
  - `tests/godot_native_test.gd`: direct runtime coverage for Sagittarius Piercing Volley, Ballistarius Crushing Bolt, one-projectile consumption, one-use limit, event metadata, base weapon damage preservation and rejection of signature orders in team combat.
  - `tests/native-ranged-signatures.test.cjs` and `.github/workflows/godot-native.yml`: static/CI contracts for pairing, UI gating, one-use state and unchanged base damage/ammo constants.
  - `ROADMAP.md` and `CHANGELOG.md`: record P196, its verification and remaining work.
- Commits:
  - `65cb08f1db86a58ec4cab9a4a81e0313434b1221` — TDD contract and expected-red CI gate.
  - `5e6a46c633ae8e4178cf6efe492751c9ea518322` — native signature implementation and first native regression coverage.
  - `6ea2f34ccc224de5b8078497ebeb00817ab9bacc` — exact assertion wording correction and explicit team-signature rejection test.
- Verification: exact-head GitHub Actions run **48186640996** completed with conclusion **success** on `6ea2f34ccc224de5b8078497ebeb00817ab9bacc`. Godot 4.7.2 import/parse and boot passed; all Node contracts passed; native save/combat/pixel renderer tests passed, including the signature tests; dedicated Ludus/training/architect/sanctuary/relationship tests passed; Allegro self-tests, atlas export and validation passed; native entry/villa/skill tree/market/combat, Ludus, 1v1, 3v3 and 5v5 captures passed; Windows/Linux desktop exports and artifact uploads passed.
- Artifacts from run 48186640996:
  - desktop builds: `16229742294`
  - native UI review: `16229931816`
  - Godot pixel atlas: `16229737339`
  - native 1v1 arena: `16229038563`
  - native 3v3 arena: `16228828703`
  - native 5v5 arena: `16229732349`
  - Ludus architect expansion with 50 fighters: `16228983624`
  - Ludus Step 7 interface: `16228653798`
  - Ludus Step 6 yard: `16228623802`
- This is CI/build/capture evidence, not a hands-on desktop playtest. The Arena Command controls have not been manually exercised in a locally launched Windows/Linux build.
- Issue #13 remains **open/partially addressed**. Legacy PR #18 targets the retired JavaScript runtime and must not be merged. The remaining between-opponent ammo recovery depends on a real chained multi-bout arena card and save lifecycle, neither of which exists in the current Godot arena (which launches one bout per BEGIN BOUT). Do not silently refill a new duel or add speculative persistent ammo state. Issue #19 remains a separate weather-sensitive Sagittarius balance investigation; no baseline damage/ammo values were retuned here.
- Next actions:
  1. When designing the chained arena card feature, add an explicit between-bout transition and save-safe equipment/ammo lifecycle before implementing recovery.
  2. Perform a hands-on desktop Arena Command playtest when a local Windows/Linux runner is available.
  3. Preserve the P193 pause on gladiator visual work until the owner explicitly reopens it.

## P198 — Godot-native chained arena-card design checkpoint (2026-12-08)

- Repository: `franfische-spec/sands-gladiatus`; active branch: `migration/godot-4-runtime`.
- Mandatory bootstrap completed against the live branch: fetched HEAD, read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and P197; audited the relevant tool/skill inventory and live integration permissions. The Godot-only runtime, Domina-first originality rules, low-interruption communication, mandatory checkpointing and least-privilege tool boundaries remain consistent. No rule repair was needed.
- Live starting HEAD: `ab4d77e1a92a5925102ce75ac4ca8d210564e6c2` (documentation checkpoint after P197). P197 implementation SHA `6ea2f34ccc224de5b8078497ebeb00817ab9bacc` passed exact-head Godot Native CI run `48186640996` (173 Node contracts and all native, Allegro/atlas, capture and Windows/Linux export steps passed).
- Confirmed current native Arena behavior in `scripts/main.gd`, `scripts/combat_simulator.gd` and `scripts/campaign_store.gd`: one bout per `BEGIN BOUT`; no native persistent active-card state, intermission or next-opponent lifecycle. The earlier weekly multi-bout description was imported design/legacy baseline, not proof of a completed Godot port.
- Added `docs/ARENA-CHAINED-CARDS-DESIGN.md`: proposed first playable three-bout gauntlet, explicit state machine, versioned card save record, deterministic opponent snapshots, exactly-once settlement, live-bout resume requirements, player-directed recovery, ranged-ammunition/rearm ledger, rewards and staged regression plan. Identified native persistent injury/death settlement as a prerequisite. Production implementation/save-schema changes are explicitly gated on owner approval of the card and recovery/economy rules.
- Clarified `docs/ARENA-COMBAT-FORMATS.md` and `ROADMAP.md` so imported multi-bout descriptions are not mistaken for current native functionality; added the native chained-card port as outstanding work.
- Updated `CHANGELOG.md`. Documentation commits: `ee38e93822060eda3616406ecdf17668a7e3dad0` (design), `f96a158e0b79fd5afbf21c0fb9628956868c5ecb` (arena status), `845b4ccd36403be45b9dc593d56c5b07a13341ac` (roadmap), `7ca86db0c8f360d5c1a800925eafc9f9f9b066e2` (changelog).
- No production code, combat rules, balance, save schema, UI or art changed. P193 remains authoritative: do not modify gladiator models, sprites, silhouettes, portraits or animations while that work is delegated.
- Test/CI status: no tests were run for this documentation-only proposal. The latest code CI remains run `48186640996`, success on P197's code SHA. The latest historical 10-test portrait experiment was removed under P193; the saved `test-results.txt` reported 322/322 passing, and no active set of ten failing Node tests exists in the restored production tree. Do not reopen that delegated portrait work to chase those abandoned expected-red contracts.
- Prometheor live check: no connected agents; global orchestration is off. Do not delegate or claim an agent is connected. Owner-side OpenCode/Ziva/GDAI/Summer setup remains unverified. No local Godot shell or desktop profiler is available in this chat.
- Next actions: (1) obtain owner approval of the first chained-card rules and recovery/economy choices before production implementation; (2) once approved, first implement/test native persistent injury/death/result consequences and the versioned active-card save contract; (3) then build the deterministic card state machine, settlement and intermission/rearm flow with full Godot Native CI. Keep all delegated gladiator visual work paused.

## P199 — Native arena death persistence (2026-12-08)

- Starting source head: `b96c9f15423e5d63b421c97c3e3df3acbebf7b66`; P198 documentation CI run `48188969745` completed successfully across all 34 steps, including Godot parse/boot, Node contracts, native suites, Allegro/atlas validation, captures and Windows/Linux exports.
- Identified a native migration gap: `_apply_bout_result()` persisted HP and combat learning, but `CampaignStore.apply_fighter_combat_progress()` did not convert a zero-HP combatant into the campaign's permanent `fallen` state. This meant the native career, memorial and relationship systems could miss an arena death even though the fighter was no longer deployable.
- Implemented in `scripts/campaign_store.gd`: zero HP triggers a one-time fallen transition, career-history record, -18 house morale and -5 renown, event-log entry, and reciprocal `partner_death` events for all recorded bonds. Repeated application leaves all consequences unchanged.
- Added direct native regression cases in `tests/godot_native_test.gd` for death marking, career history, morale/renown, reciprocal partner history, duplicate result application and save/load persistence.
- Code commits: `e2d5ca27bea983eb889b6a15f8e896f7a474c45` (implementation), `b74d3ad16bcd0f723489300a92358f18e861476b` (tests). Documentation commits: `ff033ec0c70e77023642a04b5012b1bb690c363c` (CI result in handoff), `c2f9e02920efc9aa51c2bbf7d9bd52e5984c7acd` (changelog).
- Exact-head Godot Native CI run `48190514492` for `b74d3ad16bcd0f723489300a92358f18e861476b` completed with **success** (all 34 steps; diagnostics upload was intentionally skipped). Godot 4.7.2 import/parse and boot, all Node contracts, native data/save/combat/pixel-renderer tests (including the new death regressions), dedicated Ludus Step 6/7, architect/50-fighter, training, sanctuary/champion-hall and relationship/morale/arena-cooperation tests passed. Allegro inspector build/self-tests, atlas export/validation, 1v1/3v3/5v5 and Ludus/UI captures, Windows/Linux desktop exports and artifact uploads all passed.
- No injury-balance tuning, active-card save schema, card UI, or art changes were made. P193's owner-delegated gladiator visual pause remains active.
- Artifacts from successful run `48190514492` (all 34 steps passed): desktop builds `16231743792`, native UI review `16231648796`, pixel atlas `16231112504`, 1v1 `16231379132`, 3v3 `16231284089`, 5v5 `16231758706`, Ludus architect expansion `16231107580`, Step 7 `16230922853`, Step 6 `16231553812`. Next: audit and plan the missing nonfatal acute-injury lifecycle in Godot (injury creation, stat penalties, recovery, treatment, scar and save compatibility) before implementing it; use the existing legacy rules as the behavior reference and add deterministic native tests. The native chained-card feature remains gated on owner approval of its recovery/economy rules. Manual Windows/Linux playtesting remains unavailable in this session. This P199 sequence supersedes P198's now-completed persistent death/result-consequence prerequisite.


## P200 — Native acute-injury lifecycle port (2026-12-09)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`. Source SHA verified by exact-head CI: `8b773135c1ec8a7838d9101052d632dfa862b58b`. Documentation checkpoint before this update: `5789c4af341d2fd541fc4b330063bf7fd79c36e6`.
- Mandatory bootstrap: re-fetched the live branch, read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and the newest P199 handoff, audited applicable rules/tool access, and confirmed no rule repair was needed. GitHub writes and Actions are available; no local Godot/editor/desktop runner is available.
- Ported the five legacy wound families and original data/behavior into `scripts/campaign_store.gd`: damage thresholds 3/5/8; deterministic per-hit type/scar rolls; severity-scaled recovery; repeated-trauma merge with six-day cap; matching specialist treatment and original Medicus cost/HP/loyalty effects; daily recovery; untreated severe-trauma scar chance/type; three-scar cap; chronic scar rehabilitation and career/injury history. Existing salves now shorten acute recovery. Native save normalization supplies safe defaults for old saves without injury/scar metadata.
- `scripts/combat_simulator.gd` records nonfatal qualifying hit candidates on the actor; `scripts/main.gd` applies temporary/chronic stat penalties in combat and displays wound type/severity/recovery/affected attribute plus Medicus treatment and scar-rehabilitation actions in the roster. Costs are displayed and unaffordable actions are disabled. Treatment actions are blocked during active bouts.
- Added `tests/acute_injury_native_test.gd` for injury creation, repeated trauma, treatment, recovery, scar creation, rehabilitation, legacy timer preservation, legacy save normalization and save/load. Added `tests/native-acute-injury-port.test.cjs` and registered both suites in `.github/workflows/godot-native.yml`.
- Implementation commits: `750724d5e19e7b69615a716ffa3991f6d0dbe13e` (initial native port and test wiring); `0e52913185517bc32f3a860b5a2ba7f8b184124c` (scar fixture correction); `81a09b514521c1569781eb7bab38c2e4bb390f92` (GDScript max-argument fix); `8c2b5ee241f4b12356ac80609d597fa0f4102c91` (safe Medicus feedback); `03d095cb4a5bac05baf652465348bab2376fbdeb` (preserve longer legacy recovery timers); `ce06ecb67c5d8bc0c74a119ec9e124ada5bcfe83` (legacy timer regression); `d8c85e75429bf339089e9e4d6263151f58955cba` (block Medicus actions during active bouts); `1af852a4764c0ac5891f33ed3b57bbd70873c44f` (timer/UI Node contracts); `9ce0d5577b2c91a7a16e7b54e93055f3f1d7212e` (wound details in roster); `f935f0afc79d9b4c8244f2034ef229fd8ca0481b` (display exact Medicus costs and disable unaffordable actions); `8b773135c1ec8a7838d9101052d632dfa862b58b` (verify fee formulas and UI gating).
- Exact-head verification: Godot Native CI run `48194254851` on source SHA `8b773135c1ec8a7838d9101052d632dfa862b58b` completed successfully: 35/35 executed steps passed; optional diagnostics upload was skipped because there were no failures. Verified Godot 4.7.2 import/parse/boot, Node contracts, native data/save/combat tests, the acute-injury/treatment/scar/legacy-timer/save-compatibility suite, Ludus/training/architect/sanctuary/relationship suites, Allegro self-tests, Godot atlas export + Allegro validation, native 1v1/3v3/5v5 and UI/Ludus captures, and Windows/Linux desktop exports.
- Exact-head artifacts: desktop builds `16232771472`; native UI review `16233016163`; 1v1 `16233870600`; 3v3 `16234085179`; 5v5 `16232911272`; pixel atlas `16232871275`; Ludus Step 6 `16233480827`; Step 7 `16232926209`; architect expansion `16232591844`.
- P200 is complete. The chained multi-bout card and its recovery/economy/save rules remain gated on owner approval; do not invent between-opponent recovery. Manual Windows/Linux playtesting and p95 60 FPS profiling remain unavailable. No gladiator visual work was resumed; P193's delegated visual pause remains authoritative.
- Next: P201 — re-audit open [Issue #4](https://github.com/franfische-spec/sands-gladiatus/issues/4) against the current Godot 4 combat runtime. Separate legacy-only assumptions from native behavior, reproduce any still-relevant balance problems with deterministic simulations, and update the issue/roadmap with evidence; do not close it or retune combat without a measured native finding. Keep P193's gladiator-art pause and the chained-card approval gate intact.

## P201 — Reconcile legacy combat-balance issues with Godot 4 (2026-12-09)

- Audited open issues #4, #13 and #14 against `scripts/combat_simulator.gd`, `scripts/main.gd`, `scripts/game_database.gd`, the P195/P196 changelog entries and the exact-head P200 CI evidence.
- Finding for #13: the reported legacy single-fighter `fight()` gap is no longer representative of Godot. Native solo duels route through the same continuous CombatSimulator as team combat. The current runtime has range-band positioning, finite bow/crossbow ammunition, crossbow load/reload cadence, weather ranged drift, solo sidearm and unarmed fallback, manual Arena Command orders, HUD range/ammo readouts, and Sagittarius/Ballistarius signature shots. P195/P196 plus `tests/native-ranged-sidearm.test.cjs`, `tests/native-ranged-signatures.test.cjs` and `tests/godot_native_test.gd` cover the port. Keep #13 open only for its explicit manual desktop solo-arena playtest gate; do not retune weapon damage from the old P8 win-rate figures.
- Finding for #14: Beast Hunt and its staged beast-damage resolver are absent from the Godot runtime. The `floor(defense * 0.65)` breakpoint exists in legacy `game-core.js`, so the old Murmillo 14.45% Beast Hunt clear rate is not a current native balance defect. Keep #14 open as a migration dependency; do not change native defense or invent a replacement mitigation formula before Beast Hunt is ported.
- Issue #4 remains open as the umbrella. Updated GitHub issues #4, #13 and #14 with the migration findings; updated `ROADMAP.md` and `CHANGELOG.md`. No combat stats, weapon damage, Beast Hunt formula or gladiator art were changed.
- P200 verification remains the exact-source run [48194254851](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48194254851): source SHA `8b773135c1ec8a7838d9101052d632dfa862b58b`, 35/35 executed steps successful, including ranged and injury tests, Allegro/atlas validation, captures and Windows/Linux exports.
- Next: P202 — write the native Beast Hunt migration contract from the legacy event data, stages, beast profiles, rewards and recovery rules. Identify which combat primitives can be ported independently. The three-stage event's 15% between-stage recovery overlaps the owner-approval gate for chained-card recovery/economy: do not implement that lifecycle or tune #14 until that gate is satisfied. Keep #13's manual solo review open and preserve P193's delegated gladiator-art pause.


## P202 — Beast Hunt Godot migration contract (2026-12-09)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`. Starting HEAD: `f554f87652f04b5b40a096458528a8e93b61bbde`.
- Mandatory bootstrap completed: re-fetched live branch HEAD; read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and the newest handoff; audited project direction, low-interruption rule, continuity/checkpoint requirements, CI, tool permissions and owner gates. Rules were present and consistent; no bootstrap rule edits required. GitHub read/write/Actions access was verified through repository inspection and checkpoint operations. Prometheor registration for the Argos ChatGPT worker was created, but live state reports orchestration disabled and zero agents; a normal ChatGPT chat has no background wake capability. Do not claim delegation or autonomous availability.
- Read-only legacy audit covered `game-core.js`, `game-world.js`, `game.js`, `scripts/combat-balance.cjs`, `docs/COMBAT_BALANCE_AUDIT.md`, current `scripts/game_database.gd`, `scripts/combat_simulator.gd`, `scripts/main.gd`, `data/catalog.json` and `docs/ARENA-CHAINED-CARDS-DESIGN.md`.
- Added `docs/BEAST-HUNT-GODOT-MIGRATION.md`: records the 160-renown unlock, Wolf/Lion/Old Lion ordered profiles and baseline stats, region/weather scaling, legacy 0.65 defence-floor / guard / evasion / weather rules, Bestiarius class/skill/technique bonuses, reward and purse formulas, and a discrepancy between legacy single-fighter/team recovery and P8 harness healing. It separates reusable beast combat primitives from the owner-approved chained-stage lifecycle.
- Added `tests/native-beast-hunt-migration-contract.test.cjs` and registered it in `.github/workflows/godot-native.yml`. It asserts legacy data/formulas and asserts native Beast Hunt is still absent, preventing a false migration-complete claim. No gameplay, save schema, recovery or balance tuning, arena UI or art changed.
- Owner approval gate remains: do not implement the active three-stage card, stage transition, 15% + Medicus recovery, +4 HP step, field-rest/treatment/salve choices, ammunition/re-arm ledger or reward timing until the owner approves recovery/economy choices. P193's gladiator-art pause remains unchanged.
- Tests were not run locally because this session has GitHub repository/Actions access but no local checkout/Godot runner.
- Exact-head verification: [Godot Native CI run 48206396329](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48206396329) passed on `d8bea07b98fe9115e13826549fa9913427071d69`. All configured steps passed: import/parse/boot, all Node contracts, native save/combat/injury tests, Ludus/architect/training/sanctuary/relationship tests, Allegro self-tests, atlas export/validation, 1v1/3v3/5v5 captures, entry/villa/skill-tree/market/combat and Ludus screenshots, and Windows/Linux exports.
- Exact-head artifacts: desktop builds `16237753081`; native UI review `16237788033`; Ludus architect expansion `16237822952`; pixel atlas `16238922751`; 3v3 `16239117463`; 5v5 `16239382274`; Step 7 `16239432180`; 1v1 `16239601863`; Step 6 `16239681638`.
- P202 complete. P193 character-art pause and chained-card recovery/economy owner-approval gate remain in force.
- Next: P203 isolated beast actor/rules; no live stage controller; re-evaluate #14 only after the faithful native primitive exists and use measured native results before tuning.



## P203 — Native beast combat identity and deterministic rule primitives (2026-12-09)

- Branch: `migration/godot-4-runtime`; starting HEAD: `d8bea07b98fe9115e13826549fa9913427071d69`. P202 exact-head CI run `48206396329` passed before this work; the P202 artifact IDs are recorded above.
- Bootstrap re-run: branch/HEAD, root instructions, continuity protocol, newest handoff and tool/permission inventory were rechecked. Rules remained consistent. Prometheor Argos (ChatGPT) identity and short capability profile are registered. Live settings still show orchestration off and Argos task access off; both require owner confirmation before delegation can work. `list_agents` shows no connected coding workers.
- Added `data/beasts.json` as a versioned, data-only catalogue for the exact Syrian Wolf, Numidian Lion and Old Lion legacy profiles plus reference-only mode metadata. Added `scripts/beast_combat_rules.gd` with classless beast normalization, regional HP/strength scaling while preserving defence, exact legacy 0.65 armour-bypass/guard/endurance damage, weather-slip reduction, dedicated beast weather rows, Bestiarius passive/Beast Lore target bonuses and Beast-Slayer Lunge mastery bonus.
- `scripts/game_database.gd` loads/validates beast profiles; `scripts/campaign_store.gd` selects the dedicated beast weather row rather than human global/heavy/light rows; `scripts/main.gd` prepares the Bestiarius passive from school data; `scripts/combat_simulator.gd` wires target-specific anti-beast bonuses and rejects beasts in generic gladiator/FFA constructors until a dedicated creature movement/attack controller exists.
- Added `tests/beast_combat_rules_native_test.gd` and `tests/native-beast-combat-rules.test.cjs`, registered in `.github/workflows/godot-native.yml`. Updated the P202 migration-contract test/document to reflect that reusable primitives exist while the actual Beast Hunt event remains absent.
- No Beast Hunt event selector, stage transitions, reward settlement, save lifecycle, inter-stage recovery, Medicus/salve choices, ammunition re-arm, damage tuning, arena UI or art changed. The chained-card recovery/economy owner-approval gate and P193 character-art pause remain in force.
- No local Godot runtime is available. Exact-head verification: [Godot Native CI run 48207730290](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48207730290) passed on source SHA `6e4fb4dac755a4f5d4fcda047729d6b70d73225a`: 36/36 executable steps successful, 0 failures; the conditional diagnostics upload was skipped because no failure diagnostics existed. Confirmed Godot 4.7.2 import/parse/boot; all Node contracts; native data/save/combat/injury and dedicated beast identity/rule tests; Ludus/training/architect/sanctuary/relationship suites; Allegro self-tests and atlas validation; 1v1/3v3/5v5 captures; entry/villa/skill-tree/market/combat and Ludus screenshots; Windows/Linux exports and artifact uploads.
- Exact-head artifacts: desktop builds `16238502716`; UI review `16238642500`; Ludus architect expansion `16240570005`; pixel atlas `16239112172`; 1v1 `16239137211`; 3v3 `16237708960`; 5v5 `16238787409`; Step 6 `16237793647`; Step 7 `16238577603`.
- P203 source/test commits: `c4be5b8951becbcdc1ff25d979adfd99d5b98dfa` (beast data); `7d09190d6619b1462c14edd5910823b5200b3796` (beast rules); `648d9c2ef628e6bdb4689cfb2d3346fb99d031fe` (native tests); `8033f8f1117ca9e6acb2be1e212ba4a04286bcf7` (Node contract); `30ac2b28d713ca25bb55639eec3e4447cf4343b7` (database validation); `2d0dcee33026970d9d548a751da5b11f66ba8082` (beast weather); `e0db349624ea71628fc2c2d23da2d01de89523bf` (simulator rule gate/target bonus); `906e509fca8bcaebfe42e5c5a29244d25a8281b3` (Bestiarius passive setup); `b1e5d9e5661b839c0934cfcb04b1c87945695a23` (CI registration); `c5655402d2a8d069ebf9c0ff9aadf9fc7a1388bc` (P202 boundary test); `82453c1695952e50db9c545ddace3d88f6130170` (migration contract wording); `6e4fb4dac755a4f5d4fcda047729d6b70d73225a` (final contract assertion). Documentation commits: `d84b536622bc02e536f4d540bc879e3f5f02d9c5`, `950fbb1853f31ff3f08f1f759d7189453875047c`, and `7fafbe2e11009e78cf963ded010bf3b594f28a37`.
- P203 complete. One earlier exact-head attempt exposed a textual mismatch in the P202 contract assertion; it was corrected and the final run above passed. No gameplay assertion or native combat test was waived.
- Next: P204 — specify and test creature movement/attack cadence separately from the event controller. Do not implement the three-stage card, recovery, rewards, save lifecycle, or retune Issue #14 before explicit owner approval where required and measured native results.


## P204 — Isolated beast movement and attack cadence contract (2026-12-09)

- Branch: migration/godot-4-runtime. Implementation merged via PR #27 at 20cca97b58784eca6816b2ea37d1557151bbad29.
- Added schema-2 movement/attack profiles for the wolf (pursuit/pounce), lion (stalk/maul) and old lion (heavy approach/lunge), with pure validation, deterministic bounded movement distance and attack reach/cooldown readiness. These are original native tuning baselines, not legacy values.
- Added malformed-profile rejection coverage. Exact-head Godot Native CI run 48341346947 passed all 36 executable steps: import/parse/boot; native data, save, combat and injury tests; the dedicated beast-rule test; Ludus/architect/training/sanctuary/relationship tests; Allegro/atlas validation; review captures; and Windows/Linux exports.
- Exact-head artifacts from run 48341346947: desktop 16301684785; pixel atlas 16301284903; Step 6 yard 16301414866; Step 7 interface 16301779577; architect expansion 16304067225; native UI review 16304575162; 1v1 16304625111; 3v3 16304281928; 5v5 16302204450.
- A subsequent market/arena UI patch introduced a duplicate local `lanista` declaration; fixed in 0982e4f90dafcc16ff0a6decb009ecffc92c2aef. Exact-head CI run 48342293010 passed. The workflow update adding the arena reward-balance contract also passed in run 48342499964.
- P204 complete. The P193 owner-delegated gladiator-art pause and the chained-card recovery/economy approval gate remain in force.

## P205 — Dedicated single-beast encounter controller (2026-12-09)

- Repository: franfische-spec/sands-gladiatus; production branch: `migration/godot-4-runtime`.
- Base at implementation time: `523aec8706575b88609cbdf73fa9d64d0bb611d1` (included the contemporaneous arena-deployment auto-selection fix).
- Implementation: feature branch `p205-beast-encounter-controller`, code commit `c968128389e85aa121bab9e4a57c2774d67dc9ed`; documentation checkpoint `20aaab57eca3900abd040947941c7bd2c3e3df43`; workflow test label corrected in `e8f7c0fc49dae429f7a234cb526feab0f8f81a98`.
- PR #28 merged by squash as `0ba13d5538a7a2eb9d37dd538b7a24f773a7086a`. The concurrent arena-deployment hardening commit `982af973149c4c5b93d789413ab4f1cc508c0000` was preserved after the merge; current branch head at this checkpoint is `982af973149c4c5b93d789413ab4f1cc508c0000`.
- Added `CombatSimulator.start_beast_encounter()` for exactly one eligible fighter against one normalized, classless beast. The fighter uses the established gladiator attack pipeline and Bestiarius-vs-beast bonuses; the beast has its own pursuit, attack telegraph, wind-up, reach check, recovery and deterministic attack resolution. Beasts cannot use gladiator weapon-parry behavior.
- Added `BeastCombatRules.resolve_beast_attack()` with explicit weather evasion, guard/endurance and weather-slip resolution. It preserves the 0.65 armour-bypass formula and existing weather-slip floor rule.
- Added native checks for exact guarded/unblocked damage, evasion, slip, seeded movement/health parity, attack telegraph, bounded terminal outcomes and unavailable-fighter rejection. The P205 Node source-contract regression passed.
- Exact-head Godot Native CI run 48344429581 passed all 36 executable steps on `e8f7c0fc49dae429f7a234cb526feab0f8f81a98`: Godot 4.7.2 import/parse/boot; native data/save/combat/pixel tests; acute-injury tests; dedicated beast/controller test; Ludus/architect/training/sanctuary/relationship tests; Allegro/atlas validation; 1v1/3v3/5v5 and UI/Ludus captures; and Windows/Linux exports.
- Exact-head artifacts from run 48344429581: desktop `16305351628`; pixel atlas `16304882368`; Step 6 yard `16304767383`; Step 7 interface `16304927255`; architect expansion `16306015821`; native UI review `16306220737`; 1v1 `16306085773`; 3v3 `16305406658`; 5v5 `16306290631`.
- Game CI run 48344429290: Ubuntu 639 pass/10 fail; Windows 630 pass/19 fail. The P205 Node source-contract test passed on both. Remaining failures are the existing pose/articulation/contact-FX/physique-renderer set and Windows-specific legacy source-contract assertions; do not touch the delegated gladiator art scope to silence them.
- Post-merge Godot Native CI run 48344985696 was still running on `0ba13d5538a7a2eb9d37dd538b7a24f773a7086a` when this checkpoint was created. Confirm its final result.
- P205 exclusions: no Arena UI entry point, stage chaining, custom reward multiplier, inter-stage recovery, Medicus/salve/ammunition ledger, save/resume lifecycle, Issue #14 tuning or gladiator art. The owner-approval gate for chained-card recovery/economy remains closed; P193 owner-delegated gladiator art remains paused.
- Prometheor still reports orchestration off and Argos task access off; no coding worker can receive delegation until the owner completes its connection/confirmation flow. OpenCode/Ziva/GDAI/Summer local/editor integrations remain unverified in this host.
- Next: (1) inspect final merge-head run 48344985696; (2) begin P206 one-off Beast Hunt briefing/deployment in native Arena, then route the result through ordinary single-bout settlement; (3) keep chained-stage economy/recovery/save decisions owner-approved; (4) keep manual desktop playtest and p95 60 FPS profiling as separate gates.


## P206 — Standalone Beast Hunt Arena flow and creature pixel art (2026-12-09)

- Feature branch: `p206-beast-arena-integration`; base production HEAD: `fc5c6ee843862cbe9290d803a2ff487df377c033`. PR #29 is pending/being prepared.
- Added a dedicated Arena Beast Challenge panel populated from the native schema-2 creature catalogue. It is gated at the catalogue's 160 renown threshold and previews region-scaled HP/strength/defence, movement/attack identity and the current dedicated beast weather row.
- Deploys exactly one eligible gladiator (auto-picks one if the roster multi-select contains zero or multiple selections) against the selected creature. The fighter gets standard arena weather; beast weather supplies its own evasion/slip channels. The seeded P205 controller starts the encounter.
- Results pass through the established one-bout campaign settlement and battle report: injury/career progression, XP, standard regional reward/renown, morale and persistence. No legacy Beast Hunt multipliers or champion purse are applied.
- Added an original native 32×40 pixel creature renderer with visibly different wolf, full-grown lion and old-lion silhouettes, dedicated animation tracks, and no fake gladiator weapons/shields. Arena hit contacts anchor to the beast muzzle. Existing gladiator visual renderer and data were not modified.
- Added `tests/beast_visual_native_test.gd` for pixel dimensions, opaque footprint, palette range, grounding, frame differences, species silhouette contrast and actual ArenaStage deployment. Registered the script in Godot Native CI; expanded Node source-contract coverage.
- The initial P206 code commit is `3e337674aaf72685e9430ecb91f5e0850c31831c`; visual grounding assertion hardening follow-up is `1ac9e2abce7e7c35ed8c4e308309cc5bdbca2a3b`. CI pending.
- Local Godot remains unavailable in the ChatGPT host; exact-head GitHub Godot 4.7.2 CI is required. P205 post-merge run 48344985696 subsequently passed on its exact merge SHA 0ba13d5538a7a2eb9d37dd538b7a24f773a7086a.
- Owner-delegated gladiator art remains paused. This adds only creature art; no human portraits/silhouettes/equipment/poses have been modified.
- Economy boundaries remain unchanged: no three-stage chain, recovery/Medicus/salve/ammunition intermission ledger, 1.6× reward/1.5× renown legacy bonuses, champion purse or chained-run save lifecycle.
- Next: inspect PR #29 Node + Godot CI, fix only observed defects; after passing, merge. Then manually review the real beast arena capture and tune the creature pixel silhouettes/motion separately from gladiator art.


## P206 — merge verification and current resume point (2026-12-09)

- Repository: `franfische-spec/sands-gladiatus`; production branch `migration/godot-4-runtime`. P206 PR [#29](https://github.com/franfische-spec/sands-gladiatus/pull/29) merged by squash as `b66d1f7bc844a87af413a2b29d41883885340c51`. The branch HEAD was verified at this exact SHA before this documentation checkpoint.
- Delivered a separate native Arena Beast Challenge with a 160-renown gate, three selectable classless creatures, one eligible gladiator, region-scaled HP/strength, unchanged defence, the beast-specific frozen-weather row, and P205 deterministic combat. Standard one-bout settlement handles fighter XP, rewards, injuries, career/morale, report and save.
- Added original 32×40 animal rendering for Syrian Wolf, Numidian Lion and Old Lion, with separate attack/movement/reaction tracks and muzzle contact anchors. Human/gladiator renderer data was not redesigned; P193's owner-delegated gladiator-art pause remains intact.
- Exact PR-head Godot Native CI [48348730698](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48348730698) passed. All 37 active workflow steps passed, including Godot 4.7.2 import/parse/boot, the new `tests/beast_visual_native_test.gd`, the dedicated beast combat test, existing native gameplay suites, Allegro/atlas validation, UI/Ludus/arena captures, and Windows/Linux desktop exports. Exact run artifact IDs: 1v1 `16308760320`; UI review `16308730477`; Ludus Step 7 `16308690604`; architect expansion `16308620614`; pixel atlas `16308570729`; Step 6 yard `16308286133`; 5v5 `16307385875`; desktop builds `16307151249`; 3v3 `16306844549`. These artifacts do not contain a dedicated Beast Challenge capture; the native visual test validates the generated pixel images and ArenaStage actor setup, not a manually inspected screenshot.
- Game CI [48348730615](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48348730615) failed on the existing legacy human-art/source-contract set: Ubuntu 641/651 passed (10 failed), Windows 632/651 passed (19 failed). The two new P206 Node contracts passed on both OSes. The exact same 10 Ubuntu / 19 Windows failure set existed on the P205 feature run [48344429290](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48344429290); do not alter the delegated gladiator-art scope to silence those old assertions.
- Exact post-merge Godot Native CI run [48349677112](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48349677112) was still in progress on merge SHA `b66d1f7bc844a87af413a2b29d41883885340c51` at checkpoint creation; inspect its final state next.
- No three-stage Beast Hunt card, custom legacy 1.6×/1.5× reward modifiers, champion purse, inter-stage recovery/Medicus/salves, ammunition carry/re-arm, or chained-run save/resume was added. The owner-approval gate remains closed.
- Local Godot is not installed in this host. Manual Windows/Linux desktop playtest and p95 ≤16.67 ms / 60 FPS profiling have not been performed. CI exports do not establish either result. No beast-specific screenshot was visually reviewed.
- Tool state: Prometheor orchestration and Argos task access remain off, and no coding agents are connected; OpenCode/Ziva/GDAI/Summer integrations remain unverified here. Do not claim remote delegation/editor tools are active.
- Next: (1) check final state of post-merge run 48349677112; (2) add a reproducible beast-specific arena capture to the Godot Native CI and inspect the actual exported frame before any visual-quality claim; (3) continue only within animal visuals/encounter polish and keep chained economy owner-approved.


## P207 — Beast Arena screenshot capture harness (2026-12-09, validation pending)

- Production branch HEAD at implementation: `351ae5403b1f2f51e9a2b57f45ec200d37d3db9b`. This commit descends from concurrent `5173d6c7a61c0f984438168d61dd25138ba02f45` (“Show fighter level in arena deployment list”); that deployment list improvement was preserved.
- Added `tools/capture_beast_arena_review.gd`: deterministic seeded runs against each catalogue beast; advances each simulator to the creature's first `windup` telegraph; mounts the live `ArenaStage`; saves a 1440×810 still and six-frame image strip per species. Assertions check two staged actors, nonblank arena pixels, and visible changes between frames.
- Godot Native CI [48350949969](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48350949969) is the exact-head validation for this harness. It was in progress when this handoff entry was written; no screenshot artifact or visual QA pass can yet be claimed.
- Existing post-P206 merge validation [48349677112](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48349677112) was also still reported in progress. Documentation-only checkpoint CI [48350142864](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48350142864) passed on the immediately prior head. Concurrent Arena deployment-level change is in [5173d6c7a61c0f984438168d61dd25138ba02f45](https://github.com/franfische-spec/sands-gladiatus/commit/5173d6c7a61c0f984438168d61dd25138ba02f45).
- Next: inspect run 48350949969 for parse/runtime/capture failures; if successful, download and inspect the six beast review PNG artifacts directly. Fix only animal capture/presentation issues, not delegated human/gladiator art. Keep all chained Beast Hunt economy, healing, ammunition and save lifecycle approval-gated.


## P207 — exact-head capture validation and visual review completed (2026-12-09)

- P207 implementation commit: `351ae5403b1f2f51e9a2b57f45ec200d37d3db9b`; exact-head run [48350949969](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48350949969) completed with `success`. All applicable Godot Native steps passed: Godot 4.7.2 import/boot, native gameplay/save/combat tests, dedicated beast rules/visual tests, the three-species Arena capture and upload, existing Ludus/UI/1v1/3v3/5v5 captures, Allegro atlas checks, and Windows/Linux exports.
- Official Actions artifact: `blood-and-laurel-beast-arena-review`, ID `16308603047`. It contains:
  - `beast-arena-review-syrian-wolf.png`, `beast-arena-sequence-syrian-wolf.png`
  - `beast-arena-review-numidian-lion.png`, `beast-arena-sequence-numidian-lion.png`
  - `beast-arena-review-old-lion.png`, `beast-arena-sequence-old-lion.png`
- Downloaded and opened all three 1440×810 stills and all three six-frame sequence strips. The actual Godot ArenaStage composition is present with one Bestiarius and the selected creature. Frames are not mocked or hand-composited. The wolf reads as a canine; the Numidian lion reads as a standard-maned lion; the Old Lion's heavier mane is visible. Movement/attack posing changes through the strips. At arena viewing size, further separation between the two lion profiles would be useful (heavier old-lion head/jowl/mane and stronger wear cues), so this is the next beast-only art polish candidate.
- This confirms the P207 capture harness and P206 beast renderer on the P207 code head. The earlier P206 merge-head Native run [48349677112](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48349677112) remained reported in progress, but the later descendant P207 run passed the full suite and included all P206 code.
- Preserved concurrent commit [`cfdfa62072d547f83b62b9f60cc1569cc1a27de2`](https://github.com/franfische-spec/sands-gladiatus/commit/cfdfa62072d547f83b62b9f60cc1569cc1a27de2): upgrade labels now show an explicit `NEED [amount]` state when unaffordable. Its parent chain also retains the Arena deployment-list level label change from `5173d6c7a61c0f984438168d61dd25138ba02f45`.
- Current latest branch HEAD before this documentation update: `cfdfa62072d547f83b62b9f60cc1569cc1a27de2`; the branch may advance concurrently, so verify before further writes.
- Next P208 candidate: refine only animal readability at real Arena scale, particularly Numidian-vs-Old Lion contrast, with P207 screenshots as visual regression evidence. Do not alter delegated human/gladiator art. All three-stage chaining, legacy reward multipliers, inter-stage recovery/Medicus/salves, ammunition carry and chained save/resume remain explicitly excluded pending owner approval.


## P208 / P209 — Old Lion visual pass and CI runner stabilization (2026-12-09)

- P208 implementation commit: `84fdcab98b3ffd66bf24347562ab6bf4c5703c69`. Changed only the animal branch in `scripts/pixel_template_renderer.gd`: the Old Lion gets a weathered palette, broader/larger mane, more mane tufts, heavier torso/lower jowl, scar/worn-muzzle markings, and a stronger attack lunge. Numidian Lion profile remains unchanged. No human/gladiator assets or renderer paths were deliberately edited.
- P208 native regression now measures three silhouettes and their opaque pixel counts; it requires a stronger Old Lion / Numidian difference and a larger Old Lion footprint. A Node source contract covers the intended renderer and native assertions. Initial Node contracts and Godot import/parse/boot passed on run [48352137587](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48352137587); that run then remained at the Allegro dependency installation step, before the GDScript beast pixel-renderer test and fresh screenshots.
- CI environment issue: docs validation run [48351729041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48351729041) passed Godot import/parse/boot and 211/211 Node tests, then failed at `apt-get install` because the `ubuntu-latest` runner used an Ubuntu 26.04 package source that could not locate `build-essential`, `cmake` or `liballegro5-dev`. P209 pins the workflow to `ubuntu-24.04` for a stable package archive. This is a build-environment correction; it does not affect game runtime or the production Godot 4.7.2 target.
- P209 exact-head Native CI has not yet run at checkpoint time. Confirm package installation, all native tests, capture artifact upload and Windows/Linux exports on the pinned runner before marking P208/P209 complete.
- P207 visual reference artifact `16308603047` is already manually inspected. It showed the Numidian and Old Lion too similar at gameplay scale; P208 is intended to make only the Old Lion's larger and older mane/body visibly distinct.
- Preserve all P206/P205 boundaries: no chained Beast Hunt stages, custom legacy reward multipliers, champion purse, inter-stage recovery/Medicus/salves, ammunition carry or chained-run save/resume without explicit owner approval. Gladiator/human art remains delegated/paused.
- Preserve concurrent UI commits `5173d6c7a61c0f984438168d61dd25138ba02f45` (fighter level in arena deployment list) and `cfdfa62072d547f83b62b9f60cc1569cc1a27de2` (unaffordable upgrade label); neither was reverted.
- Next: verify P209 pinned-runner Native CI; inspect P208 still/sequence artifact after passing. Only then check P208/P209 boxes. Keep manual desktop playtest and p95 60 FPS profiling separate from CI export validation.


## P208/P209 — complete validation checkpoint (2026-12-09)

- Exact code commit for P208: `84fdcab98b3ffd66bf24347562ab6bf4c5703c69`. P209 workflow runner pin and documentation are in `e0eb4760205052dcf863666cfe6e70990e092dc3`.
- P209 changed `.github/workflows/godot-native.yml` to `runs-on: ubuntu-24.04`. Exact branch-head Native CI [48352652774](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48352652774) completed successfully with **39/39 steps passed, 0 failed**.
- Validation covered Godot 4.7.2 install/templates, project import/parse/boot, the complete Node source-contract suite, native data/save/combat/renderer tests, acute injury/save compatibility, beast rules/single-beast controller, the strengthened P208 beast visual test, beast Arena still/sequence capture and artifact upload, Ludus 6/7/architect/facility/sanctuary/relationships tests, atlas export, Allegro bitmap-alpha self-test, Allegro atlas checks, UI and 1v1/3v3/5v5 captures, Windows/Linux desktop exports.
- Artifact `blood-and-laurel-beast-arena-review` ID `16307169324` has six PNGs. All were downloaded and opened: 3 actual 1440×810 Arena stills and 3 six-frame strips. The Numidian and Old Lion are visibly more distinct after P208; the Old Lion uses a broader and heavier mane/body and weathered face. Animation motion remains visible. This is a visual review of the generated images, not a manual play session.
- P209 resolves the unstable package installation seen in [48351729041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48351729041): Ubuntu 24.04 successfully installs `build-essential`, `cmake`, `liballegro5-dev`, Xvfb and Mesa; Allegro builds and all checks pass.
- P208 touched only the animal-specific renderer branch and beast tests. Human/gladiator art remains delegated/paused. Chained Beast Hunt stages, custom reward/purse multipliers, between-stage recovery/Medicus/salves, ammunition carry/re-arm and chained-run save/resume remain blocked pending explicit owner approval.
- Remaining separate gates: manual Windows/Linux gameplay review, frame-time/p95 profiling to verify 60 FPS under real use. CI export success is not a manual runtime/performance sign-off.
- Next safe visual candidate: creature attack reaction/impact clarity and distinct species-specific movement at combat scale, using artifact `16307169324` as reference. Do not reopen human/gladiator art.


## P210 — species-specific creature gait and attack cadence (2026-12-09, validation pending)

- Current base: `b3c34a2286cf08e0ad34b34ddf567233708f541f`.
- Updated `PixelFighter` beast animation cadence to scale from the creature's data-driven movement speed (wolf fastest, Numidian Lion intermediate, Old Lion slowest). Old Lion approach and heavy-lunge tracks deliberately hold key planted/compressed frames.
- Updated the beast-only renderer gait: wolf springing pursuit and pounce; Numidian low, measured stalking and maul; Old Lion slower weight-shift, braced retreat and held heavy attack. Shared human/gladiator animation path is untouched.
- Added native visual assertions that check cadence ordering and that Old Lion has held approach/lunge frames; Node contract checks data-to-animation wiring and species-specific renderer branches.
- Exact-head Godot Native CI [48354507010](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48354507010) passed 39/39 steps. Artifact `16310645570` (three Arena stills and three six-frame strips) was downloaded and visually reviewed; all species retain distinct movement/attack presentation.

## P211 — Beast Challenge reward and outcome clarity (2026-12-09)

- Branch `migration/godot-4-runtime`; pre-rebase commits `2d26e39` and `91edc3a`, rebased over concurrent P210. Changed `scripts/main.gd`, `tests/native-arena-reward-balance.test.cjs`, `CHANGELOG.md` and this handoff only.
- The beast panel now reads `requiredRenown` from `database.beasts` and appends an expected single-bout payout preview computed by the existing `_arena_reward("players_win|enemies_win", "beast_encounter")` path, so preview and settlement cannot drift.
- Beast settlement now uses beast-specific status and event-log text (`BEAST SLAIN`, `THE BEAST STANDS`, `THE BEAST PREVAILS`) while leaving all reward values, injury/career/XP settlement and save schema untouched. The disabled action shows `NEED N RENOWN` or `NO FIGHTER` instead of an unexplained grey button.
- Local Node contracts passed: `native-arena-reward-balance`, `native-skip-fight`, `native-ui-scroll-layout`, `native-training-dossier`, `native-campaign-store`. The rebased descendant Native CI [48355185517](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48355185517) passed all 39 steps with the reward preview, beast-specific outcome and disabled-action clarity present.
- Pre-existing unrelated local Node failures remain in `native-beast-hunt-migration-contract` (legacy `game-core.js` block assertions fail locally only because the Windows checkout has CRLF line endings); on CI Linux they pass.
- Boundaries preserved: no chained Beast Hunt stages, custom legacy reward/purse multipliers, inter-stage recovery/Medicus/salves, ammunition carry or chained-run persistence. Human/gladiator art remains delegated.
- Next: confirm the rebased head's Godot Native CI; if green, continue with small arena/training UX clarity or data-driven labels. Do not change beast reward values without owner approval.

## P212 — weekly focused-drill budget (2026-12-09)

- Branch `migration/godot-4-runtime`; implementation commit is the `Cap focused drills per week` commit rebased over `646fb8b`.
- `scripts/campaign_store.gd` adds `WEEKLY_DRILL_LIMIT := 3`, `get_weekly_drill_count`, `remaining_weekly_drills` and `record_weekly_drill`, normalizes the new `weeklyDrills` map on load, and clears it at the start of `advance_week`.
- `scripts/main.gd` now shows the remaining drills on the focused-drill button, disables it at zero, guards `_on_train_fighter`, and records each successful drill. This removes the previous unlimited click-for-XP/HP/morale loop without changing the drill's +12 XP / +4 HP reward.
- `tests/native-training-dossier.test.cjs` covers the constant, helpers, per-week reset, disabled state and handler recording. Local Node contracts passed: `native-training-dossier`, `native-ui-scroll-layout`, `native-campaign-store`, `native-arena-reward-balance`.
- New save field is additive and normalized; existing saves without `weeklyDrills` start with the full weekly budget. Exact feature CI [48355185517](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48355185517) and malformed-value hardening CI [48355388727](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48355388727) both passed all 39 steps.
- Boundaries preserved: no combat-stat or reward-value change, no human/gladiator art change, no chained Beast Hunt economy/recovery/save behavior.
- Next: confirm native CI; if green, consider a small UI hint when the weekly budget is exhausted and then continue arena/training clarity.


## Verified continuity checkpoint — 2026-12-09 (P210–P212)

- Current branch at checkpoint: `migration/godot-4-runtime`, HEAD `a9ffd9b75e1c66bb865dafb2ca2f5fd9a6bfcda4`. This head preserves P210 animal animation, P211 Beast Challenge presentation, P212 weekly training cap and the follow-up save-field hardening.
- P210 exact implementation commit `83b63fce426be00b62253e6d4df75541fc2c7aca`; exact Godot Native CI [48354507010](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48354507010) passed 39/39. Six-frame/still artifact `16310645570` inspected. Movement cadence is data-driven from beast movement speed; wolf is fastest, Numidian Lion intermediate, Old Lion slowest. Species-specific gait/attack pose tracks are native-tested. Human/gladiator renderer is untouched.
- P211 Beast Challenge clarity is covered by rebased exact-descendant native CI [48355185517](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48355185517), 39/39. UI derives the gate from beast data, previews shared-pipeline single-bout win/defeat rewards and uses species-specific outcome/status text and clear disabled reasons. No payout values changed.
- P212 three-focused-drills-per-week feature is on the same current branch ancestry. Run [48355185517](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48355185517) passed 39/39. Follow-up malformed-save-value hardening in `d00487ed2b9ac58d1327af617092ca11a4ed280d` passed exact-head run [48355388727](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48355388727), 39/39. The `weeklyDrills` field is additive, normalized, resets on week advance, and ignores malformed values safely.
- P209 Ubuntu 24.04 runner pin remains active; full Allegro and atlas tests are green. Native CI exports Windows/Linux, but this does not prove manual desktop play or 60 FPS under load. Local Godot is not installed in this host.
- Concurrent updates preserved: Beast Challenge outcome/reward preview (P211) and training weekly budget (P212); previous deployment list fighter-level and upgrade affordability UI changes remain in the branch.
- Next safe work: continue with combat readability and arena/training usability using existing production captures. Animal work may continue if it is distinct from human character art. Gladiator/human sprite/portrait/anatomy work remains delegated and paused. All chained Beast Hunt reward, inter-stage healing/Medicus/salve/ammo and multi-stage save lifecycle behaviors remain gated by explicit owner approval.

## P213 ? unavailable legacy actions explain themselves (2026-12-09)

- Branch `migration/godot-4-runtime`; implementation commit is the `Explain unavailable legacy actions` commit rebased over `6652274`. Changed `scripts/main.gd`, `tests/native-sanctuary-hall.test.cjs`, `CHANGELOG.md` and this handoff only.
- Recruit button now reads `LUDUS FULL` or `NEED 70` with an explanatory tooltip, and `_on_recruit` logs the blocking reason instead of returning silently.
- Adoption, champion honours and monument commissions now show `NEED <cost>` when unaffordable (previously enabled-looking buttons that did nothing on click), tooltips for arena-run/trust blocks, and mapped event-log feedback for store rejection reasons (`arena-active`, `funds`, `trust`, `already-family`, `not-champion`, `hall-not-built`).
- No store logic, costs, eligibility, rewards or save schema changed. Observed but untouched: `_on_build_champion_hall` in `scripts/main.gd` has no connected button (the hall is built through the architect facility), so it was left as-is rather than inventing new UI.
- Local Node contracts passed: `native-sanctuary-hall`, `native-ui-scroll-layout`, `native-roster-presentation`, `native-campaign-store`, `native-training-dossier`. Godot Native CI for the rebased head must confirm import/parse and the sanctuary/hall native suites before closing this entry.
- Next: confirm native CI; then continue with the next silent-action audit (architect facility purchases and private chambers) if any remain.

## P214 ? unavailable architect actions explain themselves (2026-12-09)

- Branch `migration/godot-4-runtime`; implementation commit is the `Explain unavailable architect actions` commit rebased over `67cb526` (P213). Changed `scripts/main.gd`, `tests/native-ludus-architect.test.cjs`, `CHANGELOG.md` and this handoff only.
- Yard-expansion and facility-commission buttons switch to `NEED <cost>` when unaffordable; private-chamber assignment reads `NO ROOMS` (none commissioned) or `NO VACANCY` (all occupied) instead of an unexplained disabled `ASSIGN ROOM`.
- `_on_purchase_ludus_facility`, `_on_purchase_yard_expansion`, `_on_assign_private_chamber` and `_on_unassign_private_chamber` now append the mapped store rejection reason (`funds`, `max-level`, `capacity-reached`, `no-private-chambers`, `no-vacant-chamber`, `fighter-not-eligible`, `already-assigned`, `not-assigned`) to the event log and save, matching the market/upgrade equipment handlers.
- This closes the silent-action audit started in P213: recruit/adoption/honours/memorials (P213) plus architect purchases/chambers (P214) now all explain blocked actions. `_on_learn_skill` still returns silently on failure, but its button is disabled in every non-available state, so the path is unreachable from the UI.
- No store logic, costs, capacities, eligibility or save schema changed. Local Node contracts passed: `native-ludus-architect`, `native-ui-scroll-layout`, `native-sanctuary-hall`, `native-campaign-store`, `native-training-dossier`, `native-arena-reward-balance`.
- P213 exact-head native CI [48357850803](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48357850803) was in progress at this checkpoint; the rebased P214 head needs its own Godot Native CI run before closing either entry.
- Next: confirm both CI runs; then move from silent-action UX to the next balance item (data outliers in `data/catalog.json` schools/weapons) only with a small, test-backed change.

## P215 ? catalog balance audit note, no data change (2026-12-09)

- Read-only audit of `data/catalog.json` school stat totals and equipment cost bands. No data was changed.
- School stat totals range from 96 (retiarius) to 114 (pugilist), with one deliberate elite outlier: spartan at 136 (defense 8, discipline 10, endurance 9, vitality 8, maxHp 54). The legacy JS balance audit (`scripts/combat-balance.cjs`, 4000 runs) also shows spartan dominating (100% win rate, longest bouts), and sagittarius weakest at range (31%). These read as intentional school identities (elite heavy vs fragile ranged), not copy errors.
- Equipment cost bands are coherent: common 20-54, uncommon 31-98, rare 52-147 denarii.
- Recommendation: do not equalize school totals or trim spartan in a drive-by change. Any spartan/ranged rebalance needs an explicit design decision plus parity updates in legacy `game-core.js` class data and the balance audit thresholds. Recorded here so the next agent does not repeat the scan.
- Next safe work remains UI clarity/combat readability; balance-value changes stay owner-gated.


## Verified continuation — 2026-12-09 (P213–P216)

- Verified baseline before P216: branch `migration/godot-4-runtime`, HEAD `4d8d7b04a91de8ffb02315f7dbce5049a7859b71`. P213 exact Native CI [48357850803](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48357850803) passed; P214 exact Native CI [48358040500](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48358040500) passed; P215 read-only catalog-audit head exact Native CI [48358127565](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48358127565) passed. P215 found the stat/cost bands coherent and records a do-not-rebalance-by-guesswork decision.
- P213/P214 close the remaining silent-action feedback audit (recruit/adoption/honours/memorials, architect expansions/commissions/chambers). Costs, eligibility, store logic and save schema were not changed.
- P216 adds render-only `ArenaStatusOverlay` health/stamina bars above active fighters for solo and team fights. The source is the live simulator actor dictionary each frame; anchors follow fighter lane and pose offsets; width follows integer display scale; overlay renders above fighters and ignores mouse input. Resource ratios are clamped and entries are cleared with the Arena roster.
- P216 boundaries: no combat math/stat, reward/cost, save, character-art or chained Beast Hunt changes. Human/gladiator art remains delegated and paused. Manual desktop launch and real-load p95 profiling remain separate from CI export validation.
- P216 exact-head Native CI and screenshots: pending at this checkpoint. Download and inspect 1v1/3v3/5v5 images for bar legibility before checking P216 complete.


## P216 visual review and readability polish — 2026-12-09

- Initial P216 code head `de8e778b93c46bc2ec1aa3f706aab5c956324bd0` passed Godot Native CI [48361045180](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48361045180): import/parse, Node contracts, native data/save/combat/renderer tests, the dedicated `arena_status_overlay_native_test.gd`, Allegro/atlas checks, UI and 1v1/3v3/5v5 screenshots, and Windows/Linux exports all completed without failure.
- Downloaded and opened the actual captures: 1v1 artifact `16312184834`, 3v3 `16312139678`, 5v5 `16312299463`, and native UI set `16310869813`. Health/stamina bars follow each visible fighter, but 5v5 scale made the original 4 px bars too thin for clear gameplay reading.
- Readability polish raises each resource bar to 6 px, separates the two rows slightly, and widens the bar proportionally to rendered fighter size (clamped to 48–84 px). The native geometry assertion and source contracts now cover the revised dimensions.
- This is still render-only. No combat stats/formulas, save schema, rewards, cost, human/gladiator art, or Beast Hunt chain lifecycle changed. P216 remains pending until the next exact-head CI and screenshots are reviewed.

## P217 ? medicus and remembrance failures are visible (2026-12-09)

- Branch `migration/godot-4-runtime`; implementation commit is the `Make medicus and remembrance failures visible` commit rebased over P216 (`2752756`). Changed `scripts/main.gd`, `tests/native-acute-injury-port.test.cjs`, `tests/native-sanctuary-hall.test.cjs`, `CHANGELOG.md` and this handoff only.
- Bug found by audit: `_on_treat_fighter_injury` and `_on_rehabilitate_fighter_scar` reported failures to `arena_status`, which lives in the Arena view and is not visible from the roster where the buttons sit, so rejections looked like silent no-ops. They now append mapped reasons (`funds` with cost, `active-bout`, `ineligible`, `no-acute-injury`, `scar-not-found`, `already-rehabilitated`, `unknown-injury`) to the event log, save and rebuild the roster. The medicus/scar buttons also read `NEED <cost> D` when unaffordable.
- `_on_sanctuary_remembrance` now mirrors the sibling prayer handler: mapped `AcceptDialog` for `arena-active`, `sanctuary-not-built`, `not-fallen`, `already-remembered`.
- With P213/P214 this closes the silent-failure audit: every remaining `get("ok", false)` handler in `scripts/main.gd` either logs a mapped reason, shows a dialog, sets a visible status line, or is unreachable because its button is only connected in the available state (skill learning). One known dead path remains documented, not wired: `_on_build_champion_hall` has no connected button (hall is built via the architect facility).
- No treatment costs, effects, eligibility or save schema changed. Local Node contracts passed: `native-acute-injury-port`, `native-sanctuary-hall`, `native-roster-presentation`, `native-ui-scroll-layout`, `native-campaign-store`, `native-ludus-architect`. Godot Native CI for the rebased head must confirm before closing; GitHub API was rate-limited from this host during the checkpoint, so run status is recorded as pending rather than claimed.
- P216 exact-descendant CI [48361045180](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48361045180) passed and includes the P213/P214 ancestry, closing those entries' validation gap.
- Next: confirm P217 native CI; next improvement candidates are combat readability beyond P216 status bars (e.g. order-rejection reasons in the Arena command panel are raw store strings) or the data-balance decision recorded in P215.

## P218 ? arena order rejections in plain language (2026-12-09)

- Branch `migration/godot-4-runtime`; implementation commit is the `Explain rejected arena orders` commit rebased over `b9c6662` (P217). Changed `scripts/main.gd`, `tests/native-arena-reward-balance.test.cjs`, `CHANGELOG.md` and this handoff only.
- `_on_assign_arena_order` previously interpolated the raw `set_actor_order` reason (`battle-ended`, `invalid-target`, `solo-only-order`, `signature-not-ready`, ...) into the Arena status line. It now maps all ten simulator reasons to plain sentences, keeping the `Order rejected:` prefix.
- The command panel already disables unavailable orders, so most rejections are race conditions (target/actor defeated between refreshes, bout ending); the mapping covers those plus the ranged-order gates. No simulator rules, reasons, order availability, combat math or rewards changed.
- Local Node contracts passed: `native-arena-reward-balance`, `native-skip-fight`, `native-ranged-sidearm`, `native-ranged-signatures`, `native-ui-scroll-layout`. Godot Native CI for the rebased head must confirm before closing; the GitHub API was still rate-limited from this host at checkpoint time.
- Next: confirm P217/P218 native CI when the API recovers; remaining candidates are the P215 balance decision (needs owner input) and any further combat-readability polish beyond P216 status bars.


## P219 — Standing authorization for game-improving permissions (2026-12-09)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; verified HEAD before this checkpoint: `f504989f361515a0fa7032bc5d116569f567a882` (P218, "Explain rejected arena orders", parent `b9c666273d6c6dd2d744403318cc1f25ddfc1c8a`).
- The owner explicitly granted standing authorization for this assistant and all project agents to use, enable or request any tool, plugin, account or project permission reasonably needed to improve, maintain, test, document or ship Blood & Laurel. This includes relevant agent permissions, task delegation and Prometheor orchestration. Do not request repeated approval for routine in-scope permissions.
- Updated `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, `README.md`, `docs/EDITOR_AGENT_INTEGRATION.md`, `CHANGELOG.md` and `tests/editor-agent-integrations.test.cjs`. The executable contract requires the standing authorization to remain aligned while preserving least privilege, owner-operated provider confirmation, and separate gates for costs, purchases, publication, live-store changes, destructive deletion, external contact and credentials.
- Prometheor settings read on 2026-12-09: ChatGPT delegation mode changed successfully from `ask` to `auto`. Enabling orchestration and granting Argos task access each returned a required owner-confirmation link; neither change is active yet. The links were intentionally not stored in this public repository.
- Live `list_agents(connect:true)`: Argos is registered but has no active wake connection, its task access is off, and the service says it starts only when its chat is opened or a wake link is added. No separate coding workers are connected. Do not report delegation as available until the live agent list confirms it.
- Owner actions still required: complete both Prometheor confirmation links delivered in this chat; then open Argos's chat and send `Connect to Prometheor.` once (or add the wake link on the account page). For dedicated coding workers, connect OpenCode/Codex/Claude Code in their own fresh project chat and verify each in `list_agents`.
- Tests: Node contract added; local test execution unavailable in this GitHub-only session. Exact-head Godot Native CI is pending and must validate `tests/editor-agent-integrations.test.cjs` before this rule update is marked green.
- Next: verify owner-side Prometheor settings and agent availability; then delegate a bounded repository task only after a suitable coding-capable worker appears. Continue independently with the strongest authorized available tools meanwhile.


## P220 — Prometheor orchestration activation verified (2026-12-09)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; base HEAD for this update: `afb626838311c0b94d84ea28a511ef12e9435ee0`.
- Live Prometheor readback at 2026-12-09 18:30 UTC confirms `orchestration=on`, ChatGPT `access=tasks` and `mode=auto`, and `limit_takeover=on`. The owner completed the global orchestration activation after P219.
- `list_agents(connect:true)` still returns only Argos as a registered cloud AI, with `access=off`, no active wake connection, app state unknown and last activity at 2026-12-09T01:50:19Z. Agent overview reports Argos idle; no coding agents/chats/projects are connected and there are no open tasks.
- Attempted to enable Argos task access again. Prometheor requires the owner to confirm `Let Argos give tasks`; exact link was returned in this chat and must be completed by the owner. Afterward, the owner must open Argos's own chat and send `Connect to Prometheor.` once, or add its wake link in the account page. Never report delegation ready until the live agent list says an appropriate worker is ready.
- Updated `docs/EDITOR_AGENT_INTEGRATION.md` so current setup status no longer says global orchestration is still pending; appended this changelog and handoff checkpoint.
- Verification: live settings and agent list checked. Repository readback and ref verification follow after commit. No development task was delegated because no eligible worker is available. CI for the P219/P220 contract changes remains pending.
- Next: owner completes the Argos task-access confirmation, connects Argos in its own chat (or registers a wake link), and connects at least one coding agent such as OpenCode/Codex/Claude Code. Then re-run `list_agents` and delegate a bounded Godot task with a separate worktree.


## P221 — Repository/Prometheor audit and stale-contract repair (2026-12-09)

- Repository: `franfische-spec/sands-gladiatus`; production branch `migration/godot-4-runtime` (GitHub default branch remains legacy `main` at `2313f1f81532f2f3570987adae0728a9a23c57d5`).
- Bootstrap executed in this OpenCode session: fetched remote refs, read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and the newest handoff section (P220). The local checkout was clean but 2 commits behind at `f504989f361515a0fa7032bc5d116569f567a882`; its narrow fetch refspec only mapped `main`, so `origin/migration/godot-4-runtime` was missing. Fixed the local fetch refspec to `+refs/heads/*:refs/remotes/origin/*`, set upstream tracking, and fast-forwarded to remote HEAD `c0789a4848c1e68bf7c64b0759cfcffe3520f576`.
- CI audit (GitHub API): exact-head Godot Native CI on `f504989` run `48365244378` passed. Runs `48371648218` (`afb6268`) and `48374854930` (`c0789a4`) failed at step `Test native pixel-art silhouette and material contracts`. Root cause verified by simulating every `assert.match` for AGENTS/continuity/integration/README in Python (no Node/Godot/`gh` in this host): the only failing assertion is `assert.match(integration, /global orchestration is off/)`, obsolete after P220 recorded orchestration `on`.
- Changed `tests/editor-agent-integrations.test.cjs` to assert the current verified state instead: `global Prometheor orchestration (\`on\`)`, `Argos task access remains \`off\``, and `Never claim an agent is available until \`list_agents\` confirms it`.
- Changed `docs/EDITOR_AGENT_INTEGRATION.md` Prometheor table row, which still said orchestration was off pending confirmation and contradicted the P220 paragraph below it, to the same current state: orchestration and limit takeover `on`, Argos task access `off`, no wake connection, no coding worker connected. No other live-state wording was invented.
- Prometheor connection from this OpenCode host: NOT connected. `tools.opencode.list_mcp_resources({server:"prometheor"})` and `list_mcp_events` both return `MCP server not found: prometheor`, and no Prometheor tools appear in the live catalog search. This session was opened in the parent folder (`Proyecto predeterminado`), not in `sands-gladiatus/`, so the tracked `opencode.json` server (`https://app.prometheor.com/mcp`, `prometheor`, remote, not disabled) is not loaded here. Owner action still required: open a fresh OpenCode chat from `sands-gladiatus/`, authenticate via `/mcps` → `prometheor`, send `Connect to Prometheor.` once, and only then check `list_agents`. Per P220, Argos task access is still `off` pending the owner confirmation `Let Argos give tasks`; do not claim delegation is ready until the live agent list confirms an available worker. This audit did not authenticate, click confirmation links, or delegate any task.
- Local toolchain in this host: `git` and Python 3.12.10 available; `node`, `npm`, `godot`, `gh` and the `opencode` CLI are not on PATH, so no local Node/Godot test could be run or claimed. Focused verification here was the Python regex simulation above (before the fix exactly 1 failure; after the fix the stale phrase is gone). Exact-head Godot Native CI on the commit containing this checkpoint must confirm `tests/editor-agent-integrations.test.cjs`; record its run ID/result in the next checkpoint rather than marking it passed here.
- No game code, GDScript, scenes, save schema, catalog data or art changed. No secrets or confirmation links were committed.
- Next: (1) confirm the exact-head Godot Native CI run for this P221 commit and record the run ID; if other steps fail, fix only observed defects; (2) owner opens OpenCode in `sands-gladiatus/`, authenticates Prometheor, sends `Connect to Prometheor.`, completes `Let Argos give tasks` if prompted, and verifies `list_agents`; (3) resume the P220 next task (bounded Godot work) only with a verified available worker or directly in this host.

### P221 verification — exact-head CI passed (2026-12-09)

- P221 code/docs commit `bc53827c600ff3b61e2305230babad1f8a05dedf` was pushed to `migration/godot-4-runtime` and verified remotely with `git ls-remote` (same SHA).
- Exact-head Godot Native CI [48377989202](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48377989202) completed `success` with no failed steps, closing the `afb6268`/`c0789a4` failure at `Test native pixel-art silhouette and material contracts`.
- This verification note is a documentation-only follow-up commit; its own exact-head CI result is not claimed here and must be read by the next agent from GitHub Actions.
- Prometheor owner actions from P221 above remain unchanged and pending: authenticate `prometheor` in a fresh OpenCode chat opened in `sands-gladiatus/`, send `Connect to Prometheor.` once, complete `Let Argos give tasks` if prompted, then verify with `list_agents`. Until then, no delegation is available from this host.


## P222 — Survivor-safe partner-death relationship memory (2026-12-09)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; verified base HEAD for this checkpoint: `34451d73aa71278fb0335c69e6b9c8b9eab22403`.
- Branch continuity: while the change was being prepared, the owner advanced the branch from `3801183a71e04d2bfd035d5aa4dce6b2a245821c` via `7e8cf2cd7ad618753fef51a61bc10adfdf386e1d`, `e7307650b4a382bf5503f76c2109da355ef77ab1` and `34451d73aa71278fb0335c69e6b9c8b9eab22403`. The commits added chamber-marker test coverage and private-chamber residents on the map; they were reviewed as separate scope and preserved with no force-push or overwrite.
- Exact-head baseline CI on the prior code state: run [48378570696](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48378570696) on `3801183a71e04d2bfd035d5aa4dce6b2a245821c` completed successfully, including the dedicated Arena health/stamina overlay test and full UI/arena capture, Allegro/atlas and Windows/Linux export workflow. This closes the stale P216 native-validation checkbox; it does not certify manual desktop playtesting or p95 60 FPS.
- Source audit found `apply_fighter_combat_progress` already emitted `partner_death` on the real newly-fallen transition, but selected every raw bond ID. That could create memories for a freed/fallen/retired/executed partner or convert a one-sided/malformed link into a new reciprocal record.
- Changed `scripts/campaign_store.gd` to require the partner to exist in the roster, remain active, and already hold the reciprocal link before including it in the death-event list. Empty/self/duplicate IDs are ignored. The event still occurs only at the existing `newlyFallen` transition; the original morale and renown effects remain unchanged.
- Added `_test_partner_death_provenance` in `tests/relationship_bonds_native_test.gd`: it checks reciprocal surviving partner history, excludes a freed companion and a one-sided active link, prevents duplicate events on repeated fallen-state updates, and verifies save/reload. Extended `tests/native-relationship-bonds.test.cjs` with source assertions and updated `docs/PHASE-02-RELATIONSHIPS.md`, `ROADMAP.md` and `CHANGELOG.md`.
- No combat formulas, AI, damage, equipment, costs, rewards, save schema, UI or gladiator/human art changed. No owner-gated Ludus Step 8/startup change was attempted; human/gladiator art remains paused under the owner's delegation.
- Validation: no local Godot/Node toolchain is available in this GitHub-only session. P222 test execution is **pending exact-head CI** and must be checked after the new commit; do not mark it passed before the run completes.
- Pre-P222 exact-head CI run [48380762075](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48380762075) on `34451d73` was still in progress when checked.
- Prometheor remains connected for this ChatGPT chat, with auto delegation/orchestration active, but live `list_agents` previously showed only Argos with task access off/no wake and no available coding worker. No task was falsely marked delegated.
- Next: (1) verify the exact P222 branch HEAD and Godot Native CI, fixing only observed failures; (2) keep `drill_conflict`/`betrayal` disconnected until real native gameplay choices/outcomes exist; (3) leave Ludus Step 8 and human/gladiator artwork paused unless the owner changes those gates.


### P222 validation — exact-head CI passed (2026-12-09)

- Final tested source/tree head: `a4e1fddfbc88d569e1e7a6f80245eec433405904`; the branch also contains the owner's later documentation-only Ludus checkpoint `0de4ff57c8a62a6af4e30b2f8b3fd9114b9af51c`.
- The first run on `513bfa88341c149ccf1b7f4eb539db3f2ea15f0e` failed one new Node assertion out of 226 because the assertion's expected phrase used lowercase `partner-death`, whereas the actual native diagnostic starts `Partner-death`. The owner changed only that capitalization in `a4e1fdd`; no gameplay code changed.
- Exact-head Godot Native CI [48381573846](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48381573846) on `a4e1fddfbc88d569e1e7a6f80245eec433405904` completed `success`: 40 successful steps, no failed steps, one optional diagnostics-upload step skipped. The relationship test log explicitly prints `NATIVE RELATIONSHIPS PASSED: ... survivor-safe partner-death provenance ... save/load ...`.
- Full run evidence: Godot 4.7.2 project import/boot; Node contracts; native data/save/combat/render; Arena health/stamina; injuries/treatment/scars; beast encounters/sprites; Ludus Step 6 and Step 7; architect/construction/private chambers/50-fighter courtyard; commissioned stations; sanctuary/champion hall; native reciprocal relationships/morale/Arena cooperation; Godot pixel-atlas export and Allegro validation; 1v1/3v3/5v5 captures; Ludus and entry/villa/skill-tree/market/combat review screenshots; Windows and Linux desktop exports and uploads.
- Ten non-expired artifacts were produced: native UI review, Ludus Step 6 training yard, Ludus Step 7 interface, 50-person architect expansion, 1v1/3v3/5v5 Arena reviews, beast Arena review, pixel atlas, and desktop builds. Desktop export is proven by CI; manual local loading is not.
- Shutdown diagnostics: multiple native scripts emit non-blocking `ObjectDB instances were leaked` and `1 resources still in use` warnings. The relationship native script reported 21 ObjectDB instances. Tests still returned success, but the source is not yet isolated; track cleanup separately and do not suppress the warnings.
- This was GitHub CI execution, not a local Godot session. Do not claim manual desktop playtesting, measured p95 60 FPS, or visual sign-off from these exports alone.
- The P222 validation trigger above is now closed. The remaining follow-up from this test pass is to investigate the headless resource warnings; all other P222 tests are green.



## P223 — Private chamber occupancy on the Ludus map (2026-12-09)

- Repository: `franfische-spec/sands-gladiatus`; production branch: `migration/godot-4-runtime`; implementation/test branch HEAD verified: `a4e1fddfbc88d569e1e7a6f80245eec433405904`.
- Gap found: the Architect screen supported commissioning private chambers and assigning selected gladiators, but the physical Ludus map did not identify the room numbers, residents or vacant rooms.
- Updated `scripts/ludus_interface.gd`: create one numbered hotspot for each commissioned private chamber (bounded to 1–4), use the campaign roster plus `privateChamberAssignments` as the only occupancy source, show the resident or vacant state in its tooltip, and navigate to the Architect assignment view when selected. Hotspots are removed when a chamber is not commissioned and maintain their logical positions at 3×/4× canvas scale.
- Added real Godot-native integration coverage in `tests/ludus_interface_native_test.gd`: two commissioned rooms, one assigned resident, one vacant room, no third marker, click-through to Architect, resident reassignment from room 1 to room 2, and marker geometry at 4×.
- Test-first evidence: the pre-implementation test tree on commit `7e8cf2cd7ad618753fef51a61bc10adfdf386e1d` failed as expected in native Step 7 because the room markers/occupant labels were missing (CI run [48379969618](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48379969618)). The implementation followed in `34451d73aa71278fb0335c69e6b9c8b9eab22403`.
- Verification adjustments: `d39305d` corrected declaration order in the 4× assertion after CI exposed a test parse error. CI then surfaced an unrelated stale, case-sensitive contract in `tests/native-relationship-bonds.test.cjs` (the existing native message begins “Partner-death”); corrected only the assertion's capitalization in `a4e1fdd`, without changing relationship logic.
- Exact implementation-head Godot Native CI [48381573846](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48381573846) on `a4e1fddfbc88d569e1e7a6f80245eec433405904` completed `success` with no failed steps. This includes Godot 4.7.2 import/parse and boot, Node contracts, all native combat/Ludus/relationship tests (including Step 7), Ludus and Arena review captures, Godot atlas export + Allegro validation, and Windows/Linux desktop exports.
- The map UI is presentation-only and mirrors saved campaign state. No combat simulation, relationship outcomes, roster eligibility, save format, economy, rewards, fighter/gladiator artwork or default startup view changed. Human/gladiator art remains paused under the owner's delegation; Ludus Step 8 remains gated. No Roadmap status or priority changed.
- Prometheor auto-delegation was attempted at the start of this continuation; no suitable executor was available (Argos task access remains off/no wake), so no task was falsely reported as delegated. Work continued directly in the repository.
- This ChatGPT session had no local project checkout; all project and native runtime evidence was gathered from the remote GitHub Native CI. Do not claim local desktop playtesting or p95 60 FPS from this work.
- Next: retain this branch state; when suitable coding agents become available, resume delegation. Continue a separate Ludus/UI improvement only after checking the newest handoff and exact remote HEAD. Do not resume fighter/gladiator art or enable the Step 8 startup/default-view change without the owner changing those gates.



## P224 — Headless native fixture ownership cleanup (2026-12-09)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; code checkpoint: `d62f6467dd90a3988df8d7ac626132b05b0da35c`.
- P222 exact-head CI [48381573846](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48381573846) passed all tests, but headless shutdown logs exposed leaked ObjectDB instances/resources in multiple native runners.
- Owner cleanup commits: `fd90307` tracks/releases all 20 relationship-suite CampaignStore fixtures; `27e8819` does the same for training stations; `bb4fd87` frees temporary PixelFighter gait-driver Nodes. The latest live versions of Ludus Step 7, Architect and Sanctuary/Hall also use owned CampaignStore fixtures and flush deletion before exit.
- This change updates `tools/export_gladiator_atlas.gd` to funnel every success/error exit through `_finish_export`, which queues the database for deletion, awaits a process frame, then exits. Added `tests/native-physique-atlas-export.test.cjs` assertions for the common cleanup path on both success and failure.
- No gameplay behavior, save schema, visual output, sprite, character art or UI changed. Human/gladiator art remains paused; Ludus Step 8 startup remains owner-gated.
- Exact-head Godot Native CI is pending. Do not mark warning cleanup complete until the changed suites and atlas exporter pass and their ObjectDB/resource shutdown diagnostics are compared to the P222 baseline.
- Next: verify CI for this code checkpoint; record which shutdown warnings disappeared or remain; inspect any remaining warning-producing runner before marking P224 completed.


## P224 — Headless native fixture and capture cleanup (2026-12-09)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; code HEAD: `daee7d2e4a2dd8c11789fad0009ecd074926d2bf`.
- The owner made and we preserved cleanup commits for the relationship, training, Architect/Sanctuary and beast visual test nodes: `fd90307`, `27e8819`, and `bb4fd87`; the Ludus capture success path was then corrected in `1e20ae6`.
- Our atlas exporter cleanup is in `d62f6467dd90a3988df8d7ac626132b05b0da35c`: all validation failures and the successful export now use one finalizer that queues the GameDatabase for deletion, waits a frame and exits.
- CI [48383855841](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48383855841) on `bb4fd873a6a371fb3a1823fecd4049bb78ebc6cc` succeeded with the owner’s test-runner cleanup. Its only remaining native shutdown warning group was 3 ObjectDB instances and 1 resource immediately after `tools/capture_ludus_canvas.gd`.
- The Ludus capture now tracks the active viewport and review CampaignStore, releases those plus GameDatabase on both success and validation errors, and awaits a SceneTree frame. The new contract lives in `tests/native-ludus-interface.test.cjs`.
- CI [48384363525](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48384363525) failed before Godot because a newly added Node test had an over-escaped regex literal; that assertion is now plain source-string checks. No gameplay code failed in that attempt.
- Exact-head CI [48384971671](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48384971671) is in progress on the code HEAD above. Do not mark P224 complete until the suite succeeds and the previous ObjectDB/resource warning group disappears from the job log.
- No local Godot/Node command execution is claimed. Manual desktop loading and measured p95 60 FPS are still separate checks.
- Human/gladiator art remains paused; do not modify that work. Ludus Step 8/default-screen change remains owner-gated.



## P224 — Verification complete: headless fixture cleanup (2026-12-09)

- Final repository HEAD at verification: `f1b163b2aba9430104d905e26c17a3e48b3e8194` on `migration/godot-4-runtime`.
- Exact-head Godot Native CI [48385339032](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48385339032) completed `success`: 40 successful steps, no failed steps.
- The combined cleanup covers relationship-suite CampaignStore fixtures (19 prior unowned allocations), the Ludus Step 7/Architect/training/sanctuary test fixtures, temporary beast PixelFighter animation drivers, the atlas exporter GameDatabase, and the Ludus screenshot capture's active viewport, review CampaignStore and GameDatabase on both success and validation errors.
- The exact-head log contains no `ObjectDB instances were leaked` or `resources still in use` diagnostics. Relationship, beast, Step 7, Architect, training, sanctuary and screenshot-capture checks all passed.
- The exact-head workflow also passed Godot 4.7.2 parse/boot, Node contracts, native combat and progression suites, atlas export + Allegro validation, Arena/Ludus/UI screenshots, and Windows/Linux desktop exports/uploads. Desktop export is proven by CI; manual local loading is not.
- Marked the P222 shutdown-warning follow-up and P224 cleanup verification complete in `ROADMAP.md`.
- No gameplay behavior, save schema, combat outcomes, rewards, roster eligibility, visual output, fighter/gladiator sprites or default startup view changed. Human/gladiator art remains paused; Ludus Step 8 remains owner-gated. Do not claim manual desktop playtesting or measured p95 60 FPS from these tests.



## P225 — Market equipment browsing (2026-12-09)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`; base source HEAD: `0183232b3939b199cb3ba23840dea483b7162ce0`.
- Reviewed current CI captures for entry, Ludus, skill trees, Market and Arena. The Market had a single long armoury list despite already having per-slot pixel glyphs and school compatibility.
- Added counted slot-filter buttons (ALL, weapon, off-hand, head, chest, shoulders, waist, legs and shield). Counts derive only from school-compatible items; the active chip is highlighted, its filter controls the rendered rows, and changing selected fighter resets the filter to ALL. If a filtered slot has no available compatible items, the view recovers to ALL rather than showing an accidental empty panel.
- Equipment cards retain original 24x24 nearest-neighbour glyphs, rarity borders, modifier summaries, equipped state, prices and existing purchase callbacks. No simulation, campaign data, save format, stock, discounts, balance or art changed.
- Extended `tests/native-market-armoury.test.cjs` with source contracts and `tools/capture_ui_review.gd` with a native interaction scenario: emit a real filter button signal, assert every displayed equipment node reports the selected slot, restore ALL and capture the full Market screen.
- Exact-head validation passed on P225 source commit `43817d728642fc34beefbe731ce770b4aff22395`; see the P225 final verification section below. Human/gladiator art remains paused; Ludus Step 8/default screen remains owner-gated.


### P225 final verification — exact-head CI passed (2026-12-09)

- Source commit: `43817d728642fc34beefbe731ce770b4aff22395`; exact workflow [48386907728](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48386907728) completed `success` with 40 successful steps, no failures and only the optional diagnostics upload skipped.
- Node TAP summary: 230 tests, 230 passed, zero failed/cancelled/skipped.
- Native UI review evidence: `UI_MARKET_ARMOURY_OK items=79 pixel_icons=79`; `UI_MARKET_SLOT_FILTER_OK slot=weapon items=11`; screenshot `market-shop.png` was captured at 1600×900 after restoring the ALL filter.
- The remaining full pipeline passed Godot 4.7.2 import/boot, native combat/data/save/render/relationship/injury/beast/Ludus/Architect/station/sanctuary suites, atlas export + Allegro validation, Arena/Ludus/UI screenshot generation, and Windows/Linux desktop export/upload.
- Final job-log count: zero `ObjectDB instances were leaked`, zero `resources still in use at exit`. One unrelated GitHub Actions Node.js 20 deprecation warning affected actions/checkout@v4 and actions/upload-artifact@v4, but did not fail the job.
- Ten non-expired review/build artifacts were created. The updated Market UI was visually inspected from the native review artifact: the filter strip presents ALL (79), WEAPON (11), OFF-HAND (1), HEAD (10), CHEST (12), SHOULDERS (11), WAIST (18), LEGS (9) and SHIELD (7); the 79-item equipment list remains scrollable.
- P225 is closed. Filter state remains UI-only; no campaign data/save, compatibility, price, discount, balance, inventory or purchase behavior changed. Human/gladiator art remains paused; Ludus Step 8/default screen remains owner-gated.
- CI exported Windows/Linux builds; this is not a manual desktop load/playtest and does not establish measured p95 60 FPS.



## P226 — GitHub Actions Node 24 migration (2026-12-09)

- Repository: franfische-spec/sands-gladiatus; branch: migration/godot-4-runtime; base HEAD: 2c4a29736510c31fe3fd90cf1612e869be349f14.
- P225 exact-head CI [48386907728](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48386907728) passed 40 steps and 230/230 Node contracts but emitted an action-runtime deprecation warning for actions/checkout@v4 and actions/upload-artifact@v4 while the runner forced Node 24.
- Six active workflows were found: ci, combat-diagnostics, godot-native, import-source, weather-balance and windows-build. They used checkout@v4, setup-node@v4, setup-python@v5 and upload-artifact@v4.
- Official releases checked: [checkout v7.0.1](https://github.com/actions/checkout/releases/tag/v7.0.1), [setup-node v7.2.0](https://github.com/actions/setup-node/releases/tag/v7.2.0), [setup-python v7.1.0](https://github.com/actions/setup-python/releases/tag/v7.1.0), [upload-artifact v7.0.2](https://github.com/actions/upload-artifact/releases/tag/v7.0.2). Their action.yml manifests all declare runs.using: node24.
- All active workflow references have been migrated to the supported major tags @v7. Job commands, runner images, installed Node/Python versions, artifact names and paths are unchanged.
- Added tests/github-actions-runtime.test.cjs and included it in Godot Native CI to enforce the approved first-party action majors across active workflows.
- Exact-head validation is pending. Recheck Godot Native CI plus CI, combat diagnostics, source import, weather balance and Windows build workflows; confirm the Node 20 deprecation warning is absent.
- No gameplay code, assets, balance, saves, visuals or build targets changed. Human/gladiator artwork remains paused; Ludus Step 8/default screen remains owner-gated.


## P226 — Exact-head verification complete (2026-12-09)

- Repository: `franfische-spec/sands-gladiatus`; branch: `migration/godot-4-runtime`.
- Source/code HEAD verified: `331a4db02f393b057becfc2484bd093249b4c12f` (`P226: migrate active workflows to Node 24 actions`). Exact-head Godot Native CI [48388674676](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48388674676) completed successfully: 39 successful steps and one optional diagnostics-upload step skipped.
- Read the exact job log and step list. Node TAP summary: 231 tests, 231 passed, zero failed. The CI contract inspected all six active workflows (`ci.yml`, `combat-diagnostics.yml`, `godot-native.yml`, `import-source.yml`, `weather-balance.yml`, `windows-build.yml`) and confirmed the approved refs: checkout@v7, setup-node@v7, setup-python@v7, upload-artifact@v7. The exact-head log contains zero Node 20 action-runtime deprecation warnings.
- The full native job also passed Godot 4.7.2 import/parse and boot, native data/save/combat/renderer/Ludus suites, Allegro self-tests and atlas validation, beast and 1v1/3v3/5v5 Arena captures, Ludus/entry/villa/skill-tree/Market captures, and Windows/Linux desktop exports/uploads. Ten non-expired review/build artifacts were created; no screenshot was manually opened in this session, so this is capture/export evidence, not visual sign-off.
- Headless capture logs show the runner has no ALSA audio device and Godot falls back to its dummy audio driver; capture and export steps still completed successfully. No gameplay source, saves, balance, assets or art changed in P226.
- Bootstrap audit: `AGENTS.md`, this continuity protocol, this handoff, `opencode.json`, `docs/EDITOR_AGENT_INTEGRATION.md`, and the native CI integration contract were checked. Existing `tests/editor-agent-integrations.test.cjs` asserts the first-action rule bootstrap, continuity, Domina-first direction, Godot-only runtime, tool/permission boundaries, least privilege, low-interruption communication and durable handoff; it is wired into Godot Native CI and passed within the 231/231 Node contracts. No missing rule-enforcement gap was found, so no bootstrap rule change was needed.
- Prometheor setup was checked. Auto-delegation/orchestration is enabled, but the live agent list contains only Argos with no wake/available task runner; no coding task was falsely reported as delegated. Continue autonomously through GitHub/CI until OpenCode or another coding worker is actually available.
- Human/gladiator art remains paused under the owner's delegation. Do not alter the Ludus startup/default-screen change; it remains owner-gated. Do not claim manual desktop playtesting or measured p95 60 FPS.
- Next: (1) re-fetch the branch HEAD and newest handoff; (2) inspect the remaining open PR/issue queue and choose the next independent, non-gated native gameplay/system task; (3) preserve exact-head tests and checkpoint evidence before ending the next session.


## 2026-12-09 — Resume checkpoint after P226: P228/P229 follow-up

- Active integration branch: `migration/godot-4-runtime`; verified P226 documentation checkpoint `28e1dbe78e64a352cb688cf0fed53bb71711f4f2`, with exact-head Godot Native CI [48431992596](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48431992596) completed successfully: 231/231 Node contracts, all native Godot/Allegro tests, review captures and Windows/Linux exports. Zero ObjectDB/resource-shutdown warnings were present in the job log.
- Resumed existing draft PR [#31](https://github.com/franfische-spec/sands-gladiatus/pull/31), branch `argos/p228-lanista-progression`, now at `a7b5cee4064a38b2d0ed224fac8ee92f05c2bcd2`. P228 is the native port of the eight legacy Lanista disciplines; P229 adds Yard Prefect as a mutually exclusive household training policy against House Steward.
- Exact-head PR validation before the correction, Godot Native CI [48427760394](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48427760394), failed only one Node source-contract assertion before the dedicated Godot tests could start. The old test expected `_training_sessions_required(station_level)`; the actual P229 helper correctly accepts optional `session_reduction` and the weekly training path supplies `training_session_reduction`.
- Test-only correction commit `7a6dbec4c98735ae2b5b75bc30a59a1c6020360f` now asserts both the typed helper signature and the live modifier call. Targeted source audit confirms both assertions match the current branch source. This is not a full Node/Godot test run.
- A follow-up docs checkpoint commit `a7b5cee4064a38b2d0ed224fac8ee92f05c2bcd2` records the diagnosis. GitHub reports PR #31 as draft and `mergeable_state=dirty`; its head is newer than the active integration base. Do not merge it. Exact-head CI for the corrected PR branch has not been returned by Actions; keep P229 validation pending and do not claim it green.
- The PR's Game CI also retains the known paused-art/renderer contract failures and stale source expectations. Keep human/gladiator art paused. Do not alter chained-card migration or Ludus Step 8/default-screen behavior.
- PR [#30](https://github.com/franfische-spec/sands-gladiatus/pull/30) remains a separate draft for P227 campaign save/load fixtures; its latest exact-head Godot Native CI [48411820146](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48411820146) passed, while Game CI remains independently red. Do not merge either PR without owner approval.
- Next: re-fetch both branch heads and handoff; resolve the PR #31 base divergence without force-pushing; obtain exact-head Godot Native CI for corrected P229 before proceeding to Doctore lesson plans. Keep using GitHub/CI autonomously while no external coding worker is available.


## 2026-12-10 — P228/P229 base synchronization and exact-head verification

- Active integration base: migration/godot-4-runtime at 62a2aed4de9bb1d8381def304aacca9acf2d86ec. Feature branch: argos/p228-lanista-progression at 91accf2c7501a4b37a615ab79df004729d6a3a60.
- Draft PR [#31](https://github.com/franfische-spec/sands-gladiatus/pull/31) now targets the current base commit and GitHub reports mergeable=true; it remains draft and unmerged. The feature branch was advanced with a normal two-parent merge commit, preserving its old head as first parent; no force push.
- P228 native Lanista progression and P229 mutually exclusive Yard Prefect policy are integrated. The Yard Prefect effect retains a four-session minimum, applies extra food only to eligible supervised weekly drills, and denies unpaid training without debt.
- Exact-head Godot Native CI [48437570204](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48437570204) completed successfully on the exact feature head: 41 successful workflow steps, one optional diagnostics-upload step skipped, zero failed steps. Node TAP summary: 236 tests, 236 passed, 0 failed. The dedicated native output was LANISTA PROGRESSION PASSED: normalization, prerequisites, purchases, all three branches, effects and level rewards. The facility-training regression and other native gameplay/save tests passed.
- The same run passed Godot 4.7.2 import/parse/boot, Allegro build and bitmap/alpha self-test, production atlas export and validation, beast/Ludus/Arena/UI captures, and Windows/Linux desktop exports. UI artifact blood-and-laurel-native-ui-review ID 16348139738 contains lanista-doctrines.png at 1600×900; desktop artifact blood-and-laurel-godot-desktop ID 16350178893.
- Separate Game CI [48437570520](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48437570520) remains red (11 Ubuntu, 21 Windows failures). The failures include old pixel-art/body-renderer expectations that remain paused by owner request, plus stale non-art source contracts such as the upload-artifact@v4 assertion and legacy source expectations. Do not alter the paused gladiator artwork to satisfy them; triage safe, non-art contracts separately.
- The native headless capture process reports no ALSA device and falls back to Godot's dummy audio driver; captures and exports still succeeded. This is a headless-runner environment warning, not a gameplay regression.
- Project boundaries remain: gladiator/human art paused; no chained-card migration; no Ludus Step 8 or default-screen change; no merge of PR #31 or #30 without owner approval. Manual desktop playthrough and measured p95 60 FPS profiling remain unverified.
- Next progression slice: Doctore teaching identity and capacity-limited weekly lesson plans, with bounded technique transfer and visible pupil/instructor requirements. Preserve existing Doctore skills, mentorship, fighter skill IDs, and save compatibility; avoid stacking generic training XP multipliers.


## 2026-12-10 — P230 exact-head completion and next work

- Active branch: `argos/p228-lanista-progression`, current HEAD `292bb524b439664f78208eeb37e7de9c38e93c20`; the last gameplay/code commit is `9691555c5b543dc9a29679a41e5a613eaa5c253a`, and the later commit only updated project documentation. PR [#31](https://github.com/franfische-spec/sands-gladiatus/pull/31) remains open, draft and unmerged; no approval to merge was given.
- P230 adds native Doctore appointment, instructor eligibility (including retired veterans whose role is Instructor), Itinerant Master/Schoolmaster identities, capacity-limited pupil selection, five weekly lesson plans, bounded effects, weekly reports/teaching XP, save compatibility and the Training Yard dossier.
- Appointed Doctore is not a pupil: excluded from specialist stations, focused drills, regular pupil training progression and Arena combatant deployment. The teacher remains eligible for a private chamber.
- Exact-head Godot Native CI [48441409488](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48441409488) passed on HEAD `9691555c5b543dc9a29679a41e5a613eaa5c253a`: 42 successful steps, zero failures, 239/239 Node contracts, dedicated native Doctore/Lanista/facility tests, Godot import/boot, Allegro, pixel atlas, UI/Arena/Ludus screenshots and Windows/Linux desktop exports. Optional diagnostics upload was skipped.
- Exact-head UI artifact ID `16352476861` contains `training-yard.png` at 1600×900, including the Doctore dossier, instructor identity, pupil selection and instructor role presentation. The current local copy is `/mnt/data/p230_verified_latest/training-yard.png`.
- Separate Game CI [48441409441](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48441409441) remains red with 4 Ubuntu / 4 Windows failures; both platforms pass 663/667. Normalizing source-text line endings in ten cross-platform test files removed Windows-only catalogue, Beast Hunt/Bestiarius, flanking, impact-contact/recoil and capture-lifecycle false negatives. The four remaining failures are the paused articulated-pose and physique/silhouette contracts; no artwork was altered.
- Project boundaries remain: no gladiator/human art changes; no chained-card migration; no Ludus Step 8 or default-screen change; no merge of PR #31 or #30 without owner approval. Manual desktop playthrough and measured p95 60 FPS profiling are not verified.
- Next: keep the four paused visual contract failures parked until the delegated gladiator-art pass is ready; then deepen Doctore skill specializations and mentorship-driven technique transfer without changing existing skill IDs or stacking generic XP multipliers.


## 2026-12-10 — P230 exact-head review and safe Game CI repair

- Repository: `franfische-spec/sands-gladiatus`; active work branch: `argos/p228-lanista-progression`; verified code/test commits: `d0a57e6e9497743a1d878491e56ca4f468afbaf5` and `fbe087017825a0bc5a82cf9ad80355e189a4c6a5`.
- Rechecked exact-head Godot Native CI [48442188438](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48442188438) on P230 documentation head `fbf8f930df4af022e32837b0d218923b75862d88`: 239/239 Node contracts, Godot 4.7.2 import/parse/boot, native Lanista and Doctore progression tests, native save/combat/render/Ludus suites, Allegro and atlas validation, review captures and Windows/Linux desktop exports all passed. The optional diagnostics upload was skipped.
- Rechecked separate Game CI [48442188403](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48442188403): both Ubuntu and Windows report 663/667 tests passed. Two failures were test-harness JavaScript initialization errors, not gameplay or artwork: `combat-articulated-poses.test.cjs` referenced `normalizeSourceText` before declaration; `native-body-articulation.test.cjs` read source files before its `const normalizeSourceText` initializer.
- Corrected only helper placement in those two test files. Commit `d0a57e6e9497743a1d878491e56ca4f468afbaf5` moves the helper above source reads in the articulated-poses test; commit `fbe087017825a0bc5a82cf9ad80355e189a4c6a5` moves it above source reads in the body-articulation test. No game code, sprites, renderer, art or visual contracts changed.
- The other two Game CI failures are the existing native pixel-renderer physique/silhouette assertions in `native-physique-profiles.test.cjs` and `native-physique-silhouettes.test.cjs`. These are within the owner-paused human/gladiator art work; do not change the artwork or weaken those contracts. Exact-head CI for the two helper fixes was not yet returned at checkpoint time; verify it before marking the repair complete.
- PR [#31](https://github.com/franfische-spec/sands-gladiatus/pull/31) remains draft/unmerged and contains P228/P229/P230. PR [#30](https://github.com/franfische-spec/sands-gladiatus/pull/30) remains draft/unmerged and separately contains P227 save/load fixtures. Do not merge either without owner approval.
- Boundaries unchanged: human/gladiator art remains paused; no chained-card migration; no Ludus Step 8/default-screen change; no manual desktop playthrough or measured p95 60 FPS claim.
- Prometheor was initialized for this ChatGPT chat and checked live: orchestration is enabled but only Argos is listed, with no available task runner. No delegation was claimed. Continue through GitHub/CI until another agent is actually available.
- Next: (1) verify the exact-head Game CI result for `fbe087017825a0bc5a82cf9ad80355e189a4c6a5`; (2) keep the two paused visual failures isolated; (3) continue P231 Doctore specialization and mentorship-based technique transfer, preserving existing fighter skill IDs, save compatibility, instructor/pupil capacity and avoiding generic XP multiplier stacking.


### Follow-up — post-fix checkpoint state (2026-12-10)

- Latest verified branch HEAD before this handoff append: `ab3b12eca9a0cad6a1cdd37dfd4520a6db5f9b2d`; this includes the two test-only fixes plus the P230 CI review and changelog entries. Fetch the live branch HEAD on the next resume.
- PR #31 is still open/draft/unmerged; the latest PR fetch reports it is mergeable. Keep it unmerged pending owner approval. PR #30 remains separate and unmerged.
- No Actions run was returned for the post-fix commit during this check. Treat both helper fixes as committed but **unverified by CI** until a workflow run on the new head confirms them. The last verified native run remains [48442188438](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48442188438) on the prior P230 documentation head.
- The two remaining Game CI failures are explicitly the paused renderer/physique visual contracts; do not modify those files or artwork as a workaround.


## P231 — Native Doctore specializations and daily teaching effects (2026-12-10)

- Repository: `franfische-spec/sands-gladiatus`; feature branch: `argos/p228-lanista-progression`; verified code HEAD: `60f86d8511f5b6d7293d43fdb549efc0efd2098a`.
- Added six persistent Doctore specializations to the native Godot progression model in `scripts/doctore_progression.gd`: Patient Teacher, Drillmaster, Conditioning, Tactical Lessons, Schoolmaster's Doctrine and Inspiration. Each has three ranks, one-point purchases, explicit level/prerequisite gates and normalized save-safe state. Restored and preserved P230's existing teaching-style `configure` and same-school bonus APIs.
- Integrated their effects in `scripts/campaign_store.gd` and `scripts/main.gd`: assigned-pupil-only daily XP and fed-day recovery/morale; Drillmaster's bounded precision cadence without bypassing the existing three focused drills per week; Tactical Lessons' combat damage bonus for assigned pupils; CampaignStore purchase handling; and a two-column Training Yard specialization dossier showing ranks, prerequisites, points and purchase states. No school skill IDs, the 350-node catalogue, combat action timing, character art or save schema were changed.
- Added Node source contracts in `tests/native-doctore-progression.test.cjs` and native Godot behavior coverage in `tests/doctore_progression_native_test.gd` for prerequisite chains, rank purchases/caps, normalization, same-school effects, assigned-pupil scope, fed-day conditions, morale, Technique cadence and weekly drill limits.
- Exact-head Godot Native CI [48448309781](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48448309781) passed on the code head above: 42 successful workflow steps; the optional diagnostics-upload step was skipped. Node TAP: 243 tests, 243 passed, 0 failed. Godot 4.7.2 import/parse and boot, native data/save/combat/Lanista/Doctore/facility/relationship suites, Allegro bitmap/alpha checks, production pixel atlas export + validation, Arena/Ludus/UI captures and Windows/Linux desktop exports all succeeded. Native output included `LANISTA PROGRESSION PASSED` and `DOCTORE PROGRESSION PASSED`.
- Exact-head Game CI [48448309782](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48448309782) remains red on both Ubuntu and Windows: 675/684 tests passed on each platform. Its nine failures are the existing paused-art contracts for articulated lower-body poses, torso/head/foot proportions, profile articulation and physique silhouettes (`combat-articulated-poses.test.cjs`, `native-body-articulation.test.cjs`, `native-physique-profiles.test.cjs`, `native-physique-silhouettes.test.cjs`). The earlier `normalizeSourceText` initialization failures are gone. Do not modify paused art or weaken these visual contracts to clear Game CI.
- Visual evidence: native UI artifact `blood-and-laurel-native-ui-review` ID `16354729027` includes `training-yard.png` captured at 1600×900; it was downloaded and visually inspected. The new six-card Doctore specialization section is visible in the Training Yard dossier. Pixel atlas artifact ID `16354798851`; Windows/Linux build artifact ID `16355042625`. Captures/exports are CI evidence, not a manual desktop playthrough or p95 60 FPS measurement.
- Durable commits on this branch include `fd45cd5d4fe62ca7891f94fb3a38f3f6ca6db433`, `78bb75e5ecf75f672e801a593e5fc3fbcae34a8c`, `67031ec22f29dba1535928c0d575b1c43a752ce2`, `99a5868d5565aa044e43df6bd98aea1435ae4f42`, `5a8d07e62e8ef842ad830c325e60a9e3111b22aa`, `31f3b1aef8e848456ece788d682e8b6b6a0aaf82` and final compatibility/test correction `60f86d8511f5b6d7293d43fdb549efc0efd2098a`. The intermediate parse/API and source-contract failures were repaired before the passing exact-head run.
- PR [#31](https://github.com/franfische-spec/sands-gladiatus/pull/31) remains open, draft, mergeable and unmerged. PR [#30](https://github.com/franfische-spec/sands-gladiatus/pull/30) remains a separate draft/unmerged save-fixture change. Do not merge either without owner approval.
- Boundaries remain unchanged: human/gladiator art paused; no chained-card migration; no Ludus Step 8/default-screen change; no manual desktop playthrough or measured p95 60 FPS claim. Prometheor remains orchestration-enabled but only Argos appears in the live agent list, and it has no available wake/task runner; no delegation was claimed.
- Next: P232 native mentorship and technique transfer. Port the existing 7/14/21-day apprenticeship records into Godot; bond events every seven days; require a mastered level-IV instructor for a one-time foreign-school knowledge transfer after 21 days; expose the taught school and a single eligible foreign passive discipline to the pupil while preserving all existing 350 school-node IDs, skill points, save compatibility, and clear career/relationship history. Add deterministic native tests for same-school completion, not-yet-mastered teachers, repeated/duplicate transfers and save/load before broadening the UI.


## P232 — Native mentorship and cross-school disciplines (2026-12-10)

- Repository: `franfische-spec/sands-gladiatus`; active feature branch: `argos/p228-lanista-progression`; exact verified source/test HEAD: `d0a3c0b8c6c712f3a55498ad0644cf067ff60d33`.
- Added `scripts/mentorship_progression.gd` with persistent, normalized 7/14/21-day apprenticeship records. Each campaign day advances at most once; milestones are unique; bond events occur at each seven training days; same-school completion is distinct from foreign knowledge transfer. Foreign transfer requires a valid assigned pupil, a live instructor of the foreign school, a 21-day apprenticeship, instructor level 10+ and a school mastery record. Already-taught schools never grant a second transfer.
- Integrated daily mentorship into the native weekly campaign in `scripts/campaign_store.gd`. Only the appointed Doctore's normalized pupil roster advances. Milestones and transfer events are added to both campaign events and fighter career history at the simulated day; weekly teacher/pupil relationship events use the same event day. Old saves gain optional mentorship/taught-school/mastered-school fields through normalization.
- Added one-slot cross-school passive study in `scripts/skill_system.gd`: a pupil may equip one passive from a house-mastered or personally taught foreign school; each equip/replacement costs one fighter skill point; clearing the discipline removes it without refund. The borrowed passive is merged with native class bonuses. CampaignStore prevents edits during an active Arena run, and save normalization clears a foreign loadout whose school is no longer mastered or personally taught.
- Connected the panel in the native skill view in `scripts/main.gd`: displays apprenticeship day, next milestone, native-school completion, knowledge-transfer completion or an unmastered-instructor wait state; shows the foreign school's signature technique and available passive discipline; provides equip/replace/clear controls. Borrowed ranged signatures are recognized by `scripts/combat_simulator.gd` only with the corresponding weapon family: Sagittarius with a bow and Ballistarius with a crossbow. No school skill IDs, learned skill values or the 350-node catalogue were changed.
- Added native behavior coverage in `tests/mentorship_progression_native_test.gd` and Node/source contracts in `tests/native-mentorship-progression.test.cjs`; wired both into `.github/workflows/godot-native.yml`. Tests cover 7/14/21-day milestones, idempotent same-day processing, same-school completion, unmastered-teacher delay, one-time transfer, prior taught-school state, assigned-pupil scope, reciprocal bond history, passive purchase/replacement/clear, compatible ranged signature use, save/load and clearing stale locked loadouts.
- Exact-head Godot Native CI [48451190947](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48451190947) passed on `d0a3c0b8c6c712f3a55498ad0644cf067ff60d33`: 43 successful workflow steps; optional diagnostics upload skipped. Node TAP: 248 tests, 248 passed, zero failed. Godot 4.7.2 import/parse/boot, native data/save/combat, Lanista, Doctore, mentorship and all remaining native gameplay suites passed. Allegro bitmap/alpha and production atlas export/validation passed; native Arena/Ludus/UI captures completed; Windows/Linux desktop builds exported and uploaded. Native log included `MENTORSHIP PROGRESSION PASSED`.
- Cross-school UI evidence: native UI artifact `blood-and-laurel-native-ui-review`, ID `16357207556`; `skill-trees.png` was captured at 1600×900 with `UI_CROSS_SCHOOL_DOSSIER_OK visible=true`. Other current artifacts include atlas ID `16356828158`, 1v1/3v3/5v5 arena IDs `16357212585`, `16356761874`, `16356597035`, and Windows/Linux desktop package ID `16355919276`. Captures and build exports do not constitute a manual desktop playthrough or p95 60 FPS measurement; the screenshot was produced by CI capture, not manually visually signed off in this continuation.
- Exact-head Game CI [48451190952](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48451190952) remains red on Ubuntu and Windows: 680/689 tests passed on both. All nine failures are the existing paused human/gladiator visual contracts for articulated poses, anatomy/profile and physique silhouettes (`combat-articulated-poses.test.cjs`, `native-body-articulation.test.cjs`, `native-physique-profiles.test.cjs`, `native-physique-silhouettes.test.cjs`). No paused art or those contracts were modified; P232 introduced no additional Game CI failure.
- PR [#31](https://github.com/franfische-spec/sands-gladiatus/pull/31) remains open, draft, mergeable and unmerged. PR [#30](https://github.com/franfische-spec/sands-gladiatus/pull/30) remains separate, draft and unmerged. Do not merge either without owner approval.
- Boundaries unchanged: human/gladiator art paused; no chained-card migration; no Ludus Step 8/default-screen change; no manual desktop playthrough or measured p95 60 FPS claim. Prometheor orchestration remains enabled but the live list still contains only Argos with no available wake/task runner; no delegation was claimed.
- Next: audit the foreign passive picker against the legacy progression contract so a 21-day apprenticeship grants knowledge without bypassing foreign-node depth/prerequisites; add deterministic validation before broadening it. Then continue the relationship-history/morale follow-up, preserving current save and school-skill IDs.


### P232 follow-up audit — legacy foreign-discipline contract and next native gap (2026-12-10)

- Audited the existing legacy implementation in `game.js` / `game-core.js`: the foreign-school picker enumerates the full passive-node catalogue for an already mastered or personally taught school, permits one selected borrowed passive, and charges one skill point for equip/replacement. It does not add a second set of foreign-tree level/path prerequisites. The native one-slot picker is therefore intentional parity; do not invent extra depth/path locks.
- The legacy `classSkillBonuses` applies `skillScale = 1 + combatMasteryRank(fighter, fighterSkillMasteryCategory(fighter)) * 0.1` to both native learned passives and the one borrowed passive. Legacy weapon proficiencies have seven categories (`sword`, `spear`, `bow`, `crossbow`, `dualWield`, `unarmed`, `disarm`), normalize to 0–100, and expose ten ranks (one per ten points). In the current native Godot scripts, `SkillSystem.calculate_bonuses` sums native and borrowed bonuses without that weapon-mastery scaling, and there is no corresponding native per-fighter proficiency state/award path in `campaign_store.gd`, `main.gd` or `combat_simulator.gd`.
- Corrected next priority: **P233 — port use-based weapon proficiencies and mastery scaling into Godot**, preserve the seven legacy categories/rank thresholds/caps, award only from relevant combat actions, persist and normalize the fighter record, and apply the same bounded mastery multiplier to native and borrowed passive bonuses. Keep instructor Tactical Lessons separate/unscaled as in legacy. Add deterministic native + Node tests for category detection, rank threshold/cap, use rewards, save/load, dual-wield selection, and equal scaling of native vs borrowed nodes. Do not implement new foreign-path unlock gates.


### Arena presentation pass — isolated draft branch (2026-12-10)

- Created isolated branch `chatgpt/p234-arena-visual-pass` from the exact PR #31 head `797d3ee7142f0592d23a6be839456d1cda7f1f81`; latest commit: `93a5c19e7848c3e7b47efd051a9378891326d560`. PR #31 itself was not changed and remains open/draft/unmerged.
- Updated only `scripts/arena_stage.gd`, `tests/native-arena-crowd-motion.test.cjs` and `tests/native-arena-surface-detail.test.cjs`: the audience now has varied whole-pixel heads/hair and restrained sway; the sand gets bounded deterministic rectangular wear patches; low-contrast blood marks are recorded only from real hit/fall/critical-stagger events with a valid target and non-zero position, capped at 90. `clear_fighters` clears the marks.
- No generic fallen body, weapon, shield or helmet is fabricated. `PixelFighter` remains the sole rendered fighter body/gear authority for the fallen pose. Blood and surface marks use integer-aligned `Rect2` cells; no extra circle or polygon draw path was introduced for aftermath.
- The existing crowd-motion regex contract was preserved, and the test file gained assertions for silhouette detail and reduced-motion-compatible sway. The existing surface-detail test gained bounded/event-linked aftermath assertions.
- Static source-contract verification performed against the exact branch head: 39/39 authored pattern checks matched. This was not a Node test-runner execution, not a Godot import/parse/boot, and not runtime visual validation. GitHub Actions did not run for this standalone branch; no CI pass is claimed.
- Still pending: run `npm test`, Godot Native CI/import/boot and the native arena/UI suites; inspect real 1v1/3v3/5v5 captures for contrast, stain placement and fallen pose; measure p95 frame time against the 16.67 ms budget. Keep the human/gladiator art pause intact; no atlas, `pixel_fighter.gd` or anatomy contracts changed.
- Prometheor currently still lists Argos and OpenCode as scheduled/not wakeable; the attempted v3 review task was not delivered. Do not claim agent validation until an actual result arrives.


### Arena visual pass — independent review and P0 correction (2026-12-10)

- OpenCode independently reviewed the isolated arena branch against base `797d3ee7142f0592d23a6be839456d1cda7f1f81`. It found one blocking GDScript indentation/scope error: the team-mode `_record_battle_aftermath` hook had two tabs rather than three and sat outside the `if team_mode` block where `impact_position` is defined.
- Corrected the hook indentation before the team impact fallback, added a regression assertion for that exact nesting, and restored the crowd cheer threshold to the prior sparse value `0.88`. Current source/test commit: `465bb8e074f5fa3b55e477faa38685835aefe4f9`.
- Targeted static contract verification after the correction: 8/8 checks passed, including team hook nesting, absence of the malformed indent, retained crowd contracts, updated regression and no duplicate fallen props. This is source-level verification only.
- The OpenCode review did not execute Node, Godot import/parse/boot, arena captures or GitHub Actions. No runtime or CI success is claimed. The Argos handoff sent by OpenCode expired without being taken; latest Prometheor list showed Argos scheduled and OpenCode online.
- Next: request one final independent read-only review of this corrected head; then run Node/Godot native suites and capture 1v1/3v3/5v5 before considering a PR. PR #31 remains untouched, draft and unmerged; human/gladiator art pause remains in force.


### Arena visual pass — runtime validation (2026-12-10)

- OpenCode executed the pending runtime validation on this branch (local portable Node 22.14.0 and Godot 4.7.2.stable, worktree detached at the branch head). Remote head revalidated first: `9568f5736386d242b683a969d5f00c4de8eff102`.
- P0 found and fixed: Parse Error at `scripts/arena_stage.gd:746` (`var skin := skin_palette[...]` — Godot cannot infer the type from the untyped palette array), which broke `main.gd` compilation on import/boot and prevented the native suite from loading. Fixed by declaring `var skin: Color`. Commit `197e73f2be8be4a3aa5cf5a04b15e49275b7cbed`, pushed to `chatgpt/p234-arena-visual-pass`.
- Measured on the corrected tree: Godot import exit 0 with 0 SCRIPT ERROR/Parse Error/ERROR matches; headless boot exit 0 with 0 error matches; full `tests/godot_native_test.gd` exit 0 (`GODOT TESTS PASSED: 16 schools, 350 nodes, ...`).
- Node: focused arena contracts (crowd-motion, surface-detail, frame-budget, team stage/capture) 26/27; full `node --test` 689/699 pass, exit 1. The 10 failures are exactly the 9 known paused human/gladiator art contracts (articulated poses, torso/head/foot proportions, side profile, physique silhouettes) plus 1 local CRLF artifact: `native-arena-surface-detail.test.cjs` team-hook regex expects LF but this Windows checkout is CRLF (`core.autocrlf=true`); the same regex matches after LF normalization and is not a code defect. No paused art or contracts were modified.
- Captures: `tools/capture_team_combat_review.gd` ran with `gl_compatibility` (exit 0) and produced 1v1/3v3/5v5 review + sequence PNGs under `art/generated/` (not committed). Inspected visually: crowd detail stays subtle, sand wear is light, blood marks are bounded and sit next to fallen fighters, no fabricated fallen props (PixelFighter remains the only fallen-body authority). SHA256: 1v1 `623bd1a7dc36f761f019b74857dd3ff2ef49e03eb99eb432c3c8e4a0ff993f51`, 3v3 `755404d9d5fdbceee28ffeea04aa7f2b4d44659745be84833c9d0aa118431dec`, 5v5 `670d78e1a3f0461ff422aac6d9bc5d29ef2f4b69ae4c6e8e313d317686a31630`.
- Not run: GitHub Actions for this standalone branch (no CI result claimed), p95 frame-time measurement, manual desktop playthrough. PR #31 untouched (draft, unmerged); no merge, no main changes, human/gladiator art pause intact.
- Next: consider opening a PR from this branch when the owner approves; measure p95 frame time on rendered builds before any 60 FPS claim.


### Arena follow-up — CRLF contract fix, CI review, frame-budget probe (2026-12-10)

- Resolved the single focused-Node failure: `tests/native-arena-surface-detail.test.cjs` now normalizes CRLF to LF on source reads (`normalizeSourceText`, the pattern already used by other contracts in this repo). Focused arena set after the fix: 27/27 pass, exit 0 (Node 22.14.0). The 9 paused-art failures in the full suite are unrelated and untouched.
- CI review for this standalone branch: GitHub Actions API shows **0 runs** for `chatgpt/p234-arena-visual-pass`. No workflow triggers on this branch (Godot Native CI triggers on the migration branch, PRs to it, or dispatch from `main`, where the workflow does not exist yet). No CI result is claimed; dispatching would require touching `main` or opening a PR, both owner-gated.
- Frame-budget probe: `ArenaStage` samples `_process` delta and prints `ARENA_FRAME_BUDGET` per 5 s window (>=60 samples), but the stock capture script only runs ~140-180 frames per scenario (~2-3 s) and recreates the stage per scenario, so no window completes and no p95 is printed. With a temporary extended copy (420 frames, deleted after use, no repo file changed), the 3v3 scenario printed one window before reaching a terminal pile-up (script exit 1 on its own composition check): `samples=287 p95=16.67ms p99=16.67ms max=143.43ms over_16_67ms=2`. Caveats: vsync-quantized at the 60 Hz quantum, editor binary + `gl_compatibility` on this PC, single 3v3 window only (no 1v1/5v5 p95 measured). This is **not** a sustained 60 FPS proof; rendered Windows/Linux build measurement under 1v1/3v3/5v5 load remains required before any such claim.
- No paused art touched, no merge, PR #31 unchanged.


### Arena follow-up 2 — extended frame-budget probe attempt (2026-12-10)

- Autonomous continuation: one more attempt to obtain per-scenario p95 windows with a temporary copy of `capture_team_combat_review.gd` (600 frames/scenario, terminal pile-up guards disabled in the copy only; copy deleted afterwards, no repo file changed, stock captures regenerated afterwards with exit 0).
- Result: the extended run completed (exit 0) and printed two budget windows, both inside the 3v3 scenario: `samples=287 p95=16.67ms p99=16.67ms max=150.00ms over_16_67ms=2` (mid-fight window, includes one 150 ms hitch) and `samples=301 p95=16.67ms p99=16.67ms max=16.67ms over_16_67ms=0` (later window in the same extended run). Neither the 1v1 stagger nor the 5v5 scenario completed a 5 s probe window even at 600 frames.
- Interpretation unchanged: p95 sits exactly at the 60 Hz vsync quantum in this editor-binary + `gl_compatibility` capture environment, so these deltas measure presentation cadence, not sub-vsync render cost. No 1v1/5v5 p95 exists from this environment, and no sustained-60-FPS claim is made. A valid measurement still requires rendered Windows/Linux builds (debug export for the probe, or external frame timing) under 1v1/3v3/5v5 load; export templates for 4.7.2 are not installed on this machine.
- No code changed by this follow-up; stock capture PNGs regenerated (exit 0) after removing the temporary script.


### P237 — Gladiator personal head identity pass (2026-12-15)

**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p235-gladiator-design-pass`  
**Implementation HEAD tested:** `4074f947a19fe0a46cefe05db4299f173bcc76b8`  
**State:** implementation and exact-head CI complete; owner hardware review remains pending.

- Resumed the owner-requested gladiator visual pass after checking the Prometheor journal and live agent list. No agent was available to accept work, so implementation continued directly against the remote GitHub branch. No local-PC actions were required.
- Changed `scripts/pixel_template_renderer.gd`: added eight deterministic personal hair silhouettes, expanded exposed-face treatments to eight variants, and added four helmet trim variants. The existing fighter identity seed and material ramps drive the details.
- Changed `tests/godot_native_test.gd`: added real image-level distinctness checks for eight hair masks, eight facial variants and four helmet variants; checked each full unhelmeted head stays within the existing compact 12×10 contour limit.
- Added `tests/native-head-identity.test.cjs` to enforce renderer callsites, grid/frame invariants and continued wiring to native image assertions.
- Kept all sixteen school silhouettes, the 32×40 pixel grid, twenty-four pose frames, equipment mappings, fighter saves and animation indexes intact. No changes to `scripts/arena_stage.gd`, Arena staging, frame-budget implementation or combat rules.
- One initial hair iteration failed the real Godot compact-head contract because a few silhouettes extended beyond the permitted head volume. Reworked all eight shapes to stay within the existing contour and added a full-head bound assertion for each variant; the final native test passed. A first CI attempt also surfaced a missing historical-handoff phrase in `ROADMAP.md`; restored the continuity reference before rerunning.
- Exact-head Game CI [49675872942](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872942), run #1013: completed successfully; 706/706 Node tests passed on Ubuntu and Windows.
- Exact-head Godot Native CI [49675872815](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815), run #1486: completed successfully with no failed steps. Godot 4.7.2 import/parse/boot, native renderer/gameplay suites, Allegro inspector and bitmap/alpha validation, production atlas export, Arena/Ludus/UI captures, frame-budget diagnostics and Windows/Linux desktop exports passed. The optional diagnostics upload was skipped because the run had no diagnostic logs.
- Reviewed production atlas artifact [16943890987](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815/artifacts/16943890987) and live Arena review artifacts [1v1 16944150711](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815/artifacts/16944150711), [3v3 16944865808](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815/artifacts/16944865808), [5v5 16944376224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815/artifacts/16944376224). Review confirmed that the sixteen school silhouettes and compact head proportions remain distinct. This is CI-rendered review, not approval on the owner's physical GPU.
- Commits: `78ed9921797649f3bdf8ca474c6b9115d4c1a079` (identity renderer), `65c2b27f880bf004f0e2222957f3787322a18b3f` (historical handoff continuity), `7b799b2c504415312e7b0494cd7a52c0981130a8` (coverage contract), and `4074f947a19fe0a46cefe05db4299f173bcc76b8` (compact hair and full-head bounds).
- Roadmap, changelog and development log now point to this numbered P237 supplement. The historical handoff remains append-only.

**Open follow-up / next actions**
1. Owner to review the generated Windows/Linux build on the target PC/GPU, with fighters at normal 1v1 and 3v3 display scale; confirm the hair/head distinction is legible in live combat.
2. If the owner review approves, decide whether to open a PR. Do not merge, release or alter `main` without the separate approval required by project rules.
3. Keep the remaining visual work scoped separately; do not change Arena-stage or performance code as part of this head-identity pass.

**Boundary:** no PR was opened, no merge or release was made, and `main` was not changed.


## P238 — Semantic persistent-scar rendering (2026-12-15)

- Repository: `franfische-spec/sands-gladiatus`; branch: `chatgpt/p235-gladiator-design-pass`. P237 exact-head baseline: `4074f947a19fe0a46cefe05db4299f173bcc76b8`.
- Found that `scripts/pixel_template_renderer.gd::_draw_wear_and_scars` previously selected one of four generic marks by scar-list index, ignoring the stable scar IDs recorded by CampaignStore.
- Mapped the five existing career-scar IDs to anatomical pixel marks: `split-brow` at the brow, `damaged-knee` at the knee, `bruised-ribs` across the ribs, `nerve-damage` at the weapon hand/wrist, and `shield-arm` on the support arm. No new scar types or gameplay effects were introduced.
- Kept the legacy non-dictionary string fallback. Unknown typed scar IDs are not assigned a misleading mark. The existing acute-injury bandage overlay, scar rehabilitation behavior, and all persistence/stat logic remain unchanged.
- Added real native pixel-region comparisons for all five IDs in `tests/godot_native_test.gd`, plus `tests/native-scar-identity.test.cjs` to bind renderer mappings to the native image cases.
- Code commits: `66e295640477c47086881814c5cccdbb9231385b` (renderer), `92db62c6df94739d1f469ee9719788a2deb2e511` (native image checks), `e173c319d12e63ea5c53c865053a0b5d40310aaf` (Node contract).
- First CI at `e173c319d12e63ea5c53c865053a0b5d40310aaf`: Game CI run [49678323011](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678323011) reported 708/709 tests passing; the only failure was the bootstrap continuity assertion that requires the exact phrase `preserve the historical docs/ARGOS_HANDOFF.md` in `ROADMAP.md`. Godot Native CI run [49678322934](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678322934) stopped at the same bootstrap contract before the native renderer suite. Godot import/parse passed; the five native scar-pixel checks had not yet run.
- Corrective documentation change: restore the append-only historical handoff rule in `ROADMAP.md`, retain P235/P237 as historical supplements, and make P238 the sole newest numbered supplement.
- Final exact-head CI: Game CI [run #1019](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894099), commit `c96a1a114f31fe8ea13631cc292812a269a0685a`, passed 710/710 on Ubuntu and 710/710 on Windows. Godot Native CI [run #1492](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894094) passed all 46 workflow steps with zero failures, including the five native scar-region comparisons, injury/treatment/scar/save-compatibility suite, Allegro validation, native captures, frame-budget diagnostics and Windows/Linux exports.
- Generated artifacts: production atlas `16945445591`; Arena 1v1 `16944962278`, 3v3 `16943439352`, 5v5 `16943104911`; frame-budget diagnostics `16944193504`; Windows/Linux builds `16946055590`. Generated captures/exports do not replace the owner's manual target-PC/GPU review.
- Manual review on the owner's target PC/GPU remains pending; no local PC execution was done. No changes to `scripts/arena_stage.gd`, Arena staging, combat rules, save format, frame indexes, `main`, PR, merge or release.
 
**Next 1–3 actions**
1. Run Game CI on Ubuntu/Windows and Godot Native CI on the final P238 documentation/code HEAD; fix any real scar-pixel or parser regression without weakening the checks.
2. Inspect the native scar preview/evidence if produced, and keep all five anatomical marks distinct at 32×40.
3. Keep the P237 manual PC/GPU review outstanding; do not open a PR or merge without owner approval.

**Boundary:** no PR opened, no merge/release, and `main` is unchanged.


## P239 — School-specific gait and weight transfer

**Code/test checkpoint:** `935472a62b71fbcb0a618d571a7afd68bed9daa9` on `chatgpt/p235-gladiator-design-pass`.

**What changed**
- `scripts/pixel_template_renderer.gd`: `locomotion_frame_descriptor`, `render_locomotion_frame` and eight stance gait profiles. Profiles alter stride, crouch, torso lean, knee preload, arm counter-swing and foot lift using integer pixel offsets. Lean/heavy/stocky physiques affect the resulting movement. Beast descriptors remain unchanged.
- `scripts/pixel_fighter.gd`: Arena and Ludus yard movement/retreat tracks use the shared descriptor path; footfall dust uses the same transformed descriptor.
- `tests/godot_native_test.gd`: native rendered-image comparisons for eight approach profiles, eight retreat profiles, lean/heavy gait and exact transformed footfall anchors.
- `tests/native-locomotion-cycle.test.cjs` and `tests/native-footfall-dust.test.cjs`: source contracts for the new gait pipeline and dust alignment.

**Validation**
- Game CI #1028: 711/711 tests pass on Ubuntu and Windows.
- Godot Native CI #1501: 46 successful steps, zero failures. Godot 4.7.2 import/parse/boot, native pixel renderer and gameplay tests, Allegro bitmap/alpha and atlas validation, production/review atlases, 1v1/3v3/5v5 Arena captures, Ludus/UI captures, frame-budget diagnostics and Windows/Linux desktop exports all passed.
- Warmed frame-budget window 2: each of 1v1, 3v3 and 5v5 recorded 301 samples with p95/p99/max 16.67 ms and zero over-budget frames in CI's software-rendering environment. First-window startup spikes are not hidden; the stable second window is the sustained result.
- Review atlas (includes the 32×40 locomotion sheet): https://github.com/franfische-spec/sands-gladiatus/actions/runs/49682949756/artifacts/16945678632.
- The atlas was inspected at 4× nearest-neighbour. The school profiles are more distinct, but they still derive from shared authored movement frames. Do not call the artistic goal finished.

**Domina reference finding**
The developer describes hand-drawn pixel art, custom animation-export scripts and a purpose-built character/equipment atlas compiler; an earlier explanation mentions hand-drawn keyframes with extrapolated in-between frames. This supports the existing North Star: authored pixel key poses and crisp pixel-aware animation, not generic vector interpolation. See the links in `docs/DOMINA-NORTH-STAR.md`.

**Remaining**
1. Manually inspect 1v1/3v3 movement at normal display scale on the owner's target PC/GPU; this is still outstanding from P235/P237.
2. Next art slice: author additional school/weapon-specific movement and strike key poses, emphasizing anticipation, contact, recoil and recovery. Avoid changing combat semantics or save data.
3. Keep the branch isolated; no PR, merge, release or `main` change.

**Boundary:** P239 changed no Arena-stage/performance source, combat rules, save schema or existing combat frame indices.


## P240 — Weapon and school-specific attack poses — validated

**Validated code HEAD:** 5142b5689da51fe7055b16b57b76d41fa70d1468 on chatgpt/p235-gladiator-design-pass.

**What changed**
- data/sprites.json: eight weapon-family attack profiles (blade, thrust, heavy, rapid, punch, ranged, scissor, control), eleven whole-pixel pose descriptors each for source frames 6–16, separate riposte offsets, and sixteen school-specific attack accents.
- scripts/pixel_template_renderer.gd: family resolution, safe integer-pixel offset composition, shared attack/riposte pose rendering and contact-tip calculation from the exact generated pose.
- scripts/pixel_fighter.gd: preloaded strike/riposte visual variants in live Arena and Ludus previews. Weapon trails and impact contact follow the generated pose. Existing track source IDs and timers remain unchanged.
- tests/godot_native_test.gd and tests/native-weapon-pose-identity.test.cjs: native image comparisons for eight weapon families and sixteen schools, riposte distinction, contact-tip bounds, profile data contracts and review-atlas export/CI wiring.
- tools/export_gladiator_atlas.gd: exports two additional review atlases: eight weapon profiles with strike/riposte pairs (128×160 native pixels), and sixteen schools with the same gladius (256×160 native pixels). Both inspected at 4× nearest-neighbour.

**Validation**
- Game CI #1039: 716/716 tests pass on Ubuntu and 716/716 on Windows.
- Godot Native CI #1515: 46 successful steps, zero failures; import/parse/boot, native renderer/combat/save tests, Allegro, all seven PNG atlases, Arena/Ludus/UI captures, frame-budget diagnostics and Windows/Linux exports passed.
- Warmed benchmark window 2: all 1v1/3v3/5v5 each have 301 samples, p95/p99/max 16.67 ms and zero over-budget frames in CI software rendering. First-window startup spikes remain in the report and are not hidden.
- Atlas artifact: https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16980135655
- Arena 1v1/3v3/5v5: https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16980180525 / https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16978413987 / https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16979359440
- Frame-budget diagnostics: https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16978946615
- Windows/Linux builds: https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16980130577

**Remaining**
1. Manual live-Arena review at normal scale on the owner's target PC/GPU remains outstanding; the CI image is not final art approval or a hardware performance guarantee.
2. Next pass: add more genuinely hand-authored school/weapon key poses, differentiated defensive/parry reactions, and stronger recoil/recovery arcs beyond the current whole-pixel profile offsets.
3. Keep branch isolated. No PR, merge, release or main change.

**Boundary:** P240 changed no combat rules, save schema, existing source frame IDs, Arena staging/performance source or production campaign semantics.


## P241 — Pelvis-anchored leg anatomy — in validation

**Implementation commit:** d1584865327921c5fcd3440adae0cef948d98cde on `chatgpt/p235-gladiator-design-pass`.

- `scripts/pixel_template_renderer.gd`: both leg roots are derived from the fighter's waist/body offsets. Bounded hip sway keeps each thigh visually joined to the pelvis through strike, recovery, guard and locomotion poses. Vertical torso movement carries the upper legs while a compensating lower-leg follow offset preserves the authored foot/ground contact. Greaves and knee/shin planes use the same roots.
- Bare-torso fighters now render the same shaped pelvis bridge as armored schools.
- `tests/godot_native_test.gd`: edge-case ankle/hip tests and a matrix spanning all sixteen schools, four physiques, two body-X extremes and three body-Y offsets (384 combinations).
- `tests/native-body-articulation.test.cjs` and `tests/native-side-profile-art.test.cjs`: migrated stale coordinate assertions to the pelvis-rooted layout. `tests/native-weapon-pose-identity.test.cjs` enforces the P241 latest-handoff pointer.
- The first P241 CI attempt exposed a handoff contract that requires a `Next 1–3 actions` section in every latest supplement; this has been added. The next exact-head run is the validation checkpoint.

## Next 1–3 actions

1. Complete exact-head Game CI and Godot Native CI, correcting any further source or rendering regressions.
2. Inspect the refreshed pixel atlas and Arena screenshots at normal scale; manual target-PC/GPU review remains outstanding.
3. Keep the work isolated on this branch; do not open a PR, merge, release or modify `main`.



### P241 exact-head validation complete — 2026-12-16

**Exact tested HEAD:** `3938da6420a64ba04bf8e6b3bc6fd2effc3570a5` on `chatgpt/p235-gladiator-design-pass`.

- Game CI #1047: 717/717 Ubuntu and 717/717 Windows.
- Godot Native CI #1523: 47/47 steps succeeded; zero failures. Godot 4.7.2 import/parse/boot, native pixel renderer and gameplay suites, Allegro inspector and bitmap/alpha validation, atlas export, Arena/Ludus/UI captures, frame-budget profiling and Windows/Linux exports all completed.
- Atlas artifact: https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16982401522. Arena artifacts: 1v1 https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16981378193; 3v3 https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16981747500; 5v5 https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16981757467. Windows/Linux exports: https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16980644450.
- Reviewed the 32×40 production atlas and the 1v1 Arena sequence at enlarged pixel scale. In the inspected guard and attack frames the waist bridge joins the upper thighs; the pelvis height cap and lower-leg compensation preserve the authored foot anchors.
- The target-PC/GPU live playthrough remains open. CI captures are not a final approval at the user's normal display scale.
- No PR, merge, release or `main` change.



## P242 — School-specific defensive parry poses — exact-head validated (2026-12-16)

**Branch:** `chatgpt/p235-gladiator-design-pass`  
**Implementation commit:** `8a23b0972640f90b05181dd3533ca5c35912f372`  
**Exact tested HEAD:** `8dae54cf2f3b2d36726236cc195af2dfda38cb77`

- Added six parry pose variants per school using the existing source-frame IDs; no changes to the 24-frame index contract or timing.
- Added unique school profiles, native renderer descriptors, PixelFighter preloading/selection, Node contracts, a native 16-school image check and a defensive review atlas.
- Game CI #1049: 720/720 Ubuntu and 720/720 Windows. Godot Native CI #1525: 46 successful steps, zero failures (one optional diagnostics-upload step skipped).
- Godot 4.7.2 import/parse/boot, native data/save/combat/pixel-renderer tests, Allegro bitmap/alpha and atlas validation, Arena/Ludus/UI captures, Windows/Linux desktop exports and frame-budget profiling all passed.
- Reviewed the defensive atlas and 1v1 shield-check sequence at 4× nearest-neighbour. Artifacts: [defensive/production atlases 16987708255](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613598/artifacts/16987708255); [1v1 16987828438](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613598/artifacts/16987828438); [3v3 16987418901](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613598/artifacts/16987418901); [5v5 16989116029](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613598/artifacts/16989116029); [frame budget 16989670131](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613598/artifacts/16989670131); [Windows/Linux exports 16989056255](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613598/artifacts/16989056255).
- Warmed benchmark window 2: 301 samples per 1v1/3v3/5v5, p95/p99/max 16.67 ms and zero over-budget frames. Initial warmup windows are retained with their startup spikes in the detailed P242 supplement. CI uses Mesa llvmpipe software rendering, not the owner's GPU.
- Manual playthrough at normal size on the owner's target PC/GPU remains outstanding. No PR, merge, release or `main` change.

**Next 1–3 actions**
1. Manually review live fighters at normal size on the owner's target PC/GPU.
2. Continue with more hand-authored school/weapon-specific defensive and recovery key poses without changing source frame IDs or combat semantics.
3. Keep this branch isolated; no PR, merge, release or `main` change.


## P243 — Weapon-specific parry and recovery poses — exact-head validated (2026-12-16)

**Branch:** `chatgpt/p235-gladiator-design-pass`  
**Base HEAD:** `11c1c727095a870111f7b2598db688d759864c68`  
**Game-facing implementation/data HEAD:** `865f7c4e946ccf9cd89d09c798597aa531782e65`  
**Final exact-head Godot Native CI:** `dbf381d102a48c9d3007a99dca9f554832b1ecb5`

- Added six authored defensive accents for eight weapon families (blade, thrust, heavy, rapid, punch, ranged, scissor and control), layered over the P242 six-pose school defensive profiles.
- Added six school-specific recovery stages for all sixteen schools and weapon-family recovery offsets for the same eight weapon families.
- Added native renderer descriptors and `render_weapon_recovery_frame`; PixelFighter pre-renders and selects the new recovery textures in full combat and compact Ludus previews.
- Human fighter texture cache rises from 74 to 80. Original 24 source combat pose IDs, 8+8 locomotion frames, six impact frames, combat resolution, 0.22s parry / 0.24s recovery timers and save schema are unchanged. Human-only visual cadence is fitted to those existing windows; beast animation cadence remains unchanged.
- Game CI #1051: 724/724 Ubuntu and 724/724 Windows. Godot Native CI #1528: 46 successful steps, zero failures (one optional diagnostics-upload step skipped) on final P243 HEAD.
- Exported and inspected the 192×640 sixteen-school recovery atlas and 384×320 eight-family parry/recovery atlas at 4× nearest-neighbour; both new atlases passed Allegro validation. Reviewed the 1v1 Arena and defensive-contact sequence.
- Artifacts: [school/weapon review atlases 16993024596](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16993024596); [1v1 16992683133](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16992683133); [3v3 16992079903](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16992079903); [5v5 16992153331](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16992153331); [frame budget 16990859629](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16990859629); [Windows/Linux builds 16991773757](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16991773757).
- Warmed benchmark window 2: 301 samples per 1v1/3v3/5v5, p95/p99/max 16.67 ms and zero over-budget frames. Initial-window spikes are retained in the P243 handoff; CI uses Mesa llvmpipe software rendering, not the owner's GPU.
- Manual normal-scale playthrough on the owner's target PC/GPU remains outstanding. No PR, merge, release or `main` change.

**Next 1–3 actions**
1. Manually review the live game at normal size on the owner's target PC/GPU.
2. Continue with further hand-authored school/weapon-specific recovery and defense refinements only where review shows a meaningful readability gap.
3. Keep the branch isolated; no PR, merge, release or `main` change.

**Boundary:** preserve the 32×40 pixel scale, nearest-neighbour enlargement, original combat source IDs, combat rules, save schema and timer values.


## P244 — School-specific riposte counterattacks — implementation checkpoint (2026-12-16)

**Branch:** chatgpt/p235-gladiator-design-pass  
**Base HEAD:** 11c1c727095a870111f7b2598db688d759864c68  
**P244 implementation commit:** pending exact push verification.

- Added eleven whole-pixel riposte stages for each of the sixteen schools, aligned to existing weapon source frame IDs 6–16.
- The renderer composes each school counterattack profile after the existing weapon-family riposte offsets and school attack accents. The resolved school riposte style and stage are included in descriptor metadata.
- The layer is applied only to non-beast actors when rendering an earned riposte. Ordinary strikes, weapon-family attack profiles, combat timers and beast animation are unchanged.
- Added native profile/image uniqueness and no-school-riposte comparison tests, ordinary-strike isolation tests, a Node source/data contract and a dedicated riposte atlas export with Allegro validation.
- Exact-head Game CI and Godot Native CI are pending. No visual review has been claimed yet.
- No PR, merge, release or main change.

**Next 1–3 actions**
1. Run exact-head Game CI and Godot Native CI; repair any source parsing, visual uniqueness or rendering regressions.
2. Inspect the 352×640 eleven-stage riposte atlas and deterministic parry-earned 1v1 sequence at 4× nearest-neighbour.
3. Keep the branch isolated; manual normal-scale playthrough on the owner's target PC/GPU remains outstanding.

**Boundary:** preserve 32×40 pixel scale, nearest-neighbour enlargement, original combat source IDs, combat rules, save schema and timer values.


## P245 — School-specific head and helmet silhouettes — implementation checkpoint (2026-12-16)

- Added sixteen data-driven head identity profiles and native renderer composition after existing helmet, hair and face detail.
- The profiles distinguish shared helmet families and bareheaded schools through whole-pixel crests, brow wraps, rear ties, cheek flanges, braids and rivet clusters; they preserve the 32×40 grid and mirror with the current fighter transform.
- Added a native all-school head-crop comparison against the no-accent renderer, Node data/source contracts, a 32×640 review atlas, and Allegro/CI artifact checks.
- Exact-head Game CI and Godot Native CI are pending. Do not claim the atlas, native render comparisons, or captures passed until the exact HEAD completes and the generated atlas is inspected.
- P244 school-specific riposte validation is also included in the next exact-head CI run; its implementation was present but its previous handoff still marked validation pending.
- Manual normal-scale playthrough on the owner's target PC/GPU remains outstanding. No PR, merge, release or `main` change.



## P246 — Stage 2 contact-timing engine pass (2026-12-16)

- Active branch: chatgpt/p235-gladiator-design-pass. Base code tested by P245: 3e4f68181b73937f38b634de488fe85f1668e0d6. Branch HEAD before this checkpoint: 29fe87226c55e59d1bf470dfdba4156af4f719a5.
- Added data/stage2_animations.json and scripts/combat_animation_library.gd with exact source durations and contact markers for Murmillo/Thraex. Added scripts/combat_simulator.gd deferred-contact support, tests/native-stage2-contact.test.cjs, tests/stage2_contact_native_test.gd, and the Godot Native CI workflow entries.
- Added a P246-specific 64×64/96×64 grid exception to AGENTS.md, Ziva's visual-direction skill, editor integration guidance and their regression test. The legacy 32×40 renderer rule remains intact.
- Contact timings: Tajo 280 ms (action 470 ms); Estocada 300 ms (action 490 ms). Contact is resolved on the transition from zero-based frame 4 (marked C) to frame 5. The simulator splits a 50 ms tick at those boundaries so event timestamps are not rounded to the next tick.
- Weapon base/tip, target hurtbox and root-motion deltas are hand-annotated/derived because the source Stage 2 manifest does not provide them. They are explicitly marked approximate in the metadata and require deterministic capture review before artistic/gameplay sign-off.
- Current scope: solo 1v1 Murmillo/Thraex melee. Beast, team, FFA and other-school resolver paths remain unchanged. No damage, defense, speed or balance coefficients changed.
- Tests/CI: - Exact-head Game CI [49925310118](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49925310118) passed on Ubuntu and Windows. Godot Native CI [49925310081](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49925310081) passed all Node contracts, Godot 4.7.2 import/boot, native combat/save/render suites, Allegro self-test and atlas checks, Arena/Ludus/UI review captures, sustained 1v1/3v3/5v5 frame-budget profiling, and Windows/Linux desktop exports. The deterministic 1v1 outcome regression is fixed and included in that exact-head run. The exact-head validation includes the deterministic 1v1 outcome regression; no P246-specific frame-by-frame runtime capture or target-PC/GPU playthrough has been performed.
- Remaining visual work: import the twelve Stage 2 atlas PNGs and connect the approved guardia/correr/tajo/estocada/bloqueo/herido tracks to PixelFighter/ArenaStage. The current engine pass changes combat timing but does not yet replace the legacy visual playback.
- No PR, merge, release or main-branch change.

**Next 1–3 actions**
1. Inspect exact-head Game CI and Godot Native CI logs; repair failures.
2. Import the Stage 2 atlases and connect 64×64/96×64 frame playback with pivot (32,60).
3. Produce and inspect a deterministic 1v1 sequence. Stop before Stage 4 pending the owner's next instruction.

**Boundary:** Stage 3 only; preserve campaign/save state and all balance coefficients. Owner-PC/GPU visual sign-off remains outstanding.


## P247 — Reanudación y bloqueo de integración visual P246 (2026-12-17)

- Reanudación verificada sobre la rama `chatgpt/p235-gladiator-design-pass`; HEAD remoto antes de este checkpoint: `ff6e4a3de150b780a61093e31b81fbdecf1a34ce`. La rama avanzó 17 commits desde el HEAD P245 registrado; incluye la implementación P246 de contacto diferido y sus correcciones posteriores. No se retrocedió ni sobrescribió trabajo.
- Bootstrap aplicado: releídos `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, este handoff y `docs/ARGOS_HANDOFF_P246.md`; las reglas vigentes conservan Domina como norte visual, Godot 4.7.2 como runtime, límites 32×40/64×64 P246, nearest-neighbour, evidencia visual honesta, rama aislada y sin merge.
- Estado CI del HEAD remoto exacto `ff6e4a3de150b780a61093e31b81fbdecf1a34ce`: Game CI [49926484246](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49926484246) y Godot Native CI [49926484282](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49926484282) completados con `success`. No se inspeccionaron sus artefactos visuales en esta reanudación.
- Próximo paso del handoff P246 sigue siendo integrar las doce hojas PNG de Stage 2 y conectar guardia/correr/tajo/estocada/bloqueo/herido a PixelFighter/ArenaStage con celdas 64×64/96×64 y pivote (32,60).
- Búsqueda en el repositorio y en Library no encontró el paquete fuente `blood_laurel_stage2_preview.zip` ni las doce hojas PNG individuales. Lo disponible en Library son láminas de referencia con tipografía/diagramas y GIFs de previsualización; no son atlases transparentes alineados y no se deben recortar a ciegas ni incorporar como assets de producción. No se modificó código ni se afirmó una integración visual inexistente.
- Prometheor: Auto-Delegate está activo, pero `delegate(auto: true)` fue rechazado con `personal_agent_needed`; la lista actual solo muestra ChatGPT y OpenCode programados, ninguno puede iniciar ahora. Se continúa directamente aquí; no hubo delegación efectiva.
- Sin cambios en `main`, sin PR, merge, release ni cambios de balance/save. La revisión manual en PC/GPU del propietario sigue pendiente.

**Next 1–3 actions**
1. Obtener el paquete fuente original `blood_laurel_stage2_preview.zip` o las doce hojas PNG transparentes, con sus dimensiones y separación de celdas intactas.
2. Integrar únicamente las seis pistas aprobadas para Murmillo/Thraex en `PixelFighter`/`ArenaStage`, respetando 64×64/96×64, pivote (32,60) y nearest-neighbour 2×.
3. Exportar y revisar una secuencia 1v1 determinista a escala normal; no avanzar a Stage 4 hasta esa revisión.

**Boundary:** Stage 3 únicamente; preservar el motor de combate P246, los índices legacy 32×40, campaña, guardados y coeficientes. Mantener la rama aislada; no PR, merge, release ni cambios en `main`.



## P249 — Stage 2 atlas playback and contact verification (2026-12-17)

- Resumed from the verified P235 head `f163951957cd4fe6d022899b72b311d0a09fb6c5` and used the P248 atlas implementation as the base because it shares that exact merge base. P248 head: `d7579b2d72f5ac6acb1c7aa000d2ccb59fe55be5`.
- Implementation completed on `chatgpt/p248-stage2-atlas-fix`, code checkpoint `3feef4f049290e2a59935e2acf7b361ec6e336cb`. The twelve P248-derived strips now drive Murmillo/Thraex `guardia`, `correr`, `tajo`, `estocada`, `bloqueo` and `herido` in PixelFighter. P246 combat timing and resolution semantics are unchanged.
- Runtime repairs: fixed PixelFighter's orphaned `elif` indentation; made nullable non-contact atlas markers safe; replaced the old procedural cursor capture with actual atlas frame assertions; checked the defender's guard-to-injury transition and the attacker's post-impact follow-through; corrected deterministic capture setup for `CombatSimulator.start_bout()`.
- Exact-head Game CI [50098071582](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098071582): Windows and Ubuntu jobs passed. Exact-head Godot Native CI [50098072210](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098072210): 49 successful steps, 0 failures, 1 optional diagnostics upload skipped. Godot 4.7.2 import/boot, native combat/render suites, Stage 2 contact tests, deterministic captures, production atlas/Allegro validation and desktop exports passed.
- Stage 2 contact artifact [17137636673](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098072210/artifacts/17137636673): all four Murmillo/Thraex × Tajo/Estocada captures passed. Manifest confirms hit events at exactly 280/300 ms, attacker frame progression through contact and +120 ms follow-through, and defender `herido` track progression. The four enlarged three-phase captures were inspected; this is CI capture review, not owner-PC playtest or final art approval.
- Atlas export artifact [17138196820](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098072210/artifacts/17138196820); Windows/Linux desktop artifact [17137727545](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098072210/artifacts/17137727545).
- Provenance remains bounded: P248 strips were derived from `blood-laurel-sprites.zip` (SHA-256 `b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03`), not the distinct `blood_laurel_stage2_preview.zip` package P246 asked for. Do not claim these are the missing approved source or infer licensing.
- Prometheor was checked and OpenCode was listed online, but the plugin rejected delegation because no eligible personal agent was connected. No successful delegation occurred; work continued through remote GitHub. No owner PC/local runtime was used.
- No PR, merge, release or `main` modification. Owner-side Windows/Linux target GPU playthrough and approved-source reconciliation remain pending.

**Next 1–3 actions**
1. Obtain/confirm `blood_laurel_stage2_preview.zip` and reconcile the derived P248 strips against the intended source/approval.
2. Perform normal-scale Windows/Linux target-hardware playthrough and measure p95 frame time; CI exports/software rendering are not target-GPU sign-off.
3. Only after the source and visual review, decide whether to retain or replace the derived strips; keep the branch isolated.

**Boundary:** preserve P246 contact semantics and the 32×40 legacy renderer. Murmillo/Thraex Stage 2 only; no PR, merge, release or `main` changes.



## P250 — Curated Stage 2 preview alignment (2026-12-17)

- P250 branch: `chatgpt/p250-stage2-preview-alignment`; implementation HEAD verified by exact-head CI: `43822c844dbadfbd46042b873f846cd18aaf7990`.
- Located `blood_laurel_stage2_preview.zip` in Library (1,159,688 bytes; SHA-256 `f16e57189e7651ec1d22f2f33e31ed6016a62b196a60150c2626821054e5af98`). Its README identifies `blood-laurel-sprites.zip` (SHA-256 `b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03`) as its parent.
- Verified 78/78 curated frames byte-identical against parent RGBA crops after translation (-16,-28). The preview is a curated subset/reframe of the existing source art, not a separate independent art set.
- Runtime reuses the twelve full P249 strips and selects the preview frame indices during atlas texture creation. Direct preview durations are used. 64×64 standard / 96×64 extended attacks, pivot (32,60), nearest-neighbour 2× remain intact.
- P246 contact timing remains exact: Tajo 280 ms, Estocada 300 ms. No balance, save, team, FFA or beast simulation changes.
- Exact-head Game CI [50124962281](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962281): Windows and Ubuntu passed. Exact-head Godot Native CI [50124962219](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962219): 49 successes, 0 failures, 1 optional diagnostics upload skipped.
- Stage 2 visual evidence [17149027269](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962219/artifacts/17149027269): four three-phase cases at native 1440×810. All events were at 280/300 ms; attackers progressed through follow-through, and defenders transitioned to `herido`. Four enlarged sequences were inspected with nearest-neighbour. This is CI capture review, not owner-PC playtesting or final art approval.
- Production atlas [17149353363](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962219/artifacts/17149353363); Windows/Linux builds [17150155780](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962219/artifacts/17150155780); Arena frame-budget data [17149301738](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962219/artifacts/17149301738).
- Known gaps: no frame-level root displacement, weapon-tip coordinates, hitbox rectangles or sound/event map in the source; the preview README requires owner visual approval; target-PC normal-scale playthrough and GPU profiling remain open.
- No PR, merge, release, `main` change or owner-PC access.

**Next 1–3 actions**
1. Have the owner perform a normal-scale Windows/Linux art review and approve/revise the Murmillo/Thraex preview frames.
2. Author and validate root motion, weapon tips and hitboxes separately, preserving P246 combat event boundaries.
3. Only after approval, decide whether to extend this separate animation exception to other schools/tracks.

**Boundary:** P250 is limited to Murmillo/Thraex Stage 2 presentation. Preserve the legacy 32×40 pipeline and all existing combat/save semantics. No PR/merge/release/main changes.


## Final branch-tip validation — 2026-12-17

The P250 implementation checkpoint remains `43822c844dbadfbd46042b873f846cd18aaf7990`. The branch then received documentation and continuity-test updates; no P250 runtime implementation files changed after the implementation checkpoint. The exact runtime/test HEAD validated by CI was `04599960783881096f24349633701feac6789c0f` (10 commits after the implementation checkpoint; 24 commits ahead of P249 base `ee9293de0675c400dfd8b630d9a371b5d2206e95`, 0 behind at validation time). Documentation-only synchronization commits were added afterward; no runtime or test code changed after that CI run.

- Final exact-head Game CI [50126622582](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622582): **success** on Ubuntu and Windows.
- Final exact-head Godot Native CI [50126622583](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583): **success**, 49 successful steps, 0 failures; the optional diagnostics upload was skipped.
- Final-run Stage 2 contact review [17149849368](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583/artifacts/17149849368), production pixel atlas [17149904520](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583/artifacts/17149904520), desktop builds [17151185655](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583/artifacts/17151185655), and Arena frame-budget data [17150996085](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583/artifacts/17150996085).

The exact branch tip is therefore CI-validated. This does not replace owner-side normal-scale visual approval or target-GPU profiling. No PR, merge, release, or `main` change was made.

## P251 — Stage 2 track review sheets (2026-12-17)

- Branch: `chatgpt/p251-stage2-track-review`; base HEAD: `6c26cab01240d0162f1598083233dfc56421a7fa`.
- Added `tools/capture_stage2_track_review.gd`, a read-only Godot capture utility that exports one labelled 2× nearest-neighbour contact sheet for each of Murmillo and Thraex. The sheets show all six curated tracks, output order, source-frame indices, per-frame duration, elapsed start time and the exact contact marker after Tajo/Estocada output frame 4.
- Added `tests/native-stage2-track-review.test.cjs` for manifest, source mapping, contact timing, read-only behavior and CI artifact wiring.
- Updated `.github/workflows/ci.yml` and `.github/workflows/godot-native.yml` to run on the P251 branch. Godot Native CI now captures and uploads `blood-and-laurel-stage2-track-review`.
- Updated `tests/editor-agent-integrations.test.cjs` so the repository bootstrap contract requires the newest P251 supplement.
- Updated `docs/ARGOS_HANDOFF_P251.md`, `CHANGELOG.md` and `ROADMAP.md` for continuity. All changes are isolated to the P251 branch.
- Final exact-head checkpoint `69d02ce924edac0def302c08d3846c1debb6d545`: Game CI [50144515352](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515352) passed Ubuntu/Windows; Godot Native CI [50144515343](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343) passed 52 workflow steps with zero failed steps (optional diagnostics upload skipped).
- Artifacts: P251 review sheets [17158153268](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158153268); Stage 2 contact review [17158073383](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158073383); Arena budget [17158568688](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158568688); production atlas [17158817669](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158817669); Windows/Linux desktop builds [17158723180](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158723180).
- Final review JSON confirmed integer source indices for all twelve tracks and exact Tajo/Estocada contacts at 280/300 ms. Owner-side normal-scale visual approval and target-GPU profiling remain pending. No PR, merge, release, `main` change or owner-PC access.

**Next 1–3 actions**
1. Run exact-head Game CI and Godot Native CI; inspect both review PNGs and metadata artifact.
2. Fix any Godot 4.7.2 parse/render, frame-crop, contact-marker or workflow-contract failures.
3. Keep P251 isolated; manual art approval and target-GPU profiling remain owner-side work.

**Boundary:** review tooling only; preserve P250's 64×64/96×64 frames, 280/300 ms contact timing, P246 simulator, production assets, save schema and combat balance.


## P252 — Stage 2 frame geometry and impact alignment (2026-12-17)

- Resumed after owner approval of the P251 Murmillo/Thraex curated animation-sheet direction. This approval is for the sheets/tracks only; target-PC visual and GPU performance sign-off are still outstanding.
- Created isolated branch `chatgpt/p252-stage2-contact-geometry` from P251 HEAD `d22e8a92bded32540e9360fad1f808b887816c13`.
- Added approximate per-frame weapon base/tip annotations for the eight curated Tajo/Estocada frames in both schools. Output frame 5 must preserve the existing P246 contact coordinates at 280/300 ms; the target hurtbox and combat coefficients are unchanged.
- Added frame-specific geometry lookup to CombatAnimationLibrary and routed the simulator's existing deferred contact test through the frame active at the exact contact timestamp. PixelFighter projects the same visible frame tip through the sprite transform; ArenaStage uses it for Stage 2 impact placement.
- Extended the P251 review capture with read-only base/tip overlays and cumulative root-offset labels. Added Node and native Godot contracts for the four school/action combinations, contact-pose parity, coordinate bounds and root-motion closure.
- Added the P252 branch to Game CI and Godot Native CI. Exact-head results are pending at this checkpoint; no tests are claimed passed here.
- The owner explicitly requested no Prometheor use; no Prometheor calls, local PC access or owner-side editor integration was used. No PR, merge, release or `main` change.

**Next 1–3 actions**
1. Run exact-head Game CI and Godot Native CI; inspect the P252 geometry-overlay sheets and deterministic contact captures.
2. Fix any parser, transform, annotation or contact regression and revalidate the exact branch HEAD.
3. Keep this work isolated. Do not expand beyond Murmillo/Thraex or alter combat balance without a separate review.

**Boundary:** P246 combat timing, 64×64/96×64 frames, pivot, nearest-neighbour scale, save schema, damage coefficients, team/FFA/beast logic and legacy 32×40 renderer remain unchanged.


## P252 — 2026-12-18 continuation: mirrored weapon projection regression

- Resumed from P252 branch tip `3a1b20229b62c1c51adb3c9de05904a0f0ac31e0`. Re-read the project rules and handoff; Prometheor was not used.
- Inspected P252 geometry-overlay sheets (artifact [17163153157](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50156310778/artifacts/17163153157)) and all four deterministic contact sequences (artifact [17164232218](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50156310778/artifacts/17164232218)). Contact JSON confirms Tajo at 280 ms and Estocada at 300 ms for both schools; defenders transition from `guardia` to `herido`, and attackers continue through follow-through.
- Inspected Arena frame-budget artifact [17163406845](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50156310778/artifacts/17163406845): warmed window 2 recorded 301 samples per 1v1/3v3/5v5 with p95/p99/max 16.67 ms and zero over-budget frames. Window 1 contained startup spikes; CI uses Mesa llvmpipe software rendering, not the owner's GPU.
- Added native coverage in `tests/stage2_contact_native_test.gd` for Stage 2 base/tip global projection across Murmillo/Thraex, Tajo/Estocada, left/right facing, and nontrivial node/sprite transforms.
- Commit `6436f1edd292a4a5968123af9276713304e90d96` first exposed a Godot parse error: inferred type for `expected_global`. Game CI [50408154263](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408154263) passed Ubuntu/Windows; Godot Native CI [50408154264](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408154264) failed at the Stage 2 contact test parse step. Corrected with explicit `Vector2` typing in commit `be11043226cc5e0ff4246439f5b1613cb2ac9b86`.
- Latest branch HEAD verified remotely: `be11043226cc5e0ff4246439f5b1613cb2ac9b86`. Exact-head Game CI [50408334745](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334745) is queued; exact-head Godot Native CI [50408334690](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690) is in progress at checkpoint time. Do not claim latest-head native validation passed until that run completes.
- No PR, merge, release, main change, local-PC access or owner-side editor integration. Normal-scale owner-PC playthrough and target-GPU p95 profiling remain outstanding.

**Next actions**
1. Check exact-head Godot Native CI [50408334690](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690) and Game CI [50408334745](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334745); fix and revalidate any remaining issue.
2. Once green, update the P252 supplement and Roadmap status, preserving the branch isolation.
3. Keep the manual normal-scale Windows/Linux review and target-GPU profiling explicitly open.

**Boundary:** P252/P246 only; preserve 280/300 ms contacts, frame dimensions/pivot, damage and balance, save schema, team/FFA/beast behavior and legacy 32×40 rendering. No PR, merge, release or main changes.


## P252 — 2026-12-18 exact-head verification and artifact review

- Verified the remote code/test commit `be11043226cc5e0ff4246439f5b1613cb2ac9b86` on `chatgpt/p252-stage2-contact-geometry`. The subsequent commit `807094d881bcc341ae2abfeba0540dc76abb0d7f` changed only this handoff file; no code or test files changed after the validated code head.
- Exact-head Game CI [50408334745](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334745): **success** on Ubuntu and Windows.
- Exact-head Godot Native CI [50408334690](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690): **success**, 51 successful steps, zero failed steps; one optional diagnostics upload skipped. The prior commit's only failure was a GDScript inferred-type parse error in the added mirrored-geometry regression, corrected with explicit `Vector2` typing in `be11043226cc5e0ff4246439f5b1613cb2ac9b86`.
- Inspected both track-sheet images and all four deterministic P252 contact sequences from artifacts [17275534196](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690/artifacts/17275534196) and [17275459737](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690/artifacts/17275459737). Contact manifests confirm four successful cases, with exact event times (Tajo 280 ms; Estocada 300 ms), defender `guardia` before contact and `herido` at contact/follow-through.
- Inspected Arena frame-budget artifact [17277070274](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690/artifacts/17277070274): warmed second window has 301 samples each for 1v1/3v3/5v5, p95/p99/max 16.67 ms, zero over-budget frames. First windows retain cold-start spikes; Mesa llvmpipe software rendering is not target-GPU certification.
- Updated `CHANGELOG.md`, `ROADMAP.md` and `docs/ARGOS_HANDOFF_P252.md` to record the verified completion and remaining owner-side review. Branch remains isolated. No PR, merge, release, `main` modification, Prometheor use, local-PC access or owner-side editor integration.
- Remaining blockers: normal-scale Windows/Linux review on the owner's display and measured p95 performance on the target GPU. The CI screenshots are evidence of deterministic renderer output, not final art approval.

**Next actions**
1. Keep P252 isolated until an explicit integration decision; do not extend the Stage 2 exception to additional schools/tracks before owner visual review.
2. Owner-side review should specifically assess fighter scale/readability and arena composition at normal gameplay size, not enlarged contact sheets alone.
3. Continue only with work that does not depend on the pending owner-side display/GPU sign-off.

**Boundary:** preserve P246/P252's 280/300 ms event timing, 64×64/96×64 cells, pivot (32,60), nearest-neighbour scaling, combat balance, save schema, team/FFA/beast behavior and legacy 32×40 renderer. No PR, merge, release or `main` changes.


## P253 — 2026-12-18 Iteration 07 source provenance audit

- Resumed on isolated branch `chatgpt/p253-iteration07-provenance-audit`, based on the completed P252 branch. Re-read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and the current P252 handoff. Prometheor was not used; no local-PC or owner-side editor access.
- Added `scripts/audit-iteration-07-provenance.py` and `.github/workflows/iteration-07-provenance-audit.yml`. The utility is read-only against source files, validates the original ZIP/manifest and mapped Git blobs, and records the complete post-import path history (schema v2).
- Final history-complete audit ran on code/report commit `cda7152533c38f00bdcc3af895373e942908d737`: [CI run 50414663802](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50414663802) **success**. Artifact [17279271515](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50414663802/artifacts/17279271515) was downloaded and inspected. Independent assertions passed: archive SHA-256 valid; 23/23 ZIP entries valid; 23/23 exact at source-import commit `9e5cd3b980a530505a7cf585cb6877539935fe97`; 9/23 exact at audited HEAD; 14/23 changed only after import; zero import-time divergences; complete history present for all paths. History includes 152 commits on `game.js`, 129 on `game-core.js`, and 104 on `docs/DEVELOPMENT_LOG.md`.
- The former statement that 7 files matched and 16 mismatched at import was false. It confused later file versions with the original import snapshot. The two intentional destination overrides are `README.md` → `docs/ITERATION-07-README.md` and `.github/workflows/windows-build.yml` → `docs/ITERATION-07-windows-build.yml`. The archived README copy now explains its status; the modern root README/workflow remain separate.
- Classified all 14 post-import changes by their path history and reviewed representative diffs: gameplay/core systems, tests, presentation/assets, campaign/UI wiring, P8 diagnostics, ongoing development log, docs-only archive README annotation, package metadata and balance audit script. No archive bytes were restored over current source.
- Updated `docs/ITERATION-07-SHA256-MANIFEST.md`, added `docs/ITERATION-07-PROVENANCE-AUDIT.md`, added `docs/ARGOS_HANDOFF_P253.md`, updated `CHANGELOG.md` and marked the P0 reconciliation line complete in `ROADMAP.md`. Latest handoff supplement link now points to P253.
- Re-scoped issue [#5](https://github.com/franfische-spec/sands-gladiatus/issues/5) as `[P2] Smoke-test the historical Iteration 07 Electron packages`. It remains **open** only for historical installer/portable manual launch checks; provenance reconciliation is complete. The current production runtime is Godot 4.7.2, so that legacy work must not be confused with P252's current Godot target-hardware QA.
- Initial provenance run [50413794677](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50413794677) also passed; final run above is schema v2 with full history. All changes remain on the isolated branch. PR count: 0. No PR, merge, release or `main` change.

**Remaining blockers**
- Manual smoke test for the historical Electron Windows installer/portable executable remains open on issue #5.
- P252 still needs normal-scale Windows/Linux owner-machine review and target-GPU p95 profiling. CI/Mesa evidence is not hardware approval.

**Next actions**
1. Keep P253 isolated; do not integrate or close issue #5 without the historical manual package evidence.
2. Continue P252 only on work independent of its pending owner-side display/GPU sign-off.
3. Preserve the archive as an immutable historical snapshot; never force current source back to archived bytes.

**Boundary:** documentation and read-only provenance audit only. No gameplay source, save schema, combat balance, renderer, production runtime or `main` changes.


## P254 — 2026-12-18 native Beast defense mitigation (checkpoint)

- Resumed from P253 `8363a55b9b25a823be90366e4453db11f3d39a37` on isolated branch `chatgpt/p254-native-beast-defense-mitigation`.
- Reconciled P201's historic migration note with P206: the native runtime now has a standalone one-fighter/one-beast challenge, while the legacy three-stage card, inter-stage recovery and full chained settlement remain unported.
- Added native unbiased stochastic defense mitigation preserving 65% expected armor value and all guard/weather/Bestiarius/minimum-damage behavior. Added a dedicated defense 0–20, multiple-fraction, guard and 2,000-stratified-sample deterministic test. No raw fighter stats, beast strength, healing/recovery, rewards, save schema or non-beast damage formulas changed.
- Code commits: initial implementation `8e789c899f890c07a417df9477d2b028f1a22c1b`; strict-type correction `19d532cfe48a694957460983614ac4814b2f4e65`. The P254 handoff and stale continuity-contract updates are recorded in the active supplement.
- Exact-head CI on the pre-type-fix commit exposed a GDScript `Variant` inference failure. The typed local correction followed. The first exact-head workflows on `19d532...` then exposed one stale source-string assertion for inferred typing and four continuity contracts that still expected P252 as the newest supplement. The new runs did not pass and are not accepted validation; the source assertion and roadmap handoff expectations have now been aligned with P254.
- P252 target-PC normal-scale visual review and target-GPU profiling remain owner-side. Legacy P8 2,000-seed Beast Hunt figures remain legacy JavaScript only; do not present them as native chained-mode results.
- No PR, merge, release, `main` change, local-PC access or Prometheor use.

**Next actions**
1. Re-run exact-head Game CI on Ubuntu/Windows and Godot Native CI; fix every failure before recording completion.
2. Inspect the new mitigation test step and confirm all existing native Beast rules, Arena and broader combat regressions pass.
3. Update Issue #14 but keep it open until full school/weather and chained-mode evidence/manual playtest exist.

**Boundary:** native single-beast mitigation only; keep the legacy archive and P8 measurements historical, preserve all guard/weather/specialist rules, min-one damage, beast identity and unrelated combat/save systems.


## P254 — 2026-12-18 native Beast defense mitigation (final validation)

- Final exact-head P254 source/test checkpoint: `1602e9ed06fe5b50e199ec13a4c485ff378b2614` on `chatgpt/p254-native-beast-defense-mitigation`.
- Game CI [50420945040](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945040) passed **781/781** Node tests on both Ubuntu and Windows. Godot Native CI [50420945035](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945035) passed **333/333** native Node contracts, headless boot, native gameplay tests, beast rules/controller and the new deterministic defense mitigation test. The test reported `breakpoint=true monotonic=true expected65=true samples=2000`.
- Production atlas and Allegro validation succeeded. Windows/Linux desktop builds were exported and uploaded as artifact [17282140499](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945035/artifacts/17282140499); native beast Arena captures are in [17282021669](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945035/artifacts/17282021669).
- Warmed frame-budget artifact [17281626993](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50420945035/artifacts/17281626993): 301 samples per 1v1/3v3/5v5, each p95/p99/max 16.67 ms and zero over-budget frames. The cold-start window reports spikes up to 150 ms; all CI rendering uses Mesa llvmpipe, not the owner's target GPU.
- Updated Issue #14 with the P206 current native single-beast status and P254 result. It remains **open** for three-stage Beast Hunt recovery/rewards, the full native school/weather matchup audit and manual Arena playtesting.
- P254 remains isolated; no PR, merge, release or `main` modification. P252 owner-machine visual/GPU sign-off remains outstanding.

**Next actions**
1. Start the separate seeded native single-beast school/weather matchup audit from this verified checkpoint.
2. Keep the multi-stage legacy event and recovery/reward design separate and owner-approval gated.
3. Preserve the target-machine manual visual and GPU tests as outstanding.

**Boundary:** P254 changes only native beast armor mitigation and its regressions. Preserve the 65% expected mitigation, min-one damage, guard/weather and Bestiarius behavior, all other combat formats, save data and P246/P252 contact timing.


## P255 — 2026-12-19 native single-beast school/weather matchup audit (in progress)

- Started from P254 final checkpoint `8ae3c7a613599d142dce18d3f7b234fd1e0be2c1` on isolated branch `chatgpt/p255-native-beast-matchup-audit`. Latest code/test checkpoint at this note: `ef59c55223e549aa2005d86f935a5428b72f5cde`.
- Added `tools/run_native_beast_matchup_audit.gd`: a 16-school × 3-species × 7-weather matrix, 100 paired seeds per cell, 336 cells and 33,600 single-bout simulations. Baseline is level 1 with each school's first compatible primary starting weapon, without armor, sidearm, learned skills, injuries, bonds or house upgrades, using Rome region scaling.
- The audit exercises the real `CombatSimulator.start_beast_encounter()`, native beast/region scaling and native fighter/beast weather modifier paths. It records wins/losses/draws/timeouts, 95% Wilson intervals and combat/HP telemetry in JSON and Markdown.
- The bout cap is 1,600 × 50 ms = 80 simulated seconds. It is explicitly counted as a timeout/non-win and does not invalidate other cells; setup errors or missing samples do. The report table uses W-L-D-T so capped encounters stay visible.
- Added `tests/native-beast-matchup-audit.test.cjs`, P255 Game CI / Godot Native CI branch triggers, a native execution step and unconditional report-artifact upload for diagnostics.
- Final exact-head runs for the stricter timeout/report contract: Game CI [50455542291](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542291) and Godot Native CI [50455542278](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278). They are still in progress; do not claim the native audit passed or quote results until the artifact is reviewed.
- Earlier Game CI [50455188489](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455188489) passed 784/784 tests on Ubuntu/Windows, but it predates the final explicit timeout-policy assertions. The latest run above is authoritative for P255.
- P255 results concern one fighter versus one beast only. They must not be mixed with P8's legacy three-stage Beast Hunt percentages. Issue #14 remains open for the chained stage/recovery/reward lifecycle and manual Arena Command playtest.
- P252 owner-machine visual review and target-GPU performance sign-off are also still open.
- No PR, merge, release, `main` change, local-PC/editor access or Prometheor use.

**Next actions**
1. Confirm exact-head Game CI and Godot Native CI.
2. Inspect the JSON/Markdown artifact: require 336 cells and 33,600 samples, check seed determinism and report the timeout distribution per matchup.
3. Summarize matchup results with confidence intervals; retain any setup/timeout anomalies and keep Issue #14 open.

**Boundary:** read-only native combat audit and reporting. No fighter or beast combat constants, save schema, three-stage recovery/rewards, renderer/art assets, P246/P252 contact events or `main` changes.


## P255 — 2026-12-19 native single-beast school/weather matchup audit (final validation)

- Final code/test checkpoint: `ef59c55223e549aa2005d86f935a5428b72f5cde` on `chatgpt/p255-native-beast-matchup-audit`. Later commits update documentation only; no code/test file changed after this verified checkpoint.
- Game CI [50455542291](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542291): success, Ubuntu/Windows both passed 784/784 tests. Godot Native CI [50455542278](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278): success, 54 successful steps, one optional diagnostics upload skipped, zero failed steps.
- The native P255 audit passed all 336 school × beast × weather cells and 33,600 bouts: 16 schools, three species, seven weather states, 100 paired seeds per cell, 255000–255099, 0 timeouts and no setup failures. Level-1/Rome/first compatible primary weapon, no armor, sidearm, learned skills, injuries, bonds, upgrades or Doctore. The real native `CombatSimulator` and fighter/beast weather paths are exercised.
- Downloaded and inspected JSON/Markdown artifact [17296801393](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17296801393). All 336 cells have 100 samples; pooled result is 31,885 wins, 1,715 losses, 0 draws, 0 timeouts (94.8958%, 94.90%). JSON SHA-256: `614e7a12e7474af731df69339bdbde5541bf710c48d2c7b87c5c2bcf6b92cb40`.
- Native single-bout pooled school rates: Retiarius 75.90%, Laquearius 83.57%, Murmillo 92.38%, Hoplomachus 93.86%, Provocator 95.48%, Secutor 96.05%, Thraex 97.24%, Bestiarius 98.48%, Dimachaerus 99.67%, Spartan 99.71%; other schools are tabulated in `docs/COMBAT_BALANCE_AUDIT.md` and the raw report. Beast pools: Syrian Wolf 96.85%, Numidian Lion 95.29%, Old Lion 92.54%. Weather pools span 94.73–95.27%. Retiarius-vs-large-beast cells are the weakest 71–74% (n=100); treat as AI/equipment/progression investigation signals, not automatic class-stat changes.
- Arena frame-budget artifact [17297051477](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17297051477): warmed 301-sample windows p95/p99/max 16.67ms, zero over-budget frames for 1v1/3v3/5v5; initial windows contain cold-start spikes. Mesa llvmpipe is not target-GPU signoff. Windows/Linux builds [17296862076](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17296862076).
- Updated Issue [#14](https://github.com/franfische-spec/sands-gladiatus/issues/14), still **open**, to record P206 standalone native Beast encounter, P254 mitigation and P255 results. Remaining acceptance: legacy chained three-stage card/recovery/Medicus/reward/save lifecycle and manual owner-machine Arena Command playtesting.
- P252 normal-scale owner-machine visual review and target-GPU frame-time validation remain outstanding. No PR, merge, release, `main` change, local PC/editor access or Prometheor use.

**Next actions**
1. Inspect Retiarius/Laquearius native AI, primary weapon range/cadence, and progression interactions before proposing any raw-stat changes.
2. Keep three-stage legacy Beast Hunt migration and settlement design separate; do not compare its old P8 multi-stage percentages with P255 single-bout data.
3. Complete manual Arena Command testing on the owner's Windows/Linux desktop, and separately complete P252's normal-scale visual and target-GPU review.

**Boundary:** P255 adds read-only native audit instrumentation/reporting. No production combat coefficients, class stats, beast profiles, save schema, chained settlement, renderer or visual asset changes; no PR, merge, release or `main` change.

## P256 — 2026-12-19 Retiarius/Laquearius native action identity gap (diagnostic)

- Resumed from P255 on isolated branch `chatgpt/p256-native-beast-specialist-diagnostics`, based at `115da03e64173fe8f05e62c28eb02c4f3ddd5c9e`.
- Source evidence: catalogue records Retiarius Openings (`feintBonus: 3`, Entangling Net) and Laquearius Snare craft (`feintBonus: 2`, Noose and Draw). Their level-1 primary attributes are almost identical (STR3/TEC7/DEF2/AGI7/REF7; HP38/37).
- Native `GameDatabase.make_fighter()` transfers `techniqueName`, but not the school `passive` or feint/class bonus fields. `CombatSimulator` currently has no feint action path, rejects manual `feint`/`technique` orders, and routes autonomous melee actions through generic strikes. Legacy `game-core.js` still contains feint selection, feint damage bonus and the two school-specific weaken signature effects.
- Native starting weapon profiles also diverge: Retiarius trident selects reach82 / interval1.15 / stamina11.5 / damageScale1.12; Laquearius sica selects reach58 / interval1.02 / stamina9 / damageScale1.0. At agility7, pre-fatigue cooldowns are 0.926s vs 0.796s and stamina cost including strength surcharge is 12.16 vs 9.66. These are formula-derived, not measured runtime averages; the P255 fixture also omits the +1 agility modifier on both starting weapons.
- Added `docs/NATIVE-SPECIALIST-ACTION-GAP-AUDIT.md` and `tests/native-specialist-action-gap.test.cjs`, wired to Game CI and Godot Native CI. This checkpoint is diagnostic only; no game runtime/stat/weapon/coefficients or save schema changed.
- The first P256 CI runs exposed stale P254-only roadmap/handoff tests and a source-contract expectation for a constructor name unused by the audit script; those contracts are being aligned to P255/P256 and the actual preload/instance path. Do not claim the final P256 CI run is green until it completes.
- No PR, merge, release, `main` change, local-PC access or Prometheor use.

**Next actions**
1. Update the historical continuity contracts to point at P256 as the latest supplement while preserving P255/P254 as history.
2. Confirm exact-head Game CI on Ubuntu/Windows and Godot Native CI with the P256 source-contract test.
3. Keep the actual feint/signature action implementation as a separate native gameplay task; do not change raw stats based on the pre-port matrix alone.

**Boundary:** read-only diagnostic and regression contracts only. No production gameplay changes.


## P257 — 2026-12-22 primary weapon attribute modifiers and native matchup parity

- Repository: `franfische-spec/sands-gladiatus`. Isolated branch: `chatgpt/p257-primary-weapon-modifiers`. Remote branch HEAD before this append: `65149dc512f00709e0cb5a5faf98cb8418531455`. P257 code/test checkpoint with the current implementation and source-contract corrections: `e8d465a6980e3ae5d35d9c81dae889c7a06e8f96`. `main` remains at `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`.
- Read and enforced the current `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, latest section of this handoff and linked P257 supplement. Prometheor Auto-Delegate was on; live agent list showed only ChatGPT/OpenCode scheduled and unable to start. An auto-delegate attempt returned `personal_agent_needed` and nothing was queued, so work continued directly.
- Implemented `scripts/combat_equipment_rules.gd` and wired it into `scripts/main.gd::_prepare_combat_fighter()`. Supported non-damage attributes from primary weapons now apply to a duplicated combat fighter exactly once; weapon damage remains separate, negative modifiers remain active, malformed/unknown data is ignored and the roster/save source dictionary is not mutated.
- Updated `tools/run_native_beast_matchup_audit.gd` so the baseline uses the same primary-weapon attribute helper as live combat. Added `tests/combat_equipment_native_test.gd` for each modifier type and a 16-school catalogue-selected default-weapon matrix. Extended source contracts, exact P257 workflow triggers and report metadata/title checks. Latest markdown report title fix is in the P257 code/test branch.
- Updated `docs/COMBAT_BALANCE_AUDIT.md`, `ROADMAP.md`, `CHANGELOG.md` and `docs/ARGOS_HANDOFF_P257.md` with the implementation, paired comparison, CI and pending owner-side gates.
- P255 immutable before report: 31,885 wins / 1,715 losses / 0 draws / 0 timeouts (94.90%). P257 modifier-aware after report: 32,088 wins / 1,512 losses / 0 draws / 0 timeouts (95.50%): +203 net wins / +0.60 percentage points across identical 336 cells and 33,600 paired-seed bouts. Retiarius moved 75.90% → 77.95% (+2.05 pp, +43 wins); Laquearius 83.57% → 86.62% (+3.05 pp, +64 wins). Small per-school regressions also remain; this is not approval for blanket raw-stat buffs or identical win-rate targets.
- Modifier-aware JSON/Markdown artifact [17611795598](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828336/artifacts/17611795598); JSON SHA-256 `9a15ab653cd6e9bac4829b6337946e203c7d8b9f33a11ab0ebf21572fd934c03`. Report ID is `P257-native-single-beast-primary-weapon-modifiers`, all 336 cells have 100 samples, zero setup failures and zero timeouts.
- Exact P257 Game CI [51208828288](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828288) passed Ubuntu/Windows 9/9. Exact P257 Godot Native CI [51208828336](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828336) passed 55 successful steps, zero failures, one optional diagnostics upload skipped, with Windows/Linux exports and captures. The subsequent all-16-school native regression also has Game CI [51209830762](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209830762) passed 9/9 on Ubuntu/Windows. Latest corrected-report/all-school exact-head Game CI [51210098342](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098342) passed 9/9 on Ubuntu/Windows.
- Latest corrected-report/all-school Godot Native CI [51210098359](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359), exact code/test SHA `e8d465a6980e3ae5d35d9c81dae889c7a06e8f96`, remains **in progress** at 24/55 steps; the 33,600-match matrix is active and no failure is reported. Do not mark latest-head Godot CI complete until this run finishes. An earlier 55-step Godot Native run on the equivalent combat implementation passed as above.
- Issue #14 remains open. P256's Retiarius/Laquearius feint/signature runtime port and the legacy three-stage Beast Hunt recovery/Medicus/ammunition/reward/save lifecycle remain separate; do not assume generic “continue” waives their explicit approval gates. P252 normal-scale owner-machine visual review, manual Windows/Linux Arena Command playthrough and target-GPU p95 certification are still open.
- No PR, merge, release, main change, local-PC/editor access, base stat adjustment, damage-coefficient tuning or save-schema change.

**Next actions**
1. Complete exact-head Godot Native CI [51210098359](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359); inspect the regenerated P257 report title and the 16-school weapon test.
2. Record its final run/artifact IDs and refresh P257 handoff/Prometheor journal with the final verified HEAD.
3. Keep the branch isolated; do not implement approval-gated P256/three-stage features or merge to `main` without their separate gates.



## P258 — 2026-12-22 legacy equipment compatibility

- Repository: `franfische-spec/sands-gladiatus`. Isolated branch: `chatgpt/p258-legacy-equipment-compatibility`. Base is the verified P257 code/test HEAD `e215f7eb92f798393d5231a3c6ca9d38001b2ee8`. P258 implementation/test HEAD: `5d860aa05eaa7673d1eec42f5f8099dae58d971f`.
- Read the current `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, P257 handoff and latest monolithic checkpoint. Prometheor Auto-Delegate was on, but no agent could start; the auto-delegate request returned `personal_agent_needed` and nothing was queued, so work continued directly.
- Confirmed a concrete issue: the purchase path already rejects class-incompatible equipment, but native and imported save loadouts were not normalized against catalogue slot/class constraints. `_prepare_combat_fighter()` could therefore apply attributes from a wrong-class or wrong-slot item in a legacy gear dictionary before later sidearm checks. Reproduction: a Retiarius carrying a Dimachaerus/Samurai `twinDagger` offhand was given its +1 agility / −1 defense; a Retiarius carrying a Ballistarius `crossbow` could use its strength/agility trade-off and weapon type.
- Added `CombatEquipmentRules.normalize_fighter_loadout()` to check all eight gear slots against the actual catalogue slot and allowed school. Removes invalid items from the active loadout, preserves compatible items, item-level metadata, valid dual wield/sidearm behavior and the `__disarmed__` sentinel. The function works on a deep copy.
- CampaignStore now loads the equipment catalogue at initialization and sanitizes roster gear during native normalization. Legacy `fighters` are copied into `roster` before normalization. The original full legacy payload remains under `legacyImport.payload`. The live combat boundary revalidates the temporary fighter before applying armour/offhand/primary modifiers.
- Added `tests/combat_equipment_native_test.gd`, extended `tests/godot_native_test.gd` with a real legacy import fixture, added `tests/native-equipment-compatibility.test.cjs` and wired P258 into Game/Godot CI.
- Exact-head Game CI [51212319956](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319956) passed all 9 steps on Ubuntu and Windows for code/test HEAD `5d860aa05eaa7673d1eec42f5f8099dae58d971f`. Exact-head Godot Native CI [51212319955](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955) passed 54 steps, zero failures, one optional diagnostics upload skipped. The legacy import/load/combat suite, P257 beast report, captures, profiling and Windows/Linux exports all completed successfully.
- Artifacts: modifier-aware beast report [17612401883](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955/artifacts/17612401883), Arena frame budget [17611778901](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955/artifacts/17611778901), Windows/Linux desktop builds [17612768187](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955/artifacts/17612768187).
- No PR, merge, release, `main` update, local-PC access, save-schema changes, economy changes, raw-stat buffs, damage tuning or art/Arena timing changes. Main remained `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`.
- P256 feint/signature actions and Issue #14's three-stage Beast Hunt recovery/Medicus/ammunition/reward/save lifecycle remain approval-gated. P252 owner-machine visual approval, manual Windows/Linux playthrough and target-GPU profiling remain open.

**Next actions**
1. Keep P258 isolated and preserve P257/P255 diagnostic artifacts unchanged.
2. Continue only with independent read-only audits or owner-authorized gameplay work; do not begin the approval-gated combat feature ports without separate owner approval.
3. No PR/merge to `main`.



## P258 final continuity-contract rerun — 2026-12-22

- Latest branch HEAD after docs-only updates: `d6fbf51b8f6b6741273f1731c511c02ecf48f922`. The verified P258 code/test implementation remains `5d860aa05eaa7673d1eec42f5f8099dae58d971f`; latest continuity/test HEAD is `6747b2842abac2a8e54f685506642c49453daf0c`.
- Exact-head Game CI [51214159945](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51214159945) passed 9/9 on Ubuntu and 9/9 on Windows. This validates the final P258 handoff pointer and historical contracts (P258 latest, P257 historical).
- Exact-head Godot Native CI [51214160062](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51214160062) remains in progress at 24/55 steps, zero failures at last check; the 33,600-match school/beast/weather matrix is active. It has passed the current source-contract bundle, import/parse/boot, native primary-weapon matrix, native data/save/combat/render suite including P258 legacy equipment normalization, Stage 2 checks, Lanista/Doctore/mentorship/proficiency, injury and beast rules/mitigation tests. The same P258 code/test implementation already completed full Godot Native CI in [51212319955](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955), 54 successful steps, zero failures, one optional diagnostics upload skipped, including the full matrix, captures, frame budget and Windows/Linux exports.
- No PR, merge or release. Main remains `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`. P256 specialist actions and Issue #14's chained Beast Hunt economy/recovery/save lifecycle remain approval-gated.



## P259 — 2026-12-22 primary weapon mastery compatibility

- Repository: `franfische-spec/sands-gladiatus`. Isolated branch: `chatgpt/p259-equipment-mastery-order`. Base: P258 verified branch head `76503d86e8308a341e664de37a384dc32c0e1a5e`. Main remains `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`.
- Prometheor Auto-Delegate was on; live personal agents were only scheduled and could not start. The delegation call returned `personal_agent_needed` and nothing was queued; work continued directly.
- Found concrete bypass: mastery calculated before loadout validation, and `CombatProficiency._main_weapon()` only checked the primary slot, not the fighter school. The resulting `weaponMasteryDamage` is added to actual combat attack damage.
- P259 moves normalization and school-default primary selection before `SkillSystem.calculate_bonuses()`, and makes the primary proficiency resolver require the item's class list to include the fighter's school. Native regression uses a Retiarius with a Ballistarius-only crossbow and high crossbow proficiency to prove the crossbow category/damage mastery cannot leak; the default trident must instead yield spear mastery.
- The test fixture in `tests/combat_proficiency_native_test.gd` was corrected to declare `classes` for the sword and bow mini-catalog entries, matching the hardened resolver's actual contract.
- Initial Game CI [51215838849](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51215838849) passed 9/9 on Ubuntu and Windows. First Native CI [51215838848](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51215838848) failed at the weapon proficiency suite because those test-only catalogue entries lacked class lists. P259 run [51216409808](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51216409808) and Native [51216409738](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51216409738) also exposed stale P258 roadmap-pointer contracts after the P259 handoff had been created; this section records the cause and the contracts are being updated to make P259 latest.
- No change to proficiency progression, mastery point values, base stats, weapon damage, combat coefficients or save schema. No PR/merge/release/main change or local-PC/editor access. P256 action port and Issue #14 chained Beast Hunt remains approval-gated.


## P259 exact-head CI checkpoint — 2026-12-22

- Code/test HEAD: `960f575dd82da67c6763449beeed1930e1564256`. Branch: `chatgpt/p259-equipment-mastery-order`.
- Game CI [51217335792](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335792) passed Ubuntu/Windows 9/9.
- Godot Native CI [51217335811](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811) was in progress at 24/55, zero failures at last check, running the 33,600-match native matrix. The P259 weapon mastery compatibility regression and legacy data/save/combat suite passed earlier in that run.
- No PR/merge/main change; P256 approval-gated combat-action work and Issue #14 three-stage Beast Hunt remain closed to implementation without explicit approval.



## P259 final exact-head verification — 2026-12-22

- P259 branch: `chatgpt/p259-equipment-mastery-order`. Code/test HEAD: `960f575dd82da67c6763449beeed1930e1564256`. Current branch documentation commits after this HEAD are docs-only. Main remains `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`.
- Exact-head Game CI [51217335792](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335792) passed 9/9 on Ubuntu and 9/9 on Windows.
- Exact-head Godot Native CI [51217335811](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811) completed with 55 successful steps, zero failures and one optional diagnostics upload skipped. This includes the new wrong-school primary mastery regression, all equipment/save/combat tests, beast matchup matrix, frame budget, captures and Windows/Linux exports.
- Frame-budget artifact [17614098261](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614098261): warmed 301-sample windows p95/p99/max 16.67 ms for 1v1/3v3/5v5 with zero frames over budget; initial windows had cold-start spikes. Hosted renderer was Mesa llvmpipe, so this is not hardware certification for the owner's GPU.
- Desktop builds [17614324581](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614324581); native beast report [17614646553](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614646553); 1v1/3v3/5v5 reviews [17614942706](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614942706), [17615136050](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17615136050), [17615231732](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17615231732).
- No PR, merge, release, `main` change, local-PC/editor access, balance adjustment, weapon damage retune or save schema change. P256 specialist action work and Issue #14 chained Beast Hunt lifecycle remain approval-gated.



## P260 — 2026-12-23 offhand proficiency compatibility

- New branch chatgpt/p260-offhand-proficiency-validation, based on P259 documentation HEAD 6bdf83f58a20ad74383694ac6105938b30d583d9.
- Finding: CombatProficiency._offhand_weapon() returned any catalogue dictionary. While P258/P259 normal loadout paths already sanitize saved gear before combat, the helper's direct/offhand-only action_category() path could misclassify a wrong-school item, an item in the wrong catalogue slot or a non-weapon offhand as a sword and award sword proficiency.
- Fix: validate the offhandWeapon catalogue slot, dual/sidearm weapon type and explicit class list; empty class list remains universal in accordance with P258. Dual-wield eligibility uses the same validated helper.
- Native regression now tests a compatible Murmillo sidearm, universal sidearm, wrong-school offhand, primary-slot item stored offhand, invalid weaponType and a proper paired dual item. No damage formula, mastery value, cadence or save schema changes.
- Prometheor plugin: this chat is connected with orchestration on and Auto-Delegate on. Live list shows ChatGPT and OpenCode scheduled/no active wake; Auto-Delegate delegation returned personal_agent_needed, nothing queued; direct work continued.
- Initial P260 CI runs failed because ROADMAP was still pinned to P259. The P260 documentation-pointer update is included before the rerun; report only exact-head final results.
- No PR, merge, release or main mutation. P256 specialist actions and Issue #14 chained Beast Hunt remain approval-gated.



## P261 candidate — read-only ranged equipment parity audit (2026-12-23)

- Re-fetched branch `chatgpt/p260-offhand-proficiency-validation`, exact HEAD `d572e17732779df4dc6a01477fc9a8e937af2056`; read AGENTS.md, docs/CONTINUITY_PROTOCOL.md, this handoff and P260 supplement before project work. Rule bootstrap found the required project direction, approval, evidence and continuity rules present and consistent; no bootstrap repair was needed.
- Prometheor journal reports Auto-Delegate on. Live agent list has ChatGPT scheduled and OpenCode online but non-personal. The required `delegate(auto: true)` request returned `personal_agent_needed`; nothing was queued, so this audit continued directly through the GitHub integration.
- Read-only catalogue audit: all 220 `data/catalog.json` equipment records across eight slots and 16 school IDs have known slots, valid class arrays, known schools, modifier dictionaries and valid primary/offhand type placement. No malformed catalogue entries found.
- Found a legacy/native parity gap: legacy `weightedSling` and `leadSling` records declare `weaponType: "sling"` and describe mid-range projectile use. Native `data/catalog.json` omits that type; `main.gd::_prepare_combat_fighter()` therefore defaults to melee, while `combat_simulator.gd` has no sling ranged profile/ammunition path and proficiency falls through to sword. This is a behavior migration gap, not an equipment slot/class compatibility defect.
- `throwingAxe` is not marked as a confirmed bug: the legacy record's description explicitly allows close hand-to-hand use and its type is broad-axe.
- Added the evidence and scope boundary to `docs/EQUIPMENT-COMPATIBILITY-AUDIT.md`. No gameplay code, catalogue entry, combat cadence, damage, proficiency progression, save data, PR or main branch was changed. No tests were run because this was a read-only source/catalogue audit.
- Next action: decide separately whether to restore a distinct sling ranged family (range, projectile capacity/reload, AI/command behavior, proficiency category, save compatibility and regression matrix). Do not map slings to bows or change live combat behavior inside a compatibility-only patch. Existing P256 signature actions and Issue #14 Beast Hunt lifecycle remain approval-gated.


## P262 — 2026-12-23 native sling ranged integration

- Repository: franfische-spec/sands-gladiatus; branch: chatgpt/p262-sling-ranged-integration; base: P261 audit HEAD 3f568e46886bc62661b83ac7a90fedfbb0612ee7.
- Rechecked AGENTS.md, docs/CONTINUITY_PROTOCOL.md, P260 handoff and P261 audit. Godot-only runtime, paused art, isolated-branch, CI evidence and append-only checkpoint rules were present; no bootstrap repair was needed.
- Prometheor plugin: Auto-Delegate was on, but the live list had no available personal coding agent. Automatic delegation returned personal_agent_needed; nothing was queued, so work continued through GitHub.
- Restored weightedSling and leadSling as weaponType sling. The profile uses range 66–222, 1.34-second base interval, damage scale 1.0 and eight stones per bout. Each projectile consumes one stone; slings do not accept crossbow reload orders.
- Added the eighth ten-rank proficiency category. Older saves default missing sling values to zero; current categories, values and save schema are retained.
- Solo exhausted-ammo behavior draws a compatible sidearm, or becomes unarmed when no sidearm exists. Arena Command ranged/sidearm orders and ammo HUD now recognize sling. Team battles retain existing ranged-to-melee exhaustion behavior.
- Added sling-specific weather drift to all seven native weather states. Bow/crossbow profiles, family-specific passives and signature shots remain unchanged.
- No sprite/animation assets or art renderer work was undertaken. No fighter base-stat, economy, save-schema, P256 approval-gated port, Issue #14 lifecycle, PR, merge, release or main changes.
- Game CI [51304881199](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881199) passed Ubuntu and Windows on exact code/test HEAD `312e9bf968721568800c048d60a8c2c3233b8b19`. Godot Native CI [51304881198](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198) remains in progress on the same SHA; import, boot, pixel, Allegro, native save/combat/progression/proficiency, Stage 2, and beast rules/mitigation suites have passed, with school/weather matrix active. Remaining captures, frame profiling and desktop exports are not yet verified. See docs/ARGOS_HANDOFF_P262.md.

**Next actions**
1. Run exact-head Game CI (Ubuntu/Windows) and Godot Native CI; repair failures without changing established bow/crossbow behavior.
2. Inspect run logs and append successful/failed IDs and verified code/test SHA to the P262 handoff.
3. Keep the branch isolated; manual owner-machine playthrough and target-GPU review remain outstanding.


## P262 final verification — 2026-12-23

- Tested code/test HEAD: `312e9bf968721568800c048d60a8c2c3233b8b19`; current P262 branch remains `chatgpt/p262-sling-ranged-integration`.
- Game CI [51304881199](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881199) passed Ubuntu 9/9 and Windows 9/9.
- Godot Native CI [51304881198](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198) completed successfully: 55 successful steps, zero failures and one optional diagnostics upload skipped. Import/parse/boot, native save/combat/progression/proficiency, Stage 2, beast controller/mitigation and school-weather audit, Ludus/relationship systems, captures, atlas/Allegro validation, frame profiling and Windows/Linux exports passed.
- Sling-specific native/Node regressions cover the dedicated proficiency category and mastery, legacy-save zero default, eight-stone capacity and consumption, manual ranged order, reload rejection, solo sidearm fallback, save/load and weather/catalog/UI contracts.
- Artifacts: desktop builds [17649519863](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17649519863); frame budget [17651651103](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17651651103); existing beast audit [17651371383](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17651371383); arena 1v1/3v3/5v5 [17649619385](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17649619385), [17650756875](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17650756875), [17650902434](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17650902434); UI [17650932480](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17650932480); pixel atlas [17650283300](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17650283300).
- Frame-budget evidence used Mesa llvmpipe software rendering. Warmed p95 was 16.67 ms at 1v1/3v3/5v5; warmed 5v5 p99 17.15 ms, max 23.57 ms and four over-budget samples. First-window warm-up spikes were separately recorded. This does not certify target-GPU 60 FPS; manual owner-machine playthrough and target-GPU profiling remain open.
- No PR, merge, release, main change, save-schema change, base-stat/balance retune, sprite or animation edits. Art remains paused; P256 specialist-action work and Issue #14 chained Beast Hunt lifecycle remain approval-gated.
- Prometheor journal updated with the P262 implementation and CI milestones. Auto-Delegate could not start a personal coding agent (`personal_agent_needed`); no task was queued and the work was completed directly through GitHub.


## P263 — 2026-12-23 focused native sling/beast matchup audit (CI pending)

- Repository: `franfische-spec/sands-gladiatus`; isolated branch `chatgpt/p263-sling-beast-matchup-audit`; base P262 integration commit `33ee7c5a11193edc88decb0bbb2851ff422907c0`. P263 code/test HEAD: `302c3482e1cb43cce680f75614db1d1e4d186645`.
- Read and enforced the current `AGENTS.md`, continuity protocol, latest handoff and supplement. The bootstrap, append-only checkpoint and low-interruption rules were present; no rule changes were needed. Verified P262 branch/HEAD and CI, the default branch, and current open PR state. No other branch/PR was changed.
- Prometheor plugin: Auto-Delegate was on. The live list had ChatGPT scheduled and OpenCode scheduled/non-personal; `delegate(auto:true)` returned `personal_agent_needed`. Nothing was queued, so work continued directly through GitHub.
- Added `tools/run_native_sling_beast_audit.gd`: a deterministic matrix of Sagittarius and Bestiarius with `weightedSling` and `leadSling` against all three native beast profiles and seven authored weather conditions (84 cells / 8,400 single-bout samples, 100 paired seeds per cell). It uses native school stats and the live primary-equipment modifier helper, no armour or sidearm, level 1/Rome scaling, and excludes learned skills, house upgrades, injuries, bonds and Doctore. It records sling hits/damage, the eight-stone ammunition pool, unarmed follow-up attacks after exhaustion, outcomes, HP and duration. Timeouts are explicit non-wins; per-cell intervals are 95% Wilson.
- Added `tests/native-sling-beast-audit.test.cjs` with four Node source contracts. Updated `.github/workflows/ci.yml` and `.github/workflows/godot-native.yml` to include P263, the contract and JSON/Markdown artifact upload. Artifact path: `art/generated/sling-beast-audit/native-sling-beast-audit.{json,md}`.
- Commits: runner `c889dec7365a6a3fd5b75b910d2ded858fdbb433`; initial Node contract `95c5dcc2e59b584bc6c424acd3bed303cb702928`; Game CI trigger/path `cf759d3fc6873e8ae9fd105158c7faad3a84bd76`; native workflow `aeaa05b6b20e1ebd75b1ce5592b9b9e66d32d326`; final code/test HEAD `302c3482e1cb43cce680f75614db1d1e4d186645`.
- Final exact-head Game CI [51309102041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102041) passed on Ubuntu and Windows: 809/809 Node tests on each platform, 9/9 steps each. An earlier intermediate Game CI [51308940595](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51308940595) recorded one assertion failure because its commit predated the native-workflow wiring commit; the final exact-head run included both workflow updates and passed all 809 tests on both platforms. This was an ordering issue, not a game logic failure.
- Exact-head Godot Native CI [51309102224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224) was still in progress (24/57 steps) at this checkpoint. Import/parse, boot, pixel-art contracts and prior native tests passed with no reported failures; the existing P257 33,600-match reference matrix was active and the P263 runner/upload were pending. Therefore no P263 combat outcome, artifact, native completion or export is claimed yet. An earlier run [51308970975](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51308970975) on the preceding workflow commit was also active at that matrix and is superseded by the exact-head run.
- No live combat logic, balance/stat coefficient, weapon data, weather weight, proficiency, save schema, economy, sprites or animations changed. Art remains paused. No PR, merge, release, main change, local-PC/editor access or action on the open PRs. P256 specialist actions and Issue #14 chained Beast Hunt remain approval-gated. Manual owner-machine playthrough and target-GPU performance review remain outstanding.
- See `docs/ARGOS_HANDOFF_P263.md` for scope, commits, exact CI and the pending next actions.

**Next actions**
1. Inspect exact-head Godot Native CI [51309102224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224), the P263 simulator report and the uploaded JSON/Markdown artifact.
2. Confirm 84 complete cells / 8,400 matches, totals and per-weapon/school/beast/weather results; inspect stone use and unarmed follow-ups. Fix any defect and rerun exact-head CI.
3. Append final CI/artifact findings to this handoff and P263 supplement; update Prometheor journal. Keep the branch isolated.


## P263 final verification — 2026-12-23

- Repository: \`franfische-spec/sands-gladiatus\`; isolated branch: \`chatgpt/p263-sling-beast-matchup-audit\`. Tested code/test HEAD: \`302c3482e1cb43cce680f75614db1d1e4d186645\`. Latest handoff supplement: \`docs/ARGOS_HANDOFF_P263.md\`.
- Exact-head Game CI [51309102041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102041) passed Ubuntu and Windows: 809/809 tests on each platform.
- Exact-head Godot Native CI [51309102224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224) completed successfully: 58 completed steps, zero failures and one optional diagnostics-upload step skipped. The P263 audit step and report upload passed, as did native imports/boot/tests, the 33,600-match reference matrix, Beast Arena, Ludus/UI/arena captures, atlas/Allegro validation, frame profiling and Windows/Linux desktop exports.
- P263 report artifact [17653001288](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224/artifacts/17653001288): JSON SHA-256 \`dcbde3d9b93e63e3e39a15ec1f68fee765398080b7389a8ef28201b580431f9a\`; Markdown SHA-256 \`d2871e700b39e001e6c5ce2fdeeedb36012a5f43407986e8acabf303ae422d36\`. Exact runner log: \`NATIVE SLING BEAST AUDIT COMPLETE: cells=84 matches=8400 schools=2 weapons=2 beasts=3 weather=7 deterministic=true timeouts=0\`.
- Results: 8,397 wins / 3 losses / 0 draws / 0 timeouts (99.964% exploratory pooled win rate); 84/84 cells complete with 100 paired seeds each. Sagittarius 4,197/4,200; Bestiarius 4,200/4,200. weightedSling 4,197/4,200; leadSling 4,200/4,200. The three losses all came from Sagittarius + weightedSling: Numidian Lion/wind, Old Lion/clear and Old Lion/wind (one each). No leadSling or Bestiarius losses in this sample.
- Aggregate usage: 45,727 stones used; 33,485 confirmed sling hits (73.2% of attempted shots); 2,684 unarmed follow-up attack attempts after ammunition exhaustion (present in 71/84 cells). Mean ammo use was 5.44 of eight stones per bout. The Old Lion matchup required 6.44 stones on average and accounted for 2,008 unarmed follow-up attempts across 2,800 bouts.
- Interpretation boundary: this is a 100-seed-per-cell level-1 Rome single-beast exploratory matrix with no armor, sidearm, learned skills, house upgrades, injuries, bonds or Doctore. It is not a chained Beast Hunt/campaign balance certification. Do not retune class or sling stats from these results alone.
- Arena frame-budget artifact [17652054041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224/artifacts/17652054041): Mesa 25.2.8 llvmpipe software rendering. Warmed window 2 p95/p99/max = 16.67 ms with zero over-budget samples for 1v1, 3v3 and 5v5. First-window startup maxima were 149.39/142.86/131.37 ms with 6/3/2 over-budget samples. V-Sync could not be set by the driver. This is not owner-GPU certification.
- Windows/Linux desktop build artifact [17652892377](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224/artifacts/17652892377). Other arena, Beast, Ludus/UI and atlas review artifacts were uploaded in the same run.
- No combat runtime, weapon data/stats, weather weights, damage coefficients, proficiency progression, save schema, economy, sprites or animations changed. Art remains paused. No PR/merge/release or main change; \`main\` remained \`aaeae4dc515c66f89a000e526c82d0f3efafb6f1\`. P256 specialist actions and Issue #14 chained Beast Hunt remain approval-gated.
- Prometheor plugin: the live agent list showed ChatGPT scheduled and OpenCode scheduled/non-personal. Automatic delegation returned \`personal_agent_needed\`; nothing was queued. Work and CI review completed directly via GitHub; the final status/result was saved in the Prometheor journal.
- Owner-side manual Windows/Linux sling playthrough and target-GPU profiling remain pending.

**Next actions**
1. Owner plays the Windows/Linux builds to review sling fire orders, the eight-stone counter and unarmed exhaustion fallback in the rendered arena.
2. Profile on the target GPU; hosted llvmpipe evidence is not hardware sign-off.
3. Keep P263 isolated; any weapon/class balance adjustment needs a larger comparative sample and a separately scoped review.


## P264 — 2026-12-23 Issue #4 legacy/native Beast Hunt reconciliation

- Repository: `franfische-spec/sands-gladiatus`; isolated branch: `chatgpt/p264-issue4-native-beast-reconciliation`; base P263 final documentation HEAD: `1ba5d0b92ff77d778446f77df4a5e7ea52c77c55`. P263 code/test HEAD remains `302c3482e1cb43cce680f75614db1d1e4d186645`.
- Re-read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, the latest handoff and the Roadmap-linked P262 supplement. Bootstrap/continuity/approval rules were present. P263 had left the Roadmap pointer at P262 despite adding `docs/ARGOS_HANDOFF_P263.md`; this checkpoint repairs the supplement index and links P264 as latest.
- Prometheor plugin: Auto-Delegate was on and `list_agents` showed ChatGPT scheduled plus OpenCode scheduled/non-personal. `delegate(auto:true)` returned `personal_agent_needed`; nothing was queued. Work continued directly through GitHub.
- Audited the current Issue #4 and Issue #14 bodies, `docs/COMBAT_BALANCE_AUDIT.md`, native beast rules/controller, P257 audit runner and its exact artifact. Issue #4's 14.4% P8 result belongs to the legacy JavaScript three-stage chained card; it is not current native single-beast evidence.
- Verified P257 artifact [17653425550](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224/artifacts/17653425550), audit ID `P257-native-single-beast-primary-weapon-modifiers`, JSON SHA-256 `9a15ab653cd6e9bac4829b6337946e203c7d8b9f33a11ab0ebf21572fd934c03`, Markdown SHA-256 `d84e8c856552399f8627555135972615e305aa750b621d26b4f66d682a06bec4`.
- P257's 336 cells / 33,600 standalone bouts produced 32,088 wins, 1,512 losses, zero draws/timeouts. Murmillo was 1,940/2,100 = 92.38% overall. By beast: Syrian Wolf 681/700 = 97.29%; Numidian Lion 640/700 = 91.43%; Old Lion 619/700 = 88.43%. P257 applies native primary weapon non-damage modifiers once; Murmillo's gladius has none, so its rate remains 92.38% from P255.
- Source-path check: `tools/run_native_beast_matchup_audit.gd:203-225` duplicates a fresh fighter, instantiates a new `CombatSimulator`, and calls `start_beast_encounter()` per sample. `scripts/combat_simulator.gd` requires one fighter and one beast for that flow. `scripts/beast_combat_rules.gd:110-122` implements native stochastic rounding, not the legacy integer-floor path.
- Interpretation: P8 14.4% is the legacy chained clear rate, while 92.38%/88.43% are current native standalone outcomes. Neither can stand in for the other's event. The native three-stage card/recovery/Medicus/reward lifecycle remains unported and unmeasured.
- Changed only documentation: `docs/ISSUE-4-NATIVE-BEAST-RECONCILIATION.md`, `docs/COMBAT_BALANCE_AUDIT.md`, `ROADMAP.md`, `CHANGELOG.md`, and this handoff. No gameplay/balance source, tests, Issue #4/#14, PR, merge, release or `main` state changed. Public Issue #4 was left untouched pending owner approval for that publishing action.
- Inherited exact-code/test-head Game CI [51309102041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102041) passed 809/809 on Ubuntu and Windows. Inherited Godot Native CI [51309102224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224) passed 58 steps, zero failures, one optional diagnostics upload skipped. No new CI was run because P264 changes only Markdown; these runs validate code/test HEAD `302c3482e1cb43cce680f75614db1d1e4d186645`, not the later documentation commit.
- Default branch `main` remains `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`. No PR exists for P264; existing PRs were not touched.

**Next actions**
1. Obtain owner approval before updating the public Issue #4 description to reflect the superseded migration note and current evidence.
2. Keep the full three-stage Beast Hunt migration/recovery/reward work behind the existing Issue #14 approval gate.
3. After that work is separately authorized, add a deterministic chained-event audit with stage-entry HP, inter-stage recovery, Medicus, settlement and final clear-rate telemetry; do not repeat the standalone matrix as a proxy.
