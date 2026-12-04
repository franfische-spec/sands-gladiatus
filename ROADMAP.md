# Roadmap — Blood & Laurel

## P0 — Establish a reproducible playable baseline
- [ ] Import and verify the complete Iteration 07 source and assets.
- [ ] Run existing tests from a clean checkout.
- [ ] Verify browser launch and Electron packaging in a supported environment.
- [ ] Document save format, architecture, and build prerequisites.

## P1 — Core ludus gameplay
- [ ] Audit and complete the recruit → train → prepare → fight → recover → manage loop.
- [ ] Ensure combat results feed back into injuries, morale, reputation, and finances.
- [ ] Improve feedback and usability for the core management screens.

## P2 — Gladiator identity (Phase 01)
- [ ] Inspect current fighter data model and save format.
- [ ] Add persistent identity, background, personality traits, and motivations compatibly.
- [ ] Make traits influence training, risk-taking, discipline, and combat decisions.
- [ ] Add gradual, event-driven personality change with bounded rates.
- [ ] Add generation balance tests and persistence tests.
- [ ] Present meaningful identity and motivation information in the UI.

## P3 — Relationships and shared history (Phase 02)
- [ ] Model trust, respect, rivalry, resentment, admiration, and obligation.
- [ ] Record event provenance and relationship changes.
- [ ] Make relationships affect training, morale, and selected combat situations.

## P4 — Injuries, mastery, mentorship, and retirement
- [ ] Model injuries with recovery, chronic effects, and treatment.
- [ ] Add techniques, specialties, instructors, and knowledge transfer.
- [ ] Support retirement, freedom, veteran roles, and post-ludus influence.

## P5 — Generational legacy and living world
- [ ] Persist school traditions, reputation, obligations, rivals, and historical records.
- [ ] Support succession and campaigns spanning centuries.
- [ ] Evolve rival schools, politics, economy, religion, and historical eras.
- [ ] Stress-test long simulations and save migration.

## P6 — Commercial readiness
- [ ] Accessibility, localization, performance, and UX polish.
- [ ] Verify Windows installer and portable builds on Windows runners.
- [ ] Add release automation, versioning, crash diagnostics, and player-facing documentation.