'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const renderer = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'pixel_template_renderer.gd'), 'utf8');
const native = fs.readFileSync(path.join(__dirname, '..', 'tests', 'godot_native_test.gd'), 'utf8');

test('open faces carry one readable eye, a projecting nose and identity-seeded beard planes', () => {
  assert.match(renderer, /func _draw_face_details\(image: Image, palette: Dictionary, seed: int, helmet_style: String/);
  assert.match(renderer, /helmet_style not in \["none", "open", "hood"\]/);
  assert.match(renderer, /One opponent-facing eye, a projecting nose and a jawline/);
  assert.match(renderer, /face_x \+ 6, face_y \+ 4, palette\["#"\]/);
  assert.match(renderer, /Split moustache and pointed beard/);
  assert.match(renderer, /Full close-cropped beard with a lighter chin break/);
  assert.match(native, /Unhelmeted side-profile face did not render one opponent-facing eye and a projecting nose/);
});

test('armor material families receive distinct pixel finishing and anatomy details', () => {
  assert.match(renderer, /func _draw_armor_finish\(image: Image, palette: Dictionary, armor: String/);
  for (const family of ['"plate"', '"segment"', '"scale", "lamellar"', '"mail"', '"leather", "hide"', '"mesh"']) {
    assert.ok(renderer.includes(family), 'missing finish pass for ' + family);
  }
  assert.match(renderer, /A shaped breastplate: rolled rim, raised sternum and paired hammered rivets/);
  assert.match(renderer, /Three overlapping horizontal lames/);
  assert.match(renderer, /Small overlapping scale rows/);
  assert.match(renderer, /Alternating chain rings/);
  assert.match(renderer, /Stitched seams, worn grain and brass lacing/);
  assert.match(renderer, /func _draw_bare_torso_finish/);
  assert.match(renderer, /func _draw_tunic_finish/);
});

test('metal helmets carry a restrained light-facing glint on the native pixel grid', () => {
  assert.match(renderer, /tiny hard highlight gives the iron crown a readable light-facing plane at 32x40/);
  assert.match(renderer, /_pixel_line\(image, head_x \+ 1, head_y \+ 1, head_x \+ 3, head_y, palette\["k"\]\)/);
  assert.match(renderer, /_set_pixel_safe\(image, head_x \+ 4, head_y \+ 1, palette\["j"\]\)/);
});
