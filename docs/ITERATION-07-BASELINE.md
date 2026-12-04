# Recovered Iteration 07 Baseline

**Archive:** `Blood-and-Laurel-iteration-07(3).zip` recovered from the project library on 2026-12-04.
**Status:** Archive extracted and inspected. Its 23 listed paths were restored in source-import commit `9e5cd3b980a530505a7cf585cb6877539935fe97`.

## Inventory
The archive contains 23 files:

- Core/browser: `game.js`, `game-core.js`, `game-mythology.js`, `index.html`, `style.css`.
- Desktop: `desktop/main.cjs`.
- Packaging: `package.json`, `package-lock.json`, `BUILD-WINDOWS.bat`, `.github/workflows/windows-build.yml`.
- Assets: `assets/arena-colosseum.svg`, `assets/blood-and-laurel.ico`, `assets/blood-and-laurel.png`.
- Tests: `tests/core.test.cjs`, `tests/desktop-visual-packaging.test.cjs`, `tests/judgment.test.cjs`, `tests/mythology-integration.test.cjs`, `tests/mythology.test.cjs`.
- Tools/docs: `scripts/combat-balance.cjs`, `docs/COMBAT_BALANCE_AUDIT.md`, `docs/DEVELOPMENT_LOG.md`, `docs/MYTHOLOGY_AND_LEGENDS.md`, `README.md`.

## Verification performed
The archive was extracted into a temporary workspace and `node --test tests/*.test.cjs` was executed on 2026-12-04. The recovered archive snapshot and its import into GitHub are separate verification subjects.

- Archive snapshot tests: **50 passed, 0 failed** in the extracted source workspace.
- All 23 paths listed in the manifest are present at the source-import commit `9e5cd3b980a530505a7cf585cb6877539935fe97`.
- A per-file SHA-256 comparison at that commit found **7 exact matches and 16 mismatches** against the original archive manifest. See `ITERATION-07-SHA256-MANIFEST.md`; the import is not yet proven byte-identical.
- Later GitHub Actions runs verified the current Node test suite on Ubuntu and Windows. The P7B Windows workflow also produced installer and portable artifacts. CI packaging does not equal a manual application smoke test.

## Packaging configuration observed
- Electron application version: `0.2.0`.
- Electron entry: `desktop/main.cjs`.
- Package scripts include `start`, `test`, `package:win`, `package:linux`, and `package:mac`.
- Windows targets: NSIS installer and portable x64 executable.
- The workflow uses `windows-latest`, Node 22, `npm ci`, `npm test`, and `npm run package:win`, then uploads release artifacts.
- `package.json` declares Electron `^45.5.0` and electron-builder `^26.18.0`.

## Known limitations
- The Windows installer and portable executable have since been built and uploaded by GitHub Actions (P7B run `47376293660`). They have not been manually smoke-tested in this inspection.
- Electron launch, browser interaction and a Windows install/launch smoke test remain outstanding.
- The archive does not include the new project-level docs and GitHub templates now present in the repository.
- Source paths are present in GitHub, but do not describe the import as byte-identical until the 16 manifest mismatches are explained.

## Import checklist
- [x] Restore all 23 listed paths into the repository at the source-import commit.
- [ ] Reconcile the 16 per-file SHA-256 mismatches against the recovered archive; preserve intentional later edits and explain each divergence.
- [x] Current Node suite passes from GitHub Actions on Ubuntu and Windows.
- [ ] Verify browser startup and Electron startup manually.
- [x] Trigger the Windows Actions build and confirm installer/portable artifacts are uploaded.
- [ ] Perform a Windows install/launch smoke test before calling the installer release-ready.