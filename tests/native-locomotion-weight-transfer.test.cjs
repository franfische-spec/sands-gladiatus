'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8').replace(/\r\n/g, '\n');
const native = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8').replace(/\r\n/g, '\n');
const sprites = JSON.parse(fs.readFileSync(path.join(root, 'data/sprites.json'), 'utf8'));

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const LIFT_CYCLE = [0, 0, 1, 0, 0, 0, 1, 0];

function gaitProfile(stance) {
  const start = renderer.indexOf('func _gait_profile(');
  assert.ok(start >= 0, 'missing _gait_profile');
  const block = renderer.slice(start, renderer.indexOf('\nfunc ', start + 10));
  const match = block.match(new RegExp(`"${stance}":\\s*profile = \\{([^}]*)\\}`));
  assert.ok(match, `missing gait profile for ${stance}`);
  const values = {};
  for (const pair of match[1].matchAll(/"(\w+)": (-?\d+)/g)) values[pair[1]] = Number(pair[2]);
  return values;
}

function descriptor(authored, profile, phase) {
  const backSwinging = authored.backFootY < 0;
  const frontSwinging = authored.frontFootY < 0;
  const atExtreme = LIFT_CYCLE[phase] !== 0;
  const kneeBias = profile.kneeBias || 0;
  const backKneeBias = !atExtreme || backSwinging ? kneeBias : 0;
  const frontKneeBias = !atExtreme || frontSwinging ? kneeBias : 0;
  const footLift = (profile.footLift || 0) * LIFT_CYCLE[phase];
  return {
    backFootY: clamp(authored.backFootY - (backSwinging ? footLift : 0), -2, 0),
    frontFootY: clamp(authored.frontFootY - (frontSwinging ? footLift : 0), -2, 0),
    backKnee: clamp(authored.backKnee + backKneeBias, 0, 2),
    frontKnee: clamp(authored.frontKnee + frontKneeBias, 0, 2),
    bodyY: authored.bodyY,
    torsoLean: authored.torsoLean
  };
}

test('renderer keeps planted support contact at gait stride extremes (P278)', () => {
  assert.match(renderer, /# P278 weight transfer: at stride extremes \(lift phases 2 and 6\) only the/);
  assert.match(renderer, /var back_swinging := int\(frame\.get\("backFootY", 0\)\) < 0/);
  assert.match(renderer, /var front_swinging := int\(frame\.get\("frontFootY", 0\)\) < 0/);
  assert.match(renderer, /var at_stride_extreme := int\(lift_cycle\[phase\]\) != 0/);
  assert.match(renderer, /frame\["backKnee"\] = clampi\(int\(frame\.get\("backKnee", 0\)\) \+ back_knee_bias, 0, 2\)/);
  assert.match(renderer, /frame\["frontKnee"\] = clampi\(int\(frame\.get\("frontKnee", 0\)\) \+ front_knee_bias, 0, 2\)/);
  assert.match(renderer, /frame\["backFootY"\] = clampi\(int\(frame\.get\("backFootY", 0\)\) - \(foot_lift if back_swinging else 0\), -2, 0\)/);
  assert.match(renderer, /frame\["frontFootY"\] = clampi\(int\(frame\.get\("frontFootY", 0\)\) - \(foot_lift if front_swinging else 0\), -2, 0\)/);
});

test('mobile and hunter gaits plant the support foot/knee while the swing leg lifts (P278)', () => {
  assert.equal(sprites.templates.frames.length, 24, 'combat pose IDs/order unchanged');
  assert.equal(sprites.templates.locomotionFrames.length, 8);
  assert.equal(sprites.templates.retreatFrames.length, 8);
  const failures = [];
  for (const stance of ['mobile', 'hunter']) {
    const profile = gaitProfile(stance);
    assert.equal(profile.footLift, 1, `${stance} gait must carry foot lift`);
    for (const [setName, frames] of [['approach', sprites.templates.locomotionFrames], ['retreat', sprites.templates.retreatFrames]]) {
      for (const phase of [2, 6]) {
        const authored = frames[phase];
        const result = descriptor(authored, profile, phase);
        for (const footKey of ['frontFootY', 'backFootY']) {
          if (authored[footKey] === 0 && result[footKey] !== 0) failures.push(`${stance}/${setName}/phase${phase}: planted ${footKey} lifted to ${result[footKey]}`);
          if (authored[footKey] < 0 && result[footKey] > authored[footKey]) failures.push(`${stance}/${setName}/phase${phase}: swinging ${footKey} lost lift`);
        }
        for (const [kneeKey, footKey] of [['frontKnee', 'frontFootY'], ['backKnee', 'backFootY']]) {
          if (authored[footKey] === 0 && result[kneeKey] !== authored[kneeKey]) {
            failures.push(`${stance}/${setName}/phase${phase}: planted ${kneeKey} bent ${authored[kneeKey]}->${result[kneeKey]}`);
          }
        }
        assert.equal(result.bodyY, authored.bodyY, 'P278 must not move the torso/bodyY anchor');
        assert.equal(result.torsoLean, authored.torsoLean, 'P278 must not change torso lean');
      }
      const phase0 = descriptor(frames[0], profile, 0);
      assert.equal(phase0.frontFootY, frames[0].frontFootY, `${stance}/${setName} phase0 feet unchanged`);
      assert.equal(phase0.backFootY, frames[0].backFootY, `${stance}/${setName} phase0 feet unchanged`);
    }
  }
  assert.deepEqual(failures, []);
});

test('native suite guards the P278 support-transfer contract', () => {
  for (const token of [
    'P278 gait support foot left the ground at a stride extreme',
    'P278 gait swinging foot lost its authored lift at a stride extreme',
    'P278 gait support knee bent at a stride extreme'
  ]) {
    assert.ok(native.includes(token), `native suite is missing P278 guard: ${token}`);
  }
  // Footfall dust anchors follow the now-straighter support knee (compact lean
  // pugilist fixture): lead/rear contact X moves one pixel at stride extremes.
  for (const token of [
    'is_equal_approx(advance_anchor.x, 24.0)',
    'is_equal_approx(alternate_advance_anchor.x, 14.0)',
    'is_equal_approx(retreat_anchor.x, 15.0)',
    'is_equal_approx(alternate_retreat_anchor.x, 23.0)'
  ]) {
    assert.ok(native.includes(token), `native suite is missing P278 dust anchor: ${token}`);
  }
});
