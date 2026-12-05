'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('team fighters kick up directional sand wakes during attacks, dodges and impacts', () => {
  assert.match(css, /\.team-arena-token-sprite::before/);
  assert.match(css, /combatant-striking \.team-arena-token-sprite::before/);
  assert.match(css, /combatant-evading \.team-arena-token-sprite::before/);
  assert.match(css, /combatant-hit \.team-arena-token-sprite::before/);
  assert.match(css, /arena-foot-drive-reverse/);
  assert.match(css, /@keyframes arena-foot-skid/);
});

test('solo fighters leave a ground-contact dust trace synchronized to strike and recoil states', () => {
  assert.match(css, /fight-scene:not\(\.sparring-scene\) \.combat-icon::after/);
  assert.match(css, /player-strike \.combatant:not\(\.enemy\) \.combat-icon::after/);
  assert.match(css, /enemy-strike \.combatant:not\(\.enemy\) \.combat-icon::after/);
  assert.match(css, /arena-foot-impact/);
});

test('footwork dust remains disabled for reduced-motion users', () => {
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)[\s\S]*?\.team-arena-token-sprite::before[\s\S]*?animation:none !important/);
});
