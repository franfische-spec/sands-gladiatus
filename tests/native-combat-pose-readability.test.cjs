'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const sprites = JSON.parse(fs.readFileSync(path.join(root, 'data/sprites.json'), 'utf8'));

test('authored combat key poses separate the loaded wind-up, committed strike and follow-through', () => {
  const frames = sprites.templates?.frames;
  const publicFrames = sprites.poseFrames;
  assert.equal(frames?.length, 24);
  assert.equal(publicFrames?.length, 24);
  const windup = frames[6];
  const contact = frames[10];
  const committed = frames[11];
  const follow = frames[13];
  assert.ok(windup.torsoLean <= -2);
  assert.ok(committed.torsoLean >= 3);
  assert.ok(committed.weaponArmX > windup.weaponArmX);
  assert.ok(committed.weaponArmY > windup.weaponArmY);
  assert.ok(committed.backFootY < 0);
  assert.ok(committed.frontX > windup.frontX);
  assert.ok(contact.weaponPose === 'strike');
  assert.ok(follow.weaponPose === 'follow');
  assert.deepEqual(publicFrames[11], {
    ...publicFrames[11],
    torsoLean: committed.torsoLean,
    weaponArmX: committed.weaponArmX,
    weaponArmY: committed.weaponArmY,
    bodyY: committed.bodyY
  });
  assert.ok(frames.slice(6, 14).every(frame => Number.isInteger(frame.weaponArmX) && Number.isInteger(frame.weaponArmY)));
});
