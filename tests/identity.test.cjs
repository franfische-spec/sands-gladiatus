const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');
const recruit = (overrides = {}) => ({
  id: 'glad-test-001', name: 'Cassia Vindex', classId: 'retiarius',
  archetype: 'Arena-born net fighter', trait: 'Fleet-footed',
  strength: 3, technique: 6, defense: 3, vitality: 3, charisma: 5,
  discipline: 4, intelligence: 5, agility: 7, recruitmentDay: 12, ...overrides
});
test('new gladiator profiles are deterministic for the same stable identity', () => {
  const fighter = recruit();
  assert.deepEqual(Core.createGladiatorProfile(fighter,12),Core.createGladiatorProfile(fighter,12));
});
test('identity generation creates distinct profiles for distinct fighters', () => {
  const a=Core.createGladiatorProfile(recruit(),12);
  const b=Core.createGladiatorProfile(recruit({id:'glad-test-002',name:'Titus Scaeva',classId:'secutor'}),12);
  assert.notDeepEqual(a.identity,b.identity); assert.notDeepEqual(a.personality,b.personality);
  assert.notEqual(a.motivations[0].id,b.motivations[0].id);
});
test('all enduring personality dimensions are present and bounded', () => {
  const p=Core.createGladiatorProfile(recruit(),12);
  assert.equal(Core.PERSONALITY_FIELDS.length,9);
  for(const key of Core.PERSONALITY_FIELDS){assert.ok(Number.isInteger(p.personality[key]));assert.ok(p.personality[key]>=0&&p.personality[key]<=100);}
});
test('legacy temperament labels inform personality without granting combat stats', () => {
  const a=Core.createGladiatorProfile(recruit({trait:'Disciplined'}),12);
  const b=Core.createGladiatorProfile(recruit({id:'glad-ordinary',trait:'Ordinary'}),12);
  assert.ok(a.personality.discipline>b.personality.discipline);
  assert.deepEqual(Core.CLASSES.retiarius.stats,Core.getClass('retiarius').stats);
});
test('motivations are two distinct known goals with bounded intensity and progress', () => {
  const p=Core.createGladiatorProfile(recruit(),12); assert.equal(p.motivations.length,2);
  assert.notEqual(p.motivations[0].id,p.motivations[1].id);
  for(const m of p.motivations){assert.ok(Core.MOTIVATIONS.some(x=>x.id===m.id));assert.ok(m.intensity>=0&&m.intensity<=100);assert.equal(m.progress,0);assert.equal(m.status,'active');assert.equal(m.sinceDay,12);}
});
test('existing saved identity, personality, and motivation progress survive normalization', () => {
  const old=recruit({identity:{age:29,origin:'Sicily',socialStatus:'Freed person',experience:'Veteran',recruitmentDay:4},
    personality:{courage:88,ambition:41,pride:42,discipline:43,aggression:44,patience:45,sociability:46,selfControl:47,adaptability:48},
    motivations:[{id:'freedom',intensity:91,progress:37,status:'active',sinceDay:5}],biography:'A remembered story.'});
  const p=Core.createGladiatorProfile(old,20); assert.equal(p.identity.age,29);assert.equal(p.identity.origin,'Sicily');
  assert.equal(p.personality.courage,88);assert.equal(p.motivations[0].progress,37);assert.equal(p.biography,'A remembered story.');
});
test('legacy fighters without profiles receive a safe, serializable profile', () => {
  const p=JSON.parse(JSON.stringify(Core.createGladiatorProfile(recruit(),1)));
  assert.equal(p.identity.id,'glad-test-001');assert.equal(p.motivations.length,2);assert.equal(typeof p.biography,'string');
});
test('generated identity does not alter fighter combat attributes', () => {
  const f=recruit();const before={strength:f.strength,technique:f.technique,defense:f.defense};
  Core.createGladiatorProfile(f,12);assert.deepEqual({strength:f.strength,technique:f.technique,defense:f.defense},before);
});
test('partial or malformed profile data is repaired without crashing', () => {
  const p=Core.createGladiatorProfile(recruit({personality:{courage:73},motivations:[null,{id:'invalid',intensity:900}]}),8);
  assert.equal(p.personality.courage,73);
  for(const key of Core.PERSONALITY_FIELDS)assert.ok(p.personality[key]>=0&&p.personality[key]<=100);
  assert.equal(p.motivations.length,2);assert.ok(p.motivations.every(m=>Core.MOTIVATIONS.some(x=>x.id===m.id)));
});


test('a large recruit sample has varied identities and motivations within one school', () => {
  const profiles = Array.from({ length: 120 }, (_, index) => Core.createGladiatorProfile(recruit({
    id: 'sample-' + index, name: 'Fighter ' + index
  }), 1));
  assert.equal(new Set(profiles.map((profile) => profile.identity.id)).size, 120);
  assert.ok(new Set(profiles.map((profile) => profile.motivations[0].id)).size >= 3);
  assert.ok(new Set(profiles.map((profile) => profile.personality.courage)).size > 12);
});


test('roster profile presents generated personality alongside identity and motivation', () => {
  const fs = require('node:fs');
  const game = fs.readFileSync(require.resolve('../game.js'), 'utf8');
  assert.match(game, /TEMPERAMENT/);
  assert.match(game, /PERSONALITY_FIELDS/);
  assert.match(game, /fighter\.identity\.age/);
  assert.match(game, /fighter\.motivations\[0\]/);
});

test('sociability and self-control shape barracks encounter outcomes without changing bond rules', () => {
  const make = (id, sociability, selfControl) => ({
    id, name: id, personality: { sociability, selfControl }, bonds: []
  });
  const sociable = [make('a', 100, 100), make('b', 100, 100)];
  const guarded = [make('c', 0, 0), make('d', 0, 0)];
  const positive = Core.resolveDailyBond(sociable, 4, 0, 0, 0, 0.8);
  const negative = Core.resolveDailyBond(guarded, 4, 0, 0, 0, 0.8);
  assert.equal(positive.positive, true);
  assert.equal(negative.positive, false);
  assert.equal(sociable[0].bonds[0].affinity, 8);
  assert.equal(guarded[0].bonds[0].affinity, -8);
  assert.equal(sociable[0].bonds[0].partnerId, 'b');
  assert.equal(guarded[0].bonds[0].partnerId, 'd');
});

test('legacy bonds migrate to bounded dimensions without changing their established identity', () => {
  const bond = Core.normalizeBond({ partnerId: 'veteran-2', affinity: -54, kind: 'rival', lastDay: 17, events: 6 });
  assert.equal(bond.partnerId, 'veteran-2');
  assert.equal(bond.affinity, -54);
  assert.equal(bond.kind, 'rival');
  assert.equal(bond.lastDay, 17);
  assert.equal(bond.events, 6);
  assert.equal(bond.trust, 36.5);
  assert.equal(bond.resentment, 27);
  for (const key of ['trust', 'respect', 'resentment', 'admiration', 'obligation']) {
    assert.ok(bond[key] >= 0 && bond[key] <= 100, key);
  }
  assert.deepEqual(bond.history, []);
});

test('shared relationship events update both sides and retain compact provenance', () => {
  const first = { id: 'first', bonds: [] };
  const second = { id: 'second', bonds: [] };
  Core.applyBondEvent(first, second, 'arena_rescue', 12);
  const a = first.bonds[0], b = second.bonds[0];
  assert.equal(a.affinity, 12);
  assert.equal(b.affinity, 12);
  assert.equal(a.trust, 59);
  assert.equal(b.admiration, 58);
  assert.equal(a.obligation, 12);
  const { partnerId: _aPartner, ...aShared } = a;
  const { partnerId: _bPartner, ...bShared } = b;
  assert.deepEqual(aShared, bShared);
  for (let day = 13; day < 30; day += 1) Core.applyBondEvent(first, second, 'betrayal', day);
  assert.equal(first.bonds[0].history.length, 6);
  assert.equal(second.bonds[0].history.length, 6);
  assert.ok(first.bonds[0].resentment <= 100);
  assert.ok(first.bonds[0].trust >= 0);
  assert.equal(first.bonds[0].kind, 'rival');
});

test('relationship events never mutate household loyalty or fear', () => {
  const first = { id: 'first', loyalty: 31, fear: 72, bonds: [] };
  const second = { id: 'second', loyalty: 84, fear: 12, bonds: [] };
  Core.applyBondEvent(first, second, 'mentorship', 8);
  assert.equal(first.loyalty, 31);
  assert.equal(first.fear, 72);
  assert.equal(second.loyalty, 84);
  assert.equal(second.fear, 12);
});

test('relationship normalization preserves new dimensions and sanitizes malformed history', () => {
  const bond = Core.normalizeBond({ partnerId: 'x', affinity: 45, trust: 120, respect: -4,
    resentment: 37, admiration: 68, obligation: 14,
    history: [{ type: 'rescue', day: 9, delta: 12 }, null, { type: 'betrayal', day: -1, delta: -900 }] });
  assert.equal(bond.trust, 100);
  assert.equal(bond.respect, 0);
  assert.equal(bond.resentment, 37);
  assert.equal(bond.admiration, 68);
  assert.equal(bond.obligation, 14);
  assert.deepEqual(bond.history, [
    { type: 'rescue', day: 9, delta: 12 },
    { type: 'betrayal', day: 1, delta: -20 }
  ]);
});

test('weekly Doctore mentorship is wired into the daily training loop', () => {
  const fs = require('node:fs');
  const game = fs.readFileSync(require.resolve('../game.js'), 'utf8');
  assert.match(game, /progress\.bondDue/);
  assert.match(game, /advanceMentorship\(existing, teacher, fighter, state\.day, state\.masteredSchools\)/);
  assert.match(game, /applyBondEvent\(teacher, fighter, 'mentorship', state\.day\)/);
  assert.match(game, /steady instruction has deepened the bond/);
});

test('relationship trust and resentment create small contextual training modifiers', () => {
  const partner = { id: 'partner' };
  const cooperative = { id: 'student', bonds: [
    { partnerId: 'partner', trust: 80, respect: 78, resentment: 12 }
  ] };
  const strained = { id: 'student-2', bonds: [
    { partnerId: 'partner', trust: 18, respect: 40, resentment: 82 }
  ] };
  const roster = [cooperative, strained, partner];
  assert.equal(Core.bondTrainingMultiplier(cooperative, roster), 1.04);
  assert.equal(Core.bondTrainingMultiplier(strained, roster), 0.96);
  assert.equal(Core.bondTrainingMultiplier({ id: 'legacy' }, roster), 1);
  assert.equal(Core.bondTrainingMultiplier(cooperative, [cooperative]), 1);
  assert.equal(Core.bondTrainingMultiplier(null, roster), 1);
});

test('daily training consumes the contextual bond multiplier before personality effort', () => {
  const fs = require('node:fs');
  const game = fs.readFileSync(require.resolve('../game.js'), 'utf8');
  assert.match(game, /bondTrainingMultiplier\(fighter, roster\)/);
  assert.match(game, /dailyTrainingExperience\(fighter, \(experience \+ lesson\.experience\) \* bondEffort\)/);
});

test('autonomous combat reads courage and aggression while preserving a neutral fallback', () => {
  const enemy = { hp: 17, maxHp: 40, defense: 0 };
  const base = { classId: 'scissor', hp: 21, maxHp: 50, intelligence: 3, discipline: 4, reflexes: 4,
    strength: 7, technique: 4, defense: 5, agility: 4, perception: 4, gear: {}, skills: [] };
  const cautious = { ...base, personality: { courage: 0, selfControl: 50, aggression: 0, ambition: 50 } };
  const bold = { ...base, personality: { courage: 100, selfControl: 50, aggression: 100, ambition: 50 } };
  assert.equal(Core.chooseAutonomousMove(cautious, enemy, false, null), 'guard');
  assert.equal(Core.chooseAutonomousMove(bold, enemy, false, null), 'technique');
  const patient = { ...base, hp: 45, personality: { courage: 50, selfControl: 50, aggression: 0, ambition: 0, patience: 100, adaptability: 100 } };
  assert.equal(Core.chooseAutonomousMove(patient, enemy), 'strike');
  assert.equal(Core.chooseAutonomousMove({ ...base, hp: 45 }, enemy), 'strike');
});

test('personality influences daily training effort within a strict ten-percent ceiling', () => {
  assert.equal(Core.dailyTrainingExperience({ personality: { discipline: 50, ambition: 50 } }, 10), 10);
  assert.equal(Core.dailyTrainingExperience({ personality: { discipline: 100, ambition: 100 } }, 10), 11);
  assert.equal(Core.dailyTrainingExperience({ personality: { discipline: 0, ambition: 0 } }, 10), 9);
  assert.equal(Core.dailyTrainingExperience({ personality: { discipline: 100, ambition: 50 } }, 100), 105);
  assert.equal(Core.dailyTrainingExperience({ personality: { discipline: 0, ambition: 0 } }, 100), 91);
  assert.equal(Core.dailyTrainingExperience({}, 10), 10);
  assert.equal(Core.dailyTrainingExperience({ personality: { discipline: 999, ambition: -10 } }, 100), 102);
});

test('patient and adaptable gladiators are more willing to feint when its value is close', () => {
  const fighter = { classId: 'murmillo', hp: 50, maxHp: 50, intelligence: 1, discipline: 1, reflexes: 1,
    strength: 6, technique: 3, defense: 4, agility: 3, perception: 4, gear: {}, skills: [] };
  const enemy = { hp: 100, maxHp: 100, defense: 1 };
  const neutral = Core.chooseAutonomousMove({ ...fighter }, enemy, true);
  const patient = Core.chooseAutonomousMove({ ...fighter,
    personality: { patience: 100, adaptability: 100 } }, enemy, true);
  assert.equal(neutral, 'strike');
  assert.equal(patient, 'feint');
});

test('meaningful campaign events advance only matching active motivations', () => {
  const fighter = { personality: {}, motivations: [
    { id: 'glory', progress: 0, status: 'active' },
    { id: 'freedom', progress: 0, status: 'active' },
    { id: 'survival', progress: 90, status: 'fulfilled' }
  ] };
  const result = Core.applyGladiatorEvent(fighter, 'arena_victory', 2);
  assert.equal(fighter.motivations[0].progress, 16);
  assert.equal(fighter.motivations[1].progress, 0);
  assert.equal(fighter.motivations[2].progress, 90);
  assert.equal(result.motivationChanges.length, 1);
});

test('motivation progress is capped and fulfilled without rerolling the goal', () => {
  const fighter = { motivations: [{ id: 'glory', progress: 92, status: 'active' }] };
  Core.applyGladiatorEvent(fighter, 'arena_victory', 2);
  assert.equal(fighter.motivations[0].progress, 100);
  assert.equal(fighter.motivations[0].status, 'fulfilled');
  assert.equal(fighter.motivations[0].id, 'glory');
});

test('personality evolves only after accumulated experiences and remains bounded', () => {
  const fighter = { personality: { courage: 50, pride: 50, ambition: 50, patience: 50, discipline: 50 },
    development: { trainingDays: 0, arenaVictories: 0, arenaDefeats: 0 } };
  Core.applyGladiatorEvent(fighter, 'arena_victory', 1);
  assert.equal(fighter.personality.pride, 50);
  Core.applyGladiatorEvent(fighter, 'arena_victory', 2);
  assert.equal(fighter.personality.pride, 51);
  assert.equal(fighter.personality.ambition, 51);
  for (let day = 0; day < 14; day += 1) Core.applyGladiatorEvent(fighter, 'training_day');
  assert.equal(fighter.personality.discipline, 51);
  for (let loss = 0; loss < 3; loss += 1) Core.applyGladiatorEvent(fighter, 'arena_defeat');
  assert.equal(fighter.personality.courage, 49);
  assert.equal(fighter.personality.patience, 51);
  assert.equal(fighter.development.arenaVictories, 3);
});

test('development counters survive profile normalization and are clamped', () => {
  const fighter = recruit({ development: { trainingDays: 28, arenaVictories: 6, arenaDefeats: 3 } });
  const profile = Core.createGladiatorProfile(fighter, 12);
  assert.deepEqual(profile.development, { trainingDays: 28, arenaVictories: 6, arenaDefeats: 3 });
  const repaired = Core.createGladiatorProfile(recruit({ development: { trainingDays: -5, arenaVictories: 99999999 } }), 12);
  assert.deepEqual(repaired.development, { trainingDays: 0, arenaVictories: 1000000, arenaDefeats: 0 });
});

test('management choices advance the motivations they meaningfully affect', () => {
  const fighter = { motivations: [
    { id: 'protection', progress: 0, status: 'active' },
    { id: 'wealth', progress: 0, status: 'active' },
    { id: 'revenge', progress: 0, status: 'active' },
    { id: 'freedom', progress: 0, status: 'active' }
  ] };
  Core.applyGladiatorEvent(fighter, 'medicus_care');
  Core.applyGladiatorEvent(fighter, 'fair_bonus');
  Core.applyGladiatorEvent(fighter, 'confiscate_savings');
  assert.equal(fighter.motivations.find((m) => m.id === 'protection').progress, 15);
  assert.equal(fighter.motivations.find((m) => m.id === 'wealth').progress, 12);
  assert.equal(fighter.motivations.find((m) => m.id === 'revenge').progress, 12);
  assert.equal(fighter.motivations.find((m) => m.id === 'freedom').progress, 4);
});

test('partial personality data receives neutral values before gradual evolution', () => {
  const fighter = { personality: { courage: 80 }, development: { arenaVictories: 2 } };
  Core.applyGladiatorEvent(fighter, 'arena_victory');
  assert.equal(fighter.personality.courage, 80);
  assert.equal(fighter.personality.pride, 51);
  assert.equal(fighter.personality.ambition, 51);
  assert.equal(fighter.personality.patience, 50);
});

test('five-hundred-day gladiator development stays bounded and survives profile normalization', () => {
  const original = recruit({ id: 'long-run-001', name: 'Long Run Veteran' });
  const profile = Core.createGladiatorProfile(original, 1);
  const fighter = { ...original, ...profile };
  for (let day = 1; day <= 500; day += 1) {
    Core.applyGladiatorEvent(fighter, 'training_day');
    if (day % 5 === 0) Core.applyGladiatorEvent(fighter, 'arena_victory', 2);
    if (day % 10 === 0) Core.applyGladiatorEvent(fighter, 'arena_defeat');
  }
  for (const key of Core.PERSONALITY_FIELDS) {
    assert.ok(fighter.personality[key] >= 0 && fighter.personality[key] <= 100, key);
  }
  assert.deepEqual(fighter.development, { trainingDays: 500, arenaVictories: 200, arenaDefeats: 50 });
  const reloaded = Core.createGladiatorProfile(fighter, 1);
  assert.deepEqual(reloaded.development, fighter.development);
  assert.deepEqual(reloaded.personality, fighter.personality);
  assert.deepEqual(reloaded.motivations, fighter.motivations);
});

test('a fallen gladiator records earned victories and a death event without counting survival', () => {
  const fighter = { motivations: [
    { id: 'revenge', progress: 0, status: 'active' },
    { id: 'legacy', progress: 0, status: 'active' },
    { id: 'survival', progress: 0, status: 'active' }
  ], personality: { courage: 50, patience: 50 }, development: { arenaVictories: 0, arenaDefeats: 0, trainingDays: 0 } };
  Core.applyGladiatorEvent(fighter, 'arena_victory', 2);
  Core.applyGladiatorEvent(fighter, 'arena_death');
  assert.equal(fighter.motivations.find((m) => m.id === 'revenge').progress, 10);
  assert.equal(fighter.motivations.find((m) => m.id === 'legacy').progress, 18);
  assert.equal(fighter.motivations.find((m) => m.id === 'survival').progress, 0);
  assert.equal(fighter.development.arenaVictories, 2);
  assert.equal(fighter.development.arenaDefeats, 0);
});

test('arena death records all bouts won before the fatal bout', () => {
  const fs = require('node:fs');
  const game = fs.readFileSync(require.resolve('../game.js'), 'utf8');
  assert.match(game, /record\[0\] \+ run\.wins/);
});

test('respect and resentment shape discipline without replacing affinity-based rivalry', () => {
  const respected = { classId: 'murmillo', discipline: 6, loyalty: 50, fear: 0,
    bonds: [{ partnerId: 'x', affinity: 0, respect: 80, resentment: 10 }] };
  const resentful = { classId: 'murmillo', discipline: 6, loyalty: 50, fear: 0,
    bonds: [{ partnerId: 'x', affinity: 0, respect: 40, resentment: 80 }] };
  const legacyFriend = { classId: 'murmillo', discipline: 6, loyalty: 50, fear: 0,
    bonds: [{ partnerId: 'x', affinity: 50 }] };
  assert.equal(Core.statValue(respected, 'discipline'), 7);
  assert.equal(Core.statValue(resentful, 'discipline'), 5);
  assert.equal(Core.statValue(legacyFriend, 'discipline'), 7);
});

test('a gladiator death records a reciprocal partner-death relationship event', () => {
  const fs = require('node:fs');
  const game = fs.readFileSync(require.resolve('../game.js'), 'utf8');
  assert.match(game, /applyBondEvent\(fighter, partner, 'partner_death', state\.day\)/);
  assert.match(game, /rememberedPartners/);
});

test('roster exposes an expandable personal relationship history without crowding the summary cards', () => {
  const fs = require('node:fs');
  const game = fs.readFileSync(require.resolve('../game.js'), 'utf8');
  assert.match(game, /function renderRelationshipHistory\(fighter\)/);
  assert.match(game, /RELATIONSHIP HISTORY/);
  assert.match(game, /relationship-timeline/);
  assert.match(game, /renderRelationshipHistory\(fighter\)/);
  assert.match(game, /applyBondEventToKnownPartners\(fighter, 'fair_reward'\)/);
  assert.match(game, /applyBondEventToKnownPartners\(fighter, 'medicus_care'\)/);
  assert.match(game, /applyBondEventToKnownPartners\(fighter, 'betrayal'\)/);
  assert.match(game, /for \(const event of result\.bondEvents \|\| \[\]\)/);
  assert.match(game, /applyBondEvent\(protector, companion, event\.eventId, state\.day\)/);
  assert.match(game, /applyBondEvent\(first, second, 'shared_victory', state\.day\)/);
  assert.match(game, /normalizeBondRoster\(saved\.fighters, saved\.day\)/);
  assert.match(game, /knowsSecond && knowsFirst/);
});
