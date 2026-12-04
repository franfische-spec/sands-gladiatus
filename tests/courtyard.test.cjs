'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');

function fighter(id, overrides = {}) {
  return {
    id,
    name: 'Gladiator ' + id.toUpperCase(),
    classId: 'murmillo',
    hp: 80,
    maxHp: 80,
    injured: 0,
    fallen: false,
    freed: false,
    executed: false,
    retired: false,
    personality: {
      courage: 50, ambition: 50, pride: 50, discipline: 50,
      aggression: 50, patience: 50, sociability: 50,
      selfControl: 50, adaptability: 50
    },
    motivations: [],
    bonds: [],
    mentorships: [],
    ...overrides
  };
}

function byId(routines) {
  return Object.fromEntries(routines.map((item) => [item.fighterId, item]));
}

test('courtyard routines are deterministic and do not mutate campaign records', () => {
  const a = fighter('a', { personality: { ...fighter('a').personality, discipline: 84 } });
  const b = fighter('b', { personality: { ...fighter('b').personality, patience: 82 } });
  const before = structuredClone([a, b]);
  const first = Core.resolveCourtyardRoutines([a, b], 42, 'clear', null);
  const second = Core.resolveCourtyardRoutines([a, b], 42, 'clear', null);
  assert.deepEqual(first, second);
  assert.deepEqual([a, b], before);
  assert.equal(byId(first).a.routine, 'forms_drill');
  assert.equal(byId(first).b.routine, 'weapon_practice');
});

test('injured and badly depleted gladiators are shown recovering rather than drilling', () => {
  const injured = fighter('injured', { injured: 4 });
  const exhausted = fighter('exhausted', { hp: 40 });
  const result = byId(Core.resolveCourtyardRoutines([injured, exhausted], 8, 'clear'));
  assert.equal(result.injured.routine, 'recovering');
  assert.equal(result.injured.location, 'medicus');
  assert.equal(result.exhausted.routine, 'recovering');
  assert.equal(result.exhausted.location, 'medicus');
});

test('the appointed Doctore demonstrates and existing apprentices receive their own lesson', () => {
  const teacher = fighter('teacher', { level: 10, retired: true, retirement: { role: 'instructor' } });
  const student = fighter('student', {
    mentorships: [{
      teacherId: 'teacher', teacherName: teacher.name, schoolId: 'murmillo',
      startedDay: 1, lastDay: 35, trainingDays: 14, milestones: [7, 14]
    }]
  });
  const routines = byId(Core.resolveCourtyardRoutines([teacher, student], 35, 'clear', 'teacher'));
  assert.equal(routines.teacher.routine, 'teaching');
  assert.equal(routines.student.routine, 'mentorship');
  assert.equal(routines.student.teacherId, 'teacher');
  assert.match(routines.student.detail, /foundations/i);
});

test('reciprocal high-trust bonds create paired drills for both friends', () => {
  const a = fighter('a', { bonds: [{ partnerId: 'b', affinity: 62, kind: 'friend', trust: 84, respect: 81, resentment: 5 }] });
  const b = fighter('b', { bonds: [{ partnerId: 'a', affinity: 62, kind: 'friend', trust: 84, respect: 81, resentment: 5 }] });
  const routines = byId(Core.resolveCourtyardRoutines([a, b], 10));
  assert.equal(routines.a.routine, 'paired_drill');
  assert.equal(routines.b.routine, 'paired_drill');
  assert.equal(routines.a.partnerId, 'b');
  assert.equal(routines.b.partnerId, 'a');
});

test('reciprocal strained bonds produce supervised rivalry drills', () => {
  const a = fighter('a', { bonds: [{ partnerId: 'b', affinity: -58, kind: 'rival', trust: 24, respect: 54, resentment: 82 }] });
  const b = fighter('b', { bonds: [{ partnerId: 'a', affinity: -58, kind: 'rival', trust: 24, respect: 54, resentment: 82 }] });
  const routines = byId(Core.resolveCourtyardRoutines([a, b], 10, 'clear', null));
  assert.equal(routines.a.routine, 'rivalry_drill');
  assert.equal(routines.b.routine, 'rivalry_drill');
  assert.match(routines.a.detail, /trading measured bouts/i);
});


test('a present Doctore is named as the supervisor of rivalry sparring', () => {
  const teacher = fighter('doctore');
  const a = fighter('a', { bonds: [{ partnerId: 'b', affinity: -58, kind: 'rival', trust: 24, respect: 54, resentment: 82 }] });
  const b = fighter('b', { bonds: [{ partnerId: 'a', affinity: -58, kind: 'rival', trust: 24, respect: 54, resentment: 82 }] });
  const routines = byId(Core.resolveCourtyardRoutines([teacher, a, b], 10, 'clear', 'doctore'));
  assert.equal(routines.doctore.routine, 'teaching');
  assert.equal(routines.a.routine, 'rivalry_drill');
  assert.match(routines.a.detail, /Doctore.*watchful eye/i);
});

test('active motivations and personality alter the visible solo activity', () => {
  const challenger = fighter('challenger', {
    personality: { ...fighter('challenger').personality, ambition: 90, aggression: 78 },
    motivations: [{ id: 'rivalry', status: 'active', progress: 30 }]
  });
  const disciplined = fighter('disciplined', {
    personality: { ...fighter('disciplined').personality, discipline: 88, patience: 70 }
  });
  const patient = fighter('patient', {
    personality: { ...fighter('patient').personality, patience: 91 }
  });
  const routines = byId(Core.resolveCourtyardRoutines([challenger, disciplined, patient], 12));
  assert.equal(routines.challenger.routine, 'challenge_drill');
  assert.equal(routines.disciplined.routine, 'forms_drill');
  assert.equal(routines.patient.routine, 'weapon_practice');
});

test('weather changes where the school practises without changing fighter stats', () => {
  const trainee = fighter('trainee');
  const before = structuredClone(trainee);
  const rain = byId(Core.resolveCourtyardRoutines([trainee], 3, 'rain')).trainee;
  const heat = byId(Core.resolveCourtyardRoutines([trainee], 3, 'heat')).trainee;
  assert.equal(rain.location, 'portico');
  assert.match(rain.detail, /cover/i);
  assert.equal(heat.location, 'shade');
  assert.match(heat.detail, /shaded arcade/i);
  assert.deepEqual(trainee, before);
});

test('retired, freed, executed and fallen people do not appear as ordinary yard pupils', () => {
  const active = fighter('active');
  const retired = fighter('retired', { retired: true });
  const freed = fighter('freed', { freed: true });
  const executed = fighter('executed', { executed: true });
  const fallen = fighter('fallen', { fallen: true });
  const result = Core.resolveCourtyardRoutines([active, retired, freed, executed, fallen], 20, 'clear', null);
  assert.deepEqual(result.map((item) => item.fighterId), ['active']);
});

test('weather and roster order are handled predictably for an empty or legacy roster', () => {
  assert.deepEqual(Core.resolveCourtyardRoutines([], 1, 'unknown'), []);
  const legacy = { id: 'legacy', name: 'Legacy', classId: 'retiarius', hp: 5, maxHp: 20 };
  const [result] = Core.resolveCourtyardRoutines([legacy], 1, 'frost');
  assert.equal(result.routine, 'recovering');
  assert.equal(result.location, 'medicus');
  assert.equal(Core.resolveCourtyardRoutines([legacy], 1, 'frost')[0].detail, result.detail);
});
