const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');
const fs = require('node:fs');
const path = require('node:path');
const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

test('all 16 schools have one shared root and two two-step specialization paths', () => {
  const ids = Object.keys(Core.CLASS_SKILL_TREES);
  assert.equal(ids.length, 16);
  const all = new Set();
  for (const schoolId of ids) {
    const tree = Core.CLASS_SKILL_TREES[schoolId];
    assert.equal(tree.length, 5, schoolId);
    const roots = tree.filter((skill) => !skill.path);
    const paths = [...new Set(tree.filter((skill) => skill.path).map((skill) => skill.path))];
    assert.equal(roots.length, 1, schoolId + ' shared root');
    assert.equal(paths.length, 2, schoolId + ' paths');
    for (const pathId of paths) {
      const nodes = tree.filter((skill) => skill.path === pathId);
      assert.equal(nodes.length, 2, schoolId + '/' + pathId);
      assert.deepEqual(nodes.map((node) => node.requiredLevel).sort((a, b) => a - b), [4, 6]);
      assert.equal(nodes[0].requiresSkills[0].id, roots[0].id);
      assert.equal(nodes[1].requiresSkills[0].id, nodes[0].id);
      assert.ok(nodes.every((node) => node.pathName));
    }
    for (const node of tree) {
      assert.ok(!all.has(node.id), 'duplicate skill ID: ' + node.id);
      all.add(node.id);
      for (const effect of Object.keys(node.bonus)) {
        assert.ok(Object.hasOwn(Core.classSkillBonuses({
          classId: schoolId, skills: tree.filter((entry) => !entry.path || entry.path === paths[0]).map((entry) => entry.id)
        }), effect), schoolId + '/' + node.id + ' unsupported effect ' + effect);
      }
    }
  }
  assert.equal(all.size, 80);
});

test('a gladiator can choose one specialization and cannot purchase the other', () => {
  const tree = Core.CLASS_SKILL_TREES.murmillo;
  const root = tree.find((skill) => !skill.path);
  const paths = [...new Set(tree.filter((skill) => skill.path).map((skill) => skill.path))];
  const branchA = tree.find((skill) => skill.path === paths[0] && skill.requiredLevel === 4);
  const branchB = tree.find((skill) => skill.path === paths[1] && skill.requiredLevel === 4);
  const base = { id: 'test', classId: 'murmillo', level: 6, skills: [root.id], schoolPath: null };
  assert.equal(Core.classSkillUnlock(base, branchA.id).available, true);
  assert.equal(Core.classSkillUnlock(base, branchB.id).available, true);
  const committed = { ...base, skills: [...base.skills, branchA.id], schoolPath: branchA.path };
  assert.equal(Core.classSkillUnlock(committed, branchA.id).available, true);
  assert.equal(Core.classSkillUnlock(committed, branchB.id).reason, 'path');
  const capstoneA = tree.find((skill) => skill.path === branchA.path && skill.requiredLevel === 6);
  const capstoneB = tree.find((skill) => skill.path === branchB.path && skill.requiredLevel === 6);
  assert.equal(Core.classSkillUnlock(committed, capstoneA.id).available, true);
  assert.equal(Core.classSkillUnlock(base, capstoneB.id).reason, 'prerequisite');
});

test('legacy saves derive a path from already learned branch skills', () => {
  const tree = Core.CLASS_SKILL_TREES.retiarius;
  const branch = tree.find((skill) => skill.path && skill.requiredLevel === 4);
  const legacy = { classId: 'retiarius', level: 6, skills: [tree[0].id, branch.id] };
  assert.equal(Core.classSkillUnlock(legacy, branch.id).available, true);
  const other = tree.find((skill) => skill.path && skill.path !== branch.path && skill.requiredLevel === 4);
  assert.equal(Core.classSkillUnlock(legacy, other.id).reason, 'path');
  assert.ok(game.includes('const learnedPaths = [...new Set(knownSkills.filter'));
  assert.ok(game.includes('schoolPath,') && game.includes('skillPoints:'));
});

test('the roster UI and purchase handler use the same school-path resolver', () => {
  assert.ok(game.includes('classSkillUnlock(fighter, skillId)'));
  assert.ok(game.includes('classSkillUnlock(fighter, skill.id)'));
  assert.match(game, /fighter.schoolPath = skill.path/);
  assert.match(game, /PATH COMMITTED/);
  assert.match(game, /CHOOSE ONE SPECIALIZATION AT LEVEL 4/);
});


test('every school independently allows both first specializations before committing', () => {
  for (const [schoolId, tree] of Object.entries(Core.CLASS_SKILL_TREES)) {
    const root = tree.find((skill) => !skill.path);
    const paths = [...new Set(tree.filter((skill) => skill.path).map((skill) => skill.path))];
    const base = { classId: schoolId, level: 6, skills: [root.id], schoolPath: null };
    for (const pathId of paths) {
      const firstNode = tree.find((skill) => skill.path === pathId && skill.requiredLevel === 4);
      assert.equal(Core.classSkillUnlock(base, firstNode.id).available, true, schoolId + '/' + pathId);
      const chosen = { ...base, skills: [...base.skills, firstNode.id], schoolPath: pathId };
      const finalNode = tree.find((skill) => skill.path === pathId && skill.requiredLevel === 6);
      assert.equal(Core.classSkillUnlock(chosen, finalNode.id).available, true, schoolId + '/' + pathId + ' capstone');
      const opposite = tree.find((skill) => skill.path !== pathId && skill.path && skill.requiredLevel === 4);
      assert.equal(Core.classSkillUnlock(chosen, opposite.id).reason, 'path', schoolId + ' opposite lock');
    }
  }
});
