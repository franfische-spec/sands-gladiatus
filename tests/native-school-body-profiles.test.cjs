'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'sprites.json'), 'utf8'));
const renderer = fs.readFileSync(path.join(root, 'scripts', 'pixel_template_renderer.gd'), 'utf8').replace(/\r\n/g, '\n');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8').replace(/\r\n/g, '\n');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'godot-native.yml'), 'utf8').replace(/\r\n/g, '\n');
const schools = data.pixelArt.schools;
const profiles = data.templates.schoolBodyProfiles;
const p275Handoff = fs.readFileSync(path.join(root, 'docs', 'ARGOS_HANDOFF_P275.md'), 'utf8');

test('all sixteen schools define a unique four-part anatomical model profile', () => {
  assert.deepEqual(Object.keys(profiles).sort(), [...schools].sort());
  const signatures = new Set();
  for (const school of schools) {
    const profile = profiles[school];
    for (const key of ['shoulder', 'pelvis', 'leg', 'torso']) {
      assert.equal(typeof profile[key], 'string', school + ' requires a string ' + key + ' profile');
      assert.ok(profile[key].length > 0, school + ' has an empty ' + key + ' profile');
    }
    const signature = [profile.shoulder, profile.pelvis, profile.leg, profile.torso].join('|');
    signatures.add(signature);
  }
  assert.equal(signatures.size, 16, 'each school must retain its own combined body-model identity');
});

test('native 32x40 renderer consumes school anatomy tags in shoulders, torso, pelvis and legs', () => {
  assert.match(renderer, /templates\.get\("schoolBodyProfiles", \{\}\)/);
  assert.match(renderer, /var shoulder_shape := str\(school_body_profile\.get\("shoulder"/);
  assert.match(renderer, /var pelvis_shape := str\(school_body_profile\.get\("pelvis"/);
  assert.match(renderer, /var leg_shape := str\(school_body_profile\.get\("leg"/);
  assert.match(renderer, /var torso_shape := str\(school_body_profile\.get\("torso"/);
  assert.match(renderer, /func _draw_profile_shoulder_mass\([\s\S]*?school_shape: String = "balanced"/);
  assert.match(renderer, /func _draw_profile_pelvis\([\s\S]*?school_shape: String = "balanced"/);
  assert.match(renderer, /func _draw_profile_leg_planes\([\s\S]*?school_shape: String = "balanced"/);
  assert.match(renderer, /func _draw_profile_torso_identity\(/);
  assert.match(native, /Every fighting school must define a native body-model profile/);
  assert.match(native, /shares its rendered anatomical model/);
  assert.match(native, /The sixteen body-model tuples must all be unique/);
  assert.match(native, /authored_school_body_catalog\.get\(school_id, \{\}\)/);
  assert.match(renderer, /profile\["physiqueId"\] = canonical_physique/);
  assert.match(renderer, /func _draw_profile_shoulder_mass\([\s\S]*?physique_shape: String = "athletic"/);
  assert.match(renderer, /func _draw_profile_pelvis\([\s\S]*?physique_shape: String = "athletic"/);
  assert.match(renderer, /func _draw_profile_leg_planes\([\s\S]*?physique_shape: String = "athletic"/);
  assert.match(renderer, /func _draw_profile_torso_identity\([\s\S]*?physique_shape: String = "athletic"/);
  assert.match(native, /Lean, athletic, stocky and heavy body proportions must remain progressively ordered/);
  assert.match(native, /physique_difference < 80/);
  assert.ok(renderer.includes('"torsoWidth": 9, "waistWidth": 6, "armWidth": 3'));
  assert.ok(renderer.includes('"torsoWidth": 13, "waistWidth": 11, "armWidth": 6'));

});

test('P273/P275 keep the atlas export and native regression in Godot CI', () => {
  assert.match(workflow, /tests\/godot_native_test\.gd/);
  assert.ok(workflow.includes('tools/export_gladiator_atlas.gd'));
  assert.ok(workflow.includes('chatgpt/p273-gladiator-model-pass'));
  assert.ok(workflow.includes('chatgpt/p274-p271-p272-p273-integration'));
  assert.ok(workflow.includes('chatgpt/p275-physique-readability-pass'));
});


test('P275 handoff retains P272/P273 source ancestry and marks the new GTX review pending', () => {
  assert.match(p275Handoff, /^# P275 — four-physique gladiator silhouette readability/m);
  assert.match(p275Handoff, /P272 source HEAD: `fa502b80c3953c93ecc68b93c3de5eb07bb431ed`/);
  assert.match(p275Handoff, /P273 source HEAD: `4a3dd362afac1e722f02c8ef18454d7b29205c15`/);
  assert.match(p275Handoff, /GTX 1080 visual review/);
  assert.match(p275Handoff, /P275 itself is pending/);
});
