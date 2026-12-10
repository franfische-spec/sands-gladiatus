# Phase 02 — Relationships and shared history

## Existing system audit

The imported game already has a reciprocal barracks-bond system in `game-core.js`:

- Each fighter stores bonds by stable `partnerId`, not array position.
- Each bond stores bounded `affinity` (-100 to 100), `kind` (acquaintance/friend/rival), `lastDay`, and an event count.
- Bonds are reciprocal, limited to eight active entries per fighter, and cleaned up when a partner leaves the active roster.
- Daily barracks encounters are deterministic when supplied rolls are injected. The encounter trigger is 22%; the baseline positive outcome is 72%.
- Positive friendship at affinity 45 or above adds +1 discipline; rivalry at -45 or below applies -1 discipline.
- Loyalty and fear are separate fighter-to-household relationships and must not be copied into individual bonds.

## First integration slice

Sociability and self-control now shape the probability that a shared drill becomes respect rather than conflict. The probability is bounded to 58–86%; the existing affinity scale, event frequency, persistence, and discipline effects remain unchanged.

This is intentionally a small first step. It makes stable personality observable in the social simulation without introducing a parallel relationship system.

## Design decisions for the next slice

1. Keep `affinity` as the overall relationship valence and preserve `kind` as the readable acquaintance/friend/rival classification. Do not add a second rivalry score.
2. Extend each bond with distinct bounded dimensions:
   - `trust`: confidence that the other gladiator will not betray or abandon them.
   - `respect`: recognition of skill, discipline, courage, and conduct.
   - `resentment`: accumulated grievance from cruelty, betrayal, humiliation, or unfair treatment.
   - `admiration`: positive regard earned through achievement, sacrifice, or mentorship.
   - `obligation`: a remembered debt or promise that may motivate future help.
3. Do not duplicate `loyalty` (relationship to the ludus/lanista) or `fear` (coercive response to the house).
4. Add bounded, compact event provenance to bonds: event type, day, and a small delta. Retain only a short recent history and keep the aggregate event count.
5. Feed meaningful shared events into the same bond records: paired training, arena cooperation or rivalry, rescue, medical care, fair rewards, betrayal, cruel judgments, and a partner's death.
6. Let trust, respect, admiration, resentment, and obligation affect a small number of legible outcomes: training cooperation, morale responses, willingness to assist, and selected arena matchups. Avoid stacking large raw-stat bonuses.
7. Preserve deterministic tests, old-save defaults, reciprocal updates, inactive-partner cleanup, and the eight-bond cap.

## Acceptance tests

- Legacy bonds migrate to sensible bounded relationship dimensions without changing affinity, kind, or partner identity.
- Positive and negative events update the correct dimensions and remain reciprocal.
- A single event cannot cause an extreme relationship swing; repeated events accumulate gradually.
- A relationship event never changes household loyalty or fear unless the event explicitly targets the household.
- Friendship, rivalry, and all new dimensions remain bounded under long-run simulations.
- Training and combat effects are small, contextual, and tested against neutral legacy bonds.
- Existing tests and save compatibility remain intact.

## Implemented relationship layer

- Added bounded `trust`, `respect`, `resentment`, `admiration`, and `obligation` dimensions to the existing bond object. Rivalry remains represented by affinity and kind; household loyalty and fear remain separate.
- Added compact recent event provenance (last six events per bond) and a data-driven event table for training respect, drill conflict, shared victory, rescue, betrayal, partner death, fair reward, medical care, and mentorship.
- Added reciprocal event application and safe normalization for legacy or malformed bond data. Existing partner IDs, affinity, classification, event count, and eight-bond cap are preserved.
- Connected weekly sustained Doctore instruction to the mentorship event. This creates a persistent teacher-student tie gradually rather than awarding a relationship on every daily tick.
- Connected active bonds to daily training effort: strong trust and respect can add a bounded 4% effort modifier; severe distrust or resentment can apply a bounded 4% drag. Legacy or inactive-partner bonds remain neutral.
- Roster cards now expose trust and respect alongside the existing friend/rival label.
- Added deterministic tests for migration, reciprocal updates, bounded history, malformed data, household-stat isolation, and the Doctore training hook.

## Remaining work

- [ ] Connect `drill_conflict` and `betrayal` only to genuine native gameplay decisions/outcomes. Do not synthesize either event from generic UI visits or arbitrary daily chatter.
- [x] Connect real native sources for paired training, arena shared victories/rescues, player-selected companion Medicus care, same-day fair champion rewards, and a fallen fighter's partner-death event.
- [x] Restrict partner-death memories to companions who remain active in the roster and already hold a reciprocal bond with the newly fallen fighter. Missing, one-sided, fallen, freed, executed, and retired partners are skipped; repeated fallen-state updates do not duplicate the event.
- [x] Let reciprocal bonds affect contextual household morale without stacking raw-stat bonuses.
- [x] Expand roster UI with a compact, collapsible relationship history: five dimensions plus the four most recent shared events for each of the three strongest active bonds.
- Add long-run reciprocal-bond stress tests and real campaign save/load fixtures, extending the current native coverage.
- Run and inspect the latest Ubuntu/Windows CI for the current implementation before marking this slice verified.


## Verification update — 2026-12-04

- The relationship layer now includes bounded trust, respect, resentment, admiration, and obligation; six-entry event provenance; legacy migration; reciprocal event updates; and trust/respect roster readouts.
- Weekly Doctore mentorship gradually creates a teacher-student bond. Active trusted/respected bonds add 4% daily training effort; severe distrust or resentment applies a 4% drag. Inactive/legacy bonds without relationship data remain neutral.
- GitHub Actions passed **82/82 tests on Ubuntu and 82/82 on Windows** at the current implementation revision.
- The Windows x64 installer/portable build for this revision is running separately; artifact upload is not yet confirmed.


## Verification update — 2026-12-04

- Respect and resentment now influence discipline while preserving affinity-based friend/rival behavior.
- A fallen gladiator records a reciprocal partner-death event with surviving bonded fighters.
- The team-combat foundation defines 1v1, 2v2, 3v3, 5v5, and 3v1 champion formats and validates exact team size, eligibility, duplicate IDs, HP, injuries, and optional Doctore exclusion.
- The format definitions and roster validator are not a playable team combat engine yet; live team selection, ally AI, target selection, boss phases, and team rewards remain open.
- GitHub Actions passed **91/91 tests on Ubuntu and 91/91 on Windows** at the current source revision.
- Windows installer/portable packaging is running separately.


## Daily household morale integration — 2026-12-04
- Strong reciprocal ties require the weaker side to meet trust 70 and respect 65, with the worse side's resentment below 50.
- Severe strain is recognized when either side's trust falls below 30 or either side's resentment reaches 70.
- At least two qualifying pairs are required; supportive pairs must outnumber strained pairs for +1, while strained pairs must outnumber supportive pairs for -1. A tie or mixed/isolated social climate is neutral.
- Only active, non-retired roster members count, and each pair is evaluated once from reciprocal records. One-sided or inactive links cannot change morale.
- The effect is applied during the ordinary campaign-day simulation after the household's food/supper outcome and is bounded to one point per day. It changes household morale only; fighter loyalty/fear and combat stats are untouched.
- Deterministic regression coverage lives in `tests/bond-morale-effects.test.cjs`.


## Native Godot runtime port — 2026-12-08

The relationship model is now active in the production Godot campaign store and continuous combat simulator. The older `game-core.js` sections above remain historical/import reference rather than the live runtime implementation.

- New and migrated saves receive safe bounded bond records keyed by stable partner IDs. Each record carries affinity/kind and five distinct dimensions: trust, respect, resentment, admiration and obligation. Partner references are unique, self-links and malformed entries are discarded, each gladiator keeps at most eight bonds and each bond retains six recent event records.
- `CampaignStore.apply_bond_event` updates both partners, clamps event magnitude to 1–3, affinity to −100..100 and dimensions to 0..100, and records the event in both career histories (weekly `training_respect` is the exception: it stays in the bond history only). Bond events do not silently rewrite household loyalty or fear.
- Actual paired training sessions at the same commissioned station create one weekly `training_respect` event. Injured, exhausted, stat-capped or otherwise ineligible fighters do not produce false shared-drill memories. Strong reciprocal active ties add a bounded +4% training effort; severe strain applies a bounded −4% drag. Fractional effort carries over the native seven daily ticks so it is not rounded away each day. One-sided or inactive links have no training effect.
- The weekly `training_respect` effect stays in each bond's bounded history only; it does not fill the fighters' personal `careerHistory`, so it cannot displace unique career milestones under the 120-entry cap. Only explicit legacy career rows (`type == "relationship"` with `relationshipEventId == "training_respect"`) are stripped during normalization; legacy rows without that id are preserved.
- Weekly household morale counts unique reciprocal active pairs. Two or more supportive pairs can offset the ordinary weekly morale drift by +1; two or more severely strained pairs can add −1. The relationship adjustment is capped at one point per native weekly turn.
- Continuous arena target selection consumes reciprocal trust/respect/resentment: trusted allies receive stronger rescue priority when an opponent threatens them, and companions already focused on the same enemy reduce the shared-target penalty. A successful intervention emits a cooldown-limited `bond-rescue` event. Actual surviving team victories and recorded rescues become `shared_victory` and `arena_rescue` campaign events.
- Roster cards link to a dedicated `BONDS & SHARED HISTORY` view. It shows the three strongest active partners, all five dimensions and four recent shared events; former companions remain visible in a separate section. Household loyalty/fear remain distinct from personal bonds.

### Native verification coverage

- `tests/relationship_bonds_native_test.gd` covers malformed legacy migration, reciprocal events, magnitude/affinity/dimension bounds, six-event history, 99-event count, eight-partner eviction/unlinking, real paired-station sources, injury exclusion, fractional weekly XP, training effort, morale thresholds/weekly integration, save/load and arena rescue/focus behavior.
- `tests/native-relationship-bonds.test.cjs` covers source, UI and workflow integration. `tools/capture_ui_review.gd` produces `relationships.png` from a review-only in-memory campaign fixture.
- Medicus care is connected to an explicit companion-assisted salve action: only an existing active reciprocal partner selected by the player receives the `medicus_care` event; solo treatment has no relationship side-effect. The native market review fixture exposes the companion selector.
- Fair champion honours are now connected to the real `grant_champion_reward` decision: only matching reward kinds granted to both members of an active reciprocal bond on the same in-game day record `fair_reward`. Each pair can receive at most one such relationship event per day, even when several honour types are granted. One-sided, unbonded, inactive and different-day awards create no relationship event; the stable pair/day ledger is save-safe.
- Remaining event sources: drill-conflict/betrayal choices and formal partner-death resolution must be connected only when their real native gameplay decisions/outcomes occur. Do not synthesize events from generic UI visits.
- P170 relationship verification: GitHub Actions run `47977218595` passed on exact HEAD `54f632e4fa2794c6072ed97eecdf94e5a7a832fc`. The real 1600×900 `relationships.png` from artifact `16129689770` was inspected; all five dimensions, partner status and recent event provenance rendered correctly.



### P234 — role-aware betrayal provenance and personal chronicle draft (2026-12-10)

- Isolated draft branch: `chatgpt/p234-relationships-history`; source/test head before the P1 correction: `244e8a82` (initial feature source/test head was `0f5c20cc`). This is separate from the arena visual branch and PR #31.
- Native betrayal events now distinguish the ordered pair roles: first fighter is the perpetrator, second is the victim. Their affinity/trust/respect/resentment/admiration/obligation deltas are deliberately asymmetric and still respect magnitude 1–3 plus existing dimension/affinity clamps. Each reciprocal bond-history entry records its role; each fighter's careerHistory receives structured event ID, partner ID, role, affinity delta and dimension deltas.
- Bond history and career provenance store the applied `after - before` deltas, not the raw `effect * magnitude`, and `apply_bond_event` returns the applied affinity deltas. The compact bond-history clamp uses the same +/-100 bound as stored affinity, so it cannot diverge from the chronicle after clamping.
- Added `get_fighter_relationship_history` to page through the fighter's existing bounded 120-entry careerHistory ledger. The UI adds a personal chronological view with NEWER/OLDER paging; existing eight-bond and six-recent-event limits remain intact. Former bond cards are no longer cut off at three.
- Legacy relationship career entries without `partnerId` are flagged as legacy and resolve a partner name only when exactly one roster fighter matches. Ambiguous or unknown names stay `LEGACY MEMORY` without a partner ID, and the chronicle does not invent a role or affinity delta for them.
- `partner_death` structured career provenance is written only to the survivor. The fallen fighter still receives the reciprocal six-event bond-history entry, but no longer records the survivor's loss in its own personal chronicle.
- Existing paired station training remains deterministic `training_respect`; no random negative drill outcome was added. Weekly `training_respect` stays in the bond history only and is excluded from the personal careerHistory (legacy `training_respect` career entries are stripped on load). `drill_conflict` and `betrayal` still lack real native gameplay-choice sources. Do not synthesize either from generic UI access or weekly training. Wire them only when a deliberate player decision or concrete combat outcome exists.
- Native and Node regression coverage was added for applied-delta provenance, legacy chronicle entries, survivor-only partner-death provenance, asymmetric deltas, role provenance, paging and save/load. Executed on the P1-correction tree with Node 22.14.0 and Godot 4.7.2.stable: the focused Node contract passed 13/13, Godot import was clean, the full `godot_native_test.gd` passed, the native relationship suite exited 0, and headless boot exited 0 without error matches. Full Node suite, CI, captures and exports remain pending.
- P3 retention policy (2026-12-10): weekly `training_respect` is retained in the reciprocal bond history (six recent events per bond) but never written to the personal relationship chronicle. A new native test (`_test_training_respect_retention`) asserts the bond-level retention, the absence of `training_respect` career entries, that a unique betrayal milestone is not displaced, that only the explicit legacy `training_respect` row is cleaned (shared_victory, arena_rescue, betrayal and non-relationship rows survive), and that a full 120-entry careerHistory is not evicted by a weekly advance. The Node source contract asserts the skip and the selective legacy cleanup in `scripts/campaign_store.gd`.


- Chronicle follow-up: structured careerHistory entries also retain the partner's display name at event time, so memories remain readable after a partner leaves the active roster. The query prefers the saved name, falls back to the current roster name or the legacy text, and flags entries that predate partner provenance as legacy memories.

- Independent audit (OpenCode, 2026-12-10): branch `chatgpt/p234-relationships-history` at the P1-correction head (audit baseline `df9d787`) has no static P0. Applied (not raw) deltas, unique-name legacy resolution, survivor-only partner-death provenance and the bounded paged chronicle were verified by source inspection, the focused Node contract (13/13), the full native suite (exit 0) and the native relationship suite (exit 0). The P3 training-respect retention policy was then resolved on this branch (commit `a499c3f47d21e34554d90435f38989b90f74aad0`): the focused Node contract passed 14/14, the full `godot_native_test.gd` passed, the native relationship suite exited 0 (including `_test_training_respect_retention`), and headless boot exited 0 without error matches. Remaining before merge: full Node suite, CI, UI captures and exports on the exact head. Ambiguous legacy names intentionally remain unresolved rather than guessing an ID.
