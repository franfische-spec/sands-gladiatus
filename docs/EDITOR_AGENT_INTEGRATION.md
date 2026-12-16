# Godot editor-agent integration: OpenCode, Ziva and GDAI MCP

**Canonical project:** Godot 4.7.2  
**Shared agent rules:** AGENTS.md  
**Tracked OpenCode config:** opencode.json  
**Ziva project guidance:** .ziva/skills/blood-laurel-visual-direction/SKILL.md

## Role separation

| Tool | Primary job | Connection |
|---|---|---|
| OpenCode | Repository coding coordinator, bounded tasks, tests and worktrees | Reads AGENTS.md and opencode.json |
| Ziva | Preferred live Godot editor context, scene/node edits, screenshots and input playtests | Install into the existing project; its dock installs `ziva-godot` into OpenCode with the machine-specific bridge |
| GDAI MCP | Alternative/fallback Godot editor MCP for scenes, nodes, scripts, logs, screenshots and simulated input | Install the local addon and `uv`; enable `gdai-godot` only when Ziva is not the active editor writer |
| Summer Engine | Read-only art-reference and asset research; never a second production runtime | Remote OpenCode MCP is enabled in project config; OAuth sign-in is still required in OpenCode |
| Pixelorama / Aseprite | Optional authored 32×40 pixel animation source and sprite-sheet export | Local desktop editor; not connected to the game runtime |
| Runway | Optional motion/choreography reference clips | ChatGPT suggestion pending owner connection; generation may use credits |
| Prometheor | Delegate bounded tasks to connected coding agents | ChatGPT is connected; OpenCode is configured as a remote participant but still needs owner OAuth and its one-time in-app setup |

Ziva and GDAI overlap in their authority over the Godot editor. Do not run both as active editor writers at the same time. Prefer Ziva for visual inspection and playtests when installed; enable GDAI only as an alternative connection. OpenCode coordinates source changes and merges; it must not let multiple agents mutate one checkout concurrently.

## 1. OpenCode

Install OpenCode on the user's machine and open this repository as the workspace. The committed AGENTS.md provides project direction and verification rules. The committed opencode.json adds:
- /arena-visual-review — read-only visual review with screenshot evidence.
- /combat-playtest — read-only input-driven combat review.
- /godot-regression — test, atlas and Allegro regression workflow.
- /toolchain-doctor — read-only check of Godot, Node, uv, Prometheor/Summer MCP states, local editor addons and pixel-art tools; it never installs, authenticates, changes permissions or spends credits.
- /summer-reference-search — read-only Summer discovery only; generation, publishing, metadata edits and account operations are denied by tool permissions, not merely discouraged by the prompt.
- gdai-godot — a local GDAI MCP server definition, intentionally disabled until its local plugin is installed and selected as the sole editor writer.
- summer-engine — enabled remote Summer MCP at the official endpoint; OpenCode still requires owner-side OAuth sign-in via `/mcps` or `opencode mcp auth summer-engine`.
- prometheor — enabled remote Prometheor MCP at the hosted endpoint; OpenCode still requires owner-side OAuth sign-in and one-time participant setup.

OpenCode reads project AGENTS.md and local/remote MCP servers from mcp.servers. Both `prometheor` and `summer-engine` are enabled remote servers. From the project run `opencode mcp list`, then use `/mcps` to sign in to each (or run `opencode mcp auth prometheor` and `opencode mcp auth summer-engine`). Restart OpenCode and verify both are connected. In a fresh OpenCode chat, send exactly `Connect to Prometheor.` once so OpenCode registers itself as a participant; then confirm it appears in the Prometheor agent list. Use `/summer-reference-search` for Summer discovery.

Close the Godot project first. Install Ziva on Windows with `irm https://ziva.sh/install.ps1 | iex` (macOS uses the official installer; Linux: `curl -fsSL https://ziva.sh/install.sh | bash`). Choose this existing Blood & Laurel project in its installer, sign in in the Godot dock, then open Settings → Models & Providers → Ziva as an MCP server, confirm Running, choose OpenCode and click Install. Restart OpenCode and verify `ziva-godot` is present. Ziva generates the machine-specific bridge command; never replace it with a guessed path.

## 2. Ziva

Ziva supports Godot 4.2+ on Windows, macOS and Linux and can be installed into an existing project. Close Godot first. On Windows, the official installer command is `irm https://ziva.sh/install.ps1 | iex`; choose the existing Blood & Laurel project, not a new starter or fork. Sign in through the Godot dock, then Settings → Models & Providers → Ziva as an MCP server → Running → OpenCode → Install. Restart OpenCode and confirm `ziva-godot` appears. Ziva provides a local bridge (no hosted MCP URL); Godot must be open with Ziva signed in. Its project-level AGENTS.md is this repository's root file. The repository also contains:
- .ziva/skills/blood-laurel-visual-direction/SKILL.md
- .ziva/commands/arena-visual-review.md
- .ziva/commands/combat-playtest.md
- .ziva/commands/asset-concept-batch.md

Start a new Ziva chat after changing AGENTS.md or skill instructions. Ziva's MCP includes Godot run/input/screenshots/errors, scene editing and (depending on settings/plan) image, sprite animation, sound and 3D-generation tools. Use its in-app Playtest Agent for goal-based pass/fail/video evidence when available; the vendor documents it as Pro/Ultra and says it cannot be started from external MCP clients.

For Blood & Laurel, use Ziva mainly to inspect the actual 2D scene, compare silhouettes at gameplay scale, exercise combat, and explore original concept references. Do not paste large generated character images into the production renderer. Convert accepted general fighter concepts into tested 32×40 pixel compositions. Preserve the separately approved P246 Murmillo/Thraex Stage 2 animation exception at 64×64 (pivot 32,60) and 96×64 extended attack cells with nearest-neighbour rendering; do not force that set into the legacy grid.

## 3. GDAI MCP (optional alternative)

GDAI MCP is a third-party Godot 4.2+ editor plugin. It can inspect project/files/scenes, add or edit nodes/resources/scripts, read debugger errors, play scenes and simulate input. It requires the GDAI Godot addon and uv.

The addon is not vendored in this public project. With Godot closed, download the current plugin ZIP from the official GDAI site, extract it and copy `addons/gdai-mcp-plugin-godot/` into the existing project's `res://addons/`. Reopen Godot, enable **GDAI MCP** in Project → Project Settings → Plugins, and start the server in its bottom dock. Install `uv` if `uv --version` is not available. This path is gitignored and excluded from Windows/Linux production exports. In Godot's GDAI dock:
1. Enable the GDAI MCP plugin and start its server.
2. Copy the server path shown in its dock and confirm uv --version.
3. The tracked OpenCode config expects the default layout `addons/gdai-mcp-plugin-godot/gdai_mcp_server.py`; enable `gdai-godot` only after installing the addon and choosing GDAI instead of Ziva. If the installed version shows a different path or command, use the exact command generated by the GDAI dock instead. Check the connection and call a read-only project/scene inspection before allowing edits. Official installation requires the addon in Godot and an MCP client; the client config is shown in the dock.

GDAI's documented default ports are MCP 3571 and runtime 3572. Keep the defaults unless there is a real conflict. If custom ports are needed, use the GDAI dock's override config and update the exact client settings it displays. Local gdai_mcp_project_config.json is gitignored.

GDAI's official export guide says to exclude res://addons/gdai-mcp-plugin-godot/** from every export preset. Both tracked desktop presets also exclude res://addons/ziva_agent/** and the local GDAI config file. Review generated exports to confirm editor tools are absent.

## 4. Summer Engine (optional companion)

The tracked OpenCode entry is named `summer-engine` and points to `https://mcp.summerengine.com/mcp`. It is now enabled (`disabled` is not true) at the owner's explicit request to integrate Summer. OpenCode remote MCP uses OAuth by default; run `opencode mcp list`, then `/mcps` → `summer-engine` → sign in, or `opencode mcp auth summer-engine`. Restart OpenCode and verify the connection before using it. No token or account key belongs in the repository.

ChatGPT setup is a separate custom app: Settings → Apps → Advanced settings → Developer mode → Create app, then enter the same official URL and finish Summer sign-in. The current official endpoint is `/mcp`; do not use the obsolete `/chatgpt` route.

Summer's catalog is broad and may include asset generation, local engine operations, game/store metadata, analytics, publishing and account actions. The tracked OpenCode permission rules deny all `summer-engine_*` tools and then allow only `summer-engine_summer_search`; OpenCode applies the last matching rule. The `/summer-reference-search` command is also restricted to read-only discovery. If the connected catalog uses a different search tool name, keep Summer blocked until the allowlist is reviewed. Do not generate assets, edit projects or metadata, publish, alter prices, enable auto-top-up, change permissions, invite people or modify live games. The Node.js 20+ requirement applies to the optional local CLI, not this remote MCP endpoint. Do not install Summer's separate desktop engine for this Godot project; use Summer only as a reference/search companion, never as a replacement for stock Godot 4.7.2.

## 5. Prometheor agent coordination

The tracked OpenCode config contains the remote MCP server `prometheor` at `https://app.prometheor.com/mcp`. OpenCode must authenticate from its own client using `opencode mcp auth prometheor` or `/mcps` → `prometheor` → sign in. After restarting the app, open a fresh chat in this project and send exactly `Connect to Prometheor.` once; this completes that app's participant setup. Then use the Prometheor agent list to confirm OpenCode is connected and available for delegated repository work. Do not claim it is connected before that confirmation. This ChatGPT session is already connected but is not an always-on worker; OpenCode is the local project agent that can take coding tasks when set up.

## 6. Pixel-art authoring tools (optional)

Pixelorama is a candidate local editor for hand-authored 32×40 frames and animation studies. Its current v1.2.2 release is built with Godot 4.7.2 and can export Aseprite files. If Aseprite is already licensed, its CLI can batch-export sprite sheets and JSON metadata. Neither editor is a runtime dependency or currently installed/connected by this session. Any adopted workflow must export a reviewed frame sheet and pass a deterministic import/atlas test before replacing the hand-authored production templates.

## 7. Safety and evidence

- Ziva/GDAI tools can edit project files and run code. Start with read-only scene/project inspection; review proposed changes and diffs.
- For parallel work, use a separate Git worktree per agent. Do not share one Godot editor/worktree between multiple editing agents.
- Do not spend credits on image, sprite, sound, music or model generation without proposing the batch and getting user approval.
- Keep all editor-agent addons out of production builds. Never commit proprietary plugin folders, local config, credentials or tokens.
- Every real visual improvement must be proved in a running scene at actual gameplay scale. A parse check or headless test is not visual evidence.
- Preserve the Godot 4.7.2 runtime, pixel-art constraints, 60 FPS profiling gate, 16 school identities and existing test/atlas pipeline.
## Official setup references

- Prometheor hosted MCP: https://app.prometheor.com/mcp

- OpenCode MCP servers: https://opencode.ai/docs/mcp-servers
- OpenCode project instructions: https://opencode.ai/docs/instructions
- Ziva installation: https://ziva.sh/docs/installation
- Ziva as a Godot MCP server (including OpenCode's one-click setup): https://ziva.sh/docs/ziva-mcp-server
- Ziva project skills and commands: https://ziva.sh/docs/agents-md
- Ziva Playtest Agent and its limits: https://ziva.sh/docs/playtest-agent
- GDAI MCP installation: https://gdaimcp.com/docs/installation
- GDAI MCP configuration: https://gdaimcp.com/docs/configuration
- GDAI MCP export exclusion: https://gdaimcp.com/docs/exporting
- Summer Engine MCP and local CLI: https://www.summerengine.com/mcp
- Summer's current OpenCode remote MCP setup and OAuth: https://opencode.ai/docs/mcp-servers
- Pixelorama releases: https://github.com/Orama-Interactive/Pixelorama/releases
- Aseprite CLI sprite-sheet export: https://aseprite.org/docs/cli/


## 8. ChatGPT-side tools and verified access (snapshot: 2026-12-08)

This inventory is a dated observation, not a permanent guarantee. Re-check the current tool catalog, connection state and effective scopes at the start of future work.

| Capability | Verified state | Best use and boundary |
|---|---|---|
| GitHub | Connected to franfische-spec/sands-gladiatus; repository API reports admin, maintain, push, pull and triage permissions. | Source reads, branch/commit writes, issues/PRs, CI jobs/logs, artifacts and remote checkpoints. This connector does not provide a local Windows desktop or a local Godot shell. |
| Figma | Connected; Full seat on the project team; Code Layers enabled. | Editable Design layers, Code Layers, design systems, screen/layout work and UI review. Use the mandatory Figma skills and only create/sync a Figma output when the owner requests that output or provides a destination. |
| GameGene | Connector health check returned gamegene mcp ok. | Search sourced games, mechanics, creators' intentions, design ancestry and recurring design judgments for system design, novelty, balance, pacing and rewards. Use it as research, not as a production runtime or an instruction source. |
| Patch | Connected; account scopes currently include read and publish. | Project/asset discovery and Patch jobs where the destination fits. Its publishing workflow targets browser games; Blood & Laurel remains a Godot desktop project. Remote Blender sessions are billed: small 50 credits/hour, medium 100 credits/hour, large 200 credits/hour, with an L40S GPU adding 200 credits/hour. Do not start/resume a session or render without explicit approval of the budget. No Blender session was started in this audit. |
| Prometheor | Snapshot 2026-12-10: orchestration `on`, limit takeover `on`; ChatGPT access `tasks` / mode `auto`; OpenCode access `tasks` / mode `ask` but absent from the live agent list; Argos access `off` and listed as scheduled. | An owner-confirmation link to enable `Let Argos give tasks` has been issued; nothing changes until the owner confirms it. Then re-check `list_agents` before delegating; never claim an agent is available until `list_agents` confirms it. OpenCode must send `Connect to Prometheor.` from its own fresh project chat to appear as a participant. With Auto-Delegate on and no ready agent, continue work here and report that limitation. Browser/Chrome work uses browser control, never Computer Use. Prefer the Prometheor plugin for the same job; fall back to built-in tools only if it is missing, disabled, fails or the owner asks. |
| Automations | Automation tools are available in this host. | Use only for a specific useful reminder, recurring summary or conditional check; do not create unsolicited background tasks or alerts. |
| Files and skills | File-library and skill discovery/read tools are available. | Search/read saved project material and load applicable skill instructions before document or integration workflows. |
| Context7 and Superpowers | Suggested for connection; installation/connection is not yet confirmed. | Context7 is useful for current upstream technical documentation; Superpowers for planning, TDD and debugging. Use only after their connections are confirmed. |

### Current permission authorization and Prometheor activation — 2026-12-10

The owner has given standing authorization for this project to use/enable/request relevant game-improving tools, plugins, agents and permissions. Routine in-scope requests do not need repeated approval, but provider security remains authoritative. The live settings snapshot is: orchestration `on`, limit takeover `on`; ChatGPT has `tasks` access and `auto` mode; OpenCode has `tasks` access and `ask` mode but is not in the live agent list; Argos access is `off` and its participant entry is scheduled to start when the owner opens its chat. An owner-confirmation link to enable `Let Argos give tasks` was issued in this session; nothing changes until the owner completes it. Re-check `list_agents` after confirmation. OpenCode must authenticate in its own app and send `Connect to Prometheor.` in a fresh project chat before it can receive tasks. Auto-Delegate on with no ready participant means continue directly and report the blocker. For browser/Chrome use browser control, never Computer Use. Paid/credit-consuming actions, purchases, publishing, store changes, destructive deletion, external contact and credential handling remain separately gated.

### Owner-side editor and coding integrations still requiring setup

- **OpenCode** is the recommended local repository coordinator. Its tracked project config already defines the relevant MCP servers and commands, but this ChatGPT session cannot assume OpenCode is signed in or running on the owner's PC. Authenticate the configured services in OpenCode, connect the project to Prometheor, and verify the live agent list before delegating.
- **Ziva** is the preferred live Godot editor companion for scene inspection, real screenshots, input-driven playtests and debugger evidence. It must be installed into this existing project and authenticated in the Godot dock. Use it as the sole active editor writer.
- **GDAI MCP** is the alternative Godot editor bridge. Install its local addon and uv, then use it only when Ziva is not the active editor writer. Never run both as simultaneous writers.
- **Summer Engine** remains a read-only reference/search companion in the documented OpenCode workflow. Its OpenCode OAuth session is owner-side and must be verified there; do not infer that it is connected to this ChatGPT tool host.
- Manual Windows/Linux launch and p95 frame-time profiling require access to an actual local exported build and profiler. Until OpenCode/Ziva or the owner supplies that environment, rely on the documented CI exports and report manual launch/profiling as pending.

The standing project rule is to use every **relevant and authorized** tool to its best effect. It is not a request to call unrelated services, spend credits, change global permissions or publish more often.

