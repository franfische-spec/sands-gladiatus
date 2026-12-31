'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/stage2_atlases.json'), 'utf8'));
const importer = fs.readFileSync(path.join(root, 'tools/import_stage2_preview_atlases.py'), 'utf8');

const SCHOOLS = ['murmillo', 'thraex'];
const TRACK_ORDER = ['guardia', 'correr', 'tajo', 'estocada', 'bloqueo', 'herido'];
const SPECS = {
  guardia: { frames: 6, sourceFrames: 12, cell: [64, 64], durations: [110, 110, 110, 110, 110, 110], sourceIndices: [0, 2, 4, 6, 8, 10], loop: true, contactFrame: null, extendedFrames: 0 },
  correr: { frames: 8, sourceFrames: 16, cell: [64, 64], durations: [70, 70, 70, 70, 70, 70, 70, 70], sourceIndices: [0, 2, 4, 6, 8, 10, 12, 14], loop: true, contactFrame: null, extendedFrames: 0 },
  tajo: { frames: 8, sourceFrames: 15, cell: [96, 64], durations: [60, 70, 80, 35, 35, 60, 60, 70], sourceIndices: [0, 1, 2, 4, 5, 8, 11, 14], loop: false, contactFrame: 4, extendedFrames: { murmillo: 2, thraex: 1 } },
  estocada: { frames: 8, sourceFrames: 15, cell: [96, 64], durations: [60, 70, 90, 30, 50, 70, 60, 60], sourceIndices: [0, 1, 2, 4, 5, 8, 11, 14], loop: false, contactFrame: 4, extendedFrames: { murmillo: 1, thraex: 1 } },
  bloqueo: { frames: 4, sourceFrames: 10, cell: [64, 64], durations: [40, 60, 70, 80], sourceIndices: [1, 2, 4, 6], loop: false, contactFrame: 0, extendedFrames: 0 },
  herido: { frames: 5, sourceFrames: 10, cell: [64, 64], durations: [40, 70, 80, 80, 90], sourceIndices: [0, 2, 4, 6, 8], loop: false, contactFrame: null, extendedFrames: 0 },
};

function decodePng(buffer) {
  assert.deepEqual([...buffer.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  let offset = 8;
  let width = 0, height = 0, bitDepth = 0, colorType = 0, interlace = 0;
  let palette = null, transparency = null;
  const idat = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('latin1', offset + 4, offset + 8);
    const chunk = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = chunk.readUInt32BE(0); height = chunk.readUInt32BE(4);
      bitDepth = chunk[8]; colorType = chunk[9]; interlace = chunk[12];
    } else if (type === 'PLTE') palette = Buffer.from(chunk);
    else if (type === 'tRNS') transparency = Buffer.from(chunk);
    else if (type === 'IDAT') idat.push(chunk);
    else if (type === 'IEND') break;
    offset += 12 + length;
  }
  assert.equal(bitDepth, 8);
  assert.ok(colorType === 6 || colorType === 3, 'PNG colour type must be RGBA or indexed');
  assert.equal(interlace, 0);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const bpp = colorType === 6 ? 4 : 1;
  const stride = width * bpp;
  const decoded = Buffer.alloc(height * stride);
  let pos = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[pos++];
    const row = raw.subarray(pos, pos + stride); pos += stride;
    const out = decoded.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? decoded.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[x - bpp] : 0;
      const b = prev ? prev[x] : 0;
      const c = prev && x >= bpp ? prev[x - bpp] : 0;
      let value = row[x];
      if (filter === 1) value = (value + a) & 255;
      else if (filter === 2) value = (value + b) & 255;
      else if (filter === 3) value = (value + ((a + b) >> 1)) & 255;
      else if (filter === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        value = (value + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      } else assert.equal(filter, 0);
      out[x] = value;
    }
  }
  if (colorType === 6) return { width, height, pixels: decoded };
  assert.ok(palette && palette.length % 3 === 0);
  const pixels = Buffer.alloc(width * height * 4);
  for (let index = 0; index < decoded.length; index++) {
    const pi = decoded[index], po = pi * 3, oo = index * 4;
    pixels[oo] = palette[po]; pixels[oo + 1] = palette[po + 1]; pixels[oo + 2] = palette[po + 2];
    pixels[oo + 3] = transparency && pi < transparency.length ? transparency[pi] : 255;
  }
  return { width, height, pixels };
}

function inspectCuratedTrack(image, entry) {
  const [cellW, cellH] = entry.cell_px;
  const curated = Buffer.alloc(entry.frames * cellW * cellH * 4);
  let minOpaque = Infinity, edgeTouches = 0, framesBeyond64 = 0;
  for (let outIndex = 0; outIndex < entry.frames; outIndex++) {
    const sourceIndex = entry.selected_source_indices_zero_based[outIndex];
    let opaque = 0, touchesEdge = false, beyond64 = false;
    for (let y = 0; y < cellH; y++) {
      const srcStart = ((y * image.width) + sourceIndex * cellW) * 4;
      const srcEnd = srcStart + cellW * 4;
      const destStart = (outIndex * cellW * cellH + y * cellW) * 4;
      image.pixels.copy(curated, destStart, srcStart, srcEnd);
      for (let x = 0; x < cellW; x++) {
        if (image.pixels[srcStart + x * 4 + 3] === 0) continue;
        opaque++;
        if (x === 0 || x === cellW - 1 || y === 0 || y === cellH - 1) touchesEdge = true;
        if (x >= 64) beyond64 = true;
      }
    }
    minOpaque = Math.min(minOpaque, opaque);
    if (touchesEdge) edgeTouches++;
    if (beyond64) framesBeyond64++;
  }
  return { minOpaque, edgeTouches, framesBeyond64, curated };
}

test('curated preview provenance and direct playback contract are explicit', () => {
  assert.equal(manifest.schema_version, 3);
  assert.equal(manifest.source.package, 'blood_laurel_stage2_preview.zip');
  assert.equal(manifest.source.sha256, 'f16e57189e7651ec1d22f2f33e31ed6016a62b196a60150c2626821054e5af98');
  assert.equal(manifest.source.manifest_sha256, '041c21733d78d3453cbbaa16617464123cc02ba5be43826535f1081877ddb0d1');
  assert.equal(manifest.source.parent_package, 'blood-laurel-sprites.zip');
  assert.equal(manifest.source.parent_sha256, 'b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03');
  assert.deepEqual(manifest.source.pixel_match, { compared_frames: 78, exact_rgba_matches: 78, translation_px: [-16, -28] });
  assert.deepEqual(manifest.derived.standard_cell_px, [64, 64]);
  assert.deepEqual(manifest.derived.extended_cell_px, [96, 64]);
  assert.deepEqual(manifest.derived.pivot_px, [32, 60]);
  assert.equal(manifest.derived.playback, 'direct');
  assert.equal(manifest.derived.runtime_assets, 'reuse_p249_full_strips_with_curated_frame_indices');
  assert.equal(Object.keys(manifest.schools).length, 16);
  for (const school of SCHOOLS) assert.ok(manifest.schools[school]);
  assert.ok(importer.includes('verified {compared}/78 curated frames'));
  assert.match(importer, /PREVIEW_SHA256 = "f16e57189e7651ec1d22f2f33e31ed6016a62b196a60150c2626821054e5af98"/);
});

for (const school of SCHOOLS) {
  for (const track of TRACK_ORDER) {
    test('curated selection ' + school + '/' + track + ' reuses an intact P249 strip and preserves preview timing', () => {
      const spec = SPECS[track];
      const entry = manifest.schools[school].tracks[track];
      assert.equal(entry.path, 'art/gladiators/stage2/' + school + '/' + track + '.png');
      assert.deepEqual(entry.cell_px, spec.cell);
      assert.deepEqual(entry.pivot_px, [32, 60]);
      assert.equal(entry.frames, spec.frames);
      assert.equal(entry.source_frame_count, spec.sourceFrames);
      assert.deepEqual(entry.selected_source_indices_zero_based, spec.sourceIndices);
      assert.deepEqual(entry.durations_ms, spec.durations);
      assert.equal(entry.loop, spec.loop);
      assert.equal(entry.total_ms, spec.durations.reduce((sum, value) => sum + value, 0));
      assert.equal(entry.contact_frame_zero_based, spec.contactFrame);
      const contactMs = spec.contactFrame === null ? null : spec.durations.slice(0, spec.contactFrame + 1).reduce((sum, value) => sum + value, 0);
      assert.equal(entry.contact_time_ms, contactMs);
      assert.equal(entry.engine_target.playback, 'direct');
      assert.equal(entry.engine_target.total_scale, 1.0);
      assert.deepEqual(entry.engine_target.durations_ms, spec.durations);
      assert.equal(entry.engine_target.total_ms, entry.total_ms);
      assert.equal(entry.engine_target.contact_frame_zero_based, spec.contactFrame);
      assert.equal(entry.engine_target.contact_time_ms, contactMs);

      const sourcePath = path.join(root, entry.path);
      assert.ok(fs.existsSync(sourcePath), entry.path + ' exists');
      const sourceImage = decodePng(fs.readFileSync(sourcePath));
      assert.equal(sourceImage.width, spec.sourceFrames * spec.cell[0]);
      assert.equal(sourceImage.height, spec.cell[1]);
      const inspected = inspectCuratedTrack(sourceImage, entry);
      assert.ok(inspected.minOpaque >= 900, school + '/' + track + ': intact selected frame silhouette');
      assert.equal(inspected.edgeTouches, 0, school + '/' + track + ': no selected frame touches cell edge');
      const expectedBeyond = typeof spec.extendedFrames === 'number' ? spec.extendedFrames : spec.extendedFrames[school];
      assert.equal(inspected.framesBeyond64, expectedBeyond, school + '/' + track + ': extended weapon reach');
      assert.equal(crypto.createHash('sha256').update(inspected.curated).digest('hex'), entry.strip_rgba_sha256);
    });
  }
}

test('P250 keeps exact contact boundaries on the P246 280/300 ms combat clock', () => {
  for (const school of SCHOOLS) {
    assert.equal(manifest.schools[school].tracks.tajo.contact_frame_zero_based, 4);
    assert.equal(manifest.schools[school].tracks.tajo.contact_time_ms, 280);
    assert.equal(manifest.schools[school].tracks.estocada.contact_frame_zero_based, 4);
    assert.equal(manifest.schools[school].tracks.estocada.contact_time_ms, 300);
  }
});
