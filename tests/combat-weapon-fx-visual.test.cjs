'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

test('weapon trails and impact flashes use existing live continuous combat state classes', () => {
  assert.match(css, /\.team-arena-token\.combatant-striking \.fighter-sprite::after/);
  assert.match(css, /\.team-arena-token\.combatant-hit \.fighter-sprite::before/);
  assert.match(css, /\.fight-scene\.player-strike \.player-sprite::after/);
  assert.match(css, /\.fight-scene\.enemy-strike \.player-sprite::before/);
  assert.match(css, /@keyframes weapon-sweep/);
  assert.match(css, /@keyframes armour-impact-flash/);
  assert.match(game, /combatantImpactClass\(fighter\.id\)/);
  assert.match(game, /combatantImpactClass\(enemy\.id\)/);
});

test('weapon families receive distinct blade, thrust, projectile and pugilist choreography', () => {
  for (const fragment of [
    '.hoplomachus-sprite,.bestiarius-sprite,.laquearius-sprite',
    '.sagittarius-sprite,.ballistarius-sprite',
    '.fighter-sprite.pugilist-sprite::after',
    '@keyframes weapon-thrust',
    '@keyframes weapon-projectile',
    '@keyframes weapon-punch-bloom'
  ]) assert.ok(css.includes(fragment), 'missing weapon choreography: ' + fragment);
});

test('weapon motion respects reduced-motion accessibility settings', () => {
  assert.match(css, /@media \(prefers-reduced-motion:reduce\) \{[\s\S]*?\.fighter-sprite::before,[\s\S]*?\.fighter-sprite::after \{ animation:none !important;/);
});

test('enemy team weapon trails and rival tint target the actual enemy token class', () => {
  assert.match(css, /\.team-arena-token-enemy \.fighter-sprite/);
  assert.match(css, /\.team-arena-token-enemy\.combatant-striking \.fighter-sprite::after/);
  assert.match(css, /\.team-arena-token-enemy\.combatant-striking \.fighter-sprite:is\(/);
  assert.match(css, /\.team-arena-token-enemy\.combatant-striking \.fighter-sprite\.pugilist-sprite::after/);
  assert.doesNotMatch(css, /\.team-arena-token\.enemy/);
  assert.match(css, /animation-name:weapon-sweep-reverse/);
});
