const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Core = require('../game-core.js');
const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

const teacher = { id: 'veteran-retiarius', name: 'Aulus the Veteran', classId: 'retiarius', level: 10 };
const pupil = { id: 'young-murmillo', name: 'Cassian', classId: 'murmillo', taughtSchools: [] };

test('individual instruction reaches 7, 14 and 21 day milestones and transfers a mastered school', () => {
  let record = null;
  let transfer = null;
  const bondDays = [];
  for (let day = 1; day <= 21; day += 1) {
    const result = Core.advanceMentorship(record, teacher, pupil, day, ['retiarius']);
    record = result.mentorship;
    if (result.bondDue) bondDays.push(day);
    if (result.transferGranted) transfer = day;
  }
  assert.deepEqual(bondDays, [7, 14, 21]);
  assert.equal(transfer, 21);
  assert.equal(record.trainingDays, 21);
  assert.equal(record.knowledgeTransferred, true);
  assert.equal(record.transferDay, 21);
  assert.deepEqual(record.milestones, [7, 14, 21]);
});

test('a non-master instructor cannot transfer advanced school knowledge, but resumed teaching can', () => {
  let record = null;
  for (let day = 1; day <= 24; day += 1) {
    const result = Core.advanceMentorship(record, { ...teacher, level: 7 }, pupil, day, []);
    record = result.mentorship;
    assert.equal(result.transferGranted, false);
  }
  assert.equal(record.trainingDays, 24);
  const completion = Core.advanceMentorship(record, teacher, pupil, 25, ['retiarius']);
  assert.equal(completion.transferGranted, true);
  assert.equal(completion.mentorship.transferDay, 25);
});

test('native-school apprenticeships complete without granting a foreign discipline', () => {
  let record = null;
  const sameSchoolPupil = { ...pupil, classId: 'retiarius' };
  let result;
  for (let day = 1; day <= 21; day += 1) {
    result = Core.advanceMentorship(record, teacher, sameSchoolPupil, day, ['retiarius']);
    record = result.mentorship;
  }
  assert.equal(result.sameSchoolCompleted, true);
  assert.equal(record.knowledgeTransferred, false);
  assert.ok(record.completedDay);
});

test('saved mentorship records are bounded, normalized and reject unknown schools', () => {
  const normalized = Core.normalizeMentorshipRecord({
    teacherId: 'x'.repeat(100), teacherName: 'A'.repeat(100), schoolId: 'retiarius',
    startedDay: -2, lastDay: 500, trainingDays: 99999, knowledgeTransferred: true
  }, 30);
  assert.equal(normalized.teacherId.length, 80);
  assert.equal(normalized.teacherName.length, 80);
  assert.equal(normalized.startedDay, 1);
  assert.equal(normalized.lastDay, 30);
  assert.equal(normalized.trainingDays, 5000);
  assert.deepEqual(normalized.milestones, [7, 14, 21]);
  assert.equal(Core.normalizeMentorshipRecord({ teacherId: 'x', schoolId: 'unknown' }, 30), null);
});

test('game save, daily training, roster history and cross-school controls use individual transfers', () => {
  assert.match(game, /fighter\.mentorships = Array\.isArray\(fighter\.mentorships\)/);
  assert.match(game, /advanceMentorship\(existing, teacher, fighter, state\.day, state\.masteredSchools\)/);
  assert.match(game, /fighter\.taughtSchools = \[\.\.\.new Set/);
  assert.match(game, /fighter\.taughtSchools\s*\|\|\s*\[\]/);
  assert.match(game, /renderApprenticeshipPanel\(fighter\)/);
  assert.match(game, /saved\.masteredSchools\.includes\(schoolId\) \|\| \(fighter\.taughtSchools \|\| \[\]\)\.includes\(schoolId\)/);
});
