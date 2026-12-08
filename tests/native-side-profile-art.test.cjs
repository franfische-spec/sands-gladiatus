'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'scripts', 'pixel_template_renderer.gd'), 'utf8');
const fighter = fs.readFileSync(path.join(root, 'scripts', 'pixel_fighter.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8');
const stage = fs.readFileSync(path.join(root, 'scripts', 'arena_stage.gd'), 'utf8');

test('combatants use a side-facing profile rather than a symmetric frontal body', () => {
  assert.match(renderer, /A right-facing fighting profile/);
  assert.match(renderer, /var profile_torso_width := clampi/);
  assert.match(renderer, /var far_leg_x := 9 \+ back_x/);
  assert.match(renderer, /var near_leg_x := 15 \+ front_x/);
  assert.match(renderer, /func _draw_profile_head/);
  assert.match(renderer, /One opponent-facing eye, a projecting nose and a jawline/);
  assert.match(native, /Native fighter body still reads as a front-facing symmetric sprite/);
});

test('profile proportions, helmet and shield no longer reuse broad frontal silhouettes', () => {
  assert.match(renderer, /var profile_torso_width := clampi\(torso_width - 2, 6, 9\)/);
  assert.match(renderer, /var head_x := 14 \+ body_x/);
  assert.match(renderer, /var profile_leg_width := clampi\(leg_width - 1, 3, 5\)/);
  assert.match(renderer, /var near_leg_x := 15 \+ front_x/);
  assert.match(renderer, /var near_arm_left := weapon_hand_x - profile_arm_width \+ 1/);
  assert.match(renderer, /func _draw_profile_armor_finish/);
  assert.match(renderer, /func _draw_profile_shield/);
  assert.match(renderer, /profile_arm_width, arm_lean/);
  assert.match(renderer, /"scutum":/);
  assert.match(renderer, /"parmula":/);
  assert.match(renderer, /"hoplon", "round"/);
  assert.match(renderer, /var x := 7 \+ int\(frame\.get\("body", 0\)\)/);
  assert.match(renderer, /vertical, slightly curved profile rather than a/);
});

test('neutral guard crouches by school and its weapon is carried forward from a connected grip', () => {
  assert.match(renderer, /guardLean/);
  assert.match(renderer, /guardBodyY/);
  assert.match(renderer, /guardRearKnee/);
  assert.match(renderer, /guardLeadKnee/);
  assert.match(renderer, /"guard": \[hx, hy, hx \+ 8, hy - 4\]/);
  assert.match(renderer, /var weapon_hand_x := 23 \+ body_x \+ arm_lean \+ weapon_arm_x/);
  assert.match(renderer, /var weapon_draw_frame := frame\.duplicate\(true\)[\s\S]*?weapon_draw_frame\["bodyY"\] = body_y[\s\S]*?weapon_draw_frame\["torsoLean"\] = torso_lean[\s\S]*?_draw_weapon\(data, weapon, palette, weapon_draw_frame/);
  assert.match(renderer, /func _draw_weapon_grip/);
  assert.match(renderer, /hand wraps around the haft/);
});

test('near and far limbs remain separate and the forward arm reaches the weapon hand', () => {
  assert.match(renderer, /far_arm_rows/);
  assert.match(renderer, /near_arm_rows/);
  assert.match(renderer, /var far_palette := _profile_shadow_palette\(palette\)/);
  assert.match(renderer, /17 \+ body_x \+ arm_lean \+ weapon_arm_x, arm_top_y \+ weapon_arm_y \+ body_y/);
  assert.match(renderer, /var hx := 23 \+ int\(frame\.get\("body", 0\)\)/);
  assert.match(fighter, /sprite\.flip_h = facing_left/);
  assert.match(fighter, /sprite\.texture_filter = CanvasItem\.TEXTURE_FILTER_NEAREST/);
});

test('5v5 retains a smaller integer scale than 1v1 and 3v3', () => {
  assert.match(stage, /_team_display_scale = 4\.0 if maxi\(players\.size\(\), enemies\.size\(\)\) <= 3 else 3\.0/);
  assert.match(native, /Native 5v5 arena did not reduce to the 3x integer scale for team readability/);
  assert.match(native, /Native 3v3 arena did not apply the 4x hero scale for desktop readability/);
});
