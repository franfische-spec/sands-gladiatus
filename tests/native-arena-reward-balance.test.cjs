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
