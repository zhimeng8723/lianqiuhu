const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { gzipSync } = require('node:zlib');
const { pathToFileURL } = require('node:url');
const { publishFile, shareThreeModules, updateReferences, embedParkTextures } = require('../tools/build-static.cjs');
const { mediaOptions } = require('../tools/static-media.cjs');

test('park textures opt into CORS before setting src and isolate a failed decode', async t => {
  const { loadParkTextures, textureSources } = await import('../assets/park-textures.js');
  const warnings = t.mock.method(console, 'warn', () => {});
  const previous = globalThis.Image;
  t.after(() => {
    if (previous === undefined) delete globalThis.Image;
    else globalThis.Image = previous;
  });
  globalThis.Image = class {
    set src(value) {
      assert.equal(this.crossOrigin, 'anonymous');
      this.url = value;
    }
    async decode() {
      if (this.url.includes('ink-mountains')) throw new Error('blocked');
    }
  };
  const textures = await loadParkTextures();
  assert.equal(textures.inkLandscape, null);
  assert.equal(warnings.mock.callCount(), 1);
  for (const [key, url] of Object.entries(textureSources)) {
    if (key !== 'inkLandscape') assert.ok(textures[key].url.endsWith(url.slice(1)));
  }
});

test('static builds embed the original bytes of every park texture, including both canvas layers', () => {
  const { textureSources } = require('../assets/park-textures.js');
  const { files, code } = embedParkTextures();
  const urls = [...code.matchAll(/"data:image\/(?:webp|svg\+xml);base64,([^"]+)"/g)];
  assert.equal(urls.length, 6);
  assert.equal(files.size, urls.length);
  for (const [i, url] of Object.values(textureSources).entries()) {
    const file = path.posix.join('assets', url.split('?')[0]);
    assert.ok(files.has(file));
    assert.ok(Buffer.from(urls[i][1], 'base64').equals(fs.readFileSync(path.join(__dirname, '..', file))));
  }
});

test('music paths change together in the park and its landmarks', () => {
  const intro = 'autumn-lake-calm.wav', bgm = 'sakura-lanterns.wav';
  const text = new Map([
    ['index.html', './assets/' + intro], ['assets/music.js', './assets/' + intro],
    ['activities/sakura-town/runtime/assets/sakura-district.js', bgm],
    ['activities/other/index.js', intro]
  ]);
  updateReferences(text, new Map([
    ['assets/' + intro, 'assets/autumn-lake-calm.mp3'],
    ['activities/sakura-town/media/audio/' + bgm, 'activities/sakura-town/media/audio/sakura-lanterns.mp3']
  ]));
  assert.equal(text.get('index.html'), './assets/autumn-lake-calm.mp3');
  assert.equal(text.get('assets/music.js'), text.get('index.html'));
  assert.equal(text.get('activities/sakura-town/runtime/assets/sakura-district.js'), 'sakura-lanterns.mp3');
  assert.equal(text.get('activities/other/index.js'), intro);
  for (const lite of [false, true]) {
    assert.ok(!mediaOptions('activities/orbital-lift/assets/ascent.mp4', 1, null, lite).includes('-t'));
  }
});

test('release filters local recordings and tools but keeps runtime, licenses and shared dependencies', () => {
  for (const file of ['activities/a/artifacts/model.onnx', 'activities/a/.render-check/x.mp4',
    'activities/a/source/src/app.js', 'activities/a/unit.test.cjs', 'activities/x/tests/test.js']) {
    assert.equal(publishFile(file), false, file);
  }
  for (const file of ['index.html', 'game-assistant/runtime/LICENSE.txt',
    'multiplayer/vendor/GOBE.js', 'game-assistant/runtime/landmark.js', 'activities/monster-rise/assets/campus.bin.gz']) {
    assert.equal(publishFile(file), true, file);
  }
});

test('checked-in game data decompresses at the runtime URLs with the expected lengths', async t => {
  const { fetchAsset } = await import('../activities/packed-files.js');
  const base = new URL('../activities/', pathToFileURL(__filename));
  const files = [
    ...['G-003-01', 'G-005-03', 'G-009'].map(id => 'sakura-town/media/models/unfallen/' + id + '.vrm'),
    ...['armory', 'leviathan', 'sentinels'].map(id => 'rain-blackout/assets/' + id + '.glb')
  ];
  t.mock.method(globalThis, 'fetch', async url => new Response(fs.readFileSync(url)));
  for (const file of files) {
    const response = await fetchAsset(new URL(file, base));
    const data = Buffer.from(await response.arrayBuffer());
    assert.equal(data.length, Number(response.headers.get('content-length')), file);
    if (file.endsWith('.bin')) continue;
    assert.equal(data.toString('ascii', 0, 4), 'glTF', file);
    assert.equal(data.readUInt32LE(8), data.length, file);
  }
});

test('only identical standalone Three.js modules share a relative import', () => {
  const modules = new Map([
    ['a/three.module.js', 'export const REVISION = 1;\r\n'],
    ['b/c/three.module.js', 'export const REVISION = 1;\n'],
    ['b/three.module.js', 'export const REVISION = 2;\n']
  ]);
  shareThreeModules(modules);
  assert.equal(modules.get('b/c/three.module.js'), 'export * from "../../a/three.module.js";\n');
  assert.match(modules.get('b/three.module.js'), /REVISION = 2/);
});

test('compressed static files work in subdirectories and preserve query, errors and plain requests', async t => {
  const { createAssetFetch } = await import('../activities/static-fetch.js');
  const source = Buffer.from('地图数据');
  const base = 'http://localhost/sub/activities/';
  const assetFetch = createAssetFetch({ 'map.bin': source.length }, base);
  const native = t.mock.method(globalThis, 'fetch', async () => new Response(gzipSync(source)));
  const signal = new AbortController().signal;
  const response = await assetFetch(base + 'map.bin?v=2', { signal });
  assert.equal(native.mock.calls[0].arguments[0].href, base + 'map.bin.bin?v=2');
  assert.equal(native.mock.calls[0].arguments[1].signal, signal);
  assert.equal(Number(response.headers.get('content-length')), source.length);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), source);
  native.mock.mockImplementation(async () => new Response(null, { status: 404 }));
  assert.equal((await assetFetch(new Request(base + 'map.bin'))).status, 404);
  const ordinary = new URL('other.bin', base);
  await assetFetch(ordinary);
  assert.equal(native.mock.calls[2].arguments[0], ordinary);
});
