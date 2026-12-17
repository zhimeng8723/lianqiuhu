// Build an independent, subdirectory-safe static release. No server-side rewrites.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { gzipSync, gunzipSync } = require('node:zlib');
const { previewSize, mediaOptions, encode, ffmpeg, resizeAvatar } = require('./static-media.cjs');

const root = path.resolve(__dirname, '..');
const entries = ['index.html', 'assets', 'activities', 'game-assistant', 'multiplayer'];
const parkTextures = 'assets/park-textures.js';
const read = file => fs.readFileSync(path.join(root, file));
const mb = bytes => (bytes / 1e6).toFixed(2) + ' MB';

function publishFile(file) {
  return !/(^|\/)(\.[^/]*|artifacts|source|node_modules|tests)\//.test(file) &&
    !/(?:\.test\.js|\.cjs|\.jsx|\.log)$/.test(file);
}

// Hosts may redirect image requests to a different origin without CORS.
// Embed only the GPU source images, without shipping duplicate copies.
function embedParkTextures() {
  const { textureSources } = require('../assets/park-textures.js');
  const files = new Set();
  let code = read(parkTextures).toString();
  for (const url of Object.values(textureSources)) {
    const file = path.posix.join('assets', url.split('?')[0]);
    const mime = { '.webp': 'image/webp', '.svg': 'image/svg+xml' }[path.extname(file)];
    if (!mime || !code.includes(JSON.stringify(url))) throw Error('Unknown park texture: ' + url);
    const data = read(file).toString('base64');
    code = code.replace(JSON.stringify(url), JSON.stringify('data:' + mime + ';base64,' + data));
    files.add(file);
  }
  return { files, code };
}

// Only convert bitmaps with literal references. Sprite sets, GPU textures and
// atlas manifests that generate file names at runtime keep their original format.
function webpCandidate(file) {
  return file === 'activities/sakura-town/runtime/assets/character-portraits.png' ||
    /^activities\/gomoku-table\/game\/assets\/[^/]+\.png$/.test(file);
}

function packageScope(file) {
  if (file === 'index.html') return 'assets';
  const depth = file.startsWith('activities/') ? 2 : 1;
  return file.split('/').slice(0, depth).join('/');
}

function updateReferences(text, rename) {
  for (const [source, dest] of rename) {
    let found = false;
    for (const [file, body] of text) {
      if (packageScope(file) !== packageScope(source)) continue;
      const name = path.basename(source);
      if (!body.includes(name)) continue;
      text.set(file, body.replaceAll(name, path.basename(dest)));
      found = true;
    }
    if (!found) throw Error('Missing reference to ' + source);
  }
}

function shareThreeModules(text) {
  const copies = new Map();
  for (const [file, body] of text) {
    if (!file.endsWith('/three.module.js') || /\bimport\s|\bexport\s+(?:default\b|\*)|import\.meta/.test(body)) continue;
    const normalized = body.replaceAll('\r\n', '\n');
    const existing = copies.get(normalized);
    if (!existing) copies.set(normalized, file);
    else {
      const relative = path.posix.relative(path.posix.dirname(file), existing);
      text.set(file, `export * from "${relative}";\n`);
    }
  }
}

async function buildSite(out, lite) {
  const files = execFileSync('git', ['ls-files', '-z', '--', ...entries], { cwd: root, encoding: 'utf8' })
    .split('\0').filter(Boolean);
  const embedded = embedParkTextures();
  const packed = {}, rename = new Map(), text = new Map(), jobs = [];
  let sourceBytes = 0;
  const target = file => {
    const name = path.join(out, file);
    fs.mkdirSync(path.dirname(name), { recursive: true });
    return name;
  };
  for (const file of files) {
    const src = path.join(root, file);
    const size = fs.statSync(src).size;
    sourceBytes += size;
    if (!publishFile(file) || embedded.files.has(file)) continue;
    if (file === parkTextures) {
      fs.writeFileSync(target(file), embedded.code);
      continue;
    }
    // The checked-in files are already the standard edition. Preserve them
    // byte for byte, including the compressed models and their loader.
    if (!lite) {
      fs.copyFileSync(src, target(file));
      continue;
    }
    if (/\.(?:glb|vrm|bin)\.bin$/.test(file)) {
      const original = read(file);
      const data = file.endsWith('.vrm.bin') ? gzipSync(resizeAvatar(gunzipSync(original), lite)) : original;
      // Gzip's ISIZE is the uncompressed length used for loading progress.
      packed[file.slice('activities/'.length, -4)] = data.readUInt32LE(data.length - 4);
      fs.writeFileSync(target(file), data);
    } else if (/\.(js|html|css)$/.test(file)) {
      text.set(file, read(file).toString());
    } else {
      const png = file.endsWith('.png');
      const options = png && (!webpCandidate(file) || size < 120000) ? null : mediaOptions(file, size, null, lite);
      if (!options) {
        fs.copyFileSync(src, target(file));
        continue;
      }
      const dest = file.replace(/\.wav$/, '.mp3').replace(/\.png$/, '.webp');
      if (dest !== file && files.includes(dest)) throw Error('Duplicate output: ' + dest);
      jobs.push(async () => {
        const cached = await encode(file, path.extname(dest), options);
        if (fs.statSync(cached).size >= size) {
          fs.copyFileSync(src, target(file));
          return;
        }
        fs.copyFileSync(cached, target(dest));
        if (file !== dest) rename.set(file, dest);
      });
    }
  }
  if (jobs.length) console.log('Media files:', jobs.length);
  let failure;
  await Promise.all(Array.from({ length: 4 }, async () => {
    try {
      while (!failure && jobs.length) await jobs.shift()();
    } catch (error) {
      failure = error;
    }
  }));
  if (failure) throw failure;

  updateReferences(text, rename);
  shareThreeModules(text);
  if (lite) {
    text.set('activities/packed-files.js', "import { createAssetFetch } from './static-fetch.js';\n" +
      'export const fetchAsset = createAssetFetch(' + JSON.stringify(packed) + ');\n');
  }
  for (const [file, body] of text) fs.writeFileSync(target(file), body);
  const outputBytes = fs.readdirSync(out, { recursive: true }).reduce((sum, file) => {
    const stat = fs.statSync(path.join(out, file));
    return sum + (stat.isFile() ? stat.size : 0);
  }, 0);
  console.log(`Tracked inputs ${mb(sourceBytes)} -> static site ${mb(outputBytes)}`);
}

async function main(lite) {
  if (lite) {
    try { execFileSync(ffmpeg, ['-version'], { stdio: 'ignore' }); }
    catch { throw Error('Install FFmpeg or point FFMPEG_PATH to the executable.'); }
  }
  const dist = path.join(root, 'dist');
  const name = lite ? 'lianqiu-lite' : 'lianqiu';
  fs.mkdirSync(dist, { recursive: true });
  if (fs.realpathSync(dist) !== dist) throw Error('Expected a local dist directory');
  const stage = fs.mkdtempSync(path.join(dist, '.build-'));
  const site = path.join(dist, name);
  const zip = site + '.zip';
  const tempZip = stage + '.zip';
  try {
    await buildSite(stage, lite);
    if (process.platform === 'win32') execFileSync('tar.exe', ['-a', '-cf', tempZip, ...entries], { cwd: stage });
    else execFileSync('zip', ['-q', '-r', tempZip, ...entries], { cwd: stage });
    if (fs.existsSync(site)) {
      if (fs.realpathSync(site) !== site || !fs.existsSync(path.join(site, 'activities/packed-files.js'))) {
        throw Error('Unrecognized output folder ' + site);
      }
      fs.rmSync(site, { recursive: true });
    }
    fs.renameSync(stage, site);
    fs.renameSync(tempZip, zip);
    console.log(zip, mb(fs.statSync(zip).size));
  } finally {
    if (fs.existsSync(stage) && fs.realpathSync(stage) === stage) fs.rmSync(stage, { recursive: true });
    fs.rmSync(tempZip, { force: true });
  }
}

if (require.main === module) main(process.argv.includes('--lite')).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
module.exports = { publishFile, shareThreeModules, updateReferences, embedParkTextures };
