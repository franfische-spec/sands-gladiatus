'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
const { REGIONS } = require('../game-core.js');

const regions = ['rome','capua','carthage','alexandria','pompeii','ravenna','nemausus','tarraco','antioch','pergamum'];

test('every playable arena region has its own sky, sand, floor and light palette', () => {
  for (const region of regions) {
    const marker = '.arena-' + region + ' {';
    let cursor = 0;
    let palette = '';
    while ((cursor = css.indexOf(marker, cursor)) !== -1) {
      const end = css.indexOf('}', cursor);
      const block = css.slice(cursor, end);
      if (block.includes('--arena-sky:')) {
        palette = block;
        break;
      }
      cursor += marker.length;
    }
    assert.ok(palette, 'missing regional palette for ' + region);
    assert.match(palette, /--arena-sky:\s*[^;]+/, 'missing regional sky for ' + region);
    assert.match(palette, /--arena-sand:\s*[^;]+/, 'missing regional sand for ' + region);
    assert.match(palette, /--arena-region-glow:\s*[^;]+/, 'missing regional light for ' + region);
    assert.ok(REGIONS[region], 'unknown core arena ' + region);
    if (REGIONS[region].palette) {
      const sky = palette.match(/--arena-sky:\s*([^;]+)/)?.[1]?.trim();
      const sand = palette.match(/--arena-sand:\s*([^;]+)/)?.[1]?.trim();
      assert.equal(sky, REGIONS[region].palette.sky, 'solo/team sky mismatch for ' + region);
      assert.equal(sand, REGIONS[region].palette.sand, 'solo/team sand mismatch for ' + region);
    }
  }
});

test('team battle floor and environmental light consume the same regional tokens as solo scenes', () => {
  assert.match(css, /\.team-battlefield \{[\s\S]*?var\(--arena-sky/);
  assert.match(css, /\.team-arena-light \{[\s\S]*?var\(--arena-region-light/);
  assert.match(css, /\.team-arena-ground \{[\s\S]*?var\(--arena-floor-highlight/);
  assert.match(css, /\.team-battlefield::before \{[\s\S]*?var\(--arena-floor-dark/);
});

test('previously generic eastern, coastal and volcanic arenas now carry distinct solo and team light signatures', () => {
  for (const region of ['pompeii','ravenna','nemausus','tarraco','antioch','pergamum']) {
    assert.ok(css.includes('.fight-scene.arena-' + region), 'missing solo arena treatment for ' + region);
    assert.ok(css.includes('.team-battlefield.arena-' + region), 'missing team arena treatment for ' + region);
  }
});
