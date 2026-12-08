const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const main = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');
const simulator = fs.readFileSync(path.join(root, 'scripts/combat_simulator.gd'), 'utf8');
const report = fs.readFileSync(path.join(root, 'scripts/battle_report.gd'), 'utf8');

test('watched and skipped bouts share the exact same fixed simulation step', () => {
  assert.match(simulator, /const LIVE_STEP := 0\.05/);
  assert.match(simulator, /const SKIP_STEP_LIMIT := 12000/);
  assert.match(simulator, /func resolve_to_end\(step_limit: int = SKIP_STEP_LIMIT\)/);
  assert.match(simulator, /step\(LIVE_STEP\)/);
  assert.match(main, /combat\.step\(COMBAT_SCRIPT\.LIVE_STEP\)/);
  const skip = main.slice(main.indexOf('func _on_quick_resolution'), main.indexOf('func _show_battle_report'));
  assert.match(skip, /combat\.resolve_to_end\(\)/);
  assert.doesNotMatch(skip, /step\(0\.12\)/);
});

test('Skip Fight uses the normal reward pipeline and produces a read-only battle report', () => {
  assert.match(main, /func _show_battle_report\(report: Dictionary\)/);
  assert.match(main, /REPORT_SCRIPT\.snapshot\(campaign\.state\)/);
  assert.match(main, /_show_battle_report\(REPORT_SCRIPT\.build\(combat\.battle, before, campaign\.state, rival_events\)\)/);
  assert.match(main, /func _arena_reward\(outcome: String, format_id: String = ""\) -> Dictionary/);
  assert.match(main, /var reward := _arena_reward\(outcome\)/);
  assert.match(main, /format\.get\("rewardMultiplier", 1\.0\)/);
  assert.match(main, /_arena_reward_preview\(str\(_arena_format_selector\.get_item_metadata\(_arena_format_selector\.get_selected\(\)\)\)\)/);
  assert.match(report, /class_name BattleReport/);
  assert.match(report, /static func snapshot\(state: Dictionary\)/);
  assert.match(report, /static func build\(battle: Dictionary, before: Dictionary, state: Dictionary, rival_events: Array = \[\]\)/);
  assert.match(report, /static func title\(report: Dictionary\)/);
  assert.match(report, /static func body\(report: Dictionary\)/);
  assert.match(report, /opponentsDown/);
  assert.match(report, /hpBefore/);
  assert.match(report, /hpAfter/);
  assert.match(report, /falls/);
  assert.match(report, /rivalEvents/);
});

test('a watched bout that ends after leaving the Arena avoids stale UI references', () => {
  assert.match(main, /if is_instance_valid\(arena_status\):\s+arena_status\.text = status_text/);
  assert.match(main, /if not is_instance_valid\(_arena_command_actor_selector\) or not is_instance_valid\(_arena_command_target_selector\)/);
  assert.match(simulator, /if kind == "fall":\s+var falls: Array = battle\.get\("falls", \[\]\)/);
});

test('the Arena defaults to the first eligible format rather than a skipped index', () => {
  assert.match(main, /var first_format := -1/);
  assert.match(main, /if first_format < 0:/);
  assert.match(main, /"RESOLVE INSTANTLY"/);
});
