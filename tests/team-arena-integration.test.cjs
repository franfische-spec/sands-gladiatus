const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const styles = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('live arena routes non-duel formats into the team run without replacing classic duels', () => {
  assert.match(game, /const format = getCombatFormat\(state\.selectedCombatFormat\);\s*if \(format && format\.id !== 'duel'\) return startTeamRun\(format\);/);
  assert.match(game, /data-action="select-combat-format"/);
  assert.match(game, /data-action="toggle-team-fighter"/);
  assert.match(game, /id="arena-fighter"/);
});

test('team arena resolves autonomous and player-commanded rounds through the shared core resolver', () => {
  assert.match(game, /resolveTeamRound\(combatFighters, run\.enemies, run\.playerActions/);
  assert.match(game, /data-action="team-set-action"/);
  assert.match(game, /data-target-fighter=/);
  assert.match(game, /data-action="team-resolve-round"/);
  assert.match(game, /if \(run\.teamBattle\) return resolveTeamBout\(\);/);
});

test('team arena consequences feed fighter careers, scars, injuries, rewards and bonds', () => {
  for (const fragment of [
    "applyGladiatorEvent(fighter, 'arena_death', 1)",
    "applyBondEvent(fallen, partner, 'partner_death', state.day)",
    "applyBondEvent(fighters[i], fighters[j], 'shared_victory', state.day)",
    'fighter.injuryHistory.push',
    'fighter.scars =',
    'state.denarii += reward',
    'state.renown += renown'
  ]) assert.ok(game.includes(fragment), 'missing team consequence: ' + fragment);
});

test('active team battles are normalized safely when loading legacy-compatible saves', () => {
  assert.match(game, /if \(saved\.run\.teamBattle\)/);
  assert.match(game, /saved\.run\.playerIds = playerIds/);
  assert.match(game, /saved\.run\.enemies = enemies\.map/);
  assert.match(game, /saved\.run\.playerActions = Object\.fromEntries/);
  assert.match(game, /saved\.run\.specialUsed = saved\.run\.specialUsed && typeof saved\.run\.specialUsed === 'object'/);
});

test('team combat layout has responsive formation and target-control styling', () => {
  assert.match(styles, /\.team-battlefield/);
  assert.match(styles, /\.team-target-picker/);
  assert.match(styles, /@media \(max-width: 680px\)/);
});
