'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8').replace(/\r\n/g, '\n');
const native = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8');
const fighter = fs.readFileSync(path.join(root, 'scripts/pixel_fighter.gd'), 'utf8');

test('the native renderer defines four different recruit physiques before school offsets', () => {
  for (const physique of ['lean','athletic','stocky','heavy']) {
    assert.ok(renderer.includes('"'+physique+'"'), 'missing physique '+physique);
  }
  assert.match(renderer, /"torsoWidth": 9, "waistWidth": 7, "armWidth": 4, "shoulderSpan": 15, "legWidth": 4/);
  assert.match(renderer, /"torsoWidth": 10, "waistWidth": 8, "armWidth": 4, "shoulderSpan": 16, "legWidth": 4/);
  assert.match(renderer, /"torsoWidth": 11, "waistWidth": 9, "armWidth": 5, "shoulderSpan": 17, "legWidth": 5/);
  assert.match(renderer, /"torsoWidth": 12, "waistWidth": 10, "armWidth": 5, "shoulderSpan": 18, "legWidth": 5/);
  assert.match(renderer, /var profile_shoulder_width := _profile_shoulder_width\(physique\)/);
  assert.match(renderer, /var profile_leg_width := clampi\(leg_width, 4, 6\)/);
  assert.match(renderer, /var torso_top_y: int = 24 - torso_height/);
  assert.match(renderer, /func _profile_shoulder_width/);
});

test('vertical resampling preserves contour ends while knees receive separate anatomical planes', () => {
  assert.ok(renderer.includes('var source_row_index: int = mini(rows.size() - 1, int(round(float(draw_row * source_last_row) / float(output_last_row))))'));
  assert.match(renderer, /target_height: int = 0/);
  assert.match(renderer, /start_y \+ draw_row \+ row_foot_lift/);
  assert.match(renderer, /func _draw_profile_leg_planes/);
  assert.match(renderer, /_pixel_line\(image, knee_x - 1, knee_y, knee_x \+ 1, knee_y, joint_mid\)/);
  assert.match(renderer, /var knee_y := leg_y \+ clampi\(/);
});

test('Godot native image assertions compare all four physiques and added anatomy', () => {
  assert.match(native, /var physique_images: Array\[Image\] = \[lean_image, athletic_image, stocky_image, heavy_image\]/);
  assert.match(native, /Physique profiles %s and %s are not visibly distinct at native pixel scale/);
  assert.match(native, /Lean fighters do not have a longer leg proportion than heavy fighters/);
  assert.match(native, /Heavy fighters do not have a deeper torso proportion than stocky fighters/);
  assert.match(native, /Shoulder mass did not produce a wider upper-body contour/);
  assert.match(native, /Pelvis wedge did not bridge the waist to the separated thighs/);
  assert.match(native, /collapse to the same visible body silhouette/);
});

test('animation base rate remains driven by physique mass, with a school fallback', () => {
  assert.match(fighter, /frames_per_second = _base_animation_rate\(\)/);
  assert.match(fighter, /func _base_animation_rate\(\)/);
  assert.match(fighter, /"lean", "lithe", "slight":[\s\S]*?return 26\.5/);
  assert.match(fighter, /"athletic":[\s\S]*?return 25\.0/);
  assert.match(fighter, /"stocky", "compact":[\s\S]*?return 23\.5/);
  assert.match(fighter, /"heavy", "powerful", "muscular":[\s\S]*?return 22\.5/);
  assert.match(fighter, /kit\.get\("build", "athletic"\)/);
});

test('bare-chested schools render the pelvis bridge in the production body branch', () => {
  const bareBranch = renderer.match(/if bare_torso:\s+var bare_profile_rows := \[[\s\S]*?\n\telse:\n/);
  assert.ok(bareBranch, 'the bare-torso production branch could not be isolated');
  assert.match(
    bareBranch[0],
    /_draw_bare_torso_finish\([\s\S]*?_draw_profile_pelvis\(data, palette, waist_left - 1, 22 \+ body_y, profile_waist_width \+ 2, armor, true\)/
  );
});
