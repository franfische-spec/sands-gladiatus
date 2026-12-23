# Godot-native chained arena cards — design proposal

**Status:** P265 first playable solo three-stage card implemented; full team-card, reward-parity and manual-review work remain open. Owner approval for the solo slice was received 2026-12-23.  
**Scope:** native Godot 4.7.2 arena progression, bout sequencing, save lifecycle and ranged-resource continuity.  
**Explicit exclusion:** no gladiator model, portrait, sprite, silhouette, animation or other character-art work. The owner's P193 delegation pause remains authoritative.

## 1. Current native baseline

The production Arena retains its standalone `BEGIN BOUT` path and now also exposes the P265 solo Beast Hunt card. `CampaignStore.activeArenaCard` and `BeastHuntCard` persist the ordered three stages; each stage is resolved through the existing `CombatSimulator.start_beast_encounter()` path. Ordinary duels, team and FFA modes remain separate.

The earlier weekly-docket/multi-bout description in `ARENA-COMBAT-FORMATS.md` documents the imported design target, not the current Godot runtime. Do not infer that legacy JavaScript behavior has already been ported.

Relevant current boundaries:

- `CampaignStore.save_campaign()` writes the persistent campaign dictionary; `_normalize_native_state()` is the migration/validation boundary.
- `apply_fighter_combat_progress()` currently persists HP, combat memory and tactical experience. Native persistent injury/death consequences are not yet fully applied after a bout.
- `CombatSimulator._prepare_actor()` initializes bow ammunition to six and crossbow ammunition to four unless the fighter carries a ranged-state value. Crossbows also track whether a bolt is loaded.
- The P195 sidearm path and P196 signature-shot path are solo-only. A compatible offhand sidearm is a fallback when ranged ammunition is exhausted; Sagittarius' Piercing Volley and Ballistarius' Crushing Bolt each consume one ordinary projectile and are limited to once per bout.
- A new standalone bout currently initializes its own combat actor state. This is not a between-bout card resource ledger.

## 2. Product goal and first playable slice

A chained card is one accepted arena invitation containing a fixed, ordered series of bouts. The player commits an eligible champion or exact team, pays the entry fee once, fights consecutive opponents, makes explicit recovery/rearm decisions between bouts, and receives the card's final settlement.

First slice recommendation:

- Three-bout gauntlet, with one-bout Pit invitations retained as the simple entry-level option.
- P265 first slice: one selected gladiator fixed for all three stages, no entry fee (the legacy Beast Hunt source has no entry fee), no automatic replacements. Team card variants remain a separate later slice.
- Opponent strength/format escalates from the card template and a stored deterministic seed, not from hidden mid-card stat inflation.
- A loss, draw, casualty or unavailable participant follows an explicit card-template rule. It must never silently restart the card or replace a fighter.
- A card may be voluntarily forfeited at intermission. The player keeps only rewards already earned and receives no completion bonus.
- Existing standalone Arena bouts remain available as a compatibility path until the card flow has full regression coverage.

## 3. State machine

```text
OFFERED
  -> ACCEPTED (entry fee charged once; lineup and card seed locked)
  -> BOUT_ACTIVE
  -> BOUT_SETTLED (result, participation and consequences applied exactly once)
  -> INTERMISSION (recovery, treatment and ammunition choices)
  -> BOUT_ACTIVE ... (next opponent)
  -> COMPLETED (final reward and archive)
  -> or FORFEITED (partial settlement and archive)
```

Every transition must be validated by the campaign layer, not only by UI visibility. Invalid or repeated transitions return a stable reason code and leave currency, roster, card index and reward ledger unchanged.

The active card must block advancing the weekly turn, accepting another card, changing the selected event/region, or performing other actions that assume the arena is idle. The owner may still inspect the roster and read-only campaign screens.

## 4. Persistent card record

Add a versioned `activeArenaCard` field to native campaign state. Legacy saves normalize a missing or null field to no active card. The record should contain only data needed to reconstruct and audit the card:

- Stable card ID, template ID, schema version, status, accepted week/day, venue/region, combat format, fixed participant IDs and original participant snapshots.
- A deterministic card seed and a deterministic seed for each bout. Enemy identities, levels, equipment and lineup are generated once and then stored as snapshots; loading must not reroll them.
- Expected bout count, current bout index, per-bout status/outcome, participant IDs, result summary and a unique settlement ID.
- A per-fighter resource ledger: remaining arrows/bolts, crossbow loaded state, and any explicitly card-scoped consumables. Preserve the primary ranged weapon independently from sidearm state.
- Recovery/rearm decisions, exact costs, items consumed, and the resulting HP/injury/resource state.
- Entry-fee ledger, per-bout rewards already granted, completion bonus, forfeiture state and a list of settled bout IDs.

Do not duplicate the entire campaign roster as a second source of truth. The roster remains authoritative for identity, HP, injury, equipment, career history and relationships; the card ledger stores only the immutable card snapshot and card-scoped resources needed to continue the event.

## 5. Save, resume and exactly-once settlement

Save at every durable boundary: card acceptance, bout start, bout settlement, intermission decision, next-bout start, completion and forfeiture.

A process interruption during a live bout must not erase the accepted card or allow the player to reroll a different opponent/seed. Before implementation, choose and test one of these resume strategies:

1. **Exact resume (preferred):** serialize the simulator battle dictionary, RNG seed/state, elapsed time, event sequence and accepted player orders at safe checkpoints; restore and continue with identical deterministic behavior.
2. **Deterministic restart fallback:** retain the immutable pre-bout snapshot, seed and time-ordered manual-order log; restart only that unresolved bout and replay the same orders. No reward or roster consequence is applied until that bout settles.

Do not ship a design that silently abandons an active card, generates a fresh opponent after reload, charges the entry fee twice, awards a bout twice, or grants free ammunition by reopening the application.

Use stable IDs and a settled-ID ledger so repeated calls, duplicate signals and save/load retries are idempotent. P265 implements a per-stage settled-ID ledger and exact battle/RNG snapshot resume. Save-failure and interruption coverage still needs owner-machine playthrough and a forced-write-failure harness before claiming every failure branch is closed.

## 6. Between-bout recovery and ammunition

For P265's solo card, the legacy +4 HP victory heal is automatic; before the next stage the legacy percentage recovery is applied automatically. An existing salve may optionally be consumed at intermission. More elaborate rest/treatment choices remain deferred.

- Preserve HP loss, injuries, scars, deaths and other persistent consequences from each completed bout before offering the next one.
- P265 offers the existing salve as an optional intermission treatment. Field-rest, paid treatment and additional injury-duration choices remain deferred; do not invent costs or free inventory.
- Do not create a new healing item, treatment building bonus or injury rule without adding its campaign economy and save tests.
- Ranged ammunition carries across bouts in the same card. Firing consumes a projectile; a crossbow shot also changes loaded state. Re-arming consumes a defined arrow/bolt supply or an explicitly priced purchase. No automatic free refill between waves.
- If the player cannot or declines to re-arm, the existing sidearm/unarmed fallback remains valid. The primary weapon and its remaining ammo are not overwritten by drawing a sidearm.
- Signature-shot readiness resets at the start of each new bout, consistent with the current once-per-bout rule. The card resource ledger must not accidentally make a signature technique once-per-card.
- At card completion/forfeit, clear only the active-card ledger. Any campaign inventory, equipment, injuries and career outcomes remain persistent.

The current native bout-result path does not yet fully apply persistent injury/death outcomes. That work is a prerequisite for a fair chained-card implementation, not something to bypass with a card-only HP reset.

## 7. Rewards and campaign accounting

- The legacy Beast Hunt source has no entry fee; P265 charges none. Do not copy the generic card entry-fee concept into this specific event.
- Grant bout participation XP and individual career results only to fighters who actually participated in that bout.
- Grant each bout's purse/renown at its settlement boundary, with stable settlement IDs. Grant the completion bonus only once when the card reaches `COMPLETED`.
- Define partial rewards for a completed bout followed by loss/forfeit; never retroactively revoke already settled XP or duplicate it on reload.
- Apply relationship events only from real recorded outcomes (shared victory, rescue, etc.), never from merely opening an intermission or viewing a report.
- Do not alter base weapon damage, ammunition capacity, Sagittarius weather modifiers or the P196 signature bonuses as part of the card implementation.

## 8. Implementation status and remaining sequence

1. [x] P265 adds active-card normalization, legacy-save defaults, fixed opponent/weather snapshots, deterministic seeds, card-scoped orders/ammo, exact battle/RNG checkpoints and solo stage transitions.
2. [x] P265 adds idempotent stage settlement, +4 HP victory heal, 15% base + 5 percentage points per Medicus level (50% cap) before the next stage, existing-salve intermission use, per-stage reward and completion-only purse.
3. [x] P265 watched and quick resolution use the same single-beast simulator and 80-second stage cap.
4. [ ] Add team card variants, per-member recovery/casualty/replacement, team watched/quick parity.
5. [ ] Complete full legacy opportunity, politics/patronage/oratory/crowd reward multipliers without changing the standalone P206 one-bout reward path.
6. [ ] Add a deterministic chained school/weather matrix and inspect stage-entry HP, recovery, timeout, Medicus and reward telemetry.
7. [ ] Complete owner-machine rendered Windows/Linux playthrough, target-GPU performance check and player-facing review.

Each step must land with native Godot and Node regression coverage. Run the full Godot Native CI, Allegro/atlas validation, arena/UI captures and Windows/Linux exports before declaring the feature complete.

## 9. Non-goals and remaining boundaries

- No gladiator art, portrait, sprite, silhouette, anatomy, animation or renderer changes. The P193 owner pause remains in force.
- No merge of legacy JavaScript PR #18 or reuse of its code without a native design/code review.
- No automatic ammunition refill, free healing, hidden opponent rerolls, reward farming or save-schema shortcut.
- No baseline weapon-damage or Issue #19 weather-balance changes.
- Owner approval for the first solo card rules and recovery/economy choices was received on 2026-12-23. P265 implements that solo slice. Remaining team-card, reward-parity, chained balance and player-facing validation work must stay clearly scoped; no PR merge or `main` change is part of this checkpoint.
