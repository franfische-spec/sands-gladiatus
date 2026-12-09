const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const store = fs.readFileSync('scripts/campaign_store.gd', 'utf8');
const simulator = fs.readFileSync('scripts/combat_simulator.gd', 'utf8');
const main = fs.readFileSync('scripts/main.gd', 'utf8');
const workflow = fs.readFileSync('.github/workflows/godot-native.yml', 'utf8');

test('native combat records deterministic acute-injury candidates only for qualifying nonfatal hits', () => {
  assert.match(simulator, /damage >= 3 and int\(defender\["hp"\]\) > 0/);
  assert.match(simulator, /"typeRoll": rng\.randf\(\)/);
  assert.match(store, /func _create_acute_injury/);
  assert.match(store, /func _merge_acute_injuries/);
  assert.match(store, /"daysRemaining": severity/);
});

test('native injury lifecycle preserves legacy treatment, recovery and scar rules', () => {
  assert.match(store, /func acute_injury_treatment_cost/);
  assert.match(store, /func scar_rehabilitation_cost/);
  assert.match(store, /func treat_fighter_injury/);
  assert.match(store, /var reduction := 2 if int\(wound\.get\("severity", 1\)\) >= 3 else 1/);
  assert.match(store, /func _record_recovered_scar/);
  assert.match(store, /clampf\(0\.08 \+ \(damage - 8\.0\) \* 0\.045/);
  assert.match(store, /func rehabilitate_fighter_scar/);
  assert.match(store, /func _recover_fighter_injury/);
  assert.match(store, /var remaining_days := maxi\(0, previous_days - recovery\)/);
  assert.match(store, /fighter\["injured"\] = remaining_days/);
});

test('injury penalties affect combat attributes and native roster controls expose medicus care', () => {
  assert.match(main, /campaign\.injury_stat_penalty\(fighter, stat_name\)/);
  assert.match(main, /_on_treat_fighter_injury\.bind\(fighter_id\)/);
  assert.match(main, /_on_rehabilitate_fighter_scar\.bind\(fighter_id, scar_index\)/);
  assert.match(main, /treatment_button\.disabled = combat\.is_active\(\) or int\(campaign\.state\.get\("denarii", 0\)\) < treatment_cost/);
  assert.match(main, /scar_button\.disabled = combat\.is_active\(\) or int\(campaign\.state\.get\("denarii", 0\)\) < scar_cost/);
});

test('medicus buttons and handlers explain unaffordable or rejected care', () => {
  assert.match(main, /treatment_label = "NEED %d D" % treatment_cost/);
  assert.match(main, /scar_label = "NEED %d D" % scar_cost/);
  assert.match(main, /"funds": "The medicus requires %d denarii for that treatment\."/);
  assert.match(main, /"funds": "Scar rehabilitation requires %d denarii\."/);
  assert.doesNotMatch(main, /arena_status\.text = "The medicus could not treat that wound/);
  assert.doesNotMatch(main, /arena_status\.text = "Scar rehabilitation could not be completed/);
});

test('Godot Native CI runs the direct acute-injury compatibility suite', () => {
  assert.match(workflow, /acute_injury_native_test\.gd/);
});
