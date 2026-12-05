'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8');
const nativeTests = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8');
const data = require('../data/sprites.json');
const spriteApi = require('../game-sprites.js');

test('the 24 authored poses include whole-pixel torso lean and vertical body movement', () => {
  const frames = data.templates.frames;
  assert.equal(frames.length, 24);
  assert.ok(frames.some(frame => Number(frame.bodyY) !== 0), 'no bodyY movement in the frame data');
  assert.ok(frames.some(frame => Math.abs(Number(frame.torsoLean)) >= 2), 'no meaningful torso lean in the frame data');
  assert.ok(frames.some(frame => Number(frame.bodyY) !== 0 && Math.abs(Number(frame.torsoLean)) >= 2),
    'no combined lean-and-crouch combat poses');
  assert.equal(spriteApi.templates.frames.length, frames.length);
  assert.deepEqual(
    spriteApi.templates.frames.map(frame => [frame.bodyY || 0, frame.torsoLean || 0]),
    frames.map(frame => [frame.bodyY || 0, frame.torsoLean || 0]),
    'legacy pose metadata should stay aligned with the Godot source data'
  );
});

test('native composition shears torso layers by discrete pixels and moves the connected upper body', () => {
  assert.match(renderer, /var body_y := int\(frame\.get\("bodyY", 0\)\)/);
  assert.match(renderer, /var torso_lean := clampi\(int\(frame\.get\("torsoLean", 0\)\), -3, 3\)/);
  assert.match(renderer, /layers\.get\("tunic", \[\]\)[\s\S]*?torso_width, torso_lean/);
  assert.match(renderer, /armor_art\[armor\][\s\S]*?torso_lean/);
  assert.match(renderer, /layers\.get\("face", \[\]\)[\s\S]*?4 \+ body_y/);
  assert.match(renderer, /var hy := 22 \+ int\(frame\.get\("weaponArmY", frame\.get\("armY", 0\)\)\) \+ int\(frame\.get\("bodyY", 0\)\)/);
  assert.match(renderer, /_draw_helmet\(data, palette, helmet, helmet_art, layers, body_x \+ arm_lean, body_y\)/);
  assert.match(renderer, /var hx := 23 \+ int\(frame\.get\("body", 0\)\) \+ int\(round\(float\(frame\.get\("torsoLean", 0\)\) \* 0\.5\)\)/);
  assert.match(renderer, /var x := 1 \+ int\(frame\.get\("body", 0\)\) \+ int\(frame\.get\("shieldX", 0\)\) \+ int\(round\(float\(frame\.get\("torsoLean", 0\)\) \* 0\.5\)\)/);
  assert.match(renderer, /func _stamp_scaled_rows\([\s\S]*?lean: int = 0\)/);
  assert.match(renderer, /var row_lean := int\(round\(float\(lean\) \* \(0\.5 - row_progress\)\)\)/);
});

test('the 24 authored poses bend the rear and lead knees with whole-pixel lower-leg offsets', () => {
  const frames = data.templates.frames;
  assert.ok(frames.some(frame => Number(frame.backKnee) > 0), 'no rear-leg knee bend authored');
  assert.ok(frames.some(frame => Number(frame.frontKnee) > 0), 'no lead-leg knee bend authored');
  assert.ok(frames.some(frame => Number(frame.backKnee) > 0 && Number(frame.frontKnee) > 0),
    'no two-legged grounded stance authored');
  assert.deepEqual(
    spriteApi.templates.frames.map(frame => [frame.backKnee || 0, frame.frontKnee || 0]),
    frames.map(frame => [frame.backKnee || 0, frame.frontKnee || 0]),
    'legacy pose metadata must retain the knee-bend descriptors'
  );
  const legacySprites = fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8');
  assert.match(legacySprites, /function stampBent\([\s\S]*?Math\.round\(bend\*progress\)/);
  assert.match(legacySprites, /stampBent\(data,PIXEL_LAYERS\.leg[\s\S]*?frontKnee\)/);
  assert.match(renderer, /var back_knee := clampi\(int\(frame\.get\("backKnee", 0\)\), 0, 2\)/);
  assert.match(renderer, /var front_knee := clampi\(int\(frame\.get\("frontKnee", 0\)\), 0, 2\)/);
  assert.match(renderer, /var row_knee := int\(round\(float\(knee_bend\) \* knee_progress\)\)/);
  assert.match(renderer, /_mirrored\(layers\.get\("leg", \[\]\)\)[\s\S]*?front_knee/);
  assert.match(nativeTests, /Rear and lead knee bends did not visibly alter the lower-leg and foot pixel composition/);
});

test('school-specific stance profiles alter planted foot spacing and knee bias', () => {
  const profiles = Object.values(data.kits).map(kit => kit.stanceProfile);
  assert.ok(profiles.every(profile => ['square','pressing','bladed','wide','mobile','hunter','compact','ranged'].includes(profile)));
  assert.ok(new Set(profiles).size >= 6, 'schools share too few distinct guard/footwork profiles');
  for (const [school, kit] of Object.entries(data.kits)) {
    assert.equal(spriteApi.KITS[school]?.stanceProfile, kit.stanceProfile,
      'legacy stance metadata must match native school data for ' + school);
  }
  assert.equal(spriteApi.KITS.hoplomachus.stanceProfile, 'wide');
  assert.equal(spriteApi.KITS.spartan.stanceProfile, 'wide');
  assert.equal(spriteApi.KITS.thraex.stanceProfile, 'bladed');
  assert.equal(spriteApi.KITS.samurai.stanceProfile, 'bladed');
  assert.equal(spriteApi.KITS.retiarius.stanceProfile, 'mobile');
  assert.match(renderer, /func _stance_profile\(fighter: Dictionary, kit: Dictionary\)/);
  assert.match(renderer, /"wide":[\s\S]*?"rearX": -2, "leadX": 2/);
  assert.match(renderer, /"bladed":[\s\S]*?"rearY": 1, "leadY": -1/);
  assert.match(renderer, /back_x \+= int\(stance\.get\("rearX", 0\)\)/);
  assert.match(renderer, /front_knee = clampi\(front_knee \+ int\(stance\.get\("leadKneeBias", 0\)\), 0, 2\)/);
  assert.match(nativeTests, /Wide and compact stance profiles did not visibly alter the planted lower-body silhouette/);
  const legacySprites = fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8');
  assert.match(legacySprites, /const STANCE_PROFILES=Object\.freeze/);
  assert.match(legacySprites, /const stance=STANCE_PROFILES\[kit\.stanceProfile\]\|\|STANCE_PROFILES\.square/);
  assert.match(legacySprites, /const backX=frame\.backX\+stance\.rearX,frontX=frame\.frontX\+stance\.leadX/);
});

test('per-frame foot lifts move the ankle and foot while the other foot remains planted', () => {
  const frames = data.templates.frames;
  assert.ok(frames.some(frame => Number(frame.backFootY) < 0), 'no rear foot lift authored');
  assert.ok(frames.some(frame => Number(frame.frontFootY) < 0), 'no lead foot lift authored');
  assert.deepEqual(
    spriteApi.templates.frames.map(frame => [frame.backFootY || 0, frame.frontFootY || 0]),
    frames.map(frame => [frame.backFootY || 0, frame.frontFootY || 0]),
    'legacy pose metadata must retain foot-lift descriptors'
  );
  assert.match(renderer, /var back_foot_y := clampi\(int\(frame\.get\("backFootY", 0\)\), -2, 0\)/);
  assert.match(renderer, /var front_foot_y := clampi\(int\(frame\.get\("frontFootY", 0\)\), -2, 0\)/);
  assert.match(renderer, /var row_foot_lift := int\(round\(float\(foot_lift\) \* ankle_progress\)\)/);
  assert.match(renderer, /36 \+ back_y \+ back_foot_y/);
  assert.match(renderer, /36 \+ front_y \+ front_foot_y/);
  assert.match(nativeTests, /Rear foot lift did not visibly change the ankle and foot pixels/);
  assert.match(nativeTests, /Rear foot lift incorrectly moved the lead foot/);
  const legacySprites = fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8');
  assert.match(legacySprites, /const backFootY=Number\(frame\.backFootY\)\|\|0,frontFootY=Number\(frame\.frontFootY\)\|\|0/);
  assert.match(legacySprites, /Math\.round\(footLift\*ankleProgress\)/);
});

test('24-frame poses articulate weapon arm and shield arm independently', () => {
  const frames = data.templates.frames;
  for (const key of ['weaponArmX', 'weaponArmY', 'supportArmX', 'supportArmY']) {
    assert.ok(frames.some(frame => Number(frame[key]) !== 0), 'no independent pose movement for ' + key);
  }
  assert.deepEqual(
    spriteApi.templates.frames.map(frame => [frame.weaponArmX || 0, frame.weaponArmY || 0, frame.supportArmX || 0, frame.supportArmY || 0]),
    frames.map(frame => [frame.weaponArmX || 0, frame.weaponArmY || 0, frame.supportArmX || 0, frame.supportArmY || 0]),
    'legacy pose metadata must preserve independent arm offsets'
  );
  assert.match(renderer, /var weapon_arm_x := int\(frame\.get\("weaponArmX", 0\)\)/);
  assert.match(renderer, /var support_arm_y := int\(frame\.get\("supportArmY", arm_y\)\)/);
  assert.match(renderer, /shoulder_left_x \+ body_x \+ support_arm_x, 15 \+ support_arm_y \+ body_y/);
  assert.match(renderer, /shoulder_right_x \+ body_x \+ weapon_arm_x, 15 \+ weapon_arm_y \+ body_y/);
  assert.match(renderer, /_draw_shield\(data, palette, _shield_family\(loadout, kit\), frame, shield_art, support_arm_x, support_arm_y\)/);
  assert.match(renderer, /_set_pixel_safe\(image, x \+ 4, y \+ 5, palette\["g"\]\)/);
  assert.match(renderer, /_set_pixel_safe\(image, x \+ 4, y \+ 6, palette\["b"\]\)/);
  assert.match(renderer, /var hx := 23 \+ int\(frame\.get\("body", 0\)\)[\s\S]*?int\(frame\.get\("weaponArmX", 0\)\)/);
  assert.match(nativeTests, /Weapon-arm pose offsets did not move the arm and grip together/);
  assert.match(nativeTests, /Support-arm pose offsets did not move the shield and arm together/);
  const legacySprites = fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8');
  assert.match(legacySprites, /const weaponArmX=Number\(frame\.weaponArmX\)\|\|0,weaponArmY=Number\(frame\.weaponArmY\?\?frame\.armY\)/);
  assert.match(legacySprites, /const supportArmX=Number\(frame\.supportArmX\)\|\|0,supportArmY=Number\(frame\.supportArmY\?\?frame\.armY\)/);
  assert.match(legacySprites, /const hx=23\+frame\.body\+\(Number\(frame\.weaponArmX\)\|\|0\)/);
  assert.match(legacySprites, /const x=1\+frame\.body\+frame\.shieldX\+\(Number\(frame\.supportArmX\)\|\|0\)/);
});

test('Godot-native tests compare neutral and leaning render output pixel by pixel', () => {
  assert.match(nativeTests, /Whole-body lean and crouch descriptors did not visibly alter the torso pixel composition/);
  assert.match(nativeTests, /_count_different_pixels\(neutral_pose, leaning_pose, 8, 24, 10, 28\)/);
});
