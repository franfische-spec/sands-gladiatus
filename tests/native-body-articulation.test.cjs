'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const normalizeSourceText = value => value.replace(/\r\n/g, '\n');

const root = path.join(__dirname, '..');
const renderer = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8'));
const nativeTests = normalizeSourceText(fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8'));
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

test('the head and footwear stay proportionate instead of reading as chibi anatomy', () => {
  assert.match(renderer, /var face_rows := \[\s*"\.\.KKKK\.\.", "\.KHHMMK\.", "KHHMMMMK", "KMMMMMMK", "\.KMMMMK\.", "\.\.KSSK\.\."/);
  assert.match(renderer, /head_x, body_y, palette, 8, 0, 0, 0, 7/);
  assert.match(renderer, /var far_foot_rows := \["\.\.KK\.", "\.Kuuu", "\.\.KK\."\]/);
  assert.match(renderer, /var near_foot_rows := \["\.KKK\.", "Kuuuv", "\.KKK\."\]/);
  assert.match(nativeTests, /Unhelmeted head-to-body ratio is still oversized/);
});

test('native composition uses a narrow side profile with staggered limbs and a forward weapon arm', () => {
  assert.match(renderer, /A right-facing fighting profile/);
  assert.match(renderer, /var profile_torso_width := clampi/);
  assert.match(renderer, /var far_leg_x := 9 \+ back_x/);
  assert.match(renderer, /var near_leg_x := 14 \+ front_x/);
  assert.match(renderer, /far_arm_rows/);
  assert.match(renderer, /near_arm_rows/);
  assert.match(renderer, /func _draw_profile_head/);
  assert.match(renderer, /One opponent-facing eye, a projecting nose and a jawline/);
  assert.match(renderer, /var hx := 23 \+ int\(frame\.get\("body", 0\)\)/);
  assert.match(nativeTests, /Native fighter body still reads as a front-facing symmetric sprite/);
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
  const legacySprites = normalizeSourceText(fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8'));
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
  const legacySprites = normalizeSourceText(fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8'));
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
  const legacySprites = normalizeSourceText(fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8'));
  assert.match(legacySprites, /const backFootY=Number\(frame\.backFootY\)\|\|0,frontFootY=Number\(frame\.frontFootY\)\|\|0/);
  assert.match(legacySprites, /Math\.round\(footLift\*ankleProgress\)/);
});

test('24-frame poses still drive separated profile arms and the shield side', () => {
  const frames = data.templates.frames;
  for (const key of ['weaponArmX', 'weaponArmY', 'supportArmX', 'supportArmY']) {
    assert.ok(frames.some(frame => Number(frame[key]) !== 0), 'no independent pose movement for ' + key);
  }
  assert.match(renderer, /far_arm_rows/);
  assert.match(renderer, /near_arm_rows/);
  assert.match(renderer, /support_arm_x := int\(frame\.get\("supportArmX", 0\)\)/);
  assert.match(renderer, /weapon_arm_x := int\(frame\.get\("weaponArmX", 0\)\)/);
  assert.match(renderer, /_draw_shield\(data, palette, _shield_family\(loadout, kit\), frame, shield_art, support_arm_x, support_arm_y\)/);
  assert.match(renderer, /var hx := 23 \+ int\(frame\.get\("body", 0\)\)/);
  assert.match(nativeTests, /Weapon-arm pose offsets did not move the arm and grip together/);
  assert.match(nativeTests, /Support-arm pose offsets did not move the shield and arm together/);
});

test('Godot-native tests compare neutral and leaning render output pixel by pixel', () => {
  assert.match(nativeTests, /Whole-body lean and crouch descriptors did not visibly alter the torso pixel composition/);
  assert.match(nativeTests, /_count_different_pixels\(neutral_pose, leaning_pose, 8, 24, 10, 28\)/);
});
