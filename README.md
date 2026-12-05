# Blood & Laurel

A desktop-first Roman ludus management roguelite, packaged as an installable Electron game. Steam is the intended release target; the project does not yet have Steamworks integration or a public store release. The browser build is a development preview, not the intended way to ship the game.

## Design direction

The game takes broad inspiration from *Domina*'s animated gladiator bouts and ludus management, and *Gladiatus*'s character progression and arena-driven rewards. The scenarios, rules, writing, visuals, and implementation are original; no source code or game assets are reused.

The core is the ludus and its gladiators. Politics, economy, family, religion, and mythology should deepen the school-management experience rather than displace it.

## Current repository status

The playable JavaScript/Electron source, assets, documentation and tests are committed to the default `main` branch. The current visual milestone is version **0.2.4-dev**: true side-profile gladiators composed on a hand-authored 32×40 pixel grid, ten school-specific equipment silhouettes, a 24-frame integer-pose combat atlas and a navigable 1,500-entry character archive. The project remains in active development; it is not yet a Steam-ready release.

The current foundation includes gladiator identity and progression, personality and motivations, relationships and mentorship, injuries and scars, rival houses, political and social events, multi-format arena combat, a weekly campaign calendar, seasonal weather, and an original adaptive procedural soundtrack. The soundtrack is synthesized locally and remains disabled until the player enables it in Options. Combat uses one discrete pixel compositor for every school: helmet, armor, shield, weapon, tunic, skin and silhouette are layered at native 32×40 resolution, then enlarged with nearest-neighbour rendering. The 24-frame master strip contains three hand-authored integer-offset compositions for each of eight action states. The old vector renderer is no longer the active combat path.

The test suite runs with Node's built-in test runner and GitHub Actions on Ubuntu and Windows. The Windows workflow builds NSIS installer and portable artifacts. See the [P6 seasonal world and audio note](docs/P6-SEASONS-WEATHER.md), [roadmap](ROADMAP.md), and [verification runs](https://github.com/franfische-spec/sands-gladiatus/actions).

The GitHub repository is currently public. Do not commit personal saves, credentials, signing keys, or private release material.

## Systems represented in the current codebase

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

The repository contains the playable implementations and supporting tests for these systems; see the roadmap and verification report for what remains incomplete or awaiting hands-on balance and visual QA.

## Build the installable game

To run the current desktop build from a fresh clone, install Node.js 22 or later, then run:

```powershell
npm ci
npm start
npm run package:win
```

Windows installer and portable artifacts are configured to be written to `release/`. Build macOS or Linux packages on their respective platforms. A Steam release still requires a publisher-owned Steamworks account, AppID, SteamPipe depots, store presence, release review, and any desired Steamworks integration.

## Browser development preview

The browser build is for development, not the intended release format. From the repository root, open `index.html` in a current desktop browser or serve the repository root over HTTP. The character archive is also available at [`sprite-gallery.html`](sprite-gallery.html), and is linked from the in-game sidebar:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`. Browser saves are separate from the installed desktop app's profile.

## Desktop security and packaging

The recovered Electron shell is configured to load local game content, disable Node integration, enable context isolation and sandboxing, block external navigation, and apply a restrictive content security policy. The release packages do not include Steamworks SDK integration, an AppID, SteamPipe depots, store metadata, or signed binaries. Those require publisher-owned Steamworks access and a separate release process.

## Visual archive

The [`Character Archive`](sprite-gallery.html) exposes 1,500 stable character variants across gladiator schools, citizens, soldiers, guards, attendants, merchants, doctors, politicians and nobles. It is generated from reusable sprite archetypes and seeded visual variations rather than storing 1,500 duplicate image files. The art direction and renderer are documented in [Side-profile character art](docs/SIDE-PROFILE-ART.md).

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