# Blood & Laurel

> **Archive-copy notice — P253 (2026-12-18):** This file is the retained copy of the README from the recovered Iteration 07 ZIP, stored under `docs/` by the importer's explicit path override. It is not the canonical project README. The original archive entry matched byte-for-byte at source-import commit `9e5cd3b980a530505a7cf585cb6877539935fe97`; the copy was later annotated for provenance. The raw original remains preserved in `project-source/Blood-and-Laurel-iteration-07.zip`. These setup/runtime instructions describe the historical Electron/browser baseline; the current production runtime is Godot 4.7.2.

A desktop-first Roman ludus management roguelite, packaged as an installable Electron game. Steam is the intended release target; the project does not yet have Steamworks integration or a public store release. The browser build is a development preview, not the intended way to ship the game.

## Design direction

The original game takes broad inspiration from *Domina*’s animated gladiator bouts and ludus management, and *Gladiatus*’s character progression and arena-driven rewards. The scenarios, rules, writing, visuals, and implementation here are original; no source code or game assets are reused.

See [the mythology design notes](docs/MYTHOLOGY_AND_LEGENDS.md), [the combat balance audit](docs/COMBAT_BALANCE_AUDIT.md), and [the development log](docs/DEVELOPMENT_LOG.md) for current system scope, measured balance, and progress.

## Build the installable game

Requires Node.js 22 or later and npm. From the repository root:

```powershell
npm ci
npm start
```

To produce Windows installer and portable builds:

```powershell
npm run package:win
```

Artifacts are written to `release/`. Build for macOS or Linux on that platform with `npm run package:mac` or `npm run package:linux`. These are desktop packages; a Steam release still needs a publisher-owned Steamworks account, AppID, SteamPipe depots, store presence, release review, and any desired Steamworks integration.

## Browser development preview

For quick interface iteration only, open `index.html` in a current desktop browser or serve the repository root over HTTP:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`. Browser saves are separate from the installed desktop app’s profile.

## Modes and management

- **House Trial:** three balanced opponents and standard recovery/rewards.
- **Champion’s Circuit:** five increasingly difficult gladiators, 30% recovery between bouts, and a larger purse.
- **Beast Hunt:** three escalating beasts that partially bypass armor, with limited recovery and increased rewards; the Bestiarius has a clear specialist advantage.
- **City circuits:** fight across Rome, Capua, Pompeii, Ravenna, Carthage, Nemausus, Tarraco, Alexandria, Antioch, and Pergamum. Each unlocked city changes arena stakes, local rivals, and market prices.
- **Gladiator schools:** ten schools have distinct combat identities, signature techniques, and three class-specific skills per fighter. Hoplomachus, provocator, bestiarius, laquearius, and scissor join the original roster; class-skill points arrive with each fighter level.
- **Twelve progression attributes:** strength, technique, defense, agility, luck, reflexes, intelligence, endurance, vitality, perception, discipline, and charisma. Every attribute has class-specific starting values and a gameplay purpose; training raises stats to a cap, while vitality training also adds maximum health.
- **Doctore career:** appoint a living gladiator as the school’s instructor. They leave the active arena roster, gain teaching experience from pupils, and earn skill points for six three-rank specializations: patient teaching, drill mastery, conditioning, tactics, school mastery, and inspiration. These improve pupil experience, recovery, focused practice, class-specific learning, and household morale.
- **The markets:** visit the Macellum for grain, the medicus for salves, the Doctore for training tablets, the smithy for equipment, and the contract broker for fighters. Smithy stock rotates deterministically by city and day; Quartermaster skills and city prices change what each visit costs.
- **Lanista and class skill trees:** shape the owner’s command, influence, and household disciplines, then specialize each gladiator through a permanent school-specific tree.
- **Facilities:** the medicus improves recovery, the training yard increases daily experience, the granary reduces upkeep, and the Armory and Doctore improve equipment and training.
- **Options and controls:** save house-color themes, compact panels, reduced motion, animation speed, blood intensity, damage numbers, and reset confirmation; filter and sort the roster and choose each arena card, city, fighter, and market target.
- **Combat consequences:** animated bouts leave blood in the sand and visible wounds. Fighters recover over time, while fallen gladiators remain permanently recorded. Autonomous fighters cannot loop guard recovery indefinitely; class techniques and recovery windows are tuned per arena card.

The arena has a continuously animated sparring preview and animated fights. Champions fight autonomously by default; the one-point Arena Command skill unlocks direct combat commands. Each arena card defines its own opponents, healing, and rewards. A run’s mode and region are saved with the active bout, so reopening the app does not change its rules.

## Desktop development and packaging

The Electron shell loads only the local game, disables Node integration, enables context isolation and sandboxing, blocks external navigation, and applies a restrictive content security policy. The release packages do not include Steamworks SDK integration, an AppID, SteamPipe depots, store metadata, or signed binaries. Those require publisher-owned Steamworks access and a separate release process; this repository is not Steam-store-ready. GitHub Actions has since built and uploaded the Windows NSIS installer and portable executable (P7B run `47376293660`). This verifies packaging on a hosted Windows runner, not a manual install/launch smoke test. Electron and browser visual playtesting remain outstanding.

## Tests

`npm test` runs the built-in Node test suite. It checks scenario rules, class techniques, gear, region unlocks and rewards, facility effects, and the desktop packaging/security configuration without requiring a browser or Electron download.

## Release and monetization

Steam release planning is deferred until the game has a stable, tested content foundation and a publisher-owned Steamworks setup. This project is not yet a Steamworks-integrated or store-ready release.


## Optional fantasy encounters

The ten standard arena schools remain the ordinary recruitment pool. In long campaigns, a rare wandering-caravan event can offer an intentionally anachronistic outsider: a Samurai swordmaster or a Norse Raider. These are explicitly marked as alternate-fantasy content rather than historical Roman-era classes. Each has a dedicated combat profile, signature technique, class progression, and compatible weapon. The encounter is optional and its offer persists until accepted or declined.

### Judgment and household ethics
The Judgment screen lets the lanista reunite a gladiator with their family, grant freedom, pay a fair bonus, order torture, or execute a fighter. Mercy and cruelty are tracked separately; each gladiator also carries persistent loyalty and fear that influence combat attributes. Reunited households add recurring grain upkeep and modest villa labor income. Cruel acts also change the fear and loyalty of witnesses across the barracks. Released and executed fighters remain in the house chronicle, distinct from arena dead.

## Barracks relationships

Gladiators can form persistent friendships or rivalries through shared lessons and clashes in the barracks. Strong bonds influence discipline, appear on roster cards, and are removed from the active social roster when a fighter leaves the ludus.

## Fighter injuries and scars

Severe arena blows can leave persistent scars with small, non-stacking attribute penalties. Fighters retain a short injury chronicle, and the roster shows their lasting marks. Older saves are normalized automatically.


## Windows desktop build

Blood & Laurel includes an Electron desktop shell for Windows x64. On a Windows development machine with Node.js 22.12+ installed, double-click `BUILD-WINDOWS.bat`, or run:

```powershell
npm ci
npm start
npm run package:win
```

The build writes an NSIS installer and a portable executable to `release/`. The portable build does not require installation. The game stores campaign saves in the local app/browser storage for its Electron origin; keep a backup of your save data before replacing application files.

A GitHub Actions workflow (`.github/workflows/windows-build.yml`) can also build the installer and portable executable on a hosted Windows runner and upload them as a downloadable workflow artifact. Run it from the Actions tab with **Windows desktop build**. The Windows targets are configured in `package.json`. The repository now bundles its arena artwork and application icon locally, so the packaged build does not depend on remote image or font services. A build produced on Linux is not a substitute for a final smoke test on Windows.
