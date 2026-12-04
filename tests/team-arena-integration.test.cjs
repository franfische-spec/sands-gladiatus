const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const core = fs.readFileSync(path.join(__dirname, '..', 'game-core.js'), 'utf8');
const styles = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('weekly arena invitations route team formats into live team runs without replacing classic duels', () => {
  assert.match(game, /const opportunity = selectedArenaOpportunity\(\);\s*if \(!opportunity \|\| opportunity\.status !== 'open'\)/);
  assert.match(game, /if \(format && format\.id !== 'duel'\) return startTeamRun\(format, opportunity\);/);
  assert.match(game, /data-action="select-arena-opportunity"/);
  assert.match(game, /startTeamRun\(format, opportunity\)/);
  assert.match(game, /data-action="toggle-team-fighter"/);
  assert.match(game, /id="arena-fighter"/);
});

test('standard, chained and chariot team fights all use the continuous initiative clock', () => {
  assert.match(game, /resolveContinuousCombatFrame\(/);
  assert.match(game, /run\.control === 'manual'[\s\S]*?run\.playerOrders/);
  assert.match(game, /data-action="team-set-action"/);
  assert.match(game, /data-target-fighter=/);
  assert.match(game, /chariotState: run\.chariotState \|\| null/);
  assert.match(game, /run\.chariotState = result\.chariotState \|\| run\.chariotState/);
  assert.match(game, /if \(action === 'team-resolve-round'\) return advanceContinuousRunFrame\(\);/);
  assert.match(game, /advanceContinuousRunFrame\(\);\s*\}, 200\);/);
  assert.match(core, /function resolveTeamRound\(/, 'the specialist resolver remains available for legacy combat data');
});

test('continuous resolver preserves chain yank, pair exposure, spill and coordination state across ticks', () => {
  assert.match(core, /const chained = config\.combatVariant === 'chained'/);
  assert.match(core, /type: 'chain-yank'/);
  assert.match(core, /type: 'chain-spill'/);
  assert.match(core, /type: 'chain-opening'/);
  assert.match(core, /type: 'chain-coordination'/);
  assert.match(core, /workingTempo\.chainState = chainState/);
});

test('chained and chariot formats both expose continuous fighter tempo', () => {
  assert.doesNotMatch(styles, /\.team-battlefield\.variant-chained \.combat-tempo/);
  assert.doesNotMatch(styles, /\.team-battlefield\.variant-chariots \.combat-tempo/);
  assert.match(game, /YOUR CHARIOT/);
  assert.match(game, /Horse stamina/);
  assert.match(game, /Handling/);
});

test('chain-yank and chain-spill events drive team fighter reactions', () => {
  assert.match(game, /event\.type === 'chain-yank'/);
  assert.match(game, /event\.type === 'chain-spill'/);
  assert.match(game, /chainDragged \? 'combatant-chain-dragged'/);
  assert.match(styles, /\.team-combatant\.combatant-chain-dragged/);
  assert.match(styles, /prefers-reduced-motion:reduce/);
});

test('continuous chariots keep vehicle controls, driver tempo and impact reactions synchronized', () => {
  assert.match(game, /chariotState: run\.chariotState \|\| null/);
  assert.match(game, /run\.chariotState = result\.chariotState \|\| run\.chariotState/);
  assert.match(game, /run\.chariotState\.players\.disabled \? \[\] : run\.chariotState\.players\.overturned \? \['right-chariot'\]/);
  assert.match(game, /if \(value === null \|\| value === undefined \|\| value === ''\) return fallback/);
  assert.match(game, /type === 'chariot-maneuver'/);
  assert.match(game, /type === 'chariot-collision'/);
  assert.match(game, /combatant-chariot-overturned/);
  assert.ok(core.includes('const performChariotManeuver = (actor, move) =>'));
  assert.match(core, /type: 'chariot-overturn'/);
  assert.match(core, /type: 'chariot-right'/);
  assert.doesNotMatch(styles, /\.team-battlefield\.variant-chariots \.combat-tempo/);
});

test('chariot save restoration rebuilds missing vehicle defaults and validates drivers and track state', () => {
  assert.match(game, /if \(format\.variant === 'chariots'\)/);
  assert.match(game, /window\.LudusCore\.createChariotState\(playerIds, enemies\.map\(\(enemy\) => enemy\.id\)\)/);
  assert.match(game, /const normalizeCart = \(base, source, memberIds\)/);
  assert.match(game, /const driverId = memberIds\.includes\(cart\.driverId\)/);
  assert.match(game, /const tracks = new Set\(\['packed-sand', 'deep-sand', 'rutted-sand', 'damp-sand'\]\)/);
  assert.match(game, /saved\.run\.chariotState = \{/);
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


test('team arena save migration preserves valid ranged intents and clamps enemy range bands', () => {
  assert.match(game, /rangedState: window\.LudusCore\.createRangedState\(/);
  assert.match(game, /rangeBand: Math\.max\(1, Math\.min\(4/);
  assert.match(game, /const validSavedMoves = \['strike', 'guard', 'feint', 'technique', 'disarm', 'pickup', 'chain-yank', 'shoot', 'reload', 'advance', 'retreat', 'steer', 'charge', 'brake', 'right-chariot'\]/);
  assert.match(game, /saved\.run\.playerOrders = Object\.fromEntries/);
  assert.match(game, /validSavedMoves\.includes\(order\.move\)/);
});


test('team manual orders accept advancing and retreating intents shown by the interface', () => {
  assert.match(game, /'shoot', 'reload', 'advance', 'retreat', 'steer'/);
  assert.match(game, /'advance', 'retreat', 'steer', 'charge'/);
  assert.match(core, /if \(move === 'advance'\)/);
  assert.match(core, /if \(move === 'retreat'\)/);
});

test('Grand Crucible save restoration preserves all nine enemy combatants', () => {
  assert.match(game, /slice\(0, format\.enemyCount\)/);
  assert.match(game, /freeForAll: true/);
  assert.match(core, /enemyCount: 9/);
});

test('save restoration preserves chained and chariot specialist intents', () => {
  assert.match(game, /'chain-yank', 'shoot', 'reload', 'advance', 'retreat', 'steer', 'charge', 'brake', 'right-chariot'/);
  assert.match(game, /saved\.run\.playerOrders = Object\.fromEntries/);
  assert.match(game, /saved\.run\.combatVariant = format\.variant \|\| null/);
  assert.match(game, /if \\(action === 'team-resolve-round'\\) return advanceContinuousRunFrame\\(\\)/);\n  assert.doesNotMatch(game, /resolveTeamBout\\(\\)/);
});

test('team target selection remains attached to the fighter order and is honored by the engine', () => {
  assert.match(game, /run\.playerOrders\[fighterId\] = \{ \.\.\.\(run\.playerOrders\[fighterId\] \|\| \{\}\), targetId: control\.value \}/);
  assert.match(core, /const target = targets\.find\(\(candidate\) => candidate\.id === requestedTarget\)/);
});

test('continuous chariot state is passed through and retained between frames', () => {
  assert.match(game, /chariotState: run\.chariotState \|\| null/);
  assert.match(game, /run\.chariotState = result\.chariotState \|\| run\.chariotState/);
  assert.match(core, /const performChariotManeuver = \\(actor, move\\) =>/);
  assert.match(core, /type: 'chariot-collision'/);
  assert.match(core, /type: 'chariot-overturn'/);
  assert.match(core, /type: 'chariot-right'/);
  assert.doesNotMatch(styles, /\.team-battlefield\.variant-chariots \.combat-tempo/);
});

test('arena career records distinguish fatal defeat from a voluntary early exit', () => {
  assert.match(game, /applyGladiatorEvent\(fallen, 'arena_defeat', 1\)/);
  assert.match(game, /recordCareerEvent\(fallen, 'arena', 'Completed an arena card:/);
  assert.match(game, /if \(!won && recordLoss && !fighter\.fallen\) window\.LudusCore\.applyGladiatorEvent\(fighter, 'arena_defeat', 1\)/);
});
