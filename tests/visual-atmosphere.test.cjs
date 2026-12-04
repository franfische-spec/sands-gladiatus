const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('visual atmosphere pass adds tactile depth without removing the existing arena renderer', () => {
  assert.match(css, /--surface-glint/);
  assert.match(css, /\.fight-scene:not\(\.sparring-scene\)::after/);
  assert.match(css, /\.gladiator-card:hover/);
  assert.match(css, /\.team-combatant\.combatant-striking/);
});

test('visual atmosphere pass keeps keyboard focus clearly visible', () => {
  assert.match(css, /:where\(button, a, select, input, textarea, \[tabindex\]\):focus-visible/);
  assert.match(css, /outline: 2px solid var\(--focus-ring\)/);
});

test('visual atmosphere pass respects reduced-motion preferences', () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.gladiator-card[\s\S]*?transition: none !important/);
});
