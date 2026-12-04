'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');

test('the living courtyard includes practical yard props behind the roster sprites', () => {
  assert.match(game, /yard-water-trough/);
  assert.match(game, /yard-weapon-rack/);
  assert.match(css, /\.yard-water-trough\s*\{/);
  assert.match(css, /\.yard-weapon-rack\s*\{/);
  assert.match(css, /\.yard-live-fighters\s*\{[\s\S]*?z-index:\s*2/);
});

test('each ludus service building receives its own roof material treatment', () => {
  for (const site of ['granary', 'kitchen', 'baths', 'armory', 'medicus', 'barracks', 'doctore', 'stable']) {
    assert.match(css, new RegExp('\\.site-' + site + ' \\.site-roof'));
  }
  assert.match(css, /\.ludus-site \.site-roof::before/);
  assert.match(css, /\.site-kitchen \.site-mark::after/);
  assert.match(css, /animation:hearth-smoke/);
});

test('courtyard weather has distinct mud, wind, heat, and frost treatments', () => {
  for (const weather of ['mud', 'wind', 'heat', 'frost']) {
    assert.match(css, new RegExp('\\.app-shell\\[data-weather="' + weather + '"\\] \\.ludus-map::after'));
  }
  assert.match(css, /\.app-shell\[data-weather="rain"\] \.ludus-map::after/);
  assert.match(css, /\.app-shell\[data-weather="snow"\] \.ludus-map::after/);
});

test('courtyard animation remains optional and mobile props stay within the yard', () => {
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)[\s\S]*?\.yard-live-fighter::before/);
  assert.match(css, /@media \(max-width:680px\)[\s\S]*?\.yard-water-trough/);
});
