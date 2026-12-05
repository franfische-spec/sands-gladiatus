'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'visual-qa.html'), 'utf8');
const sprites = fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

test('visual QA page previews every authored school silhouette through the production renderer', () => {
  const schools = ['murmillo','secutor','thraex','hoplomachus','provocator','retiarius','dimachaerus','bestiarius','laquearius','scissor','samurai','norse_raider','sagittarius','ballistarius','pugilist','spartan'];
  for (const school of schools) {
    assert.match(page, new RegExp("'" + school + "'"));
    assert.match(sprites, new RegExp('^\\s*' + school + ':', 'm'));
  }
  assert.match(page, /window\.LudusSprites\.renderSequence\(options\)/);
  assert.match(page, /className='sequence-art'/);
});

test('visual QA page compares all live articulated combat poses and stage contrast', () => {
  for (const pose of ['idle','strike','riposte','parry','evade','hit','guard']) {
    assert.match(page, new RegExp('value="' + pose + '"'));
  }
  assert.match(page, /data-stage="sand"/);
  assert.match(page, /data-stage="slate"/);
  assert.match(page, /data-stage="linen"/);
  assert.match(page, /prefers-reduced-motion:reduce/);
});

test('visual QA page is included in desktop packages', () => {
  assert.ok(pkg.build.files.includes('visual-qa.html'));
});

test('choreography preview can cycle poses and respects reduced-motion settings', () => {
  assert.match(page, /id="cycle"/);
  assert.match(page, /const choreography=\['idle','strike','riposte','parry','evade','hit','guard'\]/);
  assert.match(page, /window\.setInterval/);
  assert.match(page, /prefers-reduced-motion: reduce/);
  assert.match(page, /function stopCycle\(\)/);
  assert.match(page, /pagehide/);
});

test('gallery compares seeded appearance variants through the production renderer', () => {
  assert.match(page, /id="variant"/);
  for (const seed of ['1','2','3','4','5','6']) assert.match(page, new RegExp('value="' + seed + '"'));
  assert.match(page, /seed:'visual-qa-'\+school\+'-'\+variant\.value/);
  assert.match(page, /variant\.addEventListener\('change',draw\)/);
});


test('visual QA renders the production 24-frame atlas with an accessible reduced-motion fallback', () => {
  assert.match(page, /background-size:2400% 100%/);
  assert.match(page, /steps\(24,end\) infinite/);
  assert.match(page, /@media\(prefers-reduced-motion:reduce\)\{\.stage \.sequence-art\{animation:none!important/);
  assert.match(page, /paintSequence\(art,school,selected\)/);
  assert.match(page, /--motion-duration/);
});
