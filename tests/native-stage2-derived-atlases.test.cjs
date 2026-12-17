'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/stage2_atlases.json'), 'utf8'));
const engine = JSON.parse(fs.readFileSync(path.join(root, 'data/stage2_animations.json'), 'utf8'));
const generator = fs.readFileSync(path.join(root, 'tools/derive_stage2_atlases.py'), 'utf8');

const SCHOOLS = ['murmillo', 'thraex'];
// Frame counts, totals, loop flags and contact markers measured on the source package's
// animaciones.json (blood-laurel-sprites.zip, sha256 b4608ba0...506fc03).
const TRACK_SPECS = {
  guardia: { frames: 12, cell: [64, 64], totalMs: 480, loop: true, contactFrame: null },
  correr: { frames: 16, cell: [64, 64], totalMs: 640, loop: true, contactFrame: null },
  tajo: { frames: 15, cell: [96, 64], totalMs: 571, loop: false, contactFrame: 6 },
  estocada: { frames: 15, cell: [96, 64], totalMs: 580, loop: false, contactFrame: 6 },
  bloqueo: { frames: 10, cell: [64, 64], totalMs: 399, loop: false, contactFrame: 2 },
  herido: { frames: 10, cell: [64, 64], totalMs: 421, loop: false, contactFrame: null },
};
// Frames whose source silhouette extends past source x=80 (target x=64), proving the
// 96x64 extended attack cell is required and that nothing is cut at the cell edge.
const EXTENDED_FRAME_COUNTS = {
  murmillo: { tajo: 6, estocada: 5 },
  thraex: { tajo: 5, estocada: 5 },
};

function decodeRgbaPng(buffer) {
  assert.deepEqual([...buffer.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  const idat = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('latin1', offset + 4, offset + 8);
    const chunk = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = chunk.readUInt32BE(0);
      height = chunk.readUInt32BE(4);
      bitDepth = chunk[8];
      colorType = chunk[9];
      interlace = chunk[12];
    } else if (type === 'IDAT') {
      idat.push(chunk);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }
  assert.equal(bitDepth, 8, 'PNG bit depth');
  assert.equal(colorType, 6, 'PNG colour type (RGBA)');
  assert.equal(interlace, 0, 'PNG interlace');
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const bpp = 4;
  const stride = width * bpp;
  const pixels = Buffer.alloc(height * stride);
  let pos = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[pos++];
    const row = raw.subarray(pos, pos + stride);
    pos += stride;
    const out = pixels.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? pixels.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[x - bpp] : 0;
      const b = prev ? prev[x] : 0;
      const c = prev && x >= bpp ? prev[x - bpp] : 0;
      let value = row[x];
      if (filter === 1) {
        value = (value + a) & 0xff;
      } else if (filter === 2) {
        value = (value + b) & 0xff;
      } else if (filter === 3) {
        value = (value + ((a + b) >> 1)) & 0xff;
      } else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        const predictor = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        value = (value + predictor) & 0xff;
      } else {
        assert.equal(filter, 0, 'PNG filter');
      }
      out[x] = value;
    }
  }
  return { width, height, pixels };
}

function inspectFrames(image, frames, cellW, cellH) {
  let minOpaque = Infinity;
  let edgeTouches = 0;
  let framesBeyond64 = 0;
  for (let index = 0; index < frames; index++) {
    let opaque = 0;
    let touchesEdge = false;
    let beyond64 = false;
    for (let y = 0; y < cellH; y++) {
      for (let x = 0; x < cellW; x++) {
        const alpha = image.pixels[y * image.width * 4 + (index * cellW + x) * 4 + 3];
        if (alpha === 0) continue;
        opaque++;
        if (x === 0 || x === cellW - 1 || y === 0 || y === cellH - 1) touchesEdge = true;
        if (x >= 64) beyond64 = true;
      }
    }
    minOpaque = Math.min(minOpaque, opaque);
    if (touchesEdge) edgeTouches++;
    if (beyond64) framesBeyond64++;
  }
  return { minOpaque, edgeTouches, framesBeyond64 };
}

test('derived Stage 2 manifest keeps the P246 grid and crop provenance', () => {
  assert.equal(manifest.schema_version, 1);
  assert.deepEqual(manifest.source.cell_px, [112, 96]);
  assert.deepEqual(manifest.source.pivot_px, [48, 88]);
  assert.equal(manifest.source.sha256, 'b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03');
  assert.equal(manifest.source.rescale, false);
  assert.deepEqual(manifest.source.crop_origin_px, [
    manifest.source.pivot_px[0] - 32,
    manifest.source.pivot_px[1] - 60,
  ]);
  assert.deepEqual(manifest.derived.standard_cell_px, [64, 64]);
  assert.deepEqual(manifest.derived.extended_cell_px, [96, 64]);
  assert.deepEqual(manifest.derived.pivot_px, [32, 60]);
  assert.deepEqual(manifest.derived.extended_tracks, ['tajo', 'estocada']);
  assert.equal(manifest.derived.arena_nearest_scale, 2);
  assert.deepEqual(manifest.engine_grid, {
    target_cell_px: engine.grid.target_cell_px,
    extended_attack_cell_px: engine.grid.extended_attack_cell_px,
    pivot_px: engine.grid.pivot_px,
    rescale: engine.grid.rescale,
    arena_nearest_scale: engine.grid.arena_nearest_scale,
  });
  assert.deepEqual(Object.keys(manifest.schools).sort(), [...SCHOOLS].sort());
  for (const school of SCHOOLS) {
    assert.deepEqual(Object.keys(manifest.schools[school].tracks).sort(), Object.keys(TRACK_SPECS).sort());
  }
  assert.match(generator, /SOURCE_SHA256 = "b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03"/);
  assert.match(generator, /TRACKS = \("guardia", "correr", "tajo", "estocada", "bloqueo", "herido"\)/);
  assert.match(generator, /EXTENDED_TRACKS = \("tajo", "estocada"\)/);
});

for (const school of SCHOOLS) {
  for (const [track, spec] of Object.entries(TRACK_SPECS)) {
    test(`derived Stage 2 strip ${school}/${track} is intact, unclipped and timing-preserving`, () => {
      const entry = manifest.schools[school].tracks[track];
      assert.equal(entry.path, `art/gladiators/stage2/${school}/${track}.png`);
      assert.deepEqual(entry.cell_px, spec.cell);
      assert.deepEqual(entry.pivot_px, [32, 60]);
      assert.equal(entry.frames, spec.frames);
      assert.equal(entry.loop, spec.loop);
      assert.equal(entry.total_ms, spec.totalMs);
      assert.equal(entry.contact_frame_zero_based, spec.contactFrame);
      assert.equal(entry.durations_ms.length, spec.frames);
      assert.equal(entry.durations_ms.reduce((sum, value) => sum + value, 0), spec.totalMs);
      if (spec.contactFrame === null) {
        assert.equal(entry.contact_time_ms, null);
      } else {
        assert.equal(
          entry.contact_time_ms,
          entry.durations_ms.slice(0, spec.contactFrame + 1).reduce((sum, value) => sum + value, 0),
        );
      }

      const filePath = path.join(root, entry.path);
      assert.ok(fs.existsSync(filePath), `${entry.path} exists`);
      const bytes = fs.readFileSync(filePath);
      assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), entry.sha256);
      const image = decodeRgbaPng(bytes);
      assert.equal(image.width, spec.frames * spec.cell[0]);
      assert.equal(image.height, spec.cell[1]);

      const frames = inspectFrames(image, spec.frames, spec.cell[0], spec.cell[1]);
      assert.ok(frames.minOpaque >= 900, `${school}/${track} every frame carries an intact silhouette`);
      assert.equal(frames.edgeTouches, 0, `${school}/${track} nothing is clipped at a cell border`);
      if (spec.cell[0] === 96) {
        assert.equal(frames.framesBeyond64, EXTENDED_FRAME_COUNTS[school][track]);
      } else {
        assert.equal(frames.framesBeyond64, 0);
      }
    });
  }
}

test('derived Stage 2 engine targets match the P246 combat clock and preserve contact alignment', () => {
  for (const school of SCHOOLS) {
    for (const [track, spec] of Object.entries(TRACK_SPECS)) {
      const entry = manifest.schools[school].tracks[track];
      const engineAction = engine.schools[school].actions[track];
      assert.ok(engineAction, `engine action ${school}/${track}`);
      const target = entry.engine_target;
      assert.equal(target.playback, 'piecewise_time_warp');
      assert.deepEqual(target.durations_ms, engineAction.durations_ms);
      assert.equal(target.total_ms, engineAction.durations_ms.reduce((sum, value) => sum + value, 0));
      assert.equal(target.contact_frame_zero_based, engineAction.contact_frame_zero_based);
      if (spec.contactFrame === null) {
        assert.equal(target.contact_time_ms, null);
        assert.equal(entry.contact_time_ms, null);
        assert.ok(Math.abs(target.total_scale - target.total_ms / entry.total_ms) < 1e-5);
        assert.equal(target.windup_scale, undefined);
        assert.equal(target.followthrough_scale, undefined);
      } else {
        const engineContact = engineAction.durations_ms
          .slice(0, engineAction.contact_frame_zero_based + 1)
          .reduce((sum, value) => sum + value, 0);
        assert.equal(target.contact_time_ms, engineContact);
        assert.equal(engineAction.contact_time_ms, engineContact);
        assert.ok(Math.abs(target.windup_scale - engineContact / entry.contact_time_ms) < 1e-5);
        assert.ok(
          Math.abs(
            target.followthrough_scale -
              (target.total_ms - engineContact) / (entry.total_ms - entry.contact_time_ms),
          ) < 1e-5,
        );
        // Contact stays on the authored engine boundary: the marked source frame ends
        // exactly at the simulator's event timestamp once wind-up is time-warped.
        assert.ok(Math.abs(entry.contact_time_ms * target.windup_scale - engineContact) < 0.01);
        assert.ok(
          Math.abs(
            (entry.total_ms - entry.contact_time_ms) * target.followthrough_scale -
              (target.total_ms - engineContact),
          ) < 0.01,
        );
      }
    }
  }
  assert.equal(engine.schools.murmillo.actions.tajo.contact_time_ms, 280);
  assert.equal(engine.schools.thraex.actions.tajo.contact_time_ms, 280);
  assert.equal(engine.schools.murmillo.actions.estocada.contact_time_ms, 300);
  assert.equal(engine.schools.thraex.actions.estocada.contact_time_ms, 300);
  assert.equal(engine.schools.murmillo.actions.tajo.contact_frame_zero_based, 4);
  assert.equal(engine.schools.murmillo.actions.estocada.contact_frame_zero_based, 4);
});
