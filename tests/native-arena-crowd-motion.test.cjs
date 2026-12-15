'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const stage = fs.readFileSync(path.join(root, 'scripts', 'arena_stage.gd'), 'utf8');
const crowd = fs.readFileSync(path.join(root, 'scripts', 'arena_crowd_overlay.gd'), 'utf8');

test('native arena crowd animates independently at a restrained 12 Hz cadence', () => {
  assert.match(stage, /const CROWD_OVERLAY_SCRIPT = preload\("res:\/\/scripts\/arena_crowd_overlay\.gd"\)/);
  assert.match(stage, /var _crowd_overlay: ArenaCrowdOverlay/);
  assert.match(stage, /_crowd_overlay = CROWD_OVERLAY_SCRIPT\.new\(\)/);
  assert.match(crowd, /var _ambient_redraw_clock := 0\.0/);
  assert.match(crowd, /_ambient_redraw_clock >= 1\.0 \/ 12\.0/);
  assert.match(crowd, /var rhythm := _clock \* \(1\.15 \+ float\(person % 5\) \* 0\.09\)/);
  assert.match(crowd, /var bob := 0\.0 if _reduced_motion else roundf\(maxf\(0\.0, sin\(rhythm\)\) \* 1\.0\)/);
  assert.match(crowd, /var body_y := roundf\(y \+ 8\.0[\s\S]*?\+ bob\)/);
  assert.doesNotMatch(stage, /_ambient_redraw_clock/);
});

test('only sparse spectators cheer, preserving Domina-like arena readability', () => {
  assert.match(crowd, /var cheering := not _reduced_motion and person % 7 == tier % 7/);
  assert.match(crowd, /draw_rect\(Rect2\(x \+ 3\.0, body_y - 4\.0, 1\.0, 4\.0\)/);
  assert.match(crowd, /draw_rect\(Rect2\(x \+ 3\.0, body_y - 5\.0, 2\.0, 1\.0\)/);
});

test('ambient crowd motion and cheering stop under reduced-motion settings', () => {
  assert.match(crowd, /if _reduced_motion:\s*\n\s*return/);
  assert.match(crowd, /var bob := 0\.0 if _reduced_motion/);
  assert.match(crowd, /var cheering := not _reduced_motion/);
  assert.match(stage, /_crowd_overlay\.set_reduced_motion\(value\)/);
});

test('crowd silhouettes keep individual heads, hair, waving and the Roman arcade layering', () => {
  assert.match(crowd, /var count := 76/);
  assert.match(crowd, /var skin_palette := \[/);
  assert.match(crowd, /var hair_palette := \[/);
  assert.match(crowd, /var sway := 0\.0 if _reduced_motion/);
  assert.match(crowd, /x = roundf\(x \+ sway\)/);
  assert.match(crowd, /draw_rect\(Rect2\(x \+ 1\.0, body_y - 2\.0, 2\.0, 2\.0\), skin\)/);
  assert.match(crowd, /var waving := not _reduced_motion/);
  assert.match(crowd, /func _draw\\(\\) -> void:[\\s\\S]*?_draw_gallery_arches[\\s\\S]*?for tier in range\\(6\\):[\\s\\S]*?_draw_audience_row[\\s\\S]*?_draw_house_banners[\\s\\S]*?_draw_torches/);
  assert.match(crowd, /func _draw_torches/);
  assert.match(crowd, /sin\(_clock \* 9\.0 \+ side\)/);
});
