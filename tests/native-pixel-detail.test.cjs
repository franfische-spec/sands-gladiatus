'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const renderer = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'pixel_template_renderer.gd'), 'utf8');
const native = fs.readFileSync(path.join(__dirname, '..', 'tests', 'godot_native_test.gd'), 'utf8');

test('native renderer adds readable face features only where the helmet leaves the face visible', () => {
  assert.match(renderer, /func _draw_face_details\(image: Image, palette: Dictionary, seed: int, helmet_style: String/);
  assert.match(renderer, /helmet_style not in \["none", "open", "hood"\]/);
  assert.match(renderer, /face_x \+ 4, face_y \+ 4, palette\["#"\]/);
  assert.match(renderer, /face_x \+ 7, face_y \+ 4, palette\["#"\]/);
  assert.match(renderer, /match seed % 4/);
  assert.match(renderer, /_draw_face_details\(data, palette, seed, helmet, body_x \+ arm_lean, body_y\)/);
  assert.match(native, /Unhelmeted face detail pass did not render two discrete eye pixels/);
  assert.match(native, /Open-faced and closed-helmet facial detail rules were not kept distinct/);
});

test('armour material families receive discrete pixel finishing details', () => {
  assert.match(renderer, /func _draw_armor_finish\(image: Image, palette: Dictionary, armor: String/);
  for (const family of ['"plate", "segment"', '"scale", "lamellar"', '"mail"', '"leather", "hide"']) {
    assert.ok(renderer.includes(family), 'missing finish pass for ' + family);
  }
  assert.match(renderer, /_draw_armor_finish\(data, palette, armor,/);
  assert.match(renderer, /Small brass rivets and a raised center ridge/);
  assert.match(renderer, /Offset glints catch the upper edge of alternating scales/);
});
