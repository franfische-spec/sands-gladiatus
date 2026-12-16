'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const sprites = JSON.parse(fs.readFileSync(path.join(root, 'data', 'sprites.json'), 'utf8'));
const renderer = fs.readFileSync(path.join(root, 'scripts', 'pixel_template_renderer.gd'), 'utf8');
const fighter = fs.readFileSync(path.join(root, 'scripts', 'pixel_fighter.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8');
const exporter = fs.readFileSync(path.join(root, 'tools', 'export_gladiator_atlas.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'godot-native.yml'), 'utf8');
const schools = sprites.pixelArt.schools;

test('all sixteen schools own six distinct authored parry key poses on unchanged source frames', () => {
  const profiles = sprites.templates.schoolDefenseProfiles;
  assert.deepEqual(Object.keys(profiles).sort(), [...schools].sort());
  const unique = new Set();
  for (const school of schools) {
    const profile = profiles[school];
    assert.ok(profile.style && typeof profile.style === 'string');
    assert.equal(profile.frames.length, 6, school + ' has six defence stages');
    const signature = JSON.stringify(profile.frames);
    assert.ok(!unique.has(signature), school + ' defensive profile is duplicated');
    unique.add(signature);
    for (const frame of profile.frames) {
      assert.ok(['guard', 'high', 'low', 'strike', 'thrust', 'follow', 'recover'].includes(frame.weaponPose));
      for (const [key, value] of Object.entries(frame)) {
        if (key !== 'weaponPose') assert.ok(Number.isInteger(value), school + ' has a non-integer pixel offset for ' + key);
      }
    }
  }
  assert.equal(unique.size, 16);
  const weaponProfiles = sprites.templates.weaponDefenseProfiles;
  assert.deepEqual(Object.keys(weaponProfiles).sort(), ['blade', 'control', 'heavy', 'punch', 'ranged', 'rapid', 'scissor', 'thrust']);
  const uniqueWeaponProfiles = new Set();
  for (const [weapon, profile] of Object.entries(weaponProfiles)) {
    assert.ok(profile.style && profile.style.length > 0, weapon + ' defence style is named');
    assert.equal(profile.frames.length, 6);
    uniqueWeaponProfiles.add(JSON.stringify(profile.frames));
    for (const frame of profile.frames) for (const [key, value] of Object.entries(frame)) {
      assert.ok(Number.isInteger(value), weapon + ' ' + key + ' remains on whole pixels');
    }
  }
  assert.equal(uniqueWeaponProfiles.size, 8);
  assert.deepEqual(Object.keys(sprites.templates.schoolRecoveryProfiles).sort(), [...schools].sort());
  assert.deepEqual(Object.keys(sprites.templates.weaponRecoveryProfiles).sort(), Object.keys(weaponProfiles).sort());
  assert.equal(sprites.templates.frames.length, 24);
  assert.equal(sprites.templates.impactFrames.length, 6);
});

test('native renderer and PixelFighter route school-authored poses into parry playback', () => {
  assert.ok(renderer.includes('const DEFENSIVE_POSE_FRAMES: Array[int] = [3, 4, 5, 7, 10, 11]'));
  assert.ok(renderer.includes('func defensive_frame_descriptor(fighter: Dictionary, source_frame_index: int) -> Dictionary'));
  assert.ok(renderer.includes('func render_defensive_frame(fighter: Dictionary, source_frame_index: int, rival: bool = false) -> Image'));
  assert.ok(renderer.includes('templates.get("weaponDefenseProfiles", {})'));
  assert.ok(fighter.includes('var weapon_recovery_texture_indices: Dictionary = {}'));
  assert.ok(fighter.includes('renderer.render_weapon_recovery_frame(fighter_data, recovery_frame_index, rival_tint)'));
  assert.ok(fighter.includes('var defensive_texture_indices: Dictionary = {}'));
  assert.ok(fighter.includes('renderer.render_defensive_frame(fighter_data, defensive_frame_index, rival_tint)'));
  assert.ok(fighter.includes('animation_phase == "parry" and defensive_texture_indices.has(source_frame_index)'));
  assert.ok(fighter.includes('renderer.render_defensive_frame(fighter_data, source_frame, rival_tint)'));
  assert.ok(native.includes('defensive_profile_signatures.size() != 16'));
  assert.ok(native.includes('defensive_image_signatures.size() != 16'));
  assert.ok(native.includes('fighter_view.textures.size() != 80'));
  assert.ok(native.includes('weapon_defense_rendered_count != 8'));
  assert.ok(native.includes('school_recovery_rendered_count != 16'));
});

test('review exporter and native CI include the six-pose defence atlas', () => {
  assert.ok(exporter.includes('OUTPUT_DEFENSE_PATH := "res://art/generated/gladiator-school-defense-review-atlas-32x40.png"'));
  assert.ok(exporter.includes('func _export_school_defense_review_atlas(renderer, schools: Array[String]) -> int'));
  assert.ok(exporter.includes('renderer.render_defensive_frame(fighter, source_frame, false)'));
  assert.ok(workflow.includes('tests/native-school-defense-pose.test.cjs'));
  assert.ok(workflow.includes('art/generated/gladiator-school-defense-review-atlas-32x40.png'));
});
