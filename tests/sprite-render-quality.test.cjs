'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const sprites = fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
const api = require('../game-sprites.js');

test('gladiators use a 32x40 authored grid enlarged exactly four times', () => {
  assert.ok(sprites.includes('const W=32,H=40,SCALE=4'));
  assert.ok(sprites.includes("hand-authored-32x40-4x-v1"));
  assert.ok(sprites.includes('output.width=W*SCALE;output.height=H*SCALE'));
  assert.ok(sprites.includes('outputContext.imageSmoothingEnabled=false'));
  assert.ok(sprites.includes('outputContext.drawImage(logical,0,0,W*SCALE,H*SCALE)'));
  assert.deepEqual(api.pixelArt, {
    width:32,height:40,scale:4,outputWidth:128,outputHeight:160,
    enlargement:'nearest-neighbour',version:'hand-authored-32x40-4x-v1',characterHeight:32,
    titanScale:{x:1.15,y:1.14},
    layers:['body','skin','tunic','helmet','armor','shield','weapon','offhand','wounds'],
    schools:Object.keys(api.KITS)
  });
});

test('the renderer exposes sixteen independent school layer configurations', () => {
  assert.equal(Object.keys(api.KITS).length,16);
  assert.equal(Object.keys(api.templates.schools).length,16);
  for (const [school,kit] of Object.entries(api.KITS)) {
    assert.ok(kit.helmet && kit.armor && kit.shield && kit.weapon, school+' must define four school layers');
    assert.deepEqual(api.templates.schools[school], {
      helmet:kit.helmet,armor:kit.armor,shield:kit.shield,weapon:kit.weapon
    });
  }
});

test('characters are assembled from distinct bitmap body and equipment layers', () => {
  for (const token of ['const PIXEL_LAYERS=Object.freeze','const ARMOUR_ART=Object.freeze','const HELMET_ART=Object.freeze','const SHIELD_ART=Object.freeze']) {
    assert.ok(sprites.includes(token), 'missing '+token);
  }
  for (const token of ['neck:[','face:[','hair:[','arm:[','leg:[','foot:[','tunic:[','pteruges:[','belt:[','greave:[']) {
    assert.ok(sprites.includes(token), 'missing pixel map '+token);
  }
  for (const token of ['stamp(data,PIXEL_LAYERS.tunic','stamp(data,ARMOUR_ART[armor]','drawHelmet(data,palette','drawShield(data,palette','drawWeapon(data,weapon','drawOffhand(data,loadout.offhandWeapon.style']) {
    assert.ok(sprites.includes(token), 'missing layer composition '+token);
  }
});

test('bitmap contour and skin symbols resolve to concrete ramp colors', () => {
  const palette = sprites.slice(sprites.indexOf('function materialPalette'),sprites.indexOf('function stamp'));
  for (const token of ["K:INK","S:skin[0]","M:skin[1]","H:skin[2]","d:kit.shade","c:kit.cloth","l:kit.light","b:kit.metal","g:kit.metalLight"]) {
    assert.ok(palette.includes(token),'missing bitmap material token '+token);
  }
});

test('material ramps have three explicit tones and a dark pixel contour', () => {
  assert.ok(sprites.includes('const SKIN_RAMPS=Object.freeze'));
  assert.ok(sprites.includes('const HAIR_RAMPS=Object.freeze'));
  assert.ok(sprites.includes("INK='#191719'"));
  assert.doesNotMatch(sprites,/createLinearGradient|createRadialGradient|quadraticCurveTo|bezierCurveTo/);
});

test('the animated atlas contains exactly 24 discrete pose compositions', () => {
  assert.equal((sprites.split('{body:').length-1),24);
  assert.equal(api.templates.frames.length,24);
  assert.equal(api.motion.frames,24);
  assert.ok(sprites.includes('POSE_FRAMES[frameIndex]'));
  assert.ok(sprites.includes('sequenceFrame:(index+offset)%MOTION_FRAME_COUNT'));
  assert.doesNotMatch(sprites,/Math\.sin|Math\.cos|interpolat/);
  assert.ok(sprites.includes('context.imageSmoothingEnabled=false'));
  assert.ok(sprites.includes('data=fitSilhouette(data,32)'));
  assert.ok(sprites.includes('function fitSilhouette(data,targetHeight=32)'));
  assert.equal(api.pixelArt.characterHeight,32);
});

test('weapon families use discrete pixel tracks for guard, wind-up, attack and recovery', () => {
  for (const family of ['trident','spear','axe','bow','crossbow','cestus','scissor','twin','blade']) {
    assert.ok(sprites.includes("'" + family + "'"),'missing weapon family '+family);
  }
  for (const pose of ["guard:[","high:[","windup:[","strike:[","thrust:[","follow:[","recover:[","low:[","evade:["]) {
    assert.ok(sprites.includes(pose),'missing weapon pose '+pose);
  }
  assert.ok(sprites.includes('function pixelLine('));
  assert.ok(sprites.includes('function drawWeapon('));
});

test('shared equipment catalogue still resolves head, chest, shield, weapon and armour pieces', () => {
  const kit=api.resolveEquipmentAppearance({weapon:'gladius',head:'galea',chest:'lorica',shield:'scutum',legs:'greaves',shoulders:'bronzePauldron',waist:'pteruges'});
  for (const slot of ['weapon','head','chest','shield','legs','shoulders','waist']) assert.ok(kit[slot],slot+' should resolve');
});

test('the active renderer no longer contains the clip-art vector painter', () => {
  assert.ok(!sprites.includes('function paint('));
  assert.ok(!sprites.includes('function poly('));
  assert.doesNotMatch(sprites,/createLinearGradient|createRadialGradient|quadraticCurveTo|bezierCurveTo/);
  assert.ok(sprites.includes('function drawFighter('));
  assert.ok(sprites.includes('logicalContext.putImageData'));
});

test('production CSS preserves nearest-neighbour sampling for roster and arena sprites', () => {
  assert.ok(styles.includes('image-rendering: pixelated'));
  assert.ok(styles.includes('image-rendering:pixelated'));
  assert.ok(styles.includes('background-size:2400% 100%'));
  assert.ok(styles.includes('animation:gladiator-motion-atlas'));
});

test('all sixteen schools render opaque bitmap silhouettes and a 24-frame atlas', () => {
  const previousDocument = global.document;
  const canvases = [];
  class FakeCanvas {
    constructor() {
      this.width = 0;
      this.height = 0;
      this.pixelData = null;
      this.drawCalls = [];
      canvases.push(this);
    }
    getContext() {
      return {
        createImageData: (width,height) => ({data:new Uint8ClampedArray(width*height*4)}),
        putImageData: (imageData) => { this.pixelData = imageData.data; },
        drawImage: (source,...args) => {
          this.drawCalls.push({source,args});
          if (source.pixelData) this.pixelData = source.pixelData;
        }
      };
    }
    toDataURL() {
      let opaque = 0;
      if (this.pixelData) for (let i=3;i<this.pixelData.length;i+=4) if (this.pixelData[i]) opaque += 1;
      return 'fake-png:' + this.width + 'x' + this.height + ':' + opaque;
    }
  }
  global.document = {createElement:() => new FakeCanvas()};
  try {
    for (const classId of Object.keys(api.KITS)) {
      const url = api.render({classId,seed:'pixel-audit-'+classId});
      assert.match(url,/^fake-png:128x160:[1-9][0-9]*$/,'empty silhouette for '+classId);
    }
    const sequenceUrl = api.renderSequence({
      classId:'murmillo',seed:'pixel-atlas-audit',pose:'strike',
      gear:{weapon:'gladius',offhandWeapon:'parryingDagger',head:'galea',chest:'lorica',shield:'scutum'}
    });
    assert.match(sequenceUrl,/^fake-png:3072x160:[1-9][0-9]*$/);
    const atlas = canvases.find(canvas=>canvas.width===3072&&canvas.height===160);
    assert.ok(atlas,'the 24-frame atlas canvas was not created');
    assert.equal(atlas.drawCalls.length,24,'every atlas cell must be drawn');
    assert.ok(atlas.drawCalls.every(call=>call.source.width===128&&call.source.height===160));
  } finally {
    if (previousDocument === undefined) delete global.document;
    else global.document = previousDocument;
  }
});

test('renderer keeps the production API and browser markup contract', () => {
  assert.equal(api.render({classId:'murmillo'}),'');
  assert.equal(api.renderSequence({classId:'murmillo'}),'');
  const game=fs.readFileSync(path.join(root,'game.js'),'utf8');
  assert.ok(game.includes('window.LudusSprites.renderSequence(spriteOptions)'));
  assert.ok(game.includes('sprite-sequence-art'));
  assert.ok(game.includes('--fighter-sequence:url'));
});
