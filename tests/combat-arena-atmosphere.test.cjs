'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');

test('solo bouts render a separate, pointer-transparent scene atmosphere', () => {
  assert.match(game, /class="arena-fight-atmosphere"/);
  assert.match(game, /class="arena-fight-light"/);
  assert.match(game, /class="arena-fight-track"/);
  assert.match(game, /class="arena-fight-dust"/);
  assert.match(css, /\.arena-fight-atmosphere\s*\{[\s\S]*?pointer-events:none/);
});

test('solo attack, feint, guard, evade, technique and fall states animate the arena itself', () => {
  for (const selector of [
    '.fight-scene.player-strike .arena-fight-light',
    '.fight-scene.enemy-strike .arena-fight-light',
    '.fight-scene.player-technique .arena-fight-light',
    '.fight-scene.player-feint .arena-fight-dust',
    '.fight-scene.guard .arena-fight-track',
    '.fight-scene.enemy-strike.evaded .arena-fight-dust',
    '.fight-scene.player-fall .arena-fight-dust',
    '.fight-scene.enemy-fall .arena-fight-dust'
  ]) assert.ok(css.includes(selector), 'missing visual state selector: ' + selector);
});

test('critical, block and evade impacts receive distinct secondary shards', () => {
  assert.match(css, /\.fight-impact::before/);
  assert.match(css, /\.fight-impact\.critical::before/);
  assert.match(css, /\.fight-impact\.block::before/);
  assert.match(css, /\.fight-impact\.evaded::before/);
});

test('team battles include regional atmosphere responding to existing combatant state classes', () => {
  assert.match(game, /class="team-battlefield arena-\$\{region\.id\}/);
  assert.match(game, /class="team-fight-atmosphere"/);
  assert.match(css, /\.team-battlefield:has\(\.combatant-striking\) \.team-arena-light/);
  assert.match(css, /\.team-battlefield:has\(\.combatant-hit\) \.team-arena-ground/);
  assert.match(css, /\.team-combatant\.combatant-striking \.team-combatant-art::before/);
  assert.match(css, /\.team-combatant\.combatant-hit \.team-combatant-art::before/);
  assert.match(css, /\.team-combatant\.combatant-evading \.team-combatant-art::before/);
});

test('regional and special-format ground treatments remain presentation-only', () => {
  for (const region of ['capua','carthage','alexandria']) {
    assert.ok(css.includes('.team-battlefield.arena-' + region));
  }
  assert.match(css, /\.team-battlefield\.variant-chariots \.team-arena-ground/);
  assert.match(css, /\.team-battlefield\.variant-chained \.team-arena-trails/);
});

test('new arena movement respects reduced motion and narrow layouts', () => {
  assert.match(css, /@media \(max-width:680px\)[\s\S]*?\.arena-fight-light/);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)[\s\S]*?\.team-combatant-art::before/);
});
