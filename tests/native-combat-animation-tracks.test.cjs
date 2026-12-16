'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const data = require('../data/sprites.json');

const root = path.join(__dirname, '..');
const fighter = fs.readFileSync(path.join(root, 'scripts/pixel_fighter.gd'), 'utf8');
const nativeTests = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8');

test('native animation follows phase-specific authored sequences instead of looping all atlas frames', () => {
  assert.match(fighter, /"strike":[\s\S]*?return _weapon_strike_track\(\)/);
  assert.match(fighter, /"recover":[\s\S]*?return \[12, 13, 14, 15, 16, 17\]/);
  assert.match(fighter, /"parry":[\s\S]*?return \[3, 4, 5, 7, 10, 11\]/);
  assert.match(fighter, /"evade":[\s\S]*?return \[20, 21, 22, 21, 20, 23\]/);
  assert.match(fighter, /"hit":[\s\S]*?return \[40, 41, 40, 42\]/);
  assert.match(fighter, /"stagger":[\s\S]*?return \[41, 42, 43, 42, 44\]/);
  assert.ok(fighter.includes('"fallen":') && fighter.includes('return [43, 44, 45]'));
  assert.match(fighter, /var impact_frames: Array = sprite_catalog\.get\("templates", \{\}\)\.get\("impactFrames", \[\]\)/);
  assert.match(fighter, /animation_frames = _track_for_phase\(normalized\)/);
  assert.match(fighter, /var animation_seed := int\(fighter_data\.get\("visualSeed", 0\)\)/);
  assert.match(fighter, /frame_cursor = posmod\(animation_seed, animation_frames\.size\(\)\) if normalized in \["idle", "guard", "approach", "retreat"\] and not animation_frames\.is_empty\(\) else 0/);
  assert.match(nativeTests, /guard loops on the same frame instead of a deterministic personal offset/);
  assert.match(nativeTests, /walking cycles in lockstep instead of a deterministic personal offset/);
  assert.match(nativeTests, /attack did not begin at its authored first frame/);
  assert.match(fighter, /animation_loops = normalized in \["idle", "guard", "approach", "retreat"\]/);
  assert.doesNotMatch(fighter, /frame_cursor = \(frame_cursor \+ 1\) % textures\.size\(\)/);
});

test('school stances have different guard rhythms and individual idle cadence', () => {
  assert.match(fighter, /func _stance_id\(\)/);
  assert.match(fighter, /func _guard_track\(\)/);
  assert.match(fighter, /"pressing":[\s\S]*?return \[0, 1, 3, 4, 3, 19\]/);
  assert.match(fighter, /"bladed":[\s\S]*?return \[23, 0, 19, 1\]/);
  assert.match(fighter, /"wide":[\s\S]*?return \[2, 0, 3, 19\]/);
  assert.match(fighter, /"mobile":[\s\S]*?return \[19, 0, 1, 3, 1, 23\]/);
  assert.match(fighter, /"ranged":[\s\S]*?return \[0, 19, 1\]/);
  assert.match(fighter, /func _phase_rate_multiplier\(\)/);
  assert.match(fighter, /"mobile":[\s\S]*?return 1\.12/);
  assert.match(fighter, /"wide":[\s\S]*?return 0\.90/);
  assert.match(fighter, /"ranged":[\s\S]*?return 0\.82/);
  assert.match(nativeTests, /School stance profiles do not produce eight distinct guard rhythms/);
  assert.match(nativeTests, /Mobile stance guard cadence is not faster than a planted wide stance/);
  assert.match(nativeTests, /Ranged stance guard cadence is not calmer than a square melee guard/);
});

test('weapon families use different authored strike tracks and attack cadence', () => {
  assert.match(fighter, /func _weapon_style\(\)/);
  assert.match(fighter, /func _weapon_strike_track\(\)/);
  assert.match(fighter, /func _weapon_riposte_track\(\)/);
  assert.match(fighter, /style\.contains\("spear"\)[\s\S]*?return \[6, 7, 8, 10, 11, 12, 13\]/);
  assert.match(fighter, /style\.contains\("bow"\)[\s\S]*?return \[6, 7, 8, 12, 13\]/);
  assert.match(fighter, /style\.contains\("twin"\)[\s\S]*?return \[7, 8, 10, 11, 13, 14\]/);
  assert.match(fighter, /style\.contains\("cestus"\)[\s\S]*?return \[7, 8, 10, 11, 13, 14\]/);
  assert.match(fighter, /style\.contains\("cestus"\)[\s\S]*?return \[7, 8, 10, 11, 13, 15\]/);
  assert.match(fighter, /style\.contains\("axe"\)[\s\S]*?return \[6, 7, 8, 9, 10, 11, 12, 13\]/);
  assert.match(fighter, /return \[6, 7, 8, 9, 10, 11, 13, 14\]/);
  assert.match(fighter, /if animation_phase in \["strike", "riposte"\]/);
  assert.match(fighter, /style\.contains\("bow"\)[\s\S]*?return 0\.88/);
  assert.match(fighter, /style\.contains\("axe"\)[\s\S]*?return 0\.84/);
  assert.match(fighter, /style\.contains\("twin"\)[\s\S]*?return 1\.14/);
  assert.match(nativeTests, /Spear attacks did not use the extended thrust-and-follow-through track/);
  assert.match(nativeTests, /Ranged attacks did not use their separate draw-and-release track/);
  assert.match(nativeTests, /Dual-blade attacks did not use the compact rapid-cut track/);
  assert.match(nativeTests, /Heavy axe attacks did not use a slower committed swing track/);
  assert.match(nativeTests, /Spear ripostes did not use the thrust recovery track/);
  assert.match(nativeTests, /Ranged ripostes did not use their draw, release and recovery track/);
  assert.match(nativeTests, /Dual-blade ripostes did not use the compact return-cut track/);
  assert.match(nativeTests, /Heavy axe ripostes did not use the committed recovery track/);
});

test('continuous pose offsets lunge into attacks and recoil in facing-aware directions', () => {
  assert.match(fighter, /func _pose_motion_target\(\)/);
  assert.match(fighter, /"strike", "riposte":[\s\S]*?forward \* 1\.8/);
  assert.match(fighter, /"hit":[\s\S]*?-forward \* 1\.25/);
  assert.match(fighter, /"stagger":[\s\S]*?-forward \* 2\.1/);
  assert.match(fighter, /"evade":[\s\S]*?-forward \* 2\.35/);
  assert.match(fighter, /pose_offset = pose_offset\.lerp\(pose_offset_target, motion_blend\)/);
  assert.match(fighter, /sprite\.position = pose_offset/);
  assert.match(fighter, /pose_offset = Vector2\.ZERO[\s\S]*?pose_offset_target = Vector2\.ZERO/);
  assert.match(nativeTests, /physically lunge toward its opponent/);
  assert.match(nativeTests, /hit recoil did not move backward relative to left-facing orientation/);
  assert.match(nativeTests, /inherited stale lunge or recoil offsets/);
});

test('weapon families change lunge distance for thrusting, heavy and ranged attacks', () => {
  assert.match(fighter, /func _weapon_lunge_factor\(\)/);
  assert.match(fighter, /style\.contains\("bow"\)[\s\S]*?return 0\.25/);
  assert.match(fighter, /style\.contains\("spear"\)[\s\S]*?return 1\.2/);
  assert.match(fighter, /style\.contains\("axe"\)[\s\S]*?return 0\.85/);
  assert.match(fighter, /forward \* 1\.8 \* _weapon_lunge_factor\(\)/);
  assert.match(nativeTests, /weapon handling did not distinguish spear thrust and ranged attack lunge distances/);
});

test('knockdowns rotate the nearest-neighbour sprite horizontally and restore on recovery', () => {
  assert.match(fighter, /if animation_phase == "fallen":[\s\S]*?sprite\.centered = true[\s\S]*?sprite\.rotation = PI \* 0\.5 if facing_left else -PI \* 0\.5/);
  assert.match(fighter, /else:[\s\S]*?sprite\.centered = false[\s\S]*?sprite\.rotation = 0\.0/);
  assert.match(nativeTests, /horizontal knockdown pose/);
  assert.match(nativeTests, /upright sprite transform/);
});

test('combat keeps weapon-specific riposte and recovery phases visible until their timers expire', () => {
  const combat = fs.readFileSync(path.join(root, 'scripts/combat_simulator.gd'), 'utf8');
  assert.ok(combat.includes('["attack", "riposte", "hit", "evade", "parry", "stagger"]'));
  assert.ok(combat.includes('["attack", "riposte", "recover", "hit", "evade", "parry", "stagger", "reload"]'));
  assert.match(nativeTests, /live riposte animation was interrupted before its weapon-specific timing window ended/);
  assert.match(nativeTests, /expired riposte did not transition into a visible recovery phase/);
  assert.match(nativeTests, /recovery animation was cut short by the remaining attack cooldown/);
});

test('pose interpolation carries physique mass, weapon momentum and reaction phase weight', () => {
  assert.match(fighter, /func _pose_motion_response\(\) -> float/);
  assert.match(fighter, /var motion_response := _pose_motion_response\(\)/);
  assert.match(fighter, /response \*= 0\.78/);
  assert.match(fighter, /response \*= 1\.16/);
  assert.match(fighter, /"stagger":[\s\S]*?response \*= 0\.78/);
  assert.match(fighter, /"parry", "evade":[\s\S]*?response \*= 1\.10/);
  assert.match(nativeTests, /Rapid cuts did not settle faster than blade strikes and heavy weapon swings/);
  assert.match(nativeTests, /Heavy recruits did not carry more visual momentum than lean recruits/);
  assert.match(nativeTests, /Stagger recoil did not settle more deliberately than a quick evasion/);
});

test('stance-specific approach and retreat retain mobile, planted and ranged footwork identities', () => {
  assert.match(fighter, /func _stance_locomotion_profile\(\) -> Dictionary/);
  assert.match(fighter, /"mobile":[\s\S]*?advance": 0\.40, "retreat": 0\.28, "response": 1\.12/);
  assert.match(fighter, /"hunter":[\s\S]*?advance": 0\.38, "retreat": 0\.26/);
  assert.match(fighter, /"wide":[\s\S]*?advance": 0\.20, "retreat": 0\.16/);
  assert.match(fighter, /"ranged":[\s\S]*?advance": 0\.16, "retreat": 0\.30/);
  assert.match(fighter, /"approach":[\s\S]*?locomotion_profile\.get\("advance"/);
  assert.match(fighter, /"retreat":[\s\S]*?locomotion_profile\.get\("retreat"/);
  assert.match(nativeTests, /Mobile, hunting and planted-wide schools did not retain distinct forward footwork distances/);
  assert.match(nativeTests, /Ranged footwork did not favor a restrained advance and longer guarded backpedal/);
  assert.match(nativeTests, /Stance-weighted forward footwork did not mirror for a left-facing fighter/);
});


test('stagger is finite, holds its low terminal pose and yields cleanly into recovery', () => {
  assert.match(fighter, /"stagger":[\s\S]*?return \[41, 42, 43, 42, 44\]/);
  assert.match(fighter, /animation_loops = normalized in \["idle", "guard", "approach", "retreat"\]/);
  assert.match(nativeTests, /Native stagger did not select its finite balance-loss track/);
  assert.match(nativeTests, /Native stagger wrapped back upright instead of holding its terminal reaction pose/);
  assert.match(nativeTests, /Native recovery did not restart its finite authored return-to-guard track after stagger/);
});


test('knockdown settles into a grounded, extended prone pose after the impact recoil', () => {
  const impact = data.templates.impactFrames;
  assert.equal(impact.length, 6);
  const settled = impact[5];
  assert.equal(settled.backKnee, 0);
  assert.equal(settled.frontKnee, 0);
  assert.equal(settled.backFootY, 0);
  assert.equal(settled.frontFootY, 0);
  assert.equal(settled.weaponArmY, 0);
  assert.equal(settled.supportArmY, 0);
  assert.ok(fighter.includes('"fallen":') && fighter.includes('return [43, 44, 45]'));
  assert.match(nativeTests, /terminal prone pose did not let both legs settle/);
  assert.match(nativeTests, /terminal prone pose left a foot suspended/);
  assert.match(nativeTests, /Impact animation frames %d and %d collapsed for %s/);
});


test('six-stage parry and return-to-guard tracks fit their existing combat phase windows', () => {
  assert.ok(fighter.includes('return maxf(1.0, 26.0 / maxf(1.0, frames_per_second))'));
  assert.ok(fighter.includes('return maxf(1.0, 25.5 / maxf(1.0, frames_per_second))'));
  assert.ok(fighter.includes('renderer.render_weapon_recovery_frame(fighter_data, recovery_frame_index, rival_tint)'));
  assert.ok(nativeTests.includes('did not display all six parry stages inside the 0.22s phase window'));
  assert.ok(nativeTests.includes('did not reach its final recovery pose within the timed phase'));
});


test('school-specific riposte accents are only applied to parry-earned counterattacks', () => {
  assert.ok(renderer.includes('templates.get("schoolRiposteProfiles", {})'));
  assert.ok(renderer.includes('if riposte and not BEAST_RULES_SCRIPT.is_beast_actor(fighter):'));
  assert.ok(renderer.includes('frame["schoolRiposteProfile"]'));
  assert.ok(nativeTests.includes('did not visibly add its unique counterattack accent'));
  assert.ok(nativeTests.includes('riposte accents leaked into its ordinary strike pose'));
});
