# Recovered Iteration 07 Baseline

**Archive:** `Blood-and-Laurel-iteration-07(3).zip` recovered from the project library on 2026-12-04.
**Status:** Archive extracted and inspected; source not yet imported into this repository.

## Inventory
The archive contains 23 files:

- Core/browser: `game.js`, `game-core.js`, `game-mythology.js`, `index.html`, `style.css`.
- Desktop: `desktop/main.cjs`.
- Packaging: `package.json`, `package-lock.json`, `BUILD-WINDOWS.bat`, `.github/workflows/windows-build.yml`.
- Assets: `assets/arena-colosseum.svg`, `assets/blood-and-laurel.ico`, `assets/blood-and-laurel.png`.
- Tests: `tests/core.test.cjs`, `tests/desktop-visual-packaging.test.cjs`, `tests/judgment.test.cjs`, `tests/mythology-integration.test.cjs`, `tests/mythology.test.cjs`.
- Tools/docs: `scripts/combat-balance.cjs`, `docs/COMBAT_BALANCE_AUDIT.md`, `docs/DEVELOPMENT_LOG.md`, `docs/MYTHOLOGY_AND_LEGENDS.md`, `README.md`.

## Verification performed
The archive was extracted into a temporary workspace and `node --test tests/*.test.cjs` was executed on 2026-12-04.

- Tests: **50 passed, 0 failed**.
- The test run completed in approximately 0.33 seconds.
- This verifies the Node test suite in the extracted archive only; it does not verify an Electron runtime, browser interaction, Windows installer, or packaged executable.

## Packaging configuration observed
- Electron application version: `0.2.0`.
- Electron entry: `desktop/main.cjs`.
- Package scripts include `start`, `test`, `package:win`, `package:linux`, and `package:mac`.
- Windows targets: NSIS installer and portable x64 executable.
- The workflow uses `windows-latest`, Node 22, `npm ci`, `npm test`, and `npm run package:win`, then uploads release artifacts.
- `package.json` declares Electron `^45.5.0` and electron-builder `^26.18.0`.

## Known limitations
- No Windows `.exe` was built or verified during this inspection.
- Electron dependencies were not installed in this environment, so desktop runtime smoke testing remains outstanding.
- The archive does not include the new project-level docs and GitHub templates now present in the repository.
- Do not infer that source files are present in GitHub until the archive's actual files are committed and verified there.

## Import checklist
- [ ] Import all 23 archive files without losing the current repository documentation.
- [ ] Verify file hashes/content against the recovered archive.
- [ ] Run the 50-test suite from a clean GitHub checkout.
- [ ] Verify browser startup and Electron startup.
- [ ] Trigger Windows Actions build and inspect its artifact.
- [ ] Perform a Windows smoke test before calling the installer release-ready.