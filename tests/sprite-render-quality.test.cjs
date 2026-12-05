'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const sprites = fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'style.css'), 'utf8');

test('gladiators are rasterized on a compact 64x80 pixel-art grid before sharp upscaling', () => {
  assert.match(sprites, /const W = 128, H = 160, RENDER_SCALE = 3/);
  assert.match(sprites, /PIXEL_ART_SCALE = 0\.5/);
  assert.match(sprites, /pixelCanvas\.width = Math\.round\(W \* PIXEL_ART_SCALE\)/);
  assert.match(sprites, /pixelCanvas\.height = Math\.round\(H \* PIXEL_ART_SCALE\)/);
  assert.match(sprites, /c\.scale\(PIXEL_ART_SCALE, PIXEL_ART_SCALE\)/);
  assert.match(sprites, /outputContext\.imageSmoothingEnabled = false/);
  assert.match(sprites, /outputContext\.drawImage\(pixelCanvas, 0, 0, outputCanvas\.width, outputCanvas\.height\)/);
  assert.match(sprites, /pixelArt:Object\.freeze\(\{baseWidth:Math\.round\(W\*PIXEL_ART_SCALE\),baseHeight:Math\.round\(H\*PIXEL_ART_SCALE\)/);
  assert.match(sprites, /renderScale:RENDER_SCALE,pixelWidth:W\*RENDER_SCALE,pixelHeight:H\*RENDER_SCALE/);
});

test('fighter portraits preserve pixel clusters through native-size crop sampling', () => {
  assert.match(sprites, /ctx\.imageSmoothingEnabled=false/);
  assert.match(sprites, /crop\.width=44\*RENDER_SCALE;crop\.height=52\*RENDER_SCALE/);
  assert.match(sprites, /ctx\.drawImage\(canvas,43\*RENDER_SCALE,4\*RENDER_SCALE,44\*RENDER_SCALE,56\*RENDER_SCALE/);
  assert.match(sprites, /globalCompositeOperation='source-atop'/);
  assert.match(sprites, /surfaceLight\.addColorStop/);
});

test('production fighter sprites use nearest-neighbour sampling at roster and arena scale', () => {
  assert.match(styles, /\.pixel-sprite \.pixel-art \{[\s\S]*?image-rendering: pixelated;/);
  assert.match(styles, /\.fighter-sprite \.sprite-art,\.pixel-sprite \.pixel-art \{\s*image-rendering:pixelated;/);
  assert.match(styles, /\.fighter-sprite \.sprite-sequence-art[\s\S]*?image-rendering:pixelated;/);
  assert.doesNotMatch(styles, /\.fighter-sprite \.sprite-sequence-art[^}]*image-rendering:auto/);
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
  assert.match(sprites, /quadraticCurveTo\(57,26\+faceStyle\.browSlope\*\.25,61,28\+faceStyle\.browSlope\*\.1\)/);
  assert.match(sprites, /quadraticCurveTo\(65,46\+faceStyle\.mouthDrop\*\.35,71,46\)/);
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

test('identity-seeded physiques keep gladiators athletic, tapered and individually proportioned', () => {
  assert.ok(sprites.includes('PHYSIQUE_PROFILES = Object.freeze'));
  assert.ok(sprites.includes("const physique = PHYSIQUE_PROFILES[hash(seed + '|physique')"));
  assert.ok(sprites.includes('const bodyWidth = physique.torso * (heavy ? 1.015 : .985)'));
  assert.equal((sprites.match(/c\.scale\(bodyWidth,1\)/g) || []).length, 2);
  assert.equal((sprites.match(/c\.scale\(physique\.legs,1\)/g) || []).length, 2);
  assert.ok(sprites.includes('physique.waist'));
  assert.ok(sprites.includes('rect(48,109,32,6,leather)'));
  assert.ok(sprites.includes('poly([[44,64],[52,56],[76,56],[84,64],[81,103]'));
});

test('fighter faces receive identity-seeded expressions, jaw shapes, hairstyles and facial hair', () => {
  assert.ok(sprites.includes('FACE_VARIANTS = Object.freeze'));
  assert.ok(sprites.includes("const faceStyle = FACE_VARIANTS[hash(seed + '|face')"));
  assert.ok(sprites.includes('faceStyle.browSlope'));
  assert.ok(sprites.includes('faceStyle.jaw'));
  assert.ok(sprites.includes('width:.81,height:.82'));
  assert.ok(sprites.includes('faceStyle.mouthDrop'));
  assert.ok(sprites.includes('faceStyle.mouthOpen'));
  assert.ok(sprites.includes('const closedHelmet ='));
  assert.ok(sprites.includes('line(55,30+faceStyle.eyeY*.35'));
  assert.ok(sprites.includes("const hairStyle=hash(seed+'|hair')"));
  assert.ok(sprites.includes("const beardStyle=hash(seed+'|beard')"));
  assert.ok(sprites.includes('c.quadraticCurveTo(79+faceStyle.jaw,49,67,53)'));
});

test('silhouette contours use softened round joins rather than thick comic outlines', () => {
  assert.ok(sprites.includes('c.lineWidth=Math.max(.7,width*.72)'));
  assert.ok(sprites.includes("c.lineCap='round'"));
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
