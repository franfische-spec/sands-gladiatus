'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const store = fs.readFileSync(path.join(root, 'scripts/campaign_store.gd'), 'utf8');
const main = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');
const combat = fs.readFileSync(path.join(root, 'scripts/combat_simulator.gd'), 'utf8');
const capture = fs.readFileSync(path.join(root, 'tools/capture_ui_review.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests/relationship_bonds_native_test.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');
const phase = fs.readFileSync(path.join(root, 'docs/PHASE-02-RELATIONSHIPS.md'), 'utf8');

test('native relationship records normalize legacy saves and preserve reciprocal bounded history', () => {
  assert.match(store, /func _normalize_bond\(raw_bond: Dictionary/);
  assert.match(store, /func _normalize_fighter_bonds\(fighter: Dictionary\)/);
  assert.match(store, /func apply_bond_event\(first_id: String, second_id: String, event_id: String/);
  assert.match(store, /while history\.size\(\) > 6/);
  assert.match(store, /while bonds\.size\(\) > 8/);
  assert.match(native, /Legacy bond normalization did not remove self-links/);
  assert.match(native, /Long-run relationship simulation exceeded affinity or event-count bounds/);
  assert.match(native, /did not survive save\/load/);
});

test('partner death is remembered once by surviving active reciprocal companions only', () => {
  assert.match(store, /var newly_fallen := .*not bool\(saved_fighter\.get\("fallen", false\)\)/);
  assert.match(store, /if not _is_active_relationship_fighter\(partner\):\s+continue/);
  assert.match(store, /if _find_bond_index\(partner, fighter_id\) < 0:\s+continue/);
  assert.match(store, /_apply_bond_event_to_roster\(roster, fighter_id, partner_id, "partner_death"\)/);
  assert.match(native, /func _test_partner_death_provenance\(/);
  assert.match(native, /A freed companion received a fabricated partner-death memory/);
  assert.match(native, /A one-sided relationship was converted into a reciprocal death memory/);
  assert.match(native, /A repeated fallen-state update emitted a second partner-death event/);
  assert.match(native, /Partner-death relationship provenance did not reload/);
});

test('paired station work and relationships affect weekly training and household morale modestly', () => {
  assert.match(store, /func get_bond_training_multiplier\(fighter: Dictionary, roster: Array\)/);
  assert.match(store, /return 1\.04/);
  assert.match(store, /return 0\.96/);
  assert.match(store, /func get_bond_morale_adjustment\(roster: Array\)/);
  assert.match(store, /_advance_paired_training_bonds\(roster, active_drills\)/);
  assert.match(store, /bondTrainingRemainder/);
  assert.match(native, /real shared Palus session/);
  assert.match(native, /capped \+1 household morale effect/);
  assert.match(native, /capped -1 household morale effect/);
  assert.match(native, /training effort was rounded away/);
});

test('the relationship chronicle exposes the five dimensions and recent events without duplicating household stats', () => {
  assert.match(main, /BONDS & HISTORY/);
  assert.match(main, /func _build_relationship_history_view\(\)/);
  assert.match(main, /func _add_relationship_history_card\(/);
  assert.match(main, /ACTIVE BONDS · %d \/ 8/);
  assert.match(main, /for relationship in active_relationships:\s+_add_relationship_history_card\(active_list, relationship\)/);
  assert.doesNotMatch(main, /range\(mini\(3, active_relationships\.size\(\)\)\)/);
  assert.doesNotMatch(main, /additional active bonds remain in the roster record/);
  for (const dimension of ['trust', 'respect', 'resentment', 'admiration', 'obligation']) {
    assert.match(main, new RegExp('"' + dimension.toUpperCase() + '"'));
  }
  assert.match(main, /history\.size\(\) - 4/);
  assert.match(native, /personal relationship query/);
  assert.match(capture, /"relationships\.png"/);
  assert.match(workflow, /art\/generated\/ui-review\/relationships\.png/);
});

test('trusted reciprocal partners affect continuous rescue, shared focus and saved campaign events', () => {
  assert.match(combat, /func _reciprocal_bond_support\(/);
  assert.match(combat, /func _bonded_focus_relief\(/);
  assert.match(combat, /var bond_support := _reciprocal_bond_support\(actor, ally\)/);
  assert.match(combat, /func _record_bond_rescue\(/);
  assert.match(main, /campaign\.apply_bond_event\(surviving_players\[first_index\], surviving_players\[second_index\], "shared_victory"\)/);
  assert.match(main, /campaign\.apply_bond_event\(rescuer_id, rescued_id, "arena_rescue"\)/);
  assert.match(native, /improve rescue priority in continuous combat/);
  assert.match(native, /coordinate focus on a shared enemy target/);
  assert.match(native, /exactly one cooldown-limited bond event/);
});

test('native relationship suites and UI artifact are mandatory CI steps', () => {
  assert.match(workflow, /tests\/native-relationship-bonds\.test\.cjs/);
  assert.match(workflow, /res:\/\/tests\/relationship_bonds_native_test\.gd/);
  assert.match(phase, /Native Godot runtime port — 2026-12-08/);
});

test('Medicus salve care can be deliberately shared with an existing active reciprocal companion only', () => {
  assert.match(store, /func use_consumable\(item_id: String, fighter_id: String, companion_id: String = ""\)/);
  assert.match(store, /_apply_bond_event_to_roster\(roster, fighter_id, companion_id, "medicus_care"\)/);
  assert.match(store, /companion-not-bonded/);
  assert.match(store, /companion-inactive/);
  assert.match(store, /companion-only-for-salve/);
  assert.match(main, /MedicusCareCompanionSelector/);
  assert.match(main, /campaign\.use_consumable\(item_id, fighter_id, companion_id\)/);
  assert.match(main, /WITH · %s/);
  assert.match(native, /salve encounter did not leave reciprocal Medicus-care event provenance/);
  assert.match(native, /A solo salve treatment fabricated a relationship event/);
  assert.match(native, /rejected unbonded companion consumed a salve/);
});

test('the market review fixture restores its temporary salve injury before the later three-a-side arena capture', () => {
  assert.match(capture, /UI_MARKET_ARMOURY_OK/);
  assert.match(capture, /MedicusCareCompanionSelector/);
  assert.match(capture, /Restore the review-only patient's health before later training\/arena captures/);
  assert.match(capture, /post_market_patient\["hp"\] = int\(post_market_patient\.get\("maxHp", 1\)\)/);
  assert.match(capture, /post_market_patient\["injured"\] = 0/);
  assert.ok(capture.indexOf('if not await _save_view("market-shop.png")') < capture.indexOf('post_market_patient["injured"] = 0'));
  assert.ok(capture.indexOf('post_market_patient["injured"] = 0') < capture.indexOf('_app.call("show_view", "arena")'));
});

test('the Market review screenshot visibly selects the real companion without changing the gameplay default', () => {
  assert.match(main, /care_companion_selector\.add_item\("TREAT ALONE"\)/);
  assert.match(capture, /var care_companion_id := str\(care_selector\.get_item_metadata\(1\)\)/);
  assert.match(capture, /care_selector\.select\(1\)/);
  assert.match(capture, /await _settle_frames\(2\)/);
  assert.match(capture, /care_selector\.text != care_companion_label/);
  assert.match(capture, /UI_MEDICUS_COMPANION_OK %s" % care_selector\.text/);
  assert.ok(capture.indexOf('care_selector.select(1)') < capture.indexOf('if not await _save_view("market-shop.png")'));
});

test('fair reward is sourced only from equal same-day player-issued honours to an existing active reciprocal pair', () => {
  assert.match(store, /func _record_same_day_fair_reward_pairs\(/);
  assert.match(store, /_apply_bond_event_to_roster\(roster, rewarded_fighter_id, partner_id, "fair_reward"\)/);
  assert.match(store, /int\(honor\.get\("day", -1\)\) == reward_day/);
  assert.match(store, /_find_bond_index\(recipient, partner_id\) < 0 or _find_bond_index\(partner, rewarded_fighter_id\) < 0/);
  assert.match(store, /var pair_day_key := "%s\|%s\|%d"/);
  assert.match(store, /legacy\["sharedHonors"\] = shared_honors/);
  assert.match(main, /FAIR PAIR HONOURS/);
  assert.match(main, /Equal honours granted to both members of an active reciprocal bond on the same day/);
  assert.match(native, /A champion's individual purse award incorrectly triggered a shared fair-reward event/);
  assert.match(native, /Matching same-day honours for a reciprocal active champion pair/);
  assert.match(native, /A pair received more than one fair-reward relationship gain on the same day/);
  assert.match(native, /Champion rewards issued on different days/);
  assert.match(native, /Unbonded champions incorrectly generated a fair-reward relationship event/);
});


test('betrayal applies distinct perpetrator/victim effects and persists each role in both histories', () => {
  assert.match(store, /const BOND_EVENT_ROLE_EFFECTS :=/);
  assert.match(store, /"perpetrator": \{"affinity": -8, "trust": -4/);
  assert.match(store, /"victim": \{"affinity": -18, "trust": -20/);
  assert.match(store, /func _apply_bond_event_to_owner\([\s\S]*?event_role: String = "participant"/);
  assert.match(store, /"role": event_role/);
  assert.match(store, /"firstRole": first_role/);
  assert.match(store, /"secondRole": second_role/);
  assert.match(store, /"relationshipRole": event_role/);
  assert.match(store, /"partnerName": partner_name/);
  assert.match(main, /event_role == "perpetrator"/);
  assert.match(main, /event_role == "victim"/);
  assert.match(native, /func _test_betrayal_roles_and_chronicle\(/);
  assert.match(native, /Betrayal affinity deltas were not asymmetric by role/);
  assert.match(native, /victim's personal chronicle did not record/);
});

test('personal relationship chronicle pages through bounded career history without randomizing paired drills', () => {
  assert.match(store, /func get_fighter_relationship_history\(fighter_id: String, partner_id: String = "", offset: int = 0, page_size: int = 8\)/);
  assert.match(store, /while history\.size\(\) > 120/);
  assert.match(store, /"events": events\.slice\(safe_offset, mini\(events\.size\(\), safe_offset \+ safe_page_size\)\)/);
  assert.match(main, /PERSONAL RELATIONSHIP CHRONICLE/);
  assert.match(main, /_on_relationship_history_page_changed/);
  assert.match(main, /PAGE %d \/ %d/);
  assert.match(store, /_apply_bond_event_to_roster\(roster, str\(members\[first_index\]\), str\(members\[second_index\]\), "training_respect"\)/);
  assert.match(native, /personal relationship chronicle did not page through all bounded career events/);
  assert.match(native, /Perpetrator role\/provenance did not survive save\/load/);
});


test('the chronicle stores applied deltas, resolves legacy text and keeps partner death off the fallen fighter', () => {
  assert.match(store, /return \{"dropped": dropped_partner_id, "applied": applied\}/);
  assert.match(store, /func _append_relationship_career_event\(owner: Dictionary, partner: Dictionary, event_id: String, event_role: String, applied: Dictionary, event_day: int\)/);
  assert.match(store, /int\(bond\["affinity"\]\) - before_affinity/);
  assert.match(store, /"delta": clampi\(int\(applied\["affinity"\]\), -100, 100\)/);
  assert.match(store, /func _find_unique_roster_fighter_index_by_name\(/);
  assert.match(store, /func _legacy_relationship_partner_name\(/);
  assert.match(store, /"legacy": legacy/);
  assert.match(store, /if event_id == "partner_death" and/);
  assert.match(main, /LEGACY MEMORY/);
  assert.match(native, /func _test_applied_delta_provenance\(/);
  assert.match(native, /Compact bond history stored the theoretical betrayal delta/);
  assert.match(native, /Career provenance stored the theoretical betrayal delta/);
  assert.match(native, /Legacy career entries did not resolve a partner name/);
  assert.match(native, /An ambiguous legacy partner name was assigned/);
  assert.match(native, /fallen fighter's personal chronicle recorded/);
});

test('weekly training respect stays in bond history only and legacy ledgers are cleaned', () => {
  assert.match(store, /func _strip_training_respect_career_entries\(fighter: Dictionary\) -> void:/);
  assert.match(store, /_strip_training_respect_career_entries\(fighter\)/);
  assert.ok(store.includes('if entry is Dictionary and str(entry.get("type", "")) == "relationship" and str(entry.get("relationshipEventId", "")) == "training_respect":'));
  assert.match(store, /if event_id == "training_respect":/);
  assert.match(store, /# Weekly paired-training respect stays in the bond history; it must/);
  assert.match(store, /# not fill the personal relationship chronicle\./);
  assert.match(native, /func _test_training_respect_retention\(/);
  assert.match(native, /The weekly training respect was not retained in the bond history/);
  assert.match(native, /The weekly training respect filled the personal career history/);
  assert.match(native, /The unique betrayal milestone was not displaced/);
  assert.match(native, /Legacy career ledgers still contained a training_respect entry after normalization/);
  assert.match(native, /Legacy career rows other than the explicit training_respect row were dropped during normalization/);
  assert.match(native, /A full careerHistory was not preserved at 120 entries after a weekly advance/);
  assert.match(native, /A weekly advance evicted the oldest career entry from a full careerHistory/);
});
