'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8').replace(/\r\n/g, '\n');

test('32x40 gladiator heads support deterministic personal hair, face and helmet variants', () => {
  assert.match(renderer, /func _draw_personal_hair\(/);
  assert.match(renderer, /posmod\(seed >> 6, 8\)/);
  assert.match(renderer, /func _draw_helmet_personality\(/);
  assert.match(renderer, /posmod\(seed >> 9, 4\)/);
  assert.match(renderer, /match posmod\(seed, 8\):/);
  assert.match(renderer, /_draw_personal_hair\(image, palette, seed, head_x, head_y\)/);
  assert.match(renderer, /_draw_helmet_personality\(image, palette, seed, helmet_style, head_x, head_y\)/);
});

test('personal head details stay in the native pixel renderer and do not add atlas frames', () => {
  assert.match(renderer, /const GRID_W := 32/);
  assert.match(renderer, /const GRID_H := 40/);
  assert.match(renderer, /func render_frame\(fighter: Dictionary, frame_index: int/);
});


test('Godot native image suite keeps rendered regressions for hair, face and helmet identities', () => {
  const native = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8').replace(/\\r\\n/g, '\\n');
  assert.ok(native.includes('personal_hair_masks.size() != 8'));
  assert.ok(native.includes('Personal face variants'));
  assert.ok(native.includes('Personal helmet trim variants'));
  assert.ok(native.includes('_draw_personal_hair(hair_identity_image'));
  assert.ok(native.includes('_draw_helmet_personality(helmet_identity_image'));
});
