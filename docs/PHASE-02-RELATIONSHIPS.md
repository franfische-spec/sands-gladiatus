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

- Team-combat protective Guard now emits an explicit `arena_rescue` event, and the campaign applies it to both persistent fighter records. Surviving bonded teammates also receive a `shared_victory` event after a team win. Fair rewards, medicus care, betrayal from confiscation/torture, arena rescue, shared victory, and partner death update existing reciprocal bonds.
- Expand contextual morale effects and selected combat situations without stacking raw-stat bonuses. A reciprocal, trusted bond now grants a small protective guard/healing benefit only when a companion is genuinely wounded and the fighter chooses Guard.
- Expand relationship coverage beyond the first two compact roster readouts. An expandable per-fighter history now lists every known partner, relationship status, all five dimensions, and the six most recent events; keep the card summary compact.
- Add long-run reciprocal-bond stress tests and real campaign save/load fixtures.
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


## Relationship-history implementation slice — 2026-12-04

- Added an expandable personal relationship-history panel to each roster card. It shows known partners (including fallen, freed, or retired companions), affinity/status, trust, respect, resentment, admiration, obligation, and recent event provenance.
- Connected fair bonuses/purse shares, medicus care, confiscation, and torture to reciprocal bond events for each already-known partner. These changes do not create arbitrary relationships with the whole roster.
- Added a situational team-combat effect: a fighter with reciprocal high trust and meaningful obligation/affinity protects a wounded bonded ally when choosing Guard, gaining +2 recovery and +2 guard for that action. Both sides must recognize the bond; healthy allies do not trigger it.
- Added regression coverage for the guarded-ally condition, reciprocal trust, history rendering, and campaign event wiring. CI verification is pending for this branch.


## Arena rescue persistence — 2026-12-04

- Team combat now returns structured `bondEvents` when a reciprocal, trusted fighter chooses Guard to protect a genuinely wounded companion.
- The campaign consumes the event and applies `arena_rescue` to both persistent fighters, so the combat effect also becomes visible in their relationship histories after the bout.
- Added core assertions for event emission and negative-case absence, plus campaign wiring assertions. Final CI for the newest commit is pending.


## Shared team victory — 2026-12-04

- On a team-arena win, surviving participants receive the `shared_victory` bond event only with teammates for whom a reciprocal relationship already exists.
- The hook deliberately does not create new ties between every member of the squad. A single bout can strengthen several existing bonds, with one event per surviving pair.
- Added a campaign wiring assertion for reciprocal-only shared-victory updates.

## Save/load relationship integrity — 2026-12-04

- Campaign restoration now runs `normalizeBondRoster` after fighter records have been normalized.
- It drops self-links and references to fighter IDs that no longer exist, deduplicates repeated partner records, clamps affinity/dimensions/history, restores a reciprocal graph capped at eight partners per fighter, and bounds event dates to the saved campaign day. If a malformed legacy roster exceeds the cap, the most recently active existing ties are retained first.
- If an old save contains a one-sided relationship edge, the loader repairs the reciprocal record from that already-existing edge. It never invents a relationship between fighters who had no recorded connection.
- Added regression coverage for orphan IDs, self-links, duplicate records, reciprocal repair, future-dated history, and the eight-link limit.
