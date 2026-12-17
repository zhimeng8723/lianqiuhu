const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {gunzipSync} = require('node:zlib');

test('raid railings enclose the tutorial lawn and leave the campaign road mouths open', async () => {
  const assets = join(__dirname, '../monster-rise/assets');
  const manifest = JSON.parse(readFileSync(join(assets, 'campus.json')));
  const bytes = gunzipSync(readFileSync(join(assets, 'campus.bin.gz')));
  const {installTerrain} = await import('./src/district-terrain.js');
  installTerrain(manifest, bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  const {perimeterRuns, TUTORIAL_MAP, MOUNTAIN_MAP, roadPoint} = await import('./src/mountain-map.js');
  const tutorial = perimeterRuns(TUTORIAL_MAP);
  let perimeter = 0;
  for (const [[ax, az], [bx, bz]] of tutorial) {
    assert.ok(ax === bx && Math.abs(ax) === 9 || az === bz && Math.abs(az) === 14);
    perimeter += Math.hypot(bx - ax, bz - az);
  }
  assert.equal(perimeter, 2 * (18 + 28));

  const rails = perimeterRuns(MOUNTAIN_MAP);
  function distanceToRail({x, z}) {
    return Math.min(...rails.map(([[ax, az], [bx, bz]]) => {
      const dx = bx - ax, dz = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(x - ax - dx * t, z - az - dz * t);
    }));
  }
  for (const road of MOUNTAIN_MAP.roads) {
    for (const side of [-1, 1]) {
      assert.ok(distanceToRail(roadPoint(road, .5, side * road.width / 2)) < .01, road.id);
      for (const t of [0, 1]) {
        const point = roadPoint(road, t, side * (road.width / 2 - .5));
        assert.ok(distanceToRail(point) > .25, road.id);
      }
    }
  }
});
