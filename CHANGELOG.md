# Changelog

## Unreleased

### Added
- Recovered and inspected the Iteration 07 source archive; documented its 23-file inventory and test baseline.
- Added a SHA-256 manifest for the archive and all 23 extracted files to make the pending repository import verifiable.
- Added a strict importer that checks the archive hash, every extracted file hash, expected inventory, safe paths, and overwrite conflicts.
- Added a GitHub workflow that imports the archive after a one-time upload, runs cross-platform tests, and builds Windows installer/portable artifacts.
- Added a verification report covering regression tests, static checks, deterministic combat audit results, and current environment limitations.
- Added architecture notes, save-compatibility rules, a playtest plan, and a release checklist.
- Added contribution guidance, a security policy, issue/PR templates, and a generated-artifact-focused `.gitignore`.
- Added cross-platform Node test CI, Windows installer/portable build automation, and Dependabot monitoring.
- Refined Phase 01 to reuse existing loyalty, fear, relationship, scar, chronicle, and Doctore systems rather than duplicating them.
- Opened [source import blocker #5](https://github.com/franfische-spec/sands-gladiatus/issues/5) and [combat balance investigation #4](https://github.com/franfische-spec/sands-gladiatus/issues/4).

### Verified
- Extracted Iteration 07 Node test suite: **50 passed, 0 failed** (2026-12-04).
- JavaScript syntax checks passed for all game modules, desktop entry, scripts, and tests.
- `package.json` and `package-lock.json` parsed successfully.
- Existing Windows workflow parsed as YAML.
- Seeded combat audit produced identical output on two consecutive runs.
- Importer logic was exercised locally: all 23 archive files passed hash/inventory checks; a second run correctly made no changes; conflicting root README/workflow files were preserved.
- Tests and syntax checks ran against the recovered archive, not against a clean GitHub checkout.

### Findings requiring action
- Advanced arena balance is highly uneven in the level-1/no-equipment autonomous smoke test; see the verification report and issue #4.
- Electron runtime and Windows packages remain unverified until the hosted Windows job runs.

### Still pending
- One-time upload of the verified archive to the repository's `project-source/` folder.
- Confirm source import and CI from a clean GitHub checkout.
- Verify browser and Electron runtime behavior.
- Inspect Windows installer and portable executable artifacts.

## Iteration 07 (recovered local baseline)
- Initial visual polish and responsive UI improvements.
- Electron desktop security configuration and Windows NSIS/portable packaging configuration.
- GitHub Actions Windows build workflow.
- Core combat, judgment, relationships, mythology, and desktop packaging/security tests.