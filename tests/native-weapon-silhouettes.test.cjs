'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8');
const sprites = JSON.parse(fs.readFileSync(path.join(root, 'data/sprites.json'), 'utf8'));

test('native renderer assigns distinct silhouettes to historically different blade families', () => {
  for (const [style, family] of [
    ['katana', 'katana'],
    ['falx', 'falx'],
    ['sica', 'curved'],
    ['falcata', 'hooked'],
    ['kopis', 'hooked'],
    ['khopesh', 'hooked']
  ]) {
    assert.ok(renderer.includes(`style.contains("${style}")`), `missing ${style} classifier`);
    assert.ok(renderer.includes(`kind = "${family}"`), `missing ${family} silhouette family`);
  }
  for (const detail of ['x1 + 5, y1 + 1', 'x1 + 4, y1 + 1', 'x1 + 5, y1 - 1']) {
    assert.ok(renderer.includes(detail), `missing curved blade pixel detail ${detail}`);
  }
});

test('native renderer gives mace, hammer and club a blunt head instead of a sword blade', () => {
  assert.match(renderer, /style\.contains\("mace"\).*?style\.contains\("hammer"\).*?style\.contains\("club"\)/s);
  assert.match(renderer, /elif kind == "blunt":[\s\S]*?_stamp\(image, \["\.KKK\.", "KbbbK", "KgggK", "\.KbbK"\]/);
  assert.match(renderer, /if style\.contains\("hammer"\)/);
  assert.match(renderer, /elif style\.contains\("club"\)/);
});

test('every new native weapon silhouette is represented in the equipment catalogue', () => {
  const styles = Object.values(sprites.equipmentVisuals).map(item => String(item.family || item.style || '').split('::')[0]);
  for (const style of ['katana', 'falx', 'sica', 'falcata', 'kopis', 'khopesh', 'mace', 'hammer', 'club']) {
    assert.ok(styles.includes(style), `equipment catalogue has no ${style} item`);
  }
});
