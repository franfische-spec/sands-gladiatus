'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const normalize = content => content.replace(/\r\n/g, '\n');
const main = normalize(fs.readFileSync(path.resolve(__dirname, '..', 'scripts/main.gd'), 'utf8'));
const pixel = normalize(fs.readFileSync(path.resolve(__dirname, '..', 'scripts/pixel_fighter.gd'), 'utf8'));

test('every navigation tab has a 9x9 pixel icon', () => {
  const block = main.slice(main.indexOf('const NAV_ICONS'), main.indexOf('var _nav_buttons'));
  for (const id of ['estate', 'ludus', 'roster', 'training', 'arena', 'skills', 'improvements', 'market', 'rivals', 'legacy']) {
    const match = block.match(new RegExp('"' + id + '": \\[([^\\]]*)\\]'));
    assert.ok(match, id);
    const rows = match[1].match(/"[^"]*"/g);
    assert.equal(rows.length, 9, id);
    for (const row of rows) assert.match(row, /^"[.#]{9}"$/, id);
  }
});

test('the current view is highlighted in the navigation bar', () => {
  assert.match(main, /active_view = view_id\n\t_refresh_navigation\(\)/);
  assert.match(main, /"relationships": "roster"/);
  assert.match(main, /"lanista": "skills"/);
});

test('skill points are shown as whole numbers', () => {
  assert.doesNotMatch(main, /str\((fighter|lanista)\.get\("skillPoints", 0\)\)\)$/m);
});

test('Stage 2 dossier portraits get a separate whole-pixel scale without leaking into a reused renderer', () => {
  assert.match(pixel, /var stage2_portrait := false/);
  assert.match(pixel, /stage2_portrait = false/);
  assert.match(pixel, /stage2_portrait = true/);
  assert.match(pixel, /var ratio := 0\.75 if stage2_portrait else 0\.5/);
});
