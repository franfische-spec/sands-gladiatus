'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const arena = fs.readFileSync(path.join(root, 'scripts/arena_stage.gd'), 'utf8');
const nativeTests = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8');

test('native contact FX distinguish clean parries, damaging hits, stagger and knockdowns', () => {
  assert.match(arena, /"parry":[\s\S]*?gravity = 58\.0[\s\S]*?life_base = 0\.16/);
  assert.match(arena, /"stagger":[\s\S]*?gravity = 12\.0[\s\S]*?life_base = 0\.34/);
  assert.match(arena, /"fall":[\s\S]*?gravity = 36\.0[\s\S]*?life_base = 0\.30/);
  assert.match(arena, /colors = \[Color\("#f3a16b"\)/);
  assert.match(arena, /func _team_actor_impact_position\(actor_id: String, kind: String = "hit", source_id: String = "", ranged: bool = false\)/);
  assert.match(arena, /if kind == "parry" and _team_sprites.has\(source_id\):[\s\S]*?return \(source_contact \+ target_weapon_contact\) \* 0\.5/);
  assert.match(arena, /if kind == "hit" and not ranged and _team_sprites.has\(source_id\):[\s\S]*?return \(_fighter_weapon_contact\(attacker\) \+ target_contact\) \* 0\.5/);
  assert.match(arena, /if kind == "stagger":[\s\S]*?contact_offset = Vector2\(16\.0, 27\.0\)[\s\S]*?elif kind == "fall":[\s\S]*?contact_offset = Vector2\(16\.0, 39\.0\)/);
  assert.match(arena, /"parry":[\s\S]*?draw_line/);
  assert.match(arena, /"stagger":[\s\S]*?pixel_size \+ 1\.0, 1\.0/);
  assert.match(arena, /"fall":[\s\S]*?var spread := 14\.0/);
  assert.match(arena, /"heading": impact_heading/);
  assert.match(arena, /var impact_heading: Vector2 = effect\.get\("heading", Vector2\.ZERO\)/);
  assert.match(arena, /var slash_length := 4\.0 \+ impact_scale \* 2\.0/);
  assert.match(arena, /draw_line\(slash_start, slash_end, Color\("#8f4938", tint\.a\), 2\.0, false\)/);
  assert.match(arena, /draw_line\(\(slash_start - slash_normal\)\.round\(\), \(slash_end - slash_normal\)\.round\(\), Color\("#fff0c4", tint\.a\), 1\.0, false\)/);
  assert.match(arena, /else:[\s\S]*?draw_line\(Vector2\(roundf\(origin\.x - 3\.0\)/);
});

test('native arena tests verify effect profiles and reduced-motion behavior', () => {
  assert.match(nativeTests, /expected_effect_counts := \{"hit": 14, "parry": 7, "stagger": 11, "fall": 17\}/);
  assert.match(nativeTests, /effect_gravity\.get\("stagger", 100\.0\) >= effect_gravity\.get\("hit"/);
  assert.match(nativeTests, /effect_stage\.set_reduced_motion\(true\)/);
  assert.match(nativeTests, /Team parry sparks did not appear between the two weapon contacts/);
});
