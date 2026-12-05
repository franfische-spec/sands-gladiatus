# Desktop Release Checklist

This checklist distinguishes configured packaging from a verified release. Mark an item complete only after evidence exists.

## Source and reproducibility
- [ ] Full source and assets are present in the repository.
- [ ] A clean checkout installs with the lockfile (`npm ci`).
- [ ] The full test suite passes from the clean checkout.
- [ ] Runtime version and platform requirements are documented.

## Windows
- [ ] GitHub Actions Windows x64 build completes successfully.
- [ ] NSIS installer artifact exists and opens correctly.
- [ ] Portable executable artifact exists and launches correctly.
- [ ] Fresh install and upgrade behavior are tested.
- [ ] Save persistence survives app restart and version update.
- [ ] Uninstall behavior is checked; user saves are not unexpectedly deleted.
- [ ] App icon, product name, shortcuts, and install directory are correct.
- [ ] No external network resource is required for core presentation.

## Runtime and security
- [ ] Electron starts without renderer or main-process errors.
- [ ] Context isolation, sandboxing, and Node integration settings are verified.
- [ ] External navigation and unexpected window creation are blocked or safely handled.
- [ ] Content Security Policy matches actual runtime needs.
- [ ] Dependencies are reviewed and updated deliberately.

## Gameplay quality
- [ ] New campaign and save/load flows are smoke-tested.
- [ ] Core recruit/train/fight/recover/manage loop is playable.
- [ ] Combat outcomes, injuries, and recovery are checked at boundaries.
- [ ] UI is usable at supported resolutions and with keyboard navigation.
- [ ] Reduced-motion and other accessibility options work.

## Distribution
- [ ] Version and changelog are updated.
- [ ] Release notes list known issues and minimum requirements.
- [ ] Installer and portable artifact checksums are recorded.
- [ ] Code signing and SmartScreen reputation strategy is decided.
- [ ] Steamworks/AppID/SteamPipe/store review are completed before claiming Steam readiness.

**Current known state:** the recovered Iteration 07 archive has a configured Windows packaging workflow, but no Windows installer or portable executable has yet been verified.

### Visual milestone 0.2.2
- [x] Package the detailed Roman side-profile atlas for Murmillo, Thraex, Retiarius, Secutor and Hoplomachus.
- [x] Use premium school art in combat, roster-facing character render and the 1,500-entry archive.
- [x] Add continuous combat choreography and team-stage approach/recoil motion.
- [ ] Manually inspect the packaged build at desktop and narrow resolutions, including reduced-motion settings.
