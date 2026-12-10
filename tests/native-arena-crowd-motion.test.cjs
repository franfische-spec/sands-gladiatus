'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const stage = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'arena_stage.gd'), 'utf8');

test('native arena crowd has restrained, deterministic pixel-scale movement', () => {
  assert.match(stage, /var _ambient_redraw_clock := 0\.0/);
  assert.match(stage, /_ambient_redraw_clock >= 1\.0 \/ 12\.0/);
  assert.match(stage, /var rhythm := _clock \* \(1\.15 \+ float\(person % 5\) \* 0\.09\)/);
  assert.match(stage, /var bob := 0\.0 if _reduced_motion else roundf\(maxf\(0\.0, sin\(rhythm\)\) \* 1\.0\)/);
  assert.match(stage, /var body_y := roundf\(y \+ 8\.0[\s\S]*?\+ bob\)/);
});

test('only sparse spectators cheer, preserving Domina-like arena readability', () => {
  assert.match(stage, /var cheering := not _reduced_motion and person % 7 == tier % 7/);
  assert.match(stage, /draw_rect\(Rect2\(x \+ 3\.0, body_y - 4\.0, 1\.0, 4\.0\)/);
  assert.match(stage, /draw_rect\(Rect2\(x \+ 3\.0, body_y - 5\.0, 2\.0, 1\.0\)/);
});

test('ambient crowd motion and cheering stop under reduced-motion settings', () => {
  assert.match(stage, /if not _reduced_motion:[\s\S]*?_ambient_redraw_clock/);
  assert.match(stage, /var bob := 0\.0 if _reduced_motion/);
  assert.match(stage, /var cheering := not _reduced_motion/);
});

test('crowd silhouettes use distinct whole-pixel heads, hair and restrained side-to-side motion', () => {
  assert.match(stage, /var count := 76/);
  assert.match(stage, /var skin_palette := \[/);
  assert.match(stage, /var hair_palette := \[/);
  assert.match(stage, /var sway := 0\.0 if _reduced_motion/);
  assert.match(stage, /x = roundf\(x \+ sway\)/);
  assert.match(stage, /draw_rect\(Rect2\(x \+ 1\.0, body_y - 2\.0, 2\.0, 2\.0\), skin\)/);
  assert.match(stage, /var waving := not _reduced_motion/);
});
