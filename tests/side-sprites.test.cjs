const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../game-side-sprites.js'), 'utf8');
const base = { KITS: {murmillo:{build:'heavy',cloth:'#933',metal:'#ba8',light:'#fff'}}, render(){return 'fallback';}, resolveEquipmentAppearance(){return {};} };
const window = { LudusSprites: base };
vm.runInNewContext(source, {window, document:undefined, Object, Array, Math, String, Number});
const sprites = window.LudusSprites;
test('side-profile renderer preserves base API and publishes the archive', () => {
  assert.equal(typeof sprites.render, 'function');
  assert.equal(typeof sprites.renderSideProfile, 'function');
  assert.equal(typeof sprites.renderSheet, 'function');
  assert.equal(sprites.poseFrameCount, 6);
  assert.equal(sprites.animationFormat, 'six-frame-articulated-v1');
  assert.deepEqual(Array.from(sprites.poseNames), ['idle','attack','feint','technique','guard','hit','dodge','fall']);
  assert.equal(sprites.galleryCount, 1500);
  assert.equal(sprites.artDirection, 'detailed-roman-pixel-art-side-profile');
});
test('gallery contains 1,500 stable unique entries across character groups', () => {
  const gallery = sprites.gallery();
  assert.equal(gallery.length, 1500);
  assert.equal(new Set(gallery.map(x=>x.id)).size, 1500);
  assert.equal(new Set(gallery.map(x=>x.seed)).size, 1500);
  for (const group of ['gladiator','civilian','soldier','politician']) assert.ok(gallery.some(x=>x.category===group), group);
  assert.equal(sprites.gallery(12).length, 12);
});
test('gallery entries are immutable and reproducible', () => {
  const first = sprites.gallery(3), second = sprites.gallery(3);
  assert.deepEqual(first.map(x=>x.id), second.map(x=>x.id));
  assert.ok(Object.isFrozen(first[0]));
});

test('renderer produces distinct cached image poses for live combat actions', () => {
  const actions = [];
  const makeCanvas = () => {
    const ctx = {};
    for (const method of ['beginPath','moveTo','lineTo','closePath','fill','stroke','fillRect','ellipse','save','restore','translate','rotate','drawImage']) {
      ctx[method] = (...args) => actions.push(method + ':' + args.join(','));
    }
    return { width:0, height:0, getContext:()=>ctx, toDataURL:()=> 'data:image/mock,' + actions.join('|') };
  };
  const mockBase = {
    KITS:{murmillo:{build:'heavy',cloth:'#933',shade:'#522',metal:'#ba8',light:'#fff',weapon:'gladius',shield:'scutum'}},
    resolveEquipmentAppearance:()=>({weapon:null,offhandWeapon:null,head:null,chest:null,shoulders:null,waist:null,legs:null,shield:null,weaponLevel:0,armorLevel:0}),
    render:()=> 'fallback'
  };
  const mockWindow={LudusSprites:mockBase};
  vm.runInNewContext(source,{window:mockWindow,document:{createElement:makeCanvas}});
  const renderer=mockWindow.LudusSprites;
  const poses=['idle','attack','feint','technique','guard','hit','dodge','fall'];
  const images=poses.map(pose=>renderer.render({classId:'murmillo',seed:'pose-test',pose}));
  assert.equal(new Set(images).size,poses.length);
  assert.ok(actions.some(action=>action.startsWith('rotate:')));
});

test('renderer exposes six-frame strips with distinct action timing', () => {
  const actions = [];
  const makeCanvas = () => {
    const ctx = {};
    for (const method of ['beginPath','moveTo','lineTo','closePath','fill','stroke','fillRect','ellipse','save','restore','translate','rotate','drawImage']) {
      ctx[method] = (...args) => actions.push(method + ':' + args.join(','));
    }
    return { width:0, height:0, getContext:()=>ctx, toDataURL:()=> 'data:image/mock,' + actions.join('|') };
  };
  const mockBase = {
    KITS:{murmillo:{build:'heavy',cloth:'#933',shade:'#522',metal:'#ba8',light:'#fff',weapon:'gladius',shield:'scutum'}},
    resolveEquipmentAppearance:()=>({weapon:null,offhandWeapon:null,head:null,chest:null,shoulders:null,waist:null,legs:null,shield:null,weaponLevel:0,armorLevel:0}),
    render:()=> 'fallback'
  };
  const mockWindow={LudusSprites:mockBase};
  vm.runInNewContext(source,{window:mockWindow,document:{createElement:makeCanvas}});
  const renderer=mockWindow.LudusSprites;
  assert.equal(typeof renderer.renderSheet,'function');
  const poses=['idle','attack','technique','guard','hit','dodge','fall'];
  const sheets=poses.map(pose=>{ actions.length=0; return renderer.renderSheet({classId:'murmillo',seed:'strip-test',pose}); });
  assert.equal(new Set(sheets).size,poses.length);
  assert.ok(actions.some(action=>action.startsWith('rotate:')));
  assert.ok(actions.some(action=>action.startsWith('drawImage:')));
});

test('premium detailed Roman atlas is exported with five consistent school silhouettes', () => {
  assert.equal(sprites.premiumArt.characterAtlas, 'assets/gladiators/roman-gladiator-atlas.png');
  assert.deepEqual(
    Object.entries(sprites.premiumArt.classCells).map(([id,cell]) => [id,cell]),
    [['murmillo',0],['thraex',1],['retiarius',2],['secutor',3],['hoplomachus',4],['provocator',0],['dimachaerus',1],['scissor',1],['bestiarius',4],['laquearius',2]]
  );
  assert.equal(sprites.premiumArt.cellWidth,128);
  assert.equal(sprites.premiumArt.cellHeight,160);
  assert.equal(sprites.premiumArt.uniqueAtlasSilhouettes,5);
  assert.equal(sprites.premiumArt.supportedWeaponStyles,10);
  assert.equal(Object.keys(sprites.premiumArt.classWeaponStyles).length,10);
});
