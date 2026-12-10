## P230 — Native Doctore instruction and weekly lesson plans — 2026-12-10

- Added `scripts/doctore_progression.gd` with teacher eligibility, teaching styles, pupil capacity, lesson-plan definitions, save normalization and bounded weekly Doctore XP.
- Appointed instructor options include available fighters and retired veterans only when their retirement role is `instructor`. The appointed teacher is never selected as a pupil.
- Itinerant Master teaches across schools with one extra pupil slot. Schoolmaster accepts only same-school pupils at reduced capacity and grants an extra point to matching pupils on stat lessons.
- Added five weekly plans: Agility, Defence, Technique, group morale and physical recovery/injury treatment.
- Wired appointment, pupil configuration, weekly effects and reports into CampaignStore; persisted the assignment through save/load and added safe defaults for pre-P230 saves.
- Added the Training Yard dossier with instructor, style, capacity, lesson plan, pupil selection and last-week report. The UI clearly marks the Doctore as teaching the household and disables pupil drills/stations.
- Enforced teacher exclusion from pupil facility stations, focused drills, regular training XP and Arena deployment, while retaining private-chamber eligibility.
- Exact-head Godot Native CI [48441409488](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48441409488) passed on `9691555c5b543dc9a29679a41e5a613eaa5c253a`: 42 successful steps, 239/239 Node contracts, native Doctore progression/save tests, Godot import/boot, Allegro, production atlas, review captures and Windows/Linux desktop exports. No manual playtest or p95 60 FPS measurement is claimed.
- Game CI [48441409441](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48441409441) remains red: Ubuntu and Windows both report 663/667 tests passing. Normalizing CRLF/LF source reads in ten test files removed the Windows-only false failures; the four residual failures are the paused articulated-pose and physique/silhouette visual contracts.



## P234 — relationship roles and personal chronicle draft — 2026-12-10

- Created isolated branch `chatgpt/p234-relationships-history` from PR #31 base head `797d3ee7142f0592d23a6be839456d1cda7f1f81`.
- Added distinct perpetrator/victim effects for betrayal and persisted role-aware reciprocal bond history plus structured career-history provenance.
- Added a paginated personal relationship chronicle backed by the existing 120-entry careerHistory cap; retained eight bonds and six recent events per bond.
- Kept paired training deterministic; no native conflict/betrayal source exists yet, so no random drill_conflict or synthetic source was added.
- Added native and Node tests, not executed. Godot, Node runtime, captures and CI remain pending. PR #31 remains unchanged and unmerged.


- P234 follow-up: structured relationship career-history entries now retain partner display names at event time, preserving names after roster departure; legacy records use the current roster name when available.


## P234 — applied relationship deltas and legacy chronicle compatibility — 2026-12-10

- Bond history and structured career provenance now store the applied `after - before` affinity and dimension deltas; `apply_bond_event` reports the applied affinity deltas. The compact bond-history clamp uses the same +/-100 affinity bound, removing the card/chronicle divergence after clamps.
- Legacy relationship career entries without partner provenance are flagged, resolve only on an exact unique roster-name match, and are otherwise labelled `LEGACY MEMORY` without inventing an identity, role or affinity delta.
- `partner_death` career provenance is survivor-only; the fallen fighter keeps the reciprocal bond-history entry but no longer records the survivor's loss in its own chronicle.
- Native and Node regression tests were extended for applied-delta provenance, legacy entries and survivor-only partner death. Executed on the P1-correction tree: the focused Node contract passed 13/13, Godot import was clean, the full `godot_native_test.gd` passed, the native relationship suite exited 0, and headless boot exited 0 without error matches. Full Node suite, CI, captures and exports remain unrun. No merge; PR #31 remains draft.


## P234 — training_respect retention policy — 2026-12-10

- Weekly `training_respect` now stays in the reciprocal bond history only; it is no longer written to the fighters' personal `careerHistory`, so weekly training cannot dominate the 120-entry chronicle or evict unique career milestones.
- Legacy `training_respect` career entries (explicit `type == "relationship"` rows) are stripped during fighter bond normalization; other rows are preserved.
- Added the native `_test_training_respect_retention` test (bond-level retention, absence of `training_respect` career entries, no displacement of a unique betrayal milestone, selective legacy cleanup, and no eviction of a full 120-entry careerHistory) and a Node source-contract test.
- Executed: focused Node contract 14/14; full `godot_native_test.gd` exit 0; `relationship_bonds_native_test.gd` exit 0; headless boot exit 0. Not run: full Node suite, CI, UI captures, desktop exports. No merge; PR #31 remains draft.


## P234 — relationship event-source and UI audit — 2026-12-10

- Audited native event call sites. Grounded sources already exist for paired training, assigned mentorship milestones, survivor-side partner death, deliberate companion-assisted salve care, equal same-day player-issued champion honours, surviving player-team arena victories and logged combat rescues.
- `drill_conflict` and `betrayal` still have effect definitions/UI labels only; no native player decision or authored outcome feeds them. Do not synthesize them. Future integration requires explicit choices/outcomes and idempotent event identity.
- The paged personal relationship chronicle already reads the existing bounded `careerHistory` relationship entries; no duplicate ledger/schema is justified. UI gap found: only three active bond cards are rendered although the model retains up to eight; former companions are all shown. Next minimal improvement: make all active bond cards navigable, preserving the current data model.
- Static source audit only; no code or runtime behavior changed. Branch head before this documentation update: `81cb728136832affe05cf85e66812764e76f2186`. No GitHub Actions run exists for that head; the native workflow is on the feature branch but not `main`, so no dispatch trigger was available without changing the base branch or opening a PR.
- Existing validation evidence remains bounded to OpenCode's report: relationship Node 14/14, native relationship suite and full Godot native suite passed on the code tree; full Node 691/700 due nine known paused-art contracts; headless boot clean and UI capture inspected. This source audit was not a new test run.
- Prometheor auto-delegation with `auto:true` returned `personal_agent_needed`; OpenCode is online but not eligible as a personal agent. No task was queued. PR #31 remains draft/unmerged; no art, main, merge or release changes.


### 2026-12-10 — P234: all active bonds visible

Updated `scripts/main.gd` so Bonds & Shared History displays every active relationship (up to the existing cap of eight), with a count in the section heading. Removed the top-three truncation and the message that hid additional active ties in the roster record. Added Node source-contract checks for complete iteration and regression protection. No schema, save, ledger, gameplay, art, or atlas changes. Code: `f49a0a1`; tests: `8de3f74`. Tests and runtime validation have not yet been executed in this chat. Prometheor auto-delegation was blocked by `personal_agent_needed`; no agent task was queued. PR #31 remains draft; no merge or release.
