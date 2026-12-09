# Blood & Laurel

A desktop-first Roman ludus management roguelite. On the `migration/godot-4-runtime` branch, **Godot 4.7.2 is the canonical production runtime**. The existing Electron/browser implementation is retained as a temporary compatibility reference while gameplay, presentation and save parity are completed; it is not the target shipping runtime. Steam is the intended release target; Steamworks integration and a public store release are not yet implemented.

## Design direction

*Domina* is the primary visual and combat reference for the entire experience: the title/menu, ludus, roster, progression screens, markets, arena presentation, pixel-art character scale, atmosphere and fight readability should all move substantially toward its visual language. *Gladiatus* is a secondary inspiration for progression and arena-driven rewards, not the visual target. Blood & Laurel must create its own characters, pixel art, interface, writing, systems and compositions; no Domina assets, icons, layouts or source code are to be reused.

The core is the ludus and its gladiators. Politics, economy, family, religion, and mythology should deepen the school-management experience rather than displace it.

## Current repository status

The playable JavaScript/Electron source, assets, documentation and tests are committed to the default `main` branch. The project is in active development; it is not yet a public release or Steam-ready build.

The current foundation includes gladiator identity and progression, personality and motivations, relationships and mentorship, injuries and scars, rival houses, political and social events, multi-format arena combat, a weekly campaign calendar, seasonal weather, and an original adaptive procedural soundtrack. The soundtrack is synthesized locally and remains disabled until the player enables it in Options.

The test suite runs with Node's built-in test runner and GitHub Actions on Ubuntu and Windows. The Windows workflow builds NSIS installer and portable artifacts. See the [P6 seasonal world and audio note](docs/P6-SEASONS-WEATHER.md), [roadmap](ROADMAP.md), and [verification runs](https://github.com/franfische-spec/sands-gladiatus/actions).

The GitHub repository is currently public. Do not commit personal saves, credentials, signing keys, or private release material.


## Autonomous work and communication

Every repository visit begins by fetching the active branch HEAD and reading `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md` and the latest `docs/ARGOS_HANDOFF.md` section; apply the rules before implementation. **Minimize interruptions and keep owner-facing explanations brief and outcome-focused.** Continue through clear, authorized work without routine status narration or repeated confirmations. Preserve full technical tests, evidence and handoffs even when chat updates are short.

## Godot development tooling

The branch `migration/godot-4-runtime` carries the Godot 4.7.2 runtime migration and native pixel-art renderer. Its editor-agent workflow is documented in [Editor agent integration](docs/EDITOR_AGENT_INTEGRATION.md). The first action on every repository visit is the rule-enforcement bootstrap: audit and apply the project rules before resuming implementation, as required by [AGENTS.md](AGENTS.md) and the [continuity protocol](docs/CONTINUITY_PROTOCOL.md). All chats and autonomous agents must follow the [mandatory continuity protocol](docs/CONTINUITY_PROTOCOL.md) and append a verified checkpoint to [the Argos handoff](docs/ARGOS_HANDOFF.md) before ending.

- **OpenCode** is the repository coordinator. The project includes `AGENTS.md`, `opencode.json` and review/playtest/regression commands.
- **Ziva** is the preferred live Godot companion for scene inspection, screenshots, input-driven playtests and visual concept exploration. Install it into the existing Godot project, then use its dock to add the `ziva-godot` MCP server to OpenCode.
- **GDAI MCP** is an optional alternative editor MCP. Its OpenCode entry is disabled until the local addon and `uv` are installed.

Use the strongest relevant connected tools and their required skills for each task. The owner has given standing authorization for project-improving tool, plugin, agent and permission access, including Prometheor orchestration; do not ask repeatedly for routine permissions within that scope. Provider-mandated confirmation links must still be completed by the owner. Credits, billed compute, purchases, subscriptions, publishing, store/live-service changes, destructive deletion, external contact and local software installation remain separately gated. The live connection state and remaining owner actions are recorded in [the editor-agent integration guide](docs/EDITOR_AGENT_INTEGRATION.md).

The editor-agent addons are local development tools: their binaries/config are not committed, and Windows/Linux production exports exclude them. The tools are not active merely because their project configuration is committed; local installation, sign-in and MCP connection are required.

## Planned game systems in the recovered baseline

- **Arena modes:** House Trial, Champion's Circuit, and Beast Hunt, with different opponents, recovery rules, and rewards.
- **Regional circuits:** Rome, Capua, Pompeii, Ravenna, Carthage, Nemausus, Tarraco, Alexandria, Antioch, and Pergamum; regions affect stakes, rivals, and market prices.
- **Gladiator schools:** distinct combat identities, signature techniques, class skills, and progression.
- **Attributes and training:** twelve progression attributes with class-specific starting profiles and training caps.
- **Doctore career:** appoint a living gladiator as instructor; develop teaching specializations and train pupils.
- **Markets and facilities:** food, medicine, training materials, equipment, recruits, and facility upgrades.
- **Command and specialization:** lanista and gladiator skill trees; direct arena commands unlock through progression while autonomous combat remains the default.
- **Combat consequences:** visible wounds, recovery, permanent scars, and a chronicle for fallen fighters.
- **Judgment and household ethics:** family reunification, freedom, rewards, punishments, and execution, with persistent loyalty, fear, and witness consequences.
- **Barracks relationships:** persistent friendships and rivalries that influence discipline.
- **Mythology:** deity favor, shrines, offerings, blessings, and rare divine events.
- **Optional fantasy encounters:** rare Samurai and Norse Raider recruits, explicitly marked as alternate-fantasy content.
- **Desktop presentation:** Electron packaging, local assets, reduced-motion options, animation controls, blood intensity, and roster filters.

These are descriptions of the recovered local baseline, not claims that the files are already present in this GitHub checkout.

## Build the installable game

The recovered baseline requires Node.js 22 or later and npm. Once its source files have been imported into the repository, the intended commands are:

```powershell
npm ci
npm start
npm run package:win
```

Windows installer and portable artifacts are configured to be written to `release/`. Build macOS or Linux packages on their respective platforms. A Steam release still requires a publisher-owned Steamworks account, AppID, SteamPipe depots, store presence, release review, and any desired Steamworks integration.

## Browser development preview

The browser build is for development, not the intended release format. Once the source is present, open `index.html` in a current desktop browser or serve the repository root over HTTP:

For character-art inspection, open [`visual-qa.html`](visual-qa.html) from the same local server. The gallery compares all 16 school identities, six deterministic appearance variants per school, and seven poses, and includes a reduced-motion-aware pose-cycle preview.

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`. Browser saves are separate from the installed desktop app's profile.

## Desktop security and packaging

The recovered Electron shell is configured to load local game content, disable Node integration, enable context isolation and sandboxing, block external navigation, and apply a restrictive content security policy. The release packages do not include Steamworks SDK integration, an AppID, SteamPipe depots, store metadata, or signed binaries. Those require publisher-owned Steamworks access and a separate release process.

## Tests

Run `npm test` with Node.js 22 or later. GitHub Actions checks syntax and executes the full suite on Ubuntu and Windows; the Windows desktop workflow also runs `npm run package:win` and uploads installer/portable artifacts. Test and package status is visible in [GitHub Actions](https://github.com/franfische-spec/sands-gladiatus/actions). A successful unit suite does not replace hands-on browser/Electron playtesting.

## Documentation

- [Project context](PROJECT_CONTEXT.md)
- [Roadmap](ROADMAP.md)
- [Changelog](CHANGELOG.md)
- [Phase 01 — Gladiator identity](docs/PHASE-01-GLADIATOR-IDENTITY.md)
- [Recovered baseline inventory](docs/ITERATION-07-BASELINE.md)
- [SHA-256 source manifest](docs/ITERATION-07-SHA256-MANIFEST.md)
- [One-time source import instructions](docs/SOURCE-IMPORT.md)
- [Verification report](docs/VERIFICATION-REPORT-2026-12-04.md)
- [Architecture notes](docs/ARCHITECTURE.md)
- [Save compatibility rules](docs/SAVE-COMPATIBILITY.md)
- [Gameplay playtest plan](docs/PLAYTEST-PLAN.md)
- [P6 — Living seasons and weather](docs/P6-SEASONS-WEATHER.md)
- [P7 — Living courtyard routines](docs/P7-LIVING-COURTYARD.md)
- [Release checklist](docs/RELEASE-CHECKLIST.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)

## Release and monetization

Steam release planning is deferred until the game has a stable, tested content foundation and a publisher-owned Steamworks setup. This project is not yet Steamworks-integrated or store-ready.