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
  assert.match(sprites, /const renderScale = options\.renderScale === MOTION_RENDER_SCALE \? MOTION_RENDER_SCALE : RENDER_SCALE/);
  assert.match(sprites, /canvas\.width = W \* renderScale; canvas\.height = H \* renderScale;/);
  assert.match(sprites, /c\.scale\(renderScale, renderScale\)/);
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

test('school identity pass adds layered face planes, skin detail and distinct facial marks', () => {
  assert.match(sprites, /P34: layered facial planes/);
  assert.match(sprites, /quadraticCurveTo\(57,26,61,28\)/);
  assert.match(sprites, /quadraticCurveTo\(65,48,71,46\)/);
  assert.match(sprites, /schoolId==='spartan'/);
  assert.match(sprites, /schoolId==='samurai'/);
  assert.match(sprites, /schoolId==='norse_raider'/);
  assert.match(sprites, /schoolId==='pugilist'/);
  assert.match(sprites, /Seeded facial-hair variants/);
  assert.match(sprites, /options\.classId==='norse_raider'/);
  assert.match(sprites, /options\.classId==='samurai'/);
  assert.match(sprites, /options\.classId==='pugilist'/);
});

test('default school helmets receive restrained material edge and crest detailing', () => {
  assert.match(sprites, /helmetHighlight=kit\.light/);
  assert.match(sprites, /kit\.helmet==='crest'\|\|kit\.helmet==='high'/);
  assert.match(sprites, /kit\.helmet==='closed'\|\|kit\.helmet==='nasal'/);
  assert.match(sprites, /kit\.helmet==='kabuto'/);
  assert.match(sprites, /if\(!headItem && kit\.helmet!=='none' && kit\.helmet!=='open'\)/);
});

test('heavy and lean school builds change silhouette width without changing character height', () => {
  assert.match(sprites, /const bodyWidth = heavy \? 1\.04 : \.96/);
  assert.match(sprites, /c\.scale\(heavy \? 1\.025 : \.975,1\)/);
  assert.equal((sprites.match(/c\.scale\(bodyWidth,1\)/g) || []).length, 2);
  assert.match(sprites, /Match armor and shoulder pieces to the underlying fighter's physical build/);
});


test('all gladiator schools can render deterministic 24-frame articulated movement atlases', () => {
  assert.match(sprites, /MOTION_FRAME_COUNT = 24/);
  assert.match(sprites, /function renderSequence\(options = \{\}\)/);
  assert.match(sprites, /sequenceFrame: \(index \+ offset\) % MOTION_FRAME_COUNT/);
  assert.match(sprites, /motionPath = \[/);
  assert.match(sprites, /const names = \['body','leg','arm','weapon','shield'\]/);
  assert.match(sprites, /poseMotion\[name\] = from\[index\] \+ \(to\[index\] - from\[index\]\) \* eased/);
  assert.match(sprites, /sequenceCache\.size >= 64/);
  assert.match(sprites, /MOTION_RENDER_SCALE = 2/);
});

test('movement choreography varies by weapon family and preserves a continuous weight shift', () => {
  assert.match(sprites, /weaponPose === 'thrust'/);
  assert.match(sprites, /weaponPose === 'heavy'/);
  assert.match(sprites, /weaponPose === 'ranged'/);
  assert.match(sprites, /weaponPose === 'unarmed'/);
  assert.match(sprites, /Math\.sin\(cycle \* 2 \+ 2\.1\)/);
  assert.match(sprites, /attackWeight/);
});

test('sprite material lighting adds a warm key, far-side falloff, rim catch and soft foot shadows', () => {
  assert.match(sprites, /keyLight=c\.createRadialGradient/);
  assert.match(sprites, /farSideShade=c\.createLinearGradient/);
  assert.match(sprites, /rimCatch=c\.createLinearGradient/);
  assert.match(sprites, /groundShadow\s*=\s*c\.createRadialGradient/);
  assert.match(sprites, /ellipse\(48 \+ shadowShift/);
});

test('the production fighter markup uses the sequence atlas and CSS has a reduced-motion fallback', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  assert.match(game, /window\.LudusSprites\.renderSequence\(spriteOptions\)/);
  assert.match(game, /sprite-sequence-art/);
  assert.match(game, /--fighter-sequence:url/);
  assert.match(styles, /background-size:2400% 100%/);
  assert.match(styles, /animation:gladiator-motion-atlas var\(--fighter-motion-duration/);
  assert.match(styles, /@keyframes gladiator-motion-atlas/);
  assert.match(styles, /\.fighter-sprite \.sprite-sequence-art \{[\s\S]*?animation:none !important/);
});
