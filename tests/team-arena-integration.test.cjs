const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const styles = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('weekly arena invitations route team formats into live team runs without replacing classic duels', () => {
  assert.match(game, /const opportunity = selectedArenaOpportunity\(\);\s*if \(!opportunity \|\| opportunity\.status !== 'open'\)/);
  assert.match(game, /if \(format && format\.id !== 'duel'\) return startTeamRun\(format, opportunity\);/);
  assert.match(game, /data-action="select-arena-opportunity"/);
  assert.match(game, /startTeamRun\(format, opportunity\)/);
  assert.match(game, /data-action="toggle-team-fighter"/);
  assert.match(game, /id="arena-fighter"/);
});

test('standard team arena uses continuous initiative while specialist variants retain their dedicated resolver', () => {
  assert.match(game, /resolveContinuousCombatFrame\(/);
  assert.match(game, /run\.control === 'manual'[\s\S]*?run\.playerOrders/);
  assert.match(game, /data-action="team-set-action"/);
  assert.match(game, /data-target-fighter=/);
  assert.match(game, /if \(action === 'team-resolve-round'\) return state\.run && \['chained', 'chariots'\]\.includes\(state\.run\.combatVariant\) \? resolveTeamBout\(\) : advanceContinuousRunFrame\(\);/);
  assert.match(game, /specializedVariant \? 1050 : 200/);
  assert.match(game, /resolveTeamRound\(combatFighters, run\.enemies, run\.playerActions/);
});

test('team arena consequences feed fighter careers, scars, injuries, rewards and bonds', () => {
  for (const fragment of [
    "applyGladiatorEvent(fighter, 'arena_death', 1)",
    "applyBondEvent(fallen, partner, 'partner_death', state.day)",
    "applyBondEvent(activeFighters[i], activeFighters[j], 'shared_victory', state.day)",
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

test('team formats run through every wave with inter-bout recovery and a final purse', () => {
  assert.match(game, /boutsTotal: Math\.max\(1, mode\.enemies\.length\)/);
  assert.match(game, /if \(run\.wins >= run\.boutsTotal\)/);
  assert.match(game, /createTeamOpponents\(format, run\.modeId, run\.regionId, run\.wins, rivalHouseById\(run\.rivalHouseId\)\)/);
  assert.match(game, /betweenBoutHealing\(fighter\.maxHp, mode\.id, state\.upgrades\)/);
  assert.match(game, /const waveScale = 1 \+ Math\.max\(0, boutIndex\) \* 0\.1/);
  assert.match(game, /CLAIM CHAMPION'S PURSE/);
});

test('team casualties create persistent household and campaign consequences', () => {
  assert.match(game, /state\.morale = Math\.max\(0, state\.morale - 18\)/);
  assert.match(game, /state\.renown = Math\.max\(0, state\.renown - 5\)/);
  assert.match(game, /fighter\.fallen \|\| \(!won && recordLoss\)/);
  assert.match(game, /partner_death/);
});

test('multi-bout campaigns track each gladiator only for waves they survived into', () => {
  assert.match(game, /const activeFighters = fighters\.filter\(\(fighter\) => fighter\.hp > 0 && !fighter\.fallen\)/);
  assert.match(game, /run\.fighterWins\[fighter\.id\] = Math\.max/);
  assert.match(game, /const fighterWins = Math\.max\(0, Math\.floor\(Number\(state\.run\.fighterWins/);
  assert.match(game, /saved\.run\.fighterWins = Object\.fromEntries/);
});

test('single-opponent champion hunts create visibly distinct tougher arena bosses', () => {
  assert.match(game, /const boss = Boolean\(format\.boss\) && format\.enemyCount === 1/);
  assert.match(game, /const bossScale = boss \? 1\.6 : 1/);
  assert.match(game, /boss \? 1\.25 : 1/);
  assert.match(game, /boss \? 1\.2 : 1/);
  assert.match(game, /style: boss \? `CHAMPION/);
});

test('champion encounters escalate through three persistent health-triggered phases', () => {
  assert.match(game, /const targetPhase = healthRatio <= 0\.3 \? 3 : healthRatio <= 0\.65 \? 2 : 1/);
  assert.match(game, /enemy\.strength \+= 2/);
  assert.match(game, /enemy\.defense \+= 1/);
  assert.match(game, /enemy\.strength \+= 3/);
  assert.match(game, /enemy\.defense \+= 2/);
  assert.match(game, /BOSS · PHASE/);
  assert.match(game, /bossPhase: enemy\.boss \? Math\.max\(1/);
});


test('team arena save migration preserves ranged orders and clamps enemy range bands', () => {
  assert.match(game, /rangedState: window\.LudusCore\.createRangedState\(/);
  assert.match(game, /rangeBand: Math\.max\(1, Math\.min\(4/);
  assert.match(game, /'shoot', 'reload', 'advance', 'retreat'\]\.includes\(action\.move\)/);
});
