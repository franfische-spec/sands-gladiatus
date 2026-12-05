'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

test('team combat is staged as live fighters on the arena floor, not only opposed cards', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(game, /class="team-arena-stage">\$\{arenaTokens\}/);
  assert.match(game, /const arenaPairDistance =/);
  assert.match(game, /const makeArenaToken =/);
  assert.match(game, /const duelDistanceValue =/);
  assert.match(game, /--duel-player-offset:/);
  assert.match(game, /--token-x:/);
  assert.match(game, /--token-y:/);
  assert.match(game, /run\.combatTempo\.engagements/);
  assert.match(css, /team-arena-token/);
  assert.match(css, /transition:left \.46s/);
  assert.match(css, /arena-token-lunge/);
  assert.match(css, /url\("\.\/assets\/arena-colosseum\.svg"\)/);
});

test('team arena tokens keep impact, evasion, fallen, responsive and reduced-motion states', () => {
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(css, /combatant-hit \.team-arena-token-sprite/);
  assert.match(css, /combatant-evading \.team-arena-token-sprite/);
  assert.match(css, /team-arena-token\.fallen/);
  assert.match(css, /@media \(max-width:680px\)/);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)/);
});
