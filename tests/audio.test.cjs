'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Audio = require('../game-audio.js');
const fs = require('node:fs');
const path = require('node:path');
const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const gameSource = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));

class FakeParam {
  constructor(value = 0) { this.value = value; }
  setTargetAtTime(value) { this.value = value; }
  setValueAtTime(value) { this.value = value; }
  linearRampToValueAtTime(value) { this.value = value; }
  exponentialRampToValueAtTime(value) { this.value = value; }
  cancelScheduledValues() {}
}
class FakeNode {
  constructor() {
    this.gain = new FakeParam(0);
    this.frequency = new FakeParam(440);
    this.detune = new FakeParam(0);
    this.Q = new FakeParam(0);
    this.type = 'sine';
    this.loop = false;
    this.buffer = null;
    this.connections = [];
  }
  connect(destination) { this.connections.push(destination); return destination; }
  start() {}
  stop() {}
}
class FakeAudioContext {
  static instances = 0;
  constructor() {
    FakeAudioContext.instances += 1;
    this.state = 'suspended';
    this.currentTime = 0;
    this.sampleRate = 8000;
    this.destination = new FakeNode();
  }
  createGain() { return new FakeNode(); }
  createOscillator() { return new FakeNode(); }
  createBiquadFilter() { return new FakeNode(); }
  createBuffer(_channels, length) {
    const values = new Float32Array(length);
    return { getChannelData: () => values };
  }
  createBufferSource() { return new FakeNode(); }
  resume() { this.state = 'running'; return Promise.resolve(); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
  close() { this.state = 'closed'; return Promise.resolve(); }
}

test('legacy saves default to muted local audio at a conservative volume', () => {
  assert.deepEqual(Audio.normalizeAudioSettings({}), { enabled: false, volume: 0.35 });
  assert.deepEqual(Audio.normalizeAudioSettings({ audioEnabled: true, audioVolume: 72 }), { enabled: true, volume: 0.72 });
  assert.deepEqual(Audio.normalizeAudioSettings({ audioEnabled: 'yes', audioVolume: 500 }), { enabled: false, volume: 1 });
  assert.deepEqual(Audio.normalizeAudioSettings({ audioVolume: -10 }), { enabled: false, volume: 0 });
});

test('each season has its own original harmony, scale and melodic pattern', () => {
  assert.deepEqual(Object.keys(Audio.SEASONAL_AUDIO), ['spring', 'summer', 'autumn', 'winter']);
  const roots = Object.values(Audio.SEASONAL_AUDIO).map((profile) => profile.root);
  assert.equal(new Set(roots).size, 4);
  for (const profile of Object.values(Audio.SEASONAL_AUDIO)) {
    assert.equal(profile.intervals.length, 4);
    assert.ok(profile.scale.length >= 7);
    assert.ok(profile.pattern.length >= 8);
    assert.ok(profile.filter >= 600);
  }
});

test('management and arena preparation use the correct ambient scenes', () => {
  assert.equal(Audio.resolveMusicState({ view: 'estate', season: 'autumn' }).scene, 'management');
  const arena = Audio.resolveMusicState({ view: 'arena', season: 'winter' });
  assert.equal(arena.scene, 'arena-prep');
  assert.equal(arena.season, 'winter');
  assert.ok(arena.intensity > 0);
  assert.equal(Audio.resolveMusicState({ view: 'options', season: 'spring', run: { phase: 'combat' } }).scene, 'management');
});

test('combat intensity reacts to danger, injured fighters and boss encounters', () => {
  const run = { phase: 'combat', round: 2 };
  const calm = Audio.resolveMusicState({
    view: 'arena', season: 'summer', run,
    players: [{ hp: 90, maxHp: 100 }],
    enemies: [{ hp: 90, maxHp: 100 }]
  });
  const desperate = Audio.resolveMusicState({
    view: 'arena', season: 'summer', run: { ...run, round: 7 },
    players: [{ hp: 18, maxHp: 100, injured: 3 }, { hp: 30, maxHp: 100 }],
    enemies: [{ hp: 95, maxHp: 100, boss: true }],
    injuredRatio: 0.5,
    boss: true
  });
  assert.equal(calm.scene, 'combat');
  assert.equal(desperate.scene, 'combat');
  assert.ok(desperate.intensity > calm.intensity);
  assert.ok(desperate.intensity <= 0.94);
});

test('team health is aggregated and advantage rises as enemy health falls', () => {
  const state = Audio.resolveMusicState({
    view: 'arena', season: 'spring', run: { phase: 'combat', round: 3 },
    players: [
      { hp: 80, maxHp: 100 },
      { hp: 20, maxHp: 100 },
      { hp: 0, maxHp: 100, fallen: true }
    ],
    enemies: [{ hp: 10, maxHp: 100 }]
  });
  assert.ok(state.playerHealth < 0.6);
  assert.ok(state.enemyHealth <= 0.1);
  assert.ok(state.advantage > 0.7);
});

test('bout results switch to short victory or defeat motifs', () => {
  const victory = Audio.resolveMusicState({ view: 'arena', season: 'autumn', result: { won: true } });
  const defeat = Audio.resolveMusicState({ view: 'arena', season: 'autumn', result: { won: false } });
  assert.equal(victory.scene, 'victory');
  assert.equal(defeat.scene, 'defeat');
  assert.ok(victory.intensity > defeat.intensity);
});

test('the engine does not construct an AudioContext before an explicit enable action', async () => {
  FakeAudioContext.instances = 0;
  let nextTimer = 1;
  const timers = new Map();
  const host = {
    AudioContext: FakeAudioContext,
    setTimeout(callback, delay) { const id = nextTimer++; timers.set(id, { callback, delay }); return id; },
    clearTimeout(id) { timers.delete(id); }
  };
  const controller = Audio.createAudioController(host);
  controller.update({ view: 'estate', season: 'spring' }, { audioEnabled: true, audioVolume: 45 });
  assert.equal(FakeAudioContext.instances, 0);
  assert.equal(controller.status().enabled, false);

  const started = controller.setEnabled(true, { view: 'estate', season: 'winter' }, { audioEnabled: true, audioVolume: 60 });
  assert.equal(started.ok, true);
  assert.equal(FakeAudioContext.instances, 1);
  await Promise.resolve();
  assert.equal(controller.status().running, true);
  assert.equal(controller.status().volume, 60);

  controller.update({
    view: 'arena', season: 'winter',
    run: { phase: 'combat', round: 4 },
    players: [{ hp: 25, maxHp: 100 }],
    enemies: [{ hp: 55, maxHp: 100 }]
  }, { audioEnabled: true, audioVolume: 60 });
  assert.equal(controller.status().scene, 'combat');
  assert.equal(controller.setVolume(22), 0.22);
  assert.equal(controller.status().volume, 22);

  controller.setEnabled(false, {}, { audioEnabled: false, audioVolume: 22 });
  assert.equal(controller.status().enabled, false);
  controller.destroy();
  assert.equal(FakeAudioContext.instances, 1);
});

test('the desktop app loads and packages the audio engine before the game bootstrap', () => {
  const audioScript = indexHtml.indexOf('<script src="game-audio.js"></script>');
  const gameScript = indexHtml.indexOf('<script src="game.js"></script>');
  assert.ok(audioScript >= 0 && gameScript > audioScript, 'game-audio.js must load before game.js');
  assert.ok(packageJson.build.files.includes('game-audio.js'), 'Electron asar must include the audio engine');
  assert.ok(gameSource.includes('window.LudusAudio.createAudioController(window)'));
  assert.ok(gameSource.includes('audioEnabled: false'), 'new saves must remain muted until the player opts in');
});

test('unsupported Web Audio returns a graceful, non-fatal result', () => {
  const controller = Audio.createAudioController({ setTimeout, clearTimeout });
  const result = controller.setEnabled(true, { view: 'estate' }, { audioEnabled: true });
  assert.equal(result.ok, false);
  assert.match(result.error, /not supported/i);
  assert.equal(controller.status().enabled, false);
  controller.destroy();
});
