# Godot-native chained arena cards — design proposal

**Status:** design only; production implementation is not authorized by this document.  
**Scope:** native Godot 4.7.2 arena progression, bout sequencing, save lifecycle and ranged-resource continuity.  
**Explicit exclusion:** no gladiator model, portrait, sprite, silhouette, animation or other character-art work. The owner's P193 delegation pause remains authoritative.

## 1. Current native baseline

The production Arena currently starts one encounter per `BEGIN BOUT` action. `CombatSimulator.start_bout()`, `start_team_bout()` and `start_free_for_all()` construct one transient battle; `main.gd::_apply_bout_result()` applies its result and saves the campaign. There is no native active-card object, intermission screen, next-opponent transition or between-bout resupply lifecycle.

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
- One fixed player lineup for the whole card; no automatic replacements. A later card template may explicitly permit player-selected substitutions.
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

Use stable IDs and a settled-ID ledger so repeated calls, duplicate signals and save/load retries are idempotent. Persist the result and its consequences before advancing the card index. A failed save must not advance the card or discard the result; expose a recoverable pending-settlement state.

## 6. Between-bout recovery and ammunition

Recovery is a player decision, not an automatic full heal.

- Preserve HP loss, injuries, scars, deaths and other persistent consequences from each completed bout before offering the next one.
- Offer a small set of explicit choices: field rest, spend an existing salve/Medicus treatment, or continue without treatment. Any recovery amount, injury reduction, cost and time effect must be data-driven and bounded.
- Do not create a new healing item, treatment building bonus or injury rule without adding its campaign economy and save tests.
- Ranged ammunition carries across bouts in the same card. Firing consumes a projectile; a crossbow shot also changes loaded state. Re-arming consumes a defined arrow/bolt supply or an explicitly priced purchase. No automatic free refill between waves.
- If the player cannot or declines to re-arm, the existing sidearm/unarmed fallback remains valid. The primary weapon and its remaining ammo are not overwritten by drawing a sidearm.
- Signature-shot readiness resets at the start of each new bout, consistent with the current once-per-bout rule. The card resource ledger must not accidentally make a signature technique once-per-card.
- At card completion/forfeit, clear only the active-card ledger. Any campaign inventory, equipment, injuries and career outcomes remain persistent.

The current native bout-result path does not yet fully apply persistent injury/death outcomes. That work is a prerequisite for a fair chained-card implementation, not something to bypass with a card-only HP reset.

## 7. Rewards and campaign accounting

- Charge the entry fee exactly once on acceptance.
- Grant bout participation XP and individual career results only to fighters who actually participated in that bout.
- Grant each bout's purse/renown at its settlement boundary, with stable settlement IDs. Grant the completion bonus only once when the card reaches `COMPLETED`.
- Define partial rewards for a completed bout followed by loss/forfeit; never retroactively revoke already settled XP or duplicate it on reload.
- Apply relationship events only from real recorded outcomes (shared victory, rescue, etc.), never from merely opening an intermission or viewing a report.
- Do not alter base weapon damage, ammunition capacity, Sagittarius weather modifiers or the P196 signature bonuses as part of the card implementation.

## 8. Implementation sequence

1. **Prerequisite audit:** implement and test native persistent injury/death/result consequences for a standalone bout; document the exact eligibility and recovery rules.
2. **Save contract:** add `activeArenaCard` normalization, schema validation, legacy-save defaults and malformed-state recovery tests.
3. **Card lifecycle:** deterministic offer/accept, one-time fee, fixed lineup, opponent snapshots and validated state transitions.
4. **Settlement:** idempotent per-bout result application, participation records, rewards and save-failure handling.
5. **Intermission:** player-directed recovery, treatment, ammunition ledger and paid re-arm choices.
6. **Resume:** deterministic live-bout save/resume or the tested restart-and-order-replay fallback.
7. **UI and evidence:** show card progress, remaining resources, intermission choices and final report; add real Godot capture checks.
8. **Stress/regression:** legacy saves, interruption at every transition, repeated settlement, failed writes, 1v1/team/FFA isolation, casualties, unavailable lineups, no-ammo sidearm fallback, crossbow reload and watched/quick-resolution parity.

Each step must land with native Godot and Node regression coverage. Run the full Godot Native CI, Allegro/atlas validation, arena/UI captures and Windows/Linux exports before declaring the feature complete.

## 9. Non-goals and approval gate

- No gladiator art, portrait, sprite, silhouette, anatomy, animation or renderer changes. The P193 owner pause remains in force.
- No merge of legacy JavaScript PR #18 or reuse of its code without a native design/code review.
- No automatic ammunition refill, free healing, hidden opponent rerolls, reward farming or save-schema shortcut.
- No baseline weapon-damage or Issue #19 weather-balance changes.
- This document is a proposal and architecture plan only. Obtain the owner's approval of the first playable card rules and recovery/economy choices before changing production gameplay or save schema.
