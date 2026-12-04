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
  assert.equal(sprites.galleryCount, 1500);
  assert.equal(sprites.artDirection, 'modern-roman-pixel-art-side-profile');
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
