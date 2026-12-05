const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const styles = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('freedom state keeps a finite, persisted post-ludus visit allowance', () => {
  assert.match(game, /legacy: \{ nextCheckDay: 35, active: null, history: \[\], family: \[\], honors: \[\], hall: \{ built: false/);
  assert.match(game, /visits: Math\.max\(0, Math\.min\(4/);
  assert.match(game, /nextVisitDay: state\.day \+ 35/);
  assert.match(game, /freedom\.visits < legacyVisitLimit\(fighter\)/);
  assert.match(game, /freedom\.nextVisitDay = state\.day \+ 35 \+ Math\.floor\(Math\.random\(\) \* 15\)/);
});

test('post-ludus visits expire safely and record missed or completed encounters', () => {
  assert.match(game, /function processLegacyEncounters\(\)/);
  assert.match(game, /state\.day > active\.expiresDay/);
  assert.match(game, /recordCareerEvent\(fighter, 'legacy_visit'/);
  assert.match(game, /state\.legacy\.history = state\.legacy\.history\.slice\(0, 8\)/);
  assert.match(game, /state\.legacy\.active = null/);
});

test('former service role changes the decisions offered by a legacy visitor', () => {
  for (const choice of ['legacy-lesson','legacy-counsel','legacy-remedies','legacy-triage','legacy-letters','legacy-testimony','legacy-exhibition','legacy-purse']) {
    assert.ok(game.includes(choice), 'missing legacy decision: ' + choice);
  }
  assert.match(game, /if \(role === 'instructor'\)/);
  assert.match(game, /if \(role === 'medicus'\)/);
  assert.match(game, /if \(role === 'envoy'\)/);
});

test('legacy decision actions are validated, cost-aware, and persisted to the career chronicle', () => {
  assert.match(game, /visit\.id !== visitId/);
  assert.match(game, /state\.denarii < choice\.cost/);
  assert.match(game, /data-action="legacy-decision"/);
  assert.match(game, /resolveLegacyDecision\(button\.dataset\.visit, button\.dataset\.choice\)/);
  assert.match(game, /recordCareerEvent\(fighter, 'legacy_visit'/);
});

test('Estate shows returning champions and the responsive visit history', () => {
  assert.match(game, /\$\{renderLegacyEncounter\(\)\}/);
  assert.match(game, /function renderLegacyEncounter\(\)/);
  assert.match(styles, /\.legacy-encounter-panel/);
  assert.match(styles, /\.legacy-encounter-choices/);
  assert.match(styles, /\.legacy-history-row/);
});
