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
  assert.match(renderer, /var leg_layout := _profile_leg_layout/);
  assert.match(renderer, /waist_left - safe_width \+ 2 \+ rear_hip_sway/);
  assert.match(renderer, /waist_left \+ 2 \+ lead_hip_sway/);
  assert.match(renderer, /var profile_torso_width := clampi/);
  assert.match(renderer, /func _draw_profile_head/);
  assert.match(renderer, /One recessed eye slit follows the opponent-facing plane/);
  assert.match(native, /Native fighter body still reads as a front-facing symmetric sprite/);
});

test('profile proportions, helmet and shield no longer reuse broad frontal silhouettes', () => {
  assert.match(renderer, /var profile_torso_width := clampi\(torso_width - 2, 5, 11\)/);
  assert.match(renderer, /var head_x := 14 \+ body_x/);
  assert.match(renderer, /var profile_leg_width := clampi\(leg_width, 3, 7\)/);
  assert.match(renderer, /var near_leg_x := int\(leg_layout\.get\("nearX", 0\)\)/);
  assert.ok(renderer.includes("var shoulder_x := torso_left + profile_torso_width - 1"));
  assert.ok(renderer.includes("var profile_shoulder_width := _profile_shoulder_width(physique)"));
  assert.match(renderer, /func _draw_profile_pelvis/);
  assert.match(renderer, /func _draw_profile_leg_planes/);
  assert.match(renderer, /var shoulder_y := arm_top_y \+ body_y \+ 1/);
  assert.match(renderer, /func _draw_articulated_arm_segment/);
  assert.match(renderer, /func _arm_segment_width\(profile_arm_width: int\)/);
  assert.match(renderer, /func _weapon_elbow_bias\(style: String\)/);
  assert.match(renderer, /var arm_segment_width := _arm_segment_width\(profile_arm_width\)/);
  assert.match(renderer, /_weapon_elbow_bias\(arm_weapon_style\)/);
  assert.match(renderer, /cross_width := clampi\(target_width, 3, 5\)/);
  assert.match(renderer, /frame\.get\("weaponElbowX", 0\)/);
  assert.match(renderer, /frame\.get\("weaponElbowY", 0\)/);
  assert.ok(renderer.includes("_draw_articulated_arm_segment(data, shoulder, elbow, palette, arm_segment_width)"));
  assert.ok(renderer.includes("_draw_articulated_arm_segment(data, elbow, wrist, palette, arm_segment_width)"));
  assert.match(renderer, /shoulder_x - 2, shoulder_y - 2/);
  assert.doesNotMatch(renderer, /var near_arm_rows/);
  assert.match(renderer, /func _draw_profile_armor_finish/);
  assert.match(renderer, /func _draw_profile_shield/);
  assert.match(renderer, /func _shield_origin/);
  assert.match(renderer, /func _shield_grip_point/);
  assert.match(renderer, /func _draw_shield_support_hand/);
  assert.match(renderer, /supportElbowX/);
  assert.match(renderer, /supportElbowY/);
  assert.ok(renderer.includes("_draw_articulated_arm_segment(data, support_shoulder, shield_support_elbow, far_palette, support_arm_width)"));
  assert.match(renderer, /_draw_shield\(data, palette, shield_style, frame, shield_art, support_arm_x, support_arm_y\)/);
  assert.match(renderer, /if has_shield_support_arm:[\s\S]*?_draw_articulated_arm_segment\(data, shield_support_elbow, shield_support_grip, far_palette, support_arm_width\)/);
  assert.match(renderer, /profile_arm_width, arm_lean/);
  assert.match(renderer, /"scutum":/);
  assert.match(renderer, /"parmula":/);
  assert.match(renderer, /"hoplon", "round"/);
  assert.match(renderer, /var x := 7 \+ int\(frame\.get\("body", 0\)\)/);
  assert.match(renderer, /Side-on shield edges are school-specific/);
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
  assert.match(renderer, /func _draw_articulated_arm_segment/);
  assert.match(renderer, /var far_palette := _profile_shadow_palette\(palette\)/);
  assert.ok(renderer.includes("var shoulder_x := torso_left + profile_torso_width - 1"));
  assert.ok(renderer.includes("var profile_shoulder_width := _profile_shoulder_width(physique)"));
  assert.match(renderer, /func _draw_profile_pelvis/);
  assert.match(renderer, /func _draw_profile_leg_planes/);
  assert.match(renderer, /var hx := 23 \+ int\(frame\.get\("body", 0\)\)/);
  assert.match(fighter, /sprite\.flip_h = facing_left/);
  assert.match(fighter, /sprite\.texture_filter = CanvasItem\.TEXTURE_FILTER_NEAREST/);
  const frames = require('../data/sprites.json').templates.frames;
  const elbowOffsets = frames.map(frame => [frame.weaponElbowX, frame.weaponElbowY]);
  assert.equal(elbowOffsets.length, 24);
  assert.ok(elbowOffsets.every(([x, y]) => Number.isInteger(x) && Number.isInteger(y)));
  assert.ok(new Set(elbowOffsets.map(([x, y]) => x + ',' + y)).size >= 8,
    'too many combat poses share the same elbow bend');
  assert.match(native, /fixed shoulder and wrist did not produce a visibly articulated elbow bend/);
});

test('5v5 retains a smaller integer scale than 1v1 and 3v3', () => {
  assert.match(stage, /_team_display_scale = 5\.0 if maxi\(players\.size\(\), enemies\.size\(\)\) <= 3 else 3\.0/);
  assert.match(native, /Native 5v5 arena did not reduce to the 3x integer scale for team readability/);
  assert.match(native, /Native 3v3 arena did not apply the 5x hero scale for desktop readability/);
});

test('shield-side support arm keeps its shield grip anchored while the elbow articulates', () => {
  const frames = require('../data/sprites.json').templates.frames;
  const offsets = frames.map(frame => [frame.supportElbowX, frame.supportElbowY]);
  assert.equal(offsets.length, 24);
  assert.ok(offsets.every(([x, y]) => Number.isInteger(x) && Number.isInteger(y)));
  assert.ok(new Set(offsets.map(([x, y]) => x + ',' + y)).size >= 8,
    'too many shield-side combat poses share the same elbow bend');
  assert.match(renderer, /shield_support_grip = _shield_grip_point/);
  assert.match(renderer, /_draw_shield_support_hand\(data, far_palette, shield_support_grip\)/);
  assert.match(renderer, /_shield_origin\(frame, support_arm_x, support_arm_y\)/);
});

test('every school has a distinct pixel-scale weapon forearm guard family', () => {
  const sprites = require('../data/sprites.json');
  const kits = sprites.kits;
  const styles = Object.values(kits).map(kit => kit.armGuard);
  assert.equal(Object.keys(kits).length, 16);
  assert.ok(styles.every(style => typeof style === 'string' && style.length > 0));
  assert.equal(new Set(styles).size, 16, 'each fighting school should own a recognisable forearm guard treatment');
  assert.match(renderer, /func _draw_profile_weapon_arm_guard/);
  assert.match(renderer, /func _draw_profile_arm_guard_band/);
  assert.match(renderer, /if not severed_weapon_arm and arm_guard_side in \["weapon", "both"\] and fit_bottom >= fit_top:[\s\S]*?_draw_profile_weapon_arm_guard\(data, palette, arm_guard_style, mapped_elbow, mapped_wrist, arm_segment_width\)/);
  assert.match(renderer, /var band_progress := 0\.68/);
  assert.match(renderer, /"cestus-wrap":[\s\S]*?band_offsets = \[-0\.8, 0\.8\][\s\S]*?band_progress = 0\.25/);
  assert.match(renderer, /"heavy-manica":[\s\S]*?band_offsets = \[-1\.0, 0\.0, 1\.0\][\s\S]*?band_progress = 0\.25/);
  assert.match(renderer, /band_anchor := Vector2\(elbow\)\.lerp\(Vector2\(wrist\), band_progress\)/);
});

test('retiarius places its manica on the support arm and adds a galerus at that shoulder', () => {
  const kit = require('../data/sprites.json').kits.retiarius;
  assert.equal(kit.armGuardSide, 'support');
  assert.equal(kit.shoulderGuard, 'galerus');
  assert.match(renderer, /func _draw_retiarius_galerus/);
  assert.match(renderer, /func _draw_trident_support_hand/);
  assert.match(renderer, /func _trident_support_grip_point/);
  assert.match(renderer, /has_two_handed_trident_arm/);
  assert.match(renderer, /_draw_profile_weapon_arm_guard\(data, far_palette, arm_guard_style, trident_support_elbow, trident_support_grip, support_arm_width\)/);
  assert.match(renderer, /arm_guard_side in \["weapon", "both"\]/);
});
