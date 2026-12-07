'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const fighter = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'pixel_fighter.gd'), 'utf8');
const native = fs.readFileSync(path.join(__dirname, '..', 'tests', 'godot_native_test.gd'), 'utf8');

test('footfall dust is emitted only on authored contact frames and follows facing', () => {
  assert.match(fighter, /func _footfall_dust_profile\(\) -> Dictionary/);
  assert.match(fighter, /animation_phase not in \["approach", "retreat"\] or frame_cursor not in \[2, 6\]/);
  assert.match(fighter, /"anchor": Vector2\\(foot_x, foot_y\\)/);
  assert.match(fighter, /var gait_key := "locomotionFrames" if animation_phase == "approach" else "retreatFrames"/);
  assert.match(fighter, /var physique: Dictionary = renderer\\._physique_profile\\(fighter_data, kit\\)/);
  assert.match(fighter, /var stance: Dictionary = renderer\\._stance_profile\\(fighter_data, kit\\)/);
  assert.match(fighter, /back_contact_y >= front_contact_y/);
  assert.match(fighter, /foot_y \\+= float\\(back_contact_y\\)/);
  assert.match(fighter, /foot_y \\+= float\\(front_contact_y\\)/);
  assert.match(fighter, /trail_direction \*= -1\.0/);
  assert.match(fighter, /_footfall_dust_profile\(\)/);
  assert.match(native, /Forward footfalls did not emit dust trailing behind the planted foot/);
  assert.match(native, /Retreat footfalls did not throw sand in the reverse travel direction/);
});

test('footfall dust remains discrete native-resolution pixel marks', () => {
  assert.match(fighter, /draw_rect\(Rect2\(\(dust_anchor \+ Vector2\(dust_direction, 0\.0\)\)\.round\(\), Vector2\(1\.0, 1\.0\)\)/);
  assert.match(fighter, /draw_rect\(Rect2\(\(dust_anchor \+ Vector2\(dust_direction \* 4\.0, 1\.0\)\)\.round\(\), Vector2\(2\.0, 1\.0\)\)/);
});
