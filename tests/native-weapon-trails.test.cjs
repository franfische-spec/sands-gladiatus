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
  assert.match(fighter, /draw_line\(start\.round\(\), middle\.round\(\), edge_color, 2\.0, false\)/);
  assert.match(fighter, /draw_line\(middle\.round\(\), tip\.round\(\), trail_color, 1\.0, false\)/);
  assert.match(fighter, /if facing_left:[\s\S]*?start\.x = 32\.0 - start\.x/);
  assert.match(fighter, /queue_redraw\(\)/);
});

test('the native renderer distinguishes blade, spear, heavy and rapid weapon trails', () => {
  for (const family of ['"blade"', '"thrust"', '"heavy"', '"rapid"', '"projectile"']) {
    assert.ok(fighter.includes('{"family": ' + family), 'missing trail family ' + family);
  }
  assert.match(fighter, /Sword attacks did not select the distinct curved slash trail/);
  assert.match(native, /Spear attacks did not select the straight thrust trail/);
  assert.match(native, /Heavy weapon attacks did not select the committed arc trail/);
  assert.match(native, /Dual-blade attacks did not select the paired rapid-cut trails/);
});
