'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const fighter = fs.readFileSync(path.join(root, 'scripts/pixel_fighter.gd'), 'utf8');
const nativeTests = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8');

test('native animation follows phase-specific authored sequences instead of looping all atlas frames', () => {
  assert.match(fighter, /"strike":[\s\S]*?return \[6, 7, 8, 9, 10, 11\]/);
  assert.match(fighter, /"recover":[\s\S]*?return \[12, 13, 14, 15, 16, 17\]/);
  assert.match(fighter, /"parry":[\s\S]*?return \[3, 4, 5, 7, 10, 11\]/);
  assert.match(fighter, /"evade":[\s\S]*?return \[20, 21, 22, 21, 20, 23\]/);
  assert.match(fighter, /animation_frames = _track_for_phase\(normalized\)/);
  assert.match(fighter, /animation_loops = normalized in \["idle", "guard", "stagger"\]/);
  assert.doesNotMatch(fighter, /frame_cursor = \(frame_cursor \+ 1\) % textures\.size\(\)/);
});

test('knockdowns rotate the nearest-neighbour sprite horizontally and restore on recovery', () => {
  assert.match(fighter, /if animation_phase == "fallen":[\s\S]*?sprite\.centered = true[\s\S]*?sprite\.rotation = PI \* 0\.5 if facing_left else -PI \* 0\.5/);
  assert.match(fighter, /else:[\s\S]*?sprite\.centered = false[\s\S]*?sprite\.rotation = 0\.0/);
  assert.match(nativeTests, /horizontal knockdown pose/);
  assert.match(nativeTests, /upright sprite transform/);
});
