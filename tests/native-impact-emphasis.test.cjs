'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const fighter = fs.readFileSync(path.join(root, 'scripts', 'pixel_fighter.gd'), 'utf8');
const arena = fs.readFileSync(path.join(root, 'scripts', 'arena_stage.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8');

test('combat events apply directional emphasis to the actual solo or team fighter', () => {
  assert.match(arena, /func _event_actor_sprite\(battle: Dictionary, actor_id: String, team_mode: bool\)/);
  assert.match(arena, /target_sprite\.set_impact_emphasis\(kind\)/);
  assert.match(arena, /source_sprite\.set_impact_emphasis\("parry"\)/);
  assert.match(arena, /target_sprite\.set_impact_emphasis\("stagger"\)/);
  assert.match(arena, /func _solo_actor_impact_position\(fighter: PixelFighter, kind: String\)/);
  assert.match(arena, /_spawn_impact_at\(kind, solo_position/);
  assert.match(arena, /solo_position = \(defender_contact \+ attacker_contact\) \* 0\.5/);
});

test('hit, stagger and parry reactions scale the existing whole-pixel recoil', () => {
  assert.match(fighter, /func set_impact_emphasis\(kind: String\) -> void:/);
  assert.match(fighter, /"hit":\s*\n\s*impact_emphasis = 1\.18/);
  assert.match(fighter, /"stagger":\s*\n\s*impact_emphasis = 1\.32/);
  assert.match(fighter, /"parry":\s*\n\s*impact_emphasis = 1\.12/);
  assert.match(fighter, /return target \* impact_emphasis/);
  assert.match(native, /Native hit emphasis did not increase the recoil displacement/);
  assert.match(native, /Native stagger emphasis did not exceed ordinary hit recoil/);
});
