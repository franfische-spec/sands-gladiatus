'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');

test('solo arena scenes carry the active and opposing school identities', () => {
  assert.match(game, /school-\$\{fighter\.classId\} foe-school-\$\{enemy\.classId \|\| 'secutor'\}/);
});

test('team combat cards retain each combatant school identity', () => {
  assert.match(game, /team-combatant school-\$\{fighter\.classId\}/);
  assert.match(game, /team-combatant enemy school-\$\{enemy\.classId \|\| 'secutor'\}/);
});

test('solo choreography differentiates shield, agile, reach and heavy schools', () => {
  for (const keyframe of ['school-shield-drive','school-agile-cut','school-reach-drive','school-heavy-slam']) {
    assert.ok(css.includes('@keyframes ' + keyframe), 'missing school movement: ' + keyframe);
  }
  assert.match(css, /school-murmillo[^}]*school-bestiarius/);
  assert.match(css, /school-thraex[^}]*school-laquearius/);
});

test('team cards animate school-specific strikes, evasions and braced impacts', () => {
  for (const keyframe of ['team-school-shield','team-school-agile','team-school-reach','team-school-heavy','team-school-slip','team-school-brace']) {
    assert.ok(css.includes('@keyframes ' + keyframe), 'missing team school reaction: ' + keyframe);
  }
});

test('crowd distinguishes clean evasions and forceful exchanges in solo and team combat', () => {
  assert.match(game, /const cleanEvasion = Boolean\(run &&/);
  assert.match(game, /const decisiveImpact = Boolean\(run &&/);
  assert.match(game, /teamImpacts\.some\(\(hit\) => hit && hit\.evaded\)/);
  assert.match(game, /teamImpacts\.some\(\(hit\) => hit && \(hit\.critical \|\| Number\(hit\.amount\) >= 8\)\)/);
  assert.match(game, /combatMoments\.some\(\(event\) => event && event\.type === 'parry'\)/);
});

test('school choreography preserves reduced-motion behavior', () => {
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)[\s\S]*?team-combatant\[class\*=\"school-\"\]/);
  assert.match(css, /\.user-reduced-motion \.fight-scene\[class\*=\"school-\"\]/);
  assert.match(css, /@media \(max-width:680px\)[\s\S]*?school-retiarius/);
});
