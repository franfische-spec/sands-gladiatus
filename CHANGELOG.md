# Changelog

## Unreleased

### Added
- Recovered and inspected the Iteration 07 source archive; documented its 23-file inventory and test baseline.
- Expanded the README with the actual baseline feature set and precise release limitations.
- Added architecture notes, a release checklist, contribution guidance, and a security policy.
- Added issue templates, a pull request template, and a generated-artifact/security-focused `.gitignore`.
- Added cross-platform Node test CI, Windows installer/portable build automation, and Dependabot monitoring.
- Refined the Phase 01 specification to reuse existing loyalty, fear, relationship, scar, chronicle, and Doctore systems rather than duplicating them.
- Refined the roadmap to distinguish completed archive verification from pending repository import.

### Verified
- Extracted Iteration 07 Node test suite: **50 passed, 0 failed** (2026-12-04).
- JavaScript syntax checks passed for all game modules, desktop entry, scripts, and tests.
- `package.json` and `package-lock.json` parsed successfully.
- Tests and syntax checks ran against the recovered archive, not against a clean GitHub checkout.

### Still pending
- Import all 23 source files into this repository.
- Verify browser and Electron runtime behavior.
- Produce and smoke-test Windows installer and portable executable.

## Iteration 07 (recovered local baseline)
- Initial visual polish and responsive UI improvements.
- Electron desktop security configuration and Windows NSIS/portable packaging configuration.
- GitHub Actions Windows build workflow.
- Core combat, judgment, relationships, mythology, and desktop packaging/security tests.