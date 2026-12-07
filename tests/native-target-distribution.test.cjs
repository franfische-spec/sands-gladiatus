'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const simulator = fs.readFileSync(path.join(root, 'scripts', 'combat_simulator.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8');

test('team target selection softly distributes allied engagements', () => {
  assert.match(simulator, /func _engagement_load\(actor: Dictionary, target_id: String\) -> int:/);
  assert.match(simulator, /var engagement_load := _engagement_load\(actor, str\(candidate\.get\("id", ""\)\)\)/);
  assert.match(simulator, /score \+= minf\(384\.0, float\(engagement_load\) \* 192\.0\)/);
  assert.match(simulator, /var horizontal_lane_spacing := 110\.0 if player_sources\.size\(\) == 3 else 48\.0 if player_sources\.size\(\) >= 4 else 64\.0 if player_sources\.size\(\) == 2 else 0\.0/);
  assert.match(simulator, /actor\["teamLane"\] = index/);
  assert.match(simulator, /score \+= float\(abs\(actor_lane - candidate_lane\)\) \* 140\.0/);
  assert.match(simulator, /score -= 24\.0/);
  assert.match(simulator, /var horizontal_lane_spacing := 110\.0 if enemy_sources\.size\(\) == 3 else 48\.0 if enemy_sources\.size\(\) >= 4 else 64\.0 if enemy_sources\.size\(\) == 2 else 0\.0/);
  assert.match(simulator, /var lane_spacing := 76\.0 if player_sources\.size\(\) <= 3 else 38\.0/);
  assert.match(simulator, /var lane_spacing := 76\.0 if enemy_sources\.size\(\) <= 3 else 38\.0/);
  assert.match(simulator, /if free_for_all and str\(ally\.get\("factionId", ""\)\) != actor_faction_id:/);
  assert.match(native, /Native team targeting stacked both allies onto one equally viable opponent/);
  assert.match(native, /Native free-for-all incorrectly counted a rival faction's engagement as allied target load/);
  assert.match(native, /Native target selection switched away from a still-viable opponent over a minor distance advantage/);
  assert.match(native, /Native target retention prevented reassessment when another opponent became substantially more accessible/);
});
