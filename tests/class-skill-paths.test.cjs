const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');
const fs = require('node:fs');
const path = require('node:path');
const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

test('all 16 schools have one shared root and two deep specialization paths', () => {
  const ids = Object.keys(Core.CLASS_SKILL_TREES);
  assert.equal(ids.length, 16);
  const all = new Set();
  for (const schoolId of ids) {
    const tree = Core.CLASS_SKILL_TREES[schoolId];
    assert.ok([21, 23].includes(tree.length), schoolId);
    const roots = tree.filter((skill) => !skill.path);
    const paths = [...new Set(tree.filter((skill) => skill.path).map((skill) => skill.path))];
    assert.equal(roots.length, 1, schoolId + ' shared root');
    assert.equal(paths.length, 2, schoolId + ' paths');
    for (const pathId of paths) {
      const nodes = tree.filter((skill) => skill.path === pathId);
      assert.ok([10, 11].includes(nodes.length), schoolId + '/' + pathId);
      assert.deepEqual(nodes.map((node) => node.requiredLevel).sort((a, b) => a - b),
        nodes.length === 10 ? [4, 6, 8, 10, 12, 14, 16, 18, 20, 22] : [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24]);
      assert.equal(nodes[0].requiresSkills[0].id, roots[0].id);
      for (let index = 1; index < nodes.length; index += 1) {
        assert.equal(nodes[index].requiresSkills[0].id, nodes[index - 1].id, schoolId + '/' + pathId + ' chain at level ' + nodes[index].requiredLevel);
      }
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
  assert.equal(all.size, 350);
  assert.equal(Core.SCHOOL_TREE_NODE_COUNT, 350);
});

test('every school specialization rewards deeper investment with stronger node packages', () => {
  for (const [schoolId, tree] of Object.entries(Core.CLASS_SKILL_TREES)) {
    const paths = [...new Set(tree.filter((node) => node.path).map((node) => node.path))];
    for (const pathId of paths) {
      const deepNodes = tree.filter((node) => node.path === pathId && node.requiredLevel >= 12)
        .sort((a, b) => a.requiredLevel - b.requiredLevel);
      const rewardScore = (node) => Object.values(node.bonus).reduce((sum, value) => sum + Number(value || 0), 0);
      const scores = deepNodes.map(rewardScore);
      for (let index = 1; index < scores.length; index += 1) {
        assert.ok(scores[index] > scores[index - 1],
          schoolId + '/' + pathId + ' rewards should grow from level ' + deepNodes[index - 1].requiredLevel
          + ' to ' + deepNodes[index].requiredLevel + ' (' + scores[index - 1] + ' -> ' + scores[index] + ')');
      }
      assert.ok(deepNodes.every((node) => Object.keys(node.bonus).length >= 3),
        schoolId + '/' + pathId + ' deep rewards should combine multiple effects');
    }
  }
});

test('a gladiator can choose one specialization and cannot purchase the other', () => {
  const tree = Core.CLASS_SKILL_TREES.murmillo;
  const root = tree.find((skill) => !skill.path);
  const paths = [...new Set(tree.filter((skill) => skill.path).map((skill) => skill.path))];
  const branchA = tree.find((skill) => skill.path === paths[0] && skill.requiredLevel === 4);
  const branchB = tree.find((skill) => skill.path === paths[1] && skill.requiredLevel === 4);
  const base = { id: 'test', classId: 'murmillo', level: 24, skills: [root.id], schoolPath: null };
  assert.equal(Core.classSkillUnlock(base, branchA.id).available, true);
  assert.equal(Core.classSkillUnlock(base, branchB.id).available, true);
  const committed = { ...base, skills: [...base.skills, branchA.id], schoolPath: branchA.path };
  assert.equal(Core.classSkillUnlock(committed, branchA.id).available, true);
  assert.equal(Core.classSkillUnlock(committed, branchB.id).reason, 'path');
  const branchANodes = tree.filter((skill) => skill.path === branchA.path).sort((a, b) => a.requiredLevel - b.requiredLevel);
  const capstoneA = branchANodes[branchANodes.length - 1];
  const capstoneB = tree.filter((skill) => skill.path === branchB.path).sort((a, b) => a.requiredLevel - b.requiredLevel).at(-1);
  let deepened = committed;
  for (const node of branchANodes.slice(1)) {
    assert.equal(Core.classSkillUnlock(deepened, node.id).available, true, 'branch node ' + node.requiredLevel);
    deepened = { ...deepened, skills: [...deepened.skills, node.id] };
  }
  assert.equal(Core.classSkillUnlock(deepened, capstoneA.id).available, true);
  assert.equal(Core.classSkillUnlock(base, capstoneB.id).reason, 'prerequisite');
});

test('legacy saves derive a path from already learned branch skills', () => {
  const tree = Core.CLASS_SKILL_TREES.retiarius;
  const branch = tree.find((skill) => skill.path && skill.requiredLevel === 4);
  const legacy = { classId: 'retiarius', level: 10, skills: [tree[0].id, branch.id] };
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
    const base = { classId: schoolId, level: 24, skills: [root.id], schoolPath: null };
    for (const pathId of paths) {
      const firstNode = tree.find((skill) => skill.path === pathId && skill.requiredLevel === 4);
      assert.equal(Core.classSkillUnlock(base, firstNode.id).available, true, schoolId + '/' + pathId);
      const chosen = { ...base, skills: [...base.skills, firstNode.id], schoolPath: pathId };
      let trained = chosen;
      const branchNodes = tree.filter((skill) => skill.path === pathId).sort((a, b) => a.requiredLevel - b.requiredLevel);
      for (let index = 1; index < branchNodes.length; index += 1) {
        assert.equal(Core.classSkillUnlock(trained, branchNodes[index].id).available, true,
          schoolId + '/' + pathId + ' level ' + branchNodes[index].requiredLevel);
        trained = { ...trained, skills: [...trained.skills, branchNodes[index].id] };
      }
      assert.ok(branchNodes.every((node) => trained.skills.includes(node.id)), schoolId + '/' + pathId + ' full specialization');
      const opposite = tree.find((skill) => skill.path !== pathId && skill.path && skill.requiredLevel === 4);
      assert.equal(Core.classSkillUnlock(chosen, opposite.id).reason, 'path', schoolId + ' opposite lock');
    }
  }
});
