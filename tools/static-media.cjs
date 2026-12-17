// Build-time only. Keep originals in the checkout and cache encodes outside the site.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFile, execFileSync } = require('node:child_process');
const run = require('node:util').promisify(execFile);
const root = path.resolve(__dirname, '..');
const cache = path.join(root, 'artifacts/static-media');
const local = path.join(root, 'artifacts', process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
const ffmpeg = process.env.FFMPEG_PATH || (fs.existsSync(local) ? local : 'ffmpeg');

function previewSize(game, lite) {
  const scale = Math.min(1, (lite ? 512 : 640) / Math.max(game.videoWidth, game.videoHeight));
  const even = n => Math.max(2, Math.round(n * scale / 2) * 2);
  return { videoWidth: even(game.videoWidth), videoHeight: even(game.videoHeight) };
}

function videoOptions(preview, lite) {
  const maxKbps = preview ? (lite ? 300 : 520) : (lite ? 600 : 1500);
  const edge = lite ? 864 : 1280;
  const filter = preview
    ? `fps=${lite ? 20 : 24},scale=${preview.videoWidth}:${preview.videoHeight},setsar=1`
    : `scale='min(${edge},iw)':'min(${edge},ih)':force_original_aspect_ratio=decrease:force_divisible_by=2`;
  return [
    ...(preview && lite ? ['-t', '6'] : []),
    '-map', '0:v:0', '-map', '0:a:0?', '-vf', filter, '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
    '-crf', String(preview ? (lite ? 29 : 27) : (lite ? 27 : 24)), '-maxrate', maxKbps + 'k',
    '-bufsize', (maxKbps * 2) + 'k', '-g', '48', '-movflags', '+faststart',
    '-c:a', 'aac', '-b:a', preview ? '48k' : '80k', ...(preview ? ['-ac', '1'] : [])
  ];
}

function mediaOptions(file, size, preview, lite) {
  if (preview || file.endsWith('.mp4')) return videoOptions(preview, lite);
  if (file.endsWith('.wav') || (file.endsWith('.mp3') && size > 800000)) {
    const mono = lite;
    return ['-map', '0:a:0', '-c:a', 'libmp3lame', '-b:a', mono ? '48k' : lite ? '64k' : '80k',
      '-ar', '32000', ...(mono ? ['-ac', '1'] : [])];
  }
  if (file.endsWith('.png')) {
    return ['-frames:v', '1', '-c:v', 'libwebp', '-quality', lite ? '69' : '79'];
  }
  if (file.endsWith('.jpg') && size > 1000000) {
    const edge = lite ? 1280 : 2048;
    return ['-vf', `scale=${edge}:${edge}:force_original_aspect_ratio=decrease`, '-frames:v', '1', '-q:v', '5'];
  }
}

async function encode(file, extension, options) {
  const input = path.join(root, file);
  const key = createHash('sha256').update(JSON.stringify(options)).update(fs.readFileSync(input)).digest('hex');
  fs.mkdirSync(cache, { recursive: true });
  const output = path.join(cache, key + extension);
  if (!fs.existsSync(output)) {
    const temp = path.join(cache, key + '-' + process.pid + '-' + Math.random().toString(36).slice(2) + extension);
    try {
      await run(ffmpeg, ['-nostdin', '-loglevel', 'error', '-filter_threads', '1', '-threads', '2',
        '-i', input, '-map_metadata', '-1', '-threads', '3', ...options, temp]);
      fs.renameSync(temp, output);
    } finally {
      fs.rmSync(temp, { force: true });
    }
  }
  return output;
}

// VRM 0.x stores the mesh and embedded PNGs in the same GLB binary chunk.
// Keep bufferView indices, alignment, license metadata and all non-image bytes.
function resizeAvatar(data, lite) {
  const jsonEnd = 20 + data.readUInt32LE(12);
  const model = JSON.parse(data.toString('utf8', 20, jsonEnd));
  const binary = data.subarray(jsonEnd + 8);
  if (data.toString('ascii', 0, 4) !== 'glTF' || data.readUInt32LE(4) !== 2 ||
      !model.extensions?.VRM || model.buffers.length !== 1 || model.buffers[0].uri ||
      binary.length !== data.readUInt32LE(jsonEnd)) throw Error('Expected self-contained VRM 0.x');
  const images = new Map(model.images.map(image => [image.bufferView, image]));
  const chunks = [];
  let offset = 0;
  for (const [index, view] of model.bufferViews.entries()) {
    const start = view.byteOffset || 0;
    let bytes = binary.subarray(start, start + view.byteLength);
    if (view.buffer !== 0 || bytes.length !== view.byteLength) throw Error('Invalid VRM buffer view');
    const image = images.get(index);
    const limit = image?.name === 'Thumbnail' ? 256 : (lite ? 512 : 768);
    if (image?.mimeType === 'image/png' && Math.max(bytes.readUInt32BE(16), bytes.readUInt32BE(20)) > limit) {
      const resized = execFileSync(ffmpeg, ['-loglevel', 'error', '-i', 'pipe:0',
        '-vf', `scale=${limit}:${limit}:force_original_aspect_ratio=decrease`,
        '-frames:v', '1', '-c:v', 'png', '-f', 'image2pipe', 'pipe:1'],
        { input: bytes, maxBuffer: 8 * 1024 * 1024 });
      if (resized.length < bytes.length) bytes = resized;
    }
    view.byteOffset = offset;
    view.byteLength = bytes.length;
    const padding = (4 - bytes.length % 4) % 4;
    chunks.push(bytes, Buffer.alloc(padding));
    offset += bytes.length + padding;
  }
  model.buffers[0].byteLength = offset;
  const json = Buffer.from(JSON.stringify(model));
  const padded = Buffer.concat([json, Buffer.alloc((4 - json.length % 4) % 4, 32)]);
  const header = Buffer.from(data.subarray(0, 20));
  header.writeUInt32LE(28 + padded.length + offset, 8);
  header.writeUInt32LE(padded.length, 12);
  const binHeader = Buffer.from(data.subarray(jsonEnd, jsonEnd + 8));
  binHeader.writeUInt32LE(offset);
  return Buffer.concat([header, padded, binHeader, ...chunks]);
}

module.exports = { previewSize, mediaOptions, encode, ffmpeg, resizeAvatar };
