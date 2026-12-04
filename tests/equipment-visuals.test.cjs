const test = require('node:test');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { EQUIPMENT } = require('../game-core.js');
const { EQUIPMENT_VISUALS, resolveEquipmentAppearance } = require('../game-sprites.js');

test('every gameplay equipment item has a dedicated sprite appearance mapping', () => {
  assert.equal(Object.keys(EQUIPMENT_VISUALS).length, Object.keys(EQUIPMENT).length);
  for (const [id, item] of Object.entries(EQUIPMENT)) {
    const visual = EQUIPMENT_VISUALS[id];
    assert.ok(visual, `Missing visual mapping for ${id}`);
    assert.equal(visual.slot, item.slot, `Wrong visual slot for ${id}`);
    assert.ok(visual.style, `Missing visual style for ${id}`);
    assert.ok(visual.rarity, `Missing visual rarity for ${id}`);
  }
});

test('each equipment item has its own visual style identity', () => {
  const styles = Object.values(EQUIPMENT_VISUALS).map((visual) => visual.style);
  assert.equal(new Set(styles).size, styles.length, 'Two equipment pieces share the same visual style');
});

test('equipped items resolve into the correct visible character slot', () => {
  for (const [id, item] of Object.entries(EQUIPMENT)) {
    const appearance = resolveEquipmentAppearance({ [item.slot]: id });
    assert.equal(appearance[item.slot]?.id, id, `Could not resolve equipped ${id}`);
  }
});

test('all equipment slots can be composed into one character loadout', () => {
  const gear = {};
  for (const [id, item] of Object.entries(EQUIPMENT)) {
    if (!gear[item.slot]) gear[item.slot] = id;
  }
  const appearance = resolveEquipmentAppearance(gear);
  for (const slot of ['weapon', 'offhandWeapon', 'head', 'chest', 'shoulders', 'waist', 'legs', 'shield']) {
    if (gear[slot]) assert.ok(appearance[slot], `Loadout slot ${slot} was not rendered`);
  }
});

test('off-hand weapon styles each have a dedicated renderer branch', () => {
  const source = fs.readFileSync(require.resolve('../game-sprites.js'), 'utf8');
  const offhandStyles = Object.values(EQUIPMENT_VISUALS)
    .filter((visual) => visual.slot === 'offhandWeapon')
    .map((visual) => visual.family || visual.style.split('::')[0]);
  assert.deepEqual(new Set(offhandStyles), new Set([
    'short-sword', 'parrying-dagger', 'twin-daggers', 'wakizashi'
  ]));
  for (const style of offhandStyles) {
    assert.ok(source.includes(`off==='${style}'`), `Missing dedicated renderer branch for ${style}`);
  }
});
