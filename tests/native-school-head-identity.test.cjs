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
const profiles = sprites.templates.schoolHeadAccents;
const roadmap = fs.readFileSync(path.join(root, 'ROADMAP.md'), 'utf8');
const allowedPaletteTokens = new Set(['K', 'g', 'y', 'b', '1', '2', '3', 'u', 'w', 'r', 'R']);

test('all sixteen schools author distinct head and helmet silhouette accents', () => {
  assert.deepEqual(Object.keys(profiles).sort(), [...schools].sort());
  const signatures = new Set();
  for (const school of schools) {
    const profile = profiles[school];
    assert.ok(profile.style && profile.style.length > 0, school + ' needs a named head identity');
    assert.ok(Array.isArray(profile.pixels) && profile.pixels.length >= 4, school + ' needs authored pixels');
    const signature = JSON.stringify(profile.pixels);
    signatures.add(signature);
    const coordinates = new Set(profile.pixels.map(([x, y]) => x + ',' + y));
    assert.equal(coordinates.size, profile.pixels.length, school + ' repeats an authored pixel coordinate');
    assert.ok(profile.pixels.filter(([x]) => x < 0 || x > 7).length >= 2, school + ' accent must visibly extend or break its shared head contour');
    for (const pixel of profile.pixels) {
      assert.ok(Array.isArray(pixel) && pixel.length === 3, school + ' has a malformed pixel');
      assert.ok(Number.isInteger(pixel[0]) && pixel[0] >= -5 && pixel[0] <= 9, school + ' x offset is outside the head profile');
      assert.ok(Number.isInteger(pixel[1]) && pixel[1] >= -3 && pixel[1] <= 5, school + ' y offset is outside the head profile');
      assert.ok(allowedPaletteTokens.has(pixel[2]), school + ' uses an unsupported palette token');
    }
  }
  assert.equal(signatures.size, 16, 'every school must have a unique head silhouette pattern');
});

test('native renderer composes the head identity layer after helmet and personal details', () => {
  assert.match(renderer, /school_id: String = ""/);
  assert.match(renderer, /body_y, class_id\)/);
  assert.match(renderer, /func _draw_school_head_accent\(/);
  assert.match(renderer, /templates\.get\("schoolHeadAccents", \{\}\)/);
  assert.match(renderer, /_set_pixel_safe\(image, head_x \+ int\(pixel_data\[0\]\), head_y \+ int\(pixel_data\[1\]\)/);
  assert.match(native, /Every school must author an individual head or helmet silhouette accent/);
  assert.match(native, /head accent is not visible in the native head crop/);
  assert.match(native, /sixteen unique school head profiles/);
});

test('the school head review atlas is exported and checked by Allegro in native CI', () => {
  assert.ok(exporter.includes('gladiator-school-head-identity-review-atlas-32x40.png'));
  assert.ok(exporter.includes('func _export_school_head_identity_review_atlas'));
  assert.ok(workflow.includes('tests/native-school-head-identity.test.cjs'));
  assert.ok(workflow.includes('art/generated/gladiator-school-head-identity-review-atlas-32x40.png 32 40'));
});

test('P285 is the sole latest numbered handoff and prior checkpoints remain historical', () => {
  assert.ok(roadmap.includes('preserve the historical docs/ARGOS_HANDOFF.md'));
  assert.equal(roadmap.split('**Latest handoff supplement:').length - 1, 1);
  assert.ok(roadmap.includes('**P276 historical handoff supplement:** [docs/ARGOS_HANDOFF_P276.md](docs/ARGOS_HANDOFF_P276.md).'));
  assert.ok(roadmap.includes('**P277 historical handoff supplement:** [docs/ARGOS_HANDOFF_P277.md](docs/ARGOS_HANDOFF_P277.md).'));
  assert.ok(roadmap.includes('**P278 historical handoff supplement:** [docs/ARGOS_HANDOFF_P278.md](docs/ARGOS_HANDOFF_P278.md).'));
  assert.ok(roadmap.includes('**P279 historical handoff supplement:** [docs/ARGOS_HANDOFF_P279.md](docs/ARGOS_HANDOFF_P279.md).'));
  assert.ok(roadmap.includes('**P280 historical handoff supplement:** [docs/ARGOS_HANDOFF_P280.md](docs/ARGOS_HANDOFF_P280.md).'));
  assert.ok(roadmap.includes('**P281 historical handoff supplement:** [docs/ARGOS_HANDOFF_P281.md](docs/ARGOS_HANDOFF_P281.md).'));
  assert.ok(roadmap.includes('**Latest handoff supplement:** [docs/ARGOS_HANDOFF_P285.md](docs/ARGOS_HANDOFF_P285.md).'));
  assert.ok(roadmap.includes('**P282 historical handoff supplement:** [docs/ARGOS_HANDOFF_P282.md](docs/ARGOS_HANDOFF_P282.md).'));
  assert.ok(roadmap.includes('**P271 historical handoff supplement:** [docs/ARGOS_HANDOFF_P271.md]'));
  assert.ok(roadmap.includes('**P272 historical handoff supplement:** [docs/ARGOS_HANDOFF_P272.md]'));
  assert.ok(roadmap.includes('**P273 historical handoff supplement:** [docs/ARGOS_HANDOFF_P273.md]'));
  assert.ok(roadmap.includes('**P274 historical handoff supplement:** [docs/ARGOS_HANDOFF_P274.md]'));
  assert.ok(roadmap.includes('**P275 historical handoff supplement:** [docs/ARGOS_HANDOFF_P275.md]'));
  assert.ok(roadmap.includes('**P270 historical handoff supplement:** [docs/ARGOS_HANDOFF_P270.md]'));
  assert.ok(roadmap.includes('**P269 historical handoff supplement:** [docs/ARGOS_HANDOFF_P269.md]'));
  assert.ok(roadmap.includes('**P264 historical handoff supplement:** [docs/ARGOS_HANDOFF_P264.md]'));
  assert.ok(roadmap.includes('**P260 historical handoff supplement:** [docs/ARGOS_HANDOFF_P260.md]'));
  assert.ok(roadmap.includes('**P259 historical handoff supplement:** [docs/ARGOS_HANDOFF_P259.md]'));
  assert.ok(roadmap.includes('**P258 historical handoff supplement:** [docs/ARGOS_HANDOFF_P258.md]'));
  assert.ok(roadmap.includes('**P257 historical handoff supplement:** [docs/ARGOS_HANDOFF_P257.md]'));
  assert.ok(roadmap.includes('**P256 historical handoff supplement:** [docs/ARGOS_HANDOFF_P256.md]'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P255.md]'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P254.md]'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P253.md]'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P252.md]'));
});
