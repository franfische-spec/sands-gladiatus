'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const normalizeSourceText = value => value.replace(/\r\n/g, '\n');

const root = path.join(__dirname, '..');
const sprites = JSON.parse(fs.readFileSync(path.join(root, 'data/sprites.json'), 'utf8'));
const renderer = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8'));
const exporter = normalizeSourceText(fs.readFileSync(path.join(root, 'tools/export_gladiator_atlas.gd'), 'utf8'));
const workflow = normalizeSourceText(fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8'));
const native = normalizeSourceText(fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8'));

const schools = [
  'murmillo', 'secutor', 'thraex', 'hoplomachus', 'provocator', 'retiarius',
  'dimachaerus', 'bestiarius', 'laquearius', 'scissor', 'samurai',
  'norse_raider', 'sagittarius', 'ballistarius', 'pugilist', 'spartan'
];

test('the 32x40 body profile is narrow, tapered, and longer-legged than the old blocky base', () => {
  assert.match(renderer, /"torsoWidth": 9, "waistWidth": 7, "armWidth": 4, "shoulderSpan": 15, "legWidth": 4, "shoulderCaps": false, "torsoHeight": 12, "legHeight": 15/);
  assert.match(renderer, /"torsoWidth": 12, "waistWidth": 10, "armWidth": 5, "shoulderSpan": 18, "legWidth": 5, "shoulderCaps": false, "torsoHeight": 14, "legHeight": 12/);
  assert.match(renderer, /profile\["waistWidth"\] = clampi\(int\(profile\["waistWidth"\]\), 6, int\(profile\["torsoWidth"\]\) - 1\)/);
  assert.match(renderer, /_stamp_scaled_rows\(data, layers\.get\("pteruges", \[\]\), waist_left - 1, 24 \+ body_y, palette, profile_waist_width \+ 1/);
});

test('every fighting school has a dedicated class-specific body silhouette modifier', () => {
  const start = renderer.indexOf('const CLASS_SILHOUETTE_OFFSETS');
  const end = renderer.indexOf('\n}\n', start);
  assert.ok(start >= 0 && end > start, 'class silhouette modifier map exists');
  const block = renderer.slice(start, end);
  for (const school of schools) {
    assert.match(block, new RegExp(`"${school}"\\s*:`), `${school} has a shape profile`);
  }
  assert.equal(Object.keys(sprites.kits).length, 16);
  assert.equal(sprites.kits.provocator.shield, 'parmula', 'Provocator needs its distinct round shield profile');
  assert.match(renderer, /A shaggy animal-hide mantle hangs down the rear ribs with an irregular hem/);
});

test('head pixels are slightly larger and material layers distinguish metal, mail, and leather', () => {
  assert.ok(sprites.templates.pixelLayers.face.every(row => row.length === 10));
  assert.ok(sprites.templates.pixelLayers.hair.every(row => row.length === 10));
  for (const family of ['plate', 'segment', 'scale', 'lamellar']) {
    assert.ok(sprites.templates.armorArt[family].some(row => row.includes('a')));
    assert.ok(sprites.templates.armorArt[family].some(row => row.includes('g')));
    assert.doesNotMatch(sprites.templates.armorArt[family].join(''), /[dc]/);
  }
  assert.match(sprites.templates.armorArt.mail.join(''), /[ijk]/);
  assert.match(sprites.templates.armorArt.leather.join(''), /[uvw]/);
});

test('school signature silhouettes and veteran cosmetics are rendered as independent equipment layers', () => {
  assert.match(renderer, /Long fish-fin silhouette sweeps rearward/);
  assert.match(renderer, /Enclosed pursuit helmet carries a reinforced throat guard/);
  for (const marker of ['"retiarius":', '"laquearius":', '"dimachaerus":', '"bestiarius":', '"scissor":', '"provocator":']) {
    assert.ok(renderer.includes(marker), `missing class signature ${marker}`);
  }
  assert.match(renderer, /func _draw_champion_cape/);
  assert.match(renderer, /honor_title\.contains\("champion"\)/);
  assert.match(renderer, /func _draw_wear_and_scars/);
  assert.match(renderer, /fighter\.get\("scars", \[\]\)/);
  assert.match(renderer, /fighter\.get\("injuries", \[\]\)/);
  assert.match(renderer, /visualArmorDamaged/);
});

test('pure-black class silhouette masks are exported and validated as a separate art review', () => {
  assert.match(renderer, /func render_silhouette\(fighter: Dictionary, frame_index: int = 0, pose_override: Dictionary = \{\}\)/);
  assert.match(renderer, /silhouette\.set_pixel\(x, y, INK\)/);
  assert.ok(renderer.includes('if style in ["none", "net", "lasso"]:\n\t\treturn'));
  assert.match(renderer, /The galerus is carried on one shoulder; weighted mesh hangs behind the back/);
  assert.match(renderer, /func _draw_profile_shield[\s\S]*?match style/);
  assert.match(exporter, /gladiator-silhouette-review-atlas-32x40\.png/);
  assert.match(exporter, /renderer\.render_silhouette\(fighter, 0\)/);
  assert.match(exporter, /renderer\.render_silhouette\(fighter, 12\)/);
  assert.match(workflow, /allegro_sprite_lab --check art\/generated\/gladiator-silhouette-review-atlas-32x40\.png 32 40/);
  assert.match(native, /Persistent career scars did not alter the gladiator's visible sprite/);
  assert.match(native, /Persistent injuries did not add visible bandaging to the fighter/);
  assert.match(native, /too close in full-body silhouette/);
  assert.match(native, /full_silhouette_difference < 40/);
});

test('all sixteen school body profiles remain mechanically distinct across every recruit physique', () => {
  assert.match(renderer, /School offsets deliberately alter body proportions, not only equipment silhouettes/);
  assert.match(native, /var silhouette_physiques := \["lean", "athletic", "stocky", "heavy"\]/);
  assert.match(native, /pixel_renderer\._physique_profile\(school_profile_fighter, \{\}\)/);
  assert.match(native, /Schools %s and %s share the same body profile for %s recruits/);
  assert.match(native, /All sixteen school body profiles must remain distinct for %s recruits/);
});


test('all sixteen schools render a compact native class-signature layer', () => {
  const blockStart = renderer.indexOf('func _draw_class_signature');
  const blockEnd = renderer.indexOf('func render_silhouette', blockStart);
  const block = renderer.slice(blockStart, blockEnd);
  for (const school of schools) {
    assert.match(block, new RegExp(`"${school}"\\s*:`), `${school} has an authored equipment signature`);
  }
  for (const family of ['sode lames', 'Fur mantle', 'quiver and three arrow heads', 'bolt case', 'wrapped hands', 'Lambda is a narrow chest mark']) {
    assert.ok(block.includes(family), `missing signature treatment: ${family}`);
  }
  assert.match(native, /All sixteen class-signature masks must be distinct/);
  assert.match(native, /signature is visually too close/);
  assert.match(native, /signature_difference < 16/);
});


test('all sixteen class signatures remain visible through all 24 authored pose offsets', () => {
  assert.match(native, /var signature_frames: Array = signature_templates\.get\("frames", \[\]\)/);
  assert.match(native, /for signature_pose_index in range\(signature_frames\.size\(\)\)/);
  assert.match(native, /pose_signature_pixels < 4/);
  assert.match(native, /signature clipped or vanished in pose %d/);
});
