'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const sprites = JSON.parse(fs.readFileSync(path.join(root, 'data', 'sprites.json'), 'utf8'));
const renderer = fs.readFileSync(path.join(root, 'scripts', 'pixel_template_renderer.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8');
const exporter = fs.readFileSync(path.join(root, 'tools', 'export_gladiator_atlas.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'godot-native.yml'), 'utf8');
const schools = sprites.pixelArt.schools;

test('all sixteen schools own eleven distinct whole-pixel riposte stages', () => {
  const profiles = sprites.templates.schoolRiposteProfiles;
  assert.deepEqual(Object.keys(profiles).sort(), [...schools].sort());
  const signatures = new Set();
  for (const school of schools) {
    const profile = profiles[school];
    assert.ok(profile.style && profile.style.length > 0);
    assert.equal(profile.frames.length, 11, school + ' owns eleven riposte stages matching weapon frames 6–16');
    signatures.add(JSON.stringify(profile.frames));
    for (const stage of profile.frames) {
      assert.ok(Object.keys(stage).length > 0);
      for (const [key, value] of Object.entries(stage)) {
        assert.ok(Number.isInteger(value), school + ' ' + key + ' must remain a whole-pixel offset');
      }
    }
  }
  assert.equal(signatures.size, 16);
  assert.equal(sprites.templates.frames.length, 24);
});

test('the renderer adds the school profile only to human ripostes, not ordinary strikes', () => {
  assert.ok(renderer.includes('templates.get("schoolRiposteProfiles", {})'));
  assert.ok(renderer.includes('if riposte and not BEAST_RULES_SCRIPT.is_beast_actor(fighter):'));
  assert.ok(renderer.includes('frame["schoolRiposteProfile"]'));
  assert.ok(renderer.includes('frame["schoolRiposteStage"]'));
  assert.ok(native.includes('did not visibly add its unique counterattack accent'));
  assert.ok(native.includes('riposte accents leaked into its ordinary strike pose'));
  assert.ok(native.includes('school_riposte_image_signatures.size() != 16'));
  assert.ok(native.includes('school_riposte_profile_signatures.size() != 16'));
});

test('the native review exporter and Allegro/CI include the school riposte atlas', () => {
  assert.ok(exporter.includes('gladiator-school-riposte-review-atlas-32x40.png'));
  assert.ok(exporter.includes('func _export_school_riposte_review_atlas(renderer, schools: Array[String]) -> int'));
  assert.ok(exporter.includes('renderer.render_weapon_attack_frame(fighter, source_frame, true, false)'));
  assert.ok(workflow.includes('tests/native-school-riposte.test.cjs'));
  assert.ok(workflow.includes('art/generated/gladiator-school-riposte-review-atlas-32x40.png'));
});
