'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const sprites = fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'style.css'), 'utf8');

test('gladiators use a 32x40 authored grid enlarged exactly four times', () => {
  assert.match(sprites, /const W=32,H=40,SCALE=4/);
  assert.match(sprites, /hand-authored-32x40-4x-v1/);
  assert.match(sprites, /output.width=W\\*SCALE;output.height=H\\*SCALE/);
  assert.match(sprites, /outputContext.imageSmoothingEnabled=false/);
  assert.match(sprites, /outputContext.drawImage\\(logical,0,0,W\\*SCALE,H\\*SCALE\\)/);
});

test('character construction uses separate hand-authored pixel maps for body and equipment', () => {
  for (const layer of ['face','hair','arm','leg','foot','tunic','pteruges','belt','neck','greave']) {
    assert.match(sprites, new RegExp('\\\\b'+layer+':\\\\['));
  }
  for (const layer of ['plate','segment','scale','mail','lamellar','leather','hide','mesh']) {
    assert.match(sprites, new RegExp('\\\\b'+layer+':\\\\['));
  }
  for (const layer of ['crest','closed','high','attic','nasal','open','hood','kabuto']) {
    assert.match(sprites, new RegExp('\\\\b'+layer+':\\\\['));
  }
  assert.match(sprites, /stamp\\(data,ARMOUR_ART\\[armor\\]/);
  assert.match(sprites, /drawHelmet\\(data,palette,helmetFamily/);
  assert.match(sprites, /drawShield\\(data,palette,shieldFamily/);
  assert.match(sprites, /drawWeapon\\(data,weaponFamily/);
});

test('all sixteen schools carry their own helmet, armour, shield and weapon templates', () => {
  assert.match(sprites, /const SCHOOL_LAYER_MAPS=Object\\.freeze/);
  for (const school of ['murmillo','secutor','thraex','hoplomachus','provocator','retiarius','dimachaerus','bestiarius','laquearius','scissor','samurai','norse_raider','sagittarius','ballistarius','pugilist','spartan']) {
    assert.match(sprites, new RegExp('\\\\b'+school+':\\\\{'));
  }
  assert.match(sprites, /helmet:kit\\.helmet,armor:kit\\.armor,shield:kit\\.shield,weapon:kit\\.weapon/);
});

test('materials use three-tone ramps with a dark contour and no gradients', () => {
  assert.match(sprites, /const SKIN_RAMPS=Object\\.freeze/);
  assert.match(sprites, /const HAIR_RAMPS=Object\\.freeze/);
  assert.match(sprites, /const INK='#191719'/);
  assert.doesNotMatch(sprites, /createLinearGradient|createRadialGradient|quadraticCurveTo|bezierCurveTo/);
});

test('the 24-frame atlas is built from discrete pixel pose descriptors', () => {
  assert.match(sprites, /const POSE_FRAMES=Object\\.freeze\\(\\[/);
  assert.match(sprites, /const MOTION_FRAME_COUNT=24/);
  assert.match(sprites, /POSE_FRAMES\\[frameIndex\\]/);
  assert.match(sprites, /sequenceFrame:\\(index\\+offset\\)%MOTION_FRAME_COUNT/);
  assert.match(sprites, /context\\.imageSmoothingEnabled=false/);
  assert.doesNotMatch(sprites, /Math\\.sin|Math\\.cos|interpolat/);
});

test('weapon families have discrete guard, wind-up, strike, thrust and recovery tracks', () => {
  for (const pose of ['guard','high','windup','strike','thrust','follow','recover','low','evade']) {
    assert.match(sprites, new RegExp(pose+':\\\\['));
  }
  for (const family of ['trident','spear','axe','bow','crossbow','cestus','scissor','twin','blade']) {
    assert.ok(sprites.includes("'"+family+"'"),'missing weapon family '+family);
  }
  assert.match(sprites, /function pixelLine\\(/);
  assert.match(sprites, /function drawWeapon\\(/);
});

test('equipment continues resolving from the shared catalogue and changes visible layers', () => {
  assert.match(sprites, /function resolveEquipmentAppearance/);
  assert.match(sprites, /CORE_EQUIPMENT_CATALOG\\[id\\]/);
  for (const slot of ['chest','head','shield','weapon','shoulders','legs','waist']) {
    assert.match(sprites, new RegExp('loadout\\\\.'+slot));
  }
});

test('the active renderer no longer contains the clip-art vector painter', () => {
  assert.doesNotMatch(sprites, /function paint\\(/);
  assert.doesNotMatch(sprites, /function poly\\(/);
  assert.doesNotMatch(sprites, /createLinearGradient|createRadialGradient|quadraticCurveTo|bezierCurveTo/);
  assert.match(sprites, /function drawFighter\\(/);
  assert.match(sprites, /logicalContext\\.putImageData/);
});

test('production fighter sprites are displayed with nearest-neighbour sampling', () => {
  assert.match(styles, /\\.pixel-sprite \\.pixel-art \\{[\\s\\S]*?image-rendering: pixelated;/);
  assert.match(styles, /\\.fighter-sprite \\.sprite-art,\\.pixel-sprite \\.pixel-art \\{\\s*image-rendering:pixelated;/);
  assert.match(styles, /\\.fighter-sprite \\.sprite-sequence-art[\\s\\S]*?image-rendering:pixelated;/);
  assert.doesNotMatch(styles, /\\.fighter-sprite \\.sprite-sequence-art[^}]*image-rendering:auto/);
});

test('portrait crops remain sharp and game.js uses the 24-frame production atlas', () => {
  assert.match(sprites, /context\\.imageSmoothingEnabled=false/);
  assert.match(sprites, /context\\.drawImage\\(canvas,20,0,88,104,0,0,88,104\\)/);
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  assert.match(game, /window\\.LudusSprites\\.renderSequence\\(spriteOptions\\)/);
  assert.match(game, /sprite-sequence-art/);
  assert.match(game, /--fighter-sequence:url/);
  assert.match(styles, /background-size:2400% 100%/);
  assert.match(styles, /animation:gladiator-motion-atlas var\\(--fighter-motion-duration/);
  assert.match(styles, /@keyframes gladiator-motion-atlas/);
  assert.match(styles, /\\.fighter-sprite \\.sprite-sequence-art \\{[\\s\\S]*?animation:none !important/);
});
