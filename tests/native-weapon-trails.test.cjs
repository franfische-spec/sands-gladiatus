'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const fighter = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'pixel_fighter.gd'), 'utf8');
const native = fs.readFileSync(path.join(__dirname, '..', 'tests', 'godot_native_test.gd'), 'utf8');

test('native strike and riposte draw crisp weapon-family trails on the pixel grid', () => {
  assert.match(fighter, /func _weapon_trail_profile\(\) -> Dictionary/);
  assert.match(fighter, /func _draw\(\) -> void:[\s\S]*?animation_phase not in \["strike", "riposte"\]/);
  assert.match(fighter, /var path_points: Array\[Vector2\] = \[\]/);
  assert.match(fighter, /var border_width := 3\.0 if family == "heavy" else 2\.0 if family in \["blade", "thrust", "rapid"\] else 1\.0/);
  assert.match(fighter, /draw_line\(path_points\[point_index\], path_points\[point_index \+ 1\], edge_color, border_width, false\)/);
  assert.match(fighter, /draw_line\(path_points\[point_index\], path_points\[point_index \+ 1\], trail_color, trail_width, false\)/);
  assert.match(fighter, /if facing_left:[\s\S]*?point\.x = 32\.0 - point\.x/);
  assert.match(fighter, /queue_redraw\(\)/);
});

test('the native renderer distinguishes blade, spear, heavy and rapid weapon trails', () => {
  for (const family of ['"blade"', '"thrust"', '"heavy"', '"rapid"', '"projectile"']) {
    assert.ok(fighter.includes('"family": ' + family), 'missing trail family ' + family);
  }
  assert.match(native, /Sword attacks did not select the distinct curved slash trail/);
  assert.match(native, /Spear attacks did not select the straight thrust trail/);
  assert.match(native, /Heavy weapon attacks did not select the committed arc trail/);
  assert.match(native, /Dual-blade attacks did not select the paired rapid-cut trails/);
});

test('weapon trails use authored multi-point pixel arcs instead of a single straight chord', () => {
  assert.match(fighter, /"path": \[Vector2i\(19, 8\), Vector2i\(24, 7\), Vector2i\(28, 12\), Vector2i\(30, 21\)\]/);
  assert.match(fighter, /"path": \[Vector2i\(22, 21\), Vector2i\(25, 20\), Vector2i\(29, 19\), Vector2i\(32, 19\)\]/);
  assert.match(fighter, /"path": \[Vector2i\(18, 7\), Vector2i\(22, 7\), Vector2i\(27, 12\), Vector2i\(30, 21\)\]/);
  assert.match(native, /Sword slash trail did not retain its four-point curved pixel arc/);
  assert.match(native, /Spear thrust trail was widened beyond its narrow straight profile/);
  assert.match(native, /Heavy impact trail did not retain its wider committed stroke/);
});
