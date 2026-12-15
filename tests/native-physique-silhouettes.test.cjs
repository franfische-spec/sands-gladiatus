'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const normalizeSourceText = value => value.replace(/\r\n/g, '\n');

const root = path.join(__dirname, '..');
const renderer = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8'));
const database = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/game_database.gd'), 'utf8'));
const nativeTests = normalizeSourceText(fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8'));

test('native renderer has distinct pixel-art body profiles, not only palette changes', () => {
  for (const token of [
    '"lean", "lithe", "slight"',
    '"heavy", "powerful", "muscular"',
    '"stocky", "compact"',
    '"torsoWidth"',
    '"waistWidth"',
    '"armWidth"',
    '"shoulderSpan"',
    '"legWidth"'
  ]) assert.ok(renderer.includes(token), 'missing physique profile detail ' + token);
  for (const token of [
    'func _stamp_scaled_rows',
    'layers.get("tunic"',
    'var far_arm_rows :=',
    'func _draw_articulated_arm_segment',
    'func _profile_shoulder_width',
    'func _draw_profile_shoulder_mass',
    'func _draw_profile_pelvis',
    'func _draw_profile_leg_planes',
    'layers.get("leg"',
    'layers.get("belt"',
    'armor_art[armor]'
  ]) assert.ok(renderer.includes(token), 'missing width-shaped pixel layer ' + token);
});

test('recruits receive repeatable individual physiques while retaining their school silhouette bias', () => {
  assert.match(database, /var visual_seed: int = absi\(fighter_id\.hash\(\)\)/);
  assert.match(database, /var school_kit: Dictionary = sprite_kits\.get\(valid_class_id, \{\}\)/);
  assert.match(database, /var physique: String = str\(school_kit\.get\("build", "athletic"\)\)/);
  assert.match(database, /if physique_roll < 12:[\s\S]*?physique = "athletic"[\s\S]*?elif physique_roll < 20:[\s\S]*?physique = "stocky"/);
  assert.match(database, /"physique": physique/);
});

test('native integration verifies rendered body mass and deterministic recruit variation', () => {
  assert.match(nativeTests, /sampled_physiques\.size\(\) < 2/);
  assert.match(nativeTests, /physique_id != str\(repeat_fighter\.get\("physique"/);
  assert.match(nativeTests, /heavy_body_pixels <= lean_body_pixels/);
  assert.match(nativeTests, /_count_opaque_pixels\(heavy_image, 14, 26\)/);
  assert.match(nativeTests, /all-physiques-%s-%s/);
  assert.match(nativeTests, /collapse to the same visible body silhouette/);
  assert.match(nativeTests, /Shoulder mass did not produce a wider upper-body contour/);
  assert.match(nativeTests, /Pelvis wedge did not bridge the waist to the separated thighs/);
});
