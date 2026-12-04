const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Core = require('../game-core.js');
const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

test('career history is normalized, bounded and rejects malformed event types', () => {
  const normalized = Core.normalizeCareerHistory([
    null, { type: 'Arena Result', day: 99, text: '  Won a bout.  ' },
    { type: '../bad type', day: 0, text: 'Legacy note.' },
    { type: 'scar', day: 2, text: '' }
  ], 12);
  assert.deepEqual(normalized, [
    { id: 'note-12-0', type: 'note', day: 12, text: 'Won a bout.' },
    { id: 'note-1-1', type: 'note', day: 1, text: 'Legacy note.' }
  ]);
  assert.equal(Core.normalizeCareerHistory(Array.from({ length: 80 }, (_, day) => ({ type: 'arena', day: day + 1, text: 'Bout ' + day })), 100).length, 60);
});

test('career events append durable typed entries without replacing existing medical history', () => {
  const fighter = { careerHistory: [{ type: 'recruited', day: 1, text: 'Joined.' }], injuryHistory: [{ day: 2, text: 'Old wound.' }] };
  const appended = Core.appendCareerEvent(fighter, 'injury', 'Sprain · moderate.', 3);
  assert.deepEqual(appended, { id: 'injury-3-2', type: 'injury', day: 3, text: 'Sprain · moderate.' });
  assert.equal(fighter.careerHistory.length, 2);
  assert.equal(fighter.injuryHistory.length, 1);
});

test('career integration records arena, injury, mentorship, retirement and freedom events', () => {
  for (const source of [
    "recordCareerEvent(fighter, 'arena'",
    "recordCareerEvent(fighter, 'injury'",
    "recordCareerEvent(fighter, 'knowledge_transfer'",
    "recordCareerEvent(fighter, 'retirement'",
    "recordCareerEvent(fighter, 'freedom'",
    'renderCareerChronicle(fighter)'
  ]) assert.ok(game.includes(source), 'missing: ' + source);
});

test('freedom releases a former veteran role and rewards earned post-ludus influence', () => {
  assert.match(game, /function veteranForRole\(roleId\)[\s\S]*?!fighter\.freed/);
  assert.match(game, /function veteranRoleTaken\(roleId, exceptFighterId = null\)[\s\S]*?!fighter\.freed/);
  assert.match(game, /fighter\.freedom = \{ day: state\.day, influence, formerRole, renownGain, politicalInfluenceGain, visits: 0, lastVisitDay: 0, nextVisitDay: state\.day \+ 35 \}/);
  assert.match(game, /state\.renown \+= renownGain/);
  assert.match(game, /state\.politics\.influence = Math\.min/);
});
