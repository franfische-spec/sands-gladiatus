const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const main = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');

test('arena rewards scale by format, region and outcome instead of fixed payouts', () => {
  assert.match(main, /func _arena_reward\(outcome: String, format_id: String = ""\) -> Dictionary/);
  assert.match(main, /format\.get\("rewardMultiplier", 1\.0\)/);
  assert.match(main, /region\.get\("reward", 1\.0\)/);
  assert.match(main, /var reward := _arena_reward\(outcome\)/);
  assert.doesNotMatch(main, /VICTORY ? %d GLADIATORS ? 32 DENARII ? 8 RENOWN/);
  assert.doesNotMatch(main, /state\["denarii"\] = int\(campaign\.state\.get\("denarii", 0\)\) \+ 32/);
  assert.doesNotMatch(main, /state\["renown"\] = int\(campaign\.state\.get\("renown", 0\)\) \+ 8/);
});

test('arena UI previews rewards and supports instant resolution plus watch speed', () => {
  assert.match(main, /func _arena_reward_preview\(format_id: String\) -> String/);
  assert.match(main, /"RESOLVE INSTANTLY"/);
  assert.match(main, /func _on_cycle_arena_speed\(\) -> void/);
  assert.match(main, /SPEED x%d/);
  assert.match(main, /_update_arena_selection_hint\(\)/);
  assert.match(main, /_select_default_arena_roster\(required\.x\)/);
  assert.match(main, /var has_format := _arena_format_selector != null and _arena_format_selector\.get_selected\(\) >= 0/);
  assert.match(main, /auto_pick\.disabled = _eligible_arena_roster\(\)\.is_empty\(\) or not has_format/);
  assert.match(main, /quick\.disabled = _eligible_arena_roster\(\)\.is_empty\(\) or not has_format/);
  assert.match(main, /No valid arena format is available for the current roster\./);
});

test('beast challenge surfaces data-driven gate and expected single-bout rewards', () => {
  assert.match(main, /func _beast_reward_preview\(\) -> String/);
  assert.match(main, /_arena_reward\("players_win", "beast_encounter"\)/);
  assert.match(main, /_arena_reward\("enemies_win", "beast_encounter"\)/);
  assert.match(main, /_beast_reward_preview\(\)/);
  assert.match(main, /database\.beasts\.get\("requiredRenown", 160\)/);
  assert.doesNotMatch(main, /"160 renown required\./);
});

test('arena order rejections explain the simulator reason in plain language', () => {
  assert.match(main, /"invalid-target": "That target is no longer standing\."/);
  assert.match(main, /"fighter-defeated": "A fallen gladiator cannot take orders\."/);
  assert.match(main, /"solo-only-order": "Ranged orders apply only to your gladiator in a solo duel\."/);
  assert.match(main, /"signature-not-ready": "The signature shot is not ready/);
  assert.match(main, /arena_status\.text = "Order rejected: %s" % str\(messages\.get/);
  assert.doesNotMatch(main, /"Order rejected: %s\." % str\(result\.get\("reason"/);
});

test('beast settlement uses beast-specific outcome messaging', () => {
  assert.match(main, /var beast_bout := str\(combat\.battle\.get\("formatId", ""\)\) == "beast_encounter"/);
  assert.match(main, /BEAST SLAIN - %s - \+%d DENARII/);
  assert.match(main, /THE BEAST STANDS/);
  assert.match(main, /THE BEAST PREVAILS/);
  assert.match(main, /_arena_beast_start_button\.text = "NEED %d RENOWN" % maxi\(1, required_renown - renown\)/);
  assert.match(main, /_arena_beast_start_button\.text = "NO FIGHTER"/);
});
