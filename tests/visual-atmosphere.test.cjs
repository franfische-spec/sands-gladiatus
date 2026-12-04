const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const styles = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('visual atmosphere pass gives roster cards layered depth and readable portraits', () => {
  for (const selector of [
    '.gladiator-card::after',
    '.gladiator-card .card-art::after',
    '.gladiator-card .fighter-portrait .fighter-sprite',
    '.gladiator-card:hover'
  ]) assert.ok(styles.includes(selector), 'missing visual treatment: ' + selector);
  assert.match(styles, /@keyframes roster-presence/);
});

test('arena combatants gain distinct impact states and a legible battle log', () => {
  for (const selector of [
    '.team-battlefield {',
    '.team-combatant.combatant-hit',
    '.team-combatant.combatant-striking',
    '.fight-log {'
  ]) assert.ok(styles.includes(selector), 'missing arena feedback: ' + selector);
});

test('visual motion respects reduced-motion preferences and keyboard focus remains visible', () => {
  assert.match(styles, /@media \(prefers-reduced-motion:reduce\)[\s\S]*\.gladiator-card/);
  assert.match(styles, /button:focus-visible,select:focus-visible,a:focus-visible/);
});


test('visual atmosphere pass 02 adds consistent menu feedback and screen transitions', () => {
  for (const selector of [
    '.nav-link::after',
    '.nav-link.active::after',
    '#view-root > .view-heading',
    '#view-root .panel:hover',
    '#view-root .mode-card:hover:not(:disabled)',
    '#view-root select:focus'
  ]) assert.ok(styles.includes(selector), 'missing interface treatment: ' + selector);
  assert.match(styles, /@keyframes ui-content-arrive/);
  assert.match(styles, /@media \(prefers-reduced-motion:reduce\)[\s\S]*#view-root > \.view-heading/);
});
