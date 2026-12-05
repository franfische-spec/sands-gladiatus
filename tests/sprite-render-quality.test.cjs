'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const sprites = fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'style.css'), 'utf8');

test('gladiator art is rendered at three-times source resolution without changing logical proportions', () => {
  assert.match(sprites, /const W = 128, H = 160, RENDER_SCALE = 3/);
  assert.match(sprites, /canvas\.width = W \* RENDER_SCALE; canvas\.height = H \* RENDER_SCALE;/);
  assert.match(sprites, /c\.scale\(RENDER_SCALE, RENDER_SCALE\)/);
  assert.match(sprites, /renderScale:RENDER_SCALE,pixelWidth:W\*RENDER_SCALE,pixelHeight:H\*RENDER_SCALE/);
});

test('fighter rendering uses smooth sampling and preserves high-resolution portrait crops', () => {
  assert.match(sprites, /c\.imageSmoothingEnabled = true/);
  assert.match(sprites, /c\.imageSmoothingQuality = 'high'/);
  assert.match(sprites, /crop\.width=44\*RENDER_SCALE;crop\.height=52\*RENDER_SCALE/);
  assert.match(sprites, /ctx\.drawImage\(canvas,43\*RENDER_SCALE,4\*RENDER_SCALE,44\*RENDER_SCALE,56\*RENDER_SCALE/);
  assert.match(sprites, /globalCompositeOperation='source-atop'/);
  assert.match(sprites, /surfaceLight\.addColorStop/);
});

test('CSS displays the new fighter render as smooth illustrated art rather than enlarged pixel art', () => {
  assert.match(styles, /\.pixel-sprite \.pixel-art \{[\s\S]*?image-rendering: auto;/);
  assert.match(styles, /\.fighter-sprite \.sprite-art,\.pixel-sprite \.pixel-art \{\s*image-rendering:auto;/);
  assert.doesNotMatch(styles, /\.fighter-sprite \.sprite-art,\.pixel-sprite \.pixel-art \{[^}]*image-rendering:pixelated/);
});

test('exposed gladiator anatomy receives deterministic muscle and facial contour detail', () => {
  assert.match(sprites, /Fine biceps, triceps and deltoid contours/);
  assert.match(sprites, /moveTo\(36,68\); c\.quadraticCurveTo\(41,65,48,70\)/);
  assert.match(sprites, /moveTo\(83,65\); c\.quadraticCurveTo\(91,66,96,75\)/);
  assert.match(sprites, /moveTo\(54,35\); c\.quadraticCurveTo\(56,40,59,42\)/);
  assert.match(sprites, /c\.globalAlpha=\.38/);
  assert.match(sprites, /c\.globalAlpha=\.34/);
});
