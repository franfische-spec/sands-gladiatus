# Godot editor-agent integration: OpenCode, Ziva and GDAI MCP

**Canonical project:** Godot 4.7.2  
**Shared agent rules:** AGENTS.md  
**Tracked OpenCode config:** opencode.json  
**Ziva project guidance:** .ziva/skills/blood-laurel-visual-direction/SKILL.md

## Role separation

| Tool | Primary job | Connection |
|---|---|---|
| OpenCode | Repository coding coordinator, bounded tasks, tests and worktrees | Reads AGENTS.md and opencode.json |
| Ziva | Live Godot editor context, scene/node edits, screenshots, input playtests and optional image/sprite exploration | Install Ziva in the existing project, then use its dock to install ziva-godot into OpenCode |
| GDAI MCP | Alternative/fallback Godot editor MCP for scenes, nodes, scripts, logs, screenshots and simulated input | Install the local GDAI addon; the tracked OpenCode entry is disabled by default |
| Summer Engine | Optional art-reference search and asset research; never a second production runtime | Remote OpenCode entry is configured but disabled; ChatGPT custom connector is a separate owner action |
| Pixelorama / Aseprite | Optional authored 32×40 pixel animation source and sprite-sheet export | Local desktop editor; not connected to the game runtime |
| Runway | Optional motion/choreography reference clips | ChatGPT suggestion pending owner connection; generation may use credits |
| Prometheor | Delegate bounded tasks to connected coding agents | No agents are currently connected |

Ziva and GDAI overlap in their authority over the Godot editor. Do not run both as active editor writers at the same time. Prefer Ziva for visual inspection and playtests when installed; enable GDAI only as an alternative connection. OpenCode coordinates source changes and merges; it must not let multiple agents mutate one checkout concurrently.

## 1. OpenCode

Install OpenCode on the user's machine and open this repository as the workspace. The committed AGENTS.md provides project direction and verification rules. The committed opencode.json adds:
- /arena-visual-review — read-only visual review with screenshot evidence.
- /combat-playtest — read-only input-driven combat review.
- /godot-regression — test, atlas and Allegro regression workflow.
- /toolchain-doctor — read-only check of Godot, Node, uv, MCP server states, local editor addons and pixel-art tools; it never installs, authenticates, enables services or spends credits.
- gdai-godot — a local GDAI MCP server definition, intentionally disabled until the local plugin is installed.
- summer-engine — a remote Summer MCP server definition, intentionally disabled until the owner opts in and authenticates.

OpenCode reads project AGENTS.md and local/remote MCP servers from mcp.servers. After installing Ziva, use its in-editor dock: Settings → Models & Providers → Ziva as an MCP server → Running → AI application → OpenCode → Install. Restart OpenCode and check opencode mcp list or /mcps for ziva-godot. Ziva generates the machine-specific command and arguments; do not replace them with guessed paths.

## 2. Ziva

Ziva supports Godot 4.2+ and can be installed into an existing Godot project. Select the existing Blood & Laurel project in its installer; do not create a new starter or fork. Its project-level AGENTS.md is this repository's root file. The repository also contains:
- .ziva/skills/blood-laurel-visual-direction/SKILL.md
- .ziva/commands/arena-visual-review.md
- .ziva/commands/combat-playtest.md
- .ziva/commands/asset-concept-batch.md

Start a new Ziva chat after changing AGENTS.md or skill instructions. Ziva's MCP includes Godot run/input/screenshots/errors, scene editing and (depending on settings/plan) image, sprite animation, sound and 3D-generation tools. Use its in-app Playtest Agent for goal-based pass/fail/video evidence when available; the vendor documents it as Pro/Ultra and says it cannot be started from external MCP clients.

For Blood & Laurel, use Ziva mainly to inspect the actual 2D scene, compare silhouettes at gameplay scale, exercise combat, and explore original concept references. Do not paste large generated character images into the production renderer. Convert accepted ideas into tested 32×40 pixel compositions.

## 3. GDAI MCP (optional alternative)

GDAI MCP is a third-party Godot 4.2+ editor plugin. It can inspect project/files/scenes, add or edit nodes/resources/scripts, read debugger errors, play scenes and simulate input. It requires the GDAI Godot addon and uv.

The addon is not vendored in this public project. Obtain and install it from its official source on the user's machine, then copy addons/gdai-mcp-plugin-godot/ into the project locally. That path is gitignored and excluded from Windows/Linux production exports. In Godot's GDAI dock:
1. Enable the GDAI MCP plugin and start its server.
2. Copy the server path shown in its dock and confirm uv --version.
3. The tracked OpenCode config expects the default layout addons/gdai-mcp-plugin-godot/gdai_mcp_server.py; enable gdai-godot by setting disabled to false.
4. If the installed version shows a different path or command, use the exact command generated by the GDAI dock instead.
5. Check the connection and call a read-only project/scene inspection before allowing edits.

GDAI's documented default ports are MCP 3571 and runtime 3572. Keep the defaults unless there is a real conflict. If custom ports are needed, use the GDAI dock's override config and update the exact client settings it displays. Local gdai_mcp_project_config.json is gitignored.

GDAI's official export guide says to exclude res://addons/gdai-mcp-plugin-godot/** from every export preset. Both tracked desktop presets also exclude res://addons/ziva_agent/** and the local GDAI config file. Review generated exports to confirm editor tools are absent.

## 4. Summer Engine (optional companion)

The tracked OpenCode entry is named `summer-engine` and points to `https://mcp.summerengine.com/mcp`. It is deliberately `disabled: true`. OpenCode V2 supports remote MCP servers with `type: "remote"`, `url`, and `disabled`; the owner may enable it and complete OAuth from `/mcps` only after deciding to connect Summer.

ChatGPT setup is a separate custom app: Settings → Apps → Advanced settings → Developer mode → Create app, then enter the same official URL and finish Summer sign-in. The current official endpoint is `/mcp`; do not use the obsolete `/chatgpt` route.

Summer's current catalog is broad and may include asset generation, local engine operations, game/store metadata, analytics, publishing and account actions. Keep this project's usage limited to read-only research and asset search. Obtain explicit approval before any credit-consuming generation; never publish, alter prices, enable auto-top-up, change permissions, invite people or modify live games. The Node.js requirement for the current CLI is 20+. Local desktop setup is optional and must not replace the stock Godot 4.7.2 project/editor.

## 5. Pixel-art authoring tools (optional)

Pixelorama is a candidate local editor for hand-authored 32×40 frames and animation studies. Its current v1.2.2 release is built with Godot 4.7.2 and can export Aseprite files. If Aseprite is already licensed, its CLI can batch-export sprite sheets and JSON metadata. Neither editor is a runtime dependency or currently installed/connected by this session. Any adopted workflow must export a reviewed frame sheet and pass a deterministic import/atlas test before replacing the hand-authored production templates.

## 6. Safety and evidence

- Ziva/GDAI tools can edit project files and run code. Start with read-only scene/project inspection; review proposed changes and diffs.
- For parallel work, use a separate Git worktree per agent. Do not share one Godot editor/worktree between multiple editing agents.
- Do not spend credits on image, sprite, sound, music or model generation without proposing the batch and getting user approval.
- Keep all editor-agent addons out of production builds. Never commit proprietary plugin folders, local config, credentials or tokens.
- Every real visual improvement must be proved in a running scene at actual gameplay scale. A parse check or headless test is not visual evidence.
- Preserve the Godot 4.7.2 runtime, pixel-art constraints, 60 FPS profiling gate, 16 school identities and existing test/atlas pipeline.
## Official setup references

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
- Pixelorama releases: https://github.com/Orama-Interactive/Pixelorama/releases
- Aseprite CLI sprite-sheet export: https://aseprite.org/docs/cli/
