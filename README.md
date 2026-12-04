# Blood & Laurel

A desktop-first Roman ludus management roguelite, packaged as an installable Electron game. Steam is the intended release target; the project does not yet have Steamworks integration or a public store release. The browser build is a development preview, not the intended way to ship the game.

## Design direction

The game takes broad inspiration from *Domina*'s animated gladiator bouts and ludus management, and *Gladiatus*'s character progression and arena-driven rewards. The scenarios, rules, writing, visuals, and implementation are original; no source code or game assets are reused.

The core is the ludus and its gladiators. Politics, economy, family, religion, and mythology should deepen the school-management experience rather than displace it.

## Current repository status

The GitHub repository is being initialized. The Iteration 07 source archive has been recovered and inspected locally, but **the game source has not yet been committed to this repository**. Until the source, assets, tests, and package files are imported and verified from a clean checkout, this repository is not a playable checkout.

The recovered Iteration 07 archive contains the game modules, Electron shell, interface, assets, documentation, and tests. Its test suite was run from the extracted archive on 2026-12-04: **50 tests passed, 0 failed**. JavaScript syntax checks and package JSON parsing also passed. A deterministic balance audit also exposed substantial advanced-mode class disparities that are tracked for investigation. The Windows executable has not yet been built or smoke-tested.

The exact archive and per-file hashes are recorded in the [SHA-256 manifest](docs/ITERATION-07-SHA256-MANIFEST.md). Detailed commands and results are in the [verification report](docs/VERIFICATION-REPORT-2026-12-04.md). The immediate blocker is [importing the 23 source files](https://github.com/franfische-spec/sands-gladiatus/issues/5).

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

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`. Browser saves are separate from the installed desktop app's profile.

## Desktop security and packaging

The recovered Electron shell is configured to load local game content, disable Node integration, enable context isolation and sandboxing, block external navigation, and apply a restrictive content security policy. The release packages do not include Steamworks SDK integration, an AppID, SteamPipe depots, store metadata, or signed binaries. Those require publisher-owned Steamworks access and a separate release process.

## Tests

The recovered Iteration 07 archive uses Node's built-in test runner. The suite was executed from the extracted archive and passed **50/50 tests** on 2026-12-04. Re-run `npm test` after importing the source into this repository. A passing local suite does not establish that the Electron app or Windows installer has been built or tested.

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
- [Release checklist](docs/RELEASE-CHECKLIST.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)

## Release and monetization

Steam release planning is deferred until the game has a stable, tested content foundation and a publisher-owned Steamworks setup. This project is not yet Steamworks-integrated or store-ready.