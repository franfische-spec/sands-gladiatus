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
  assert.match(simulator, /var horizontal_lane_spacing := 110\.0 if player_sources\.size\(\) == 3 else 64\.0 if player_sources\.size\(\) >= 5 else 48\.0 if player_sources\.size\(\) == 4 else 64\.0 if player_sources\.size\(\) == 2 else 0\.0/);
  assert.match(simulator, /actor\["teamLane"\] = index/);
  assert.match(simulator, /score \+= float\(abs\(actor_lane - candidate_lane\)\) \* 140\.0/);
  assert.match(simulator, /var horizontal_lane_spacing := 110\.0 if enemy_sources\.size\(\) == 3 else 64\.0 if enemy_sources\.size\(\) >= 5 else 48\.0 if enemy_sources\.size\(\) == 4 else 64\.0 if enemy_sources\.size\(\) == 2 else 0\.0/);
  assert.match(simulator, /var lane_spacing := 76\.0 if player_sources\.size\(\) <= 3 else 40\.0 if player_sources\.size\(\) >= 5 else 38\.0/);
  assert.match(simulator, /var lane_spacing := 76\.0 if enemy_sources\.size\(\) <= 3 else 40\.0 if enemy_sources\.size\(\) >= 5 else 38\.0/);
  assert.match(simulator, /if free_for_all and str\(ally\.get\("factionId", ""\)\) != actor_faction_id:/);
  assert.ok(simulator.includes("score -= _rescue_priority(actor, candidate)"));
  assert.ok(simulator.includes("func _rescue_priority(actor: Dictionary, candidate: Dictionary) -> float:"));
  assert.ok(simulator.includes("var urgency := clampf((0.70 - health_ratio) / 0.70, 0.0, 1.0)"));
  assert.match(simulator, /return urgency \\* \\(190\\.0 \\+ bond_support \\* 1\\.2\\)/);
  assert.ok(simulator.includes('score -= 24.0'));
  assert.match(native, /Native rescue targeting did not prioritize an opponent threatening a wounded ally/);
  assert.match(native, /Native rescue targeting incorrectly rewarded an opponent already fighting the acting gladiator/);
  assert.match(native, /Native team targeting stacked both allies onto one equally viable opponent/);
  assert.match(native, /Native free-for-all incorrectly counted a rival faction's engagement as allied target load/);
  assert.match(native, /Native target selection switched away from a still-viable opponent over a minor distance advantage/);
  assert.match(native, /Native target retention prevented reassessment when another opponent became substantially more accessible/);
});
