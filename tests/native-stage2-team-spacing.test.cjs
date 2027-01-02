'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const normalize = value => value.replace(/\r\n/g, '\n');
const stage = normalize(fs.readFileSync(path.join(root, 'scripts', 'arena_stage.gd'), 'utf8'));
const simulator = normalize(fs.readFileSync(path.join(root, 'scripts', 'combat_simulator.gd'), 'utf8'));
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8');

test('stage2 team layout widens lanes and staggers formations without clipping sand bounds', () => {
  assert.match(stage, /var stage2_team_view := _team_uses_stage2_atlas\(\)/);
  assert.match(stage, /floor_line = size\.y \* 0\.735/);
  assert.match(stage, /lane_depth_scale = 2\.32 if enlarged_team_view else 2\.02/);
  assert.match(stage, /func _team_uses_stage2_atlas\(\) -> bool:/);
  assert.match(stage, /func _team_stage2_lane_stagger\(lane_index: int, side_index: int, enlarged_team_view: bool\) -> float:/);
  assert.match(stage, /screen_x \+= _team_stage2_lane_stagger\(/);
  assert.match(stage, /var offset := 34\.0 if enlarged_team_view else 26\.0/);
  assert.match(stage, /func _separate_team_placements\(placements: Array\[Dictionary\]\) -> void:/);
  assert.match(stage, /if int\(left\["side"\]\) != int\(right\["side"\]\):/);
  assert.match(stage, /if absf\(dy\) > 72\.0:/);
  // Exact foot contact on the visual floor lane remains contract-enforced.
  assert.match(stage, /fighter\.position = Vector2\(roundf\(screen_x - 16\.0 \* actor_scale\), roundf\(screen_floor - 40\.0 \* actor_scale\)\)/);
  assert.match(stage, /fighter\.z_index = int\(screen_floor\)/);
  assert.match(native, /Native 5v5 stage2 floor lanes did not spread far enough/);
  assert.match(native, /Native 3v3 floor lanes did not preserve enough depth separation/);
});

test('team spacing stays presentation-only and does not alter combat simulation geometry', () => {
  assert.match(simulator, /var friendly_minimum_gap := 46\.0/);
  assert.match(simulator, /if own_side_actors\.size\(\) >= 5:\n\t\t\tfriendly_minimum_gap = 64\.0/);
  assert.match(simulator, /var lane_spacing := 76\.0 if player_sources\.size\(\) <= 3 else 40\.0 if player_sources\.size\(\) >= 5 else 38\.0/);
  assert.doesNotMatch(stage, /battle\["players"\]|battle\["enemies"\]/);
});
