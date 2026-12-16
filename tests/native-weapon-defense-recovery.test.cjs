'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const sprites = JSON.parse(fs.readFileSync(path.join(root, 'data', 'sprites.json'), 'utf8'));
const renderer = fs.readFileSync(path.join(root, 'scripts', 'pixel_template_renderer.gd'), 'utf8');
const fighter = fs.readFileSync(path.join(root, 'scripts', 'pixel_fighter.gd'), 'utf8');
const exporter = fs.readFileSync(path.join(root, 'tools', 'export_gladiator_atlas.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'godot-native.yml'), 'utf8');
const families = ['blade', 'thrust', 'heavy', 'rapid', 'punch', 'ranged', 'scissor', 'control'];

test('eight weapon families have distinct six-stage parry and recovery accents', () => {
  const defence = sprites.templates.weaponDefenseProfiles;
  const recovery = sprites.templates.weaponRecoveryProfiles;
  assert.deepEqual(Object.keys(defence).sort(), [...families].sort());
  assert.deepEqual(Object.keys(recovery).sort(), [...families].sort());
  const defenceSignatures = new Set();
  const recoverySignatures = new Set();
  for (const family of families) {
    assert.equal(defence[family].frames.length, 6);
    assert.equal(recovery[family].frames.length, 6);
    assert.ok(defence[family].style && recovery[family].style);
    defenceSignatures.add(JSON.stringify(defence[family].frames));
    recoverySignatures.add(JSON.stringify(recovery[family].frames));
    for (const track of [defence[family].frames, recovery[family].frames]) {
      for (const frame of track) for (const [key, value] of Object.entries(frame)) {
        assert.ok(Number.isInteger(value), family + ' ' + key + ' must stay on whole pixels');
      }
    }
  }
  assert.equal(defenceSignatures.size, 8);
  assert.equal(recoverySignatures.size, 8);
  const schoolProfiles = sprites.templates.schoolRecoveryProfiles;
  assert.deepEqual(Object.keys(schoolProfiles).sort(), [...sprites.pixelArt.schools].sort());
  assert.equal(new Set(Object.values(schoolProfiles).map(p => JSON.stringify(p.frames))).size, 16);
});

test('native recovery playback composes school and weapon poses while preserving source IDs', () => {
  assert.ok(renderer.includes('func weapon_recovery_frame_descriptor(fighter: Dictionary, source_frame_index: int) -> Dictionary'));
  assert.ok(renderer.includes('templates.get("schoolRecoveryProfiles", {})'));
  assert.ok(renderer.includes('templates.get("weaponRecoveryProfiles", {})'));
  assert.ok(fighter.includes('const RECOVERY_POSE_FRAMES: Array[int] = [12, 13, 14, 15, 16, 17]'));
  assert.ok(fighter.includes('renderer.render_weapon_recovery_frame(fighter_data, recovery_frame_index, rival_tint)'));
  assert.ok(fighter.includes('animation_phase == "recover" and weapon_recovery_texture_indices.has(source_frame_index)'));
  assert.ok(fighter.includes('return maxf(1.0, 26.0 / maxf(1.0, frames_per_second))'));
  assert.ok(fighter.includes('return maxf(1.0, 25.5 / maxf(1.0, frames_per_second))'));
  assert.equal(sprites.templates.frames.length, 24);
  assert.equal(sprites.templates.impactFrames.length, 6);
});

test('school and weapon recovery review atlases are validated and uploaded by CI', () => {
  assert.ok(exporter.includes('gladiator-school-recovery-review-atlas-32x40.png'));
  assert.ok(exporter.includes('gladiator-weapon-defense-recovery-review-atlas-32x40.png'));
  assert.ok(exporter.includes('renderer.render_weapon_recovery_frame(fighter, source_frame, false)'));
  assert.ok(workflow.includes('tests/native-weapon-defense-recovery.test.cjs'));
  assert.ok(workflow.includes('art/generated/gladiator-school-recovery-review-atlas-32x40.png'));
  assert.ok(workflow.includes('art/generated/gladiator-weapon-defense-recovery-review-atlas-32x40.png'));
});
