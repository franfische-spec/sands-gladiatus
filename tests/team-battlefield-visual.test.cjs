'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('team bouts render against a layered arena floor with perspective depth', () => {
  assert.match(css, /\.team-battlefield\s*\{/);
  assert.match(css, /\.team-battlefield::before\s*\{/);
  assert.match(css, /clip-path:\s*polygon\(12% 0,88% 0,100% 100%,0 100%\)/);
  assert.match(css, /repeating-linear-gradient\(0deg, transparent 0 16px/);
});

test('team combatants remain above the crowd and environmental overlays', () => {
  assert.match(css, /\.team-side,\.team-versus\s*\{\s*position:relative;\s*z-index:3;/);
  assert.match(css, /\.team-battlefield::after\s*\{[\s\S]*?z-index:\s*1/);
  assert.match(css, /\.team-combatant-art::after/);
});

test('allied and opposing fighters have distinct readable visual treatment', () => {
  assert.match(css, /\.team-combatant\.enemy\s*\{[\s\S]*?background:\s*linear-gradient/);
  assert.match(css, /\.team-combatant\.enemy \.team-combatant-art/);
  assert.match(css, /\.team-combatant\.combatant-striking/);
  assert.match(css, /\.team-combatant\.combatant-hit/);
});

test('team battlefield adapts to narrow layouts and reduced motion', () => {
  assert.match(css, /@media \(max-width: 680px\)[\s\S]*?\.team-battlefield\s*\{/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.team-battlefield \.arena-crowd/);
});
