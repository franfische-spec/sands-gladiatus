'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const normalize = value => value.replace(/\r\n/g, '\n');
const renderer = normalize(fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8'));
const native = normalize(fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8'));
const data = require('../data/sprites.json');

test('the 24 native poses carry whole-pixel torso, knee and foot movement', () => {
  const frames = data.templates.frames;
  assert.equal(frames.length, 24);
  for (const key of ['bodyY','torsoLean','backKnee','frontKnee','backFootY','frontFootY']) {
    assert.ok(frames.some(frame => Number(frame[key]) !== 0), 'no authored motion for '+key);
  }
  assert.ok(frames.some(frame => Number(frame.bodyY) !== 0 && Math.abs(Number(frame.torsoLean)) >= 2));
  assert.match(renderer, /frame\.get\("backKnee", 0\)/);
  assert.match(renderer, /frame\.get\("frontKnee", 0\)/);
  assert.match(renderer, /frame\.get\("backFootY", 0\)/);
  assert.match(renderer, /frame\.get\("frontFootY", 0\)/);
});

test('shoulder anatomy and head proportions remain readable at native scale', () => {
  assert.match(renderer, /var face_rows := \[/);
  assert.match(renderer, /func _draw_profile_shoulder_mass/);
  assert.match(renderer, /func _profile_shoulder_width/);
  assert.match(native, /Shoulder mass did not produce a wider upper-body contour/);
});

test('the production sprite uses a side profile, connected pelvis and articulated limbs', () => {
  assert.match(renderer, /A right-facing fighting profile/);
  assert.match(renderer, /var leg_layout := _profile_leg_layout/);
  assert.match(renderer, /waist_left - safe_width \+ 1 \+ rear_hip_sway/);
  assert.match(renderer, /waist_left \+ 2 \+ lead_hip_sway/);
  assert.match(renderer, /far_foot_follow/);
  assert.match(renderer, /near_foot_follow/);
  assert.match(renderer, /func _draw_profile_pelvis/);
  assert.match(renderer, /_draw_profile_pelvis\(data/);
  assert.match(renderer, /func _draw_profile_leg_planes/);
  assert.match(renderer, /var far_arm_rows :=/);
  assert.match(renderer, /func _draw_articulated_arm_segment/);
  assert.match(native, /Native fighter body still reads as a front-facing symmetric sprite/);
});

test('the authored combat poses bend knees and lift each foot independently', () => {
  assert.ok(data.templates.frames.some(frame => Number(frame.backKnee)>0));
  assert.ok(data.templates.frames.some(frame => Number(frame.frontKnee)>0));
  assert.ok(data.templates.frames.some(frame => Number(frame.backFootY)<0));
  assert.ok(data.templates.frames.some(frame => Number(frame.frontFootY)<0));
  assert.match(renderer, /var row_knee := int\(round\(/);
  assert.match(renderer, /var row_foot_lift := int\(round\(/);
  assert.match(renderer, /_draw_profile_leg_planes\(data, far_palette/);
  assert.match(renderer, /_draw_profile_leg_planes\(data, palette/);
  assert.match(native, /Rear and lead knee bends did not visibly alter the lower-leg and foot pixel composition/);
  assert.match(native, /Rear foot lift incorrectly moved the lead foot/);
});

test('school guard profiles retain distinct stance spacing and knee preload', () => {
  const profiles = Object.values(data.kits).map(kit => kit.stanceProfile);
  assert.ok(profiles.every(profile => ['square','pressing','bladed','wide','mobile','hunter','compact','ranged'].includes(profile)));
  assert.ok(new Set(profiles).size >= 6);
  assert.match(renderer, /func _stance_profile\(fighter: Dictionary, kit: Dictionary\)/);
  assert.match(renderer, /"wide":[\s\S]*?"rearX": -2, "leadX": 2/);
  assert.match(renderer, /"bladed":[\s\S]*?"rearY": 1, "leadY": -1/);
  assert.match(renderer, /back_x \+= int\(stance\.get\("rearX", 0\)\)/);
  assert.match(native, /Wide and compact stance profiles did not visibly alter the planted lower-body silhouette/);
});

test('weapon and shield support arms remain articulated independently', () => {
  for (const key of ['weaponArmX','weaponArmY','supportArmX','supportArmY']) {
    assert.ok(data.templates.frames.some(frame => Number(frame[key]) !== 0), 'no independent offset for '+key);
  }
  assert.match(renderer, /support_arm_x := int\(frame\.get\("supportArmX", 0\)\)/);
  assert.match(renderer, /weapon_arm_x := int\(frame\.get\("weaponArmX", 0\)\)/);
  assert.match(renderer, /_draw_shield\(data, palette, shield_style, frame, shield_art/);
  assert.match(renderer, /_draw_articulated_arm_segment\(data, shield_support_elbow, shield_support_grip/);
  assert.match(native, /Weapon-arm pose offsets did not move the arm and grip together/);
  assert.match(native, /Support-arm pose offsets did not move the shield and arm together/);
});

test('Godot native image comparisons enforce torso, pelvis and lower-body articulation', () => {
  assert.match(native, /Whole-body lean and crouch descriptors did not visibly alter the torso pixel composition/);
  assert.match(native, /Shoulder mass did not produce a wider upper-body contour/);
  assert.match(native, /Pelvis wedge did not bridge the waist to the separated thighs/);
});
