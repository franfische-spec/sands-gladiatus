'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const simulator = fs.readFileSync(path.join(root, 'scripts', 'combat_simulator.gd'), 'utf8');
const arenaStage = fs.readFileSync(path.join(root, 'scripts', 'arena_stage.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8');
const pixelFighter = fs.readFileSync(path.join(root, 'scripts', 'pixel_fighter.gd'), 'utf8');

test('team movement uses deterministic local separation without losing target progress', () => {
  assert.match(simulator, /var separation := _separation_force\(actor, direction\)/);
  assert.match(simulator, /func _separation_force\(actor: Dictionary, heading: Vector2\) -> Vector2:/);
  assert.match(simulator, /var friendly_minimum_gap := 46\.0/);
  assert.match(simulator, /var own_side_actors: Array = battle\.get\("players", \[\]\) if int\(actor\.get\("side", 0\)\) == 0 else battle\.get\("enemies", \[\]\)/);
  assert.match(simulator, /if own_side_actors\.size\(\) >= 5:[\s\S]*?friendly_minimum_gap = 64\.0/);
  assert.match(simulator, /var minimum_gap := friendly_minimum_gap if friendly else 26\.0/);
  assert.match(simulator, /var lane_spacing := 76\.0 if player_sources\.size\(\) <= 3 else 40\.0 if player_sources\.size\(\) >= 5 else 38\.0/);
  assert.match(simulator, /var horizontal_lane_spacing := 110\.0 if player_sources\.size\(\) == 3 else 64\.0 if player_sources\.size\(\) >= 5 else 48\.0 if player_sources\.size\(\) == 4/);
  assert.match(native, /Native 3v5 smaller side incorrectly inherited the 64-unit allied separation radius/);
  assert.match(native, /Native 3v5 larger side did not receive its 64-unit allied separation radius/);
  assert.match(native, /Native 2v2 spacing expanded beyond its legacy 46-unit allied gap/);
  assert.match(native, /Native 5v5 movement did not begin lateral separation at the enlarged 64-unit allied gap/);
  assert.match(native, /Native 5v5 deployment still starts with overlapping adjacent formation lanes/);
  assert.match(simulator, /force\.limit_length\(0\.85\)/);
  assert.match(simulator, /func _apply_close_range_spacing\(actor: Dictionary, target: Dictionary, speed: float, dt: float, maximum_reach: float\) -> void:/);
  assert.match(simulator, /_apply_close_range_spacing\(actor, target, movement_speed, dt, desired_max\)/);
  assert.match(simulator, /var radius := minf\(radial_offset\.length\(\), maximum_reach \+ 6\.0\)/);
  assert.match(simulator, /var orbit_angle := clampf\(absf\(lateral_pressure\) \* speed \* dt \* 0\.55 \/ maxf\(radius, 1\.0\), 0\.0, 0\.04\)/);
  assert.match(simulator, /radial_offset\.normalized\(\)\.rotated\(orbit_sign \* orbit_angle\) \* radius/);
  assert.match(native, /Native melee shoulder footwork did not preserve the exact attack radius while orbiting/);
  assert.match(native, /Native melee engagement failed to create lateral shoulder space/);
  assert.match(native, /Native melee spacing pushed the fighter outside its assigned weapon reach/);
  assert.match(simulator, /away\.dot\(heading\) < -0\.6/);
  assert.match(simulator, /var lateral := Vector2\(-heading\.y, heading\.x\)/);
  assert.match(native, /Native team movement did not separate a gladiator from an overlapping ally/);
  assert.match(native, /Native team separation prevented a gladiator from advancing/);
  assert.match(native, /Native team movement did not steer an overlapping fighter into a different lane/);
  assert.match(native, /Native team separation overrode the requested retreat direction/);
  assert.match(native, /Free-for-all movement treated a rival faction as a same-side spacing partner/);
  assert.match(native, /Free-for-all movement failed to separate members of the same faction/);
});

test('team fighters preserve sharp pixels with uniform integer scaling and lane depth sorting', () => {
  assert.match(arenaStage, /_team_display_scale = 4\.0 if maxi\(players\.size\(\), enemies\.size\(\)\) <= 3 else 3\.0/);
  assert.match(arenaStage, /var actor_scale := _team_display_scale/);
  assert.match(arenaStage, /var backdrop_height := h \* 0\.64/);
  assert.match(arenaStage, /var top_y := h \* 0\.52/);
  assert.match(arenaStage, /fighter\.scale = Vector2\(actor_scale, actor_scale\)/);
  assert.match(arenaStage, /roundf\(screen_x - 16\.0 \* actor_scale\)/);
  assert.match(arenaStage, /roundf\(screen_floor - 40\.0 \* actor_scale\)/);
  assert.doesNotMatch(arenaStage, /depth_ratio|lerpf\(0\.92, 1\.08/);
  assert.match(pixelFighter, /sprite\.texture_filter = CanvasItem\.TEXTURE_FILTER_NEAREST/);
  assert.match(native, /4x hero scale for desktop readability/);
  assert.match(native, /foot contact away from its assigned sand-floor lane/);
  assert.match(native, /depth sorting did not place the foreground fighter above the background lane/);
});
