'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

test('Grand Crucible victory records one shared bond event per distinct survivor pair', () => {
  const titanWin = game.lastIndexOf("state.titanCrucible.status = 'defeated'");
  assert.notEqual(titanWin, -1, 'Grand Crucible Titan victory branch should exist');
  const start = game.lastIndexOf("if (result.outcome === 'players_win')", titanWin);
  const end = game.indexOf("if (result.outcome === 'enemies_win')", titanWin);
  const victory = game.slice(start, end);
  assert.match(victory, /for \(let i = 0; i < activeFighters\.length; i \+= 1\)\s*\{\s*for \(let j = i \+ 1; j < activeFighters\.length; j \+= 1\)/);
  assert.match(victory, /applyBondEvent\(activeFighters\[i\], activeFighters\[j\], 'shared_victory', state\.day\)/);
  assert.doesNotMatch(victory, /activeFighters\.find\(\(ally\) => ally\.id !== fighter\.id\) \|\| fighter/);
});
