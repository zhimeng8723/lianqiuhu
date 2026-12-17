const path = require('node:path');
const { createHash } = require('node:crypto');
const { createRequire } = require('node:module');
const { pathToFileURL } = require('node:url');

async function buildDistrictEdition() {
  const dependencyRoot = path.resolve(process.argv[2] || __dirname);
  const fromDependencies = createRequire(path.join(dependencyRoot, 'package.json'));
  const threeRoot = path.dirname(path.dirname(fromDependencies.resolve('three')));
  const vrmRoot = path.dirname(fromDependencies.resolve('@pixiv/three-vrm'));
  const viteRoot = path.dirname(fromDependencies.resolve('vite/package.json'));
  const { build } = await import(pathToFileURL(path.join(viteRoot, 'dist/node/index.js')));
  await build({
    configFile: false,
    root: __dirname,
    base: './',
    publicDir: false,
    plugins: [{
      name: 'version-runtime-assets',
      transformIndexHtml: { order: 'post', handler(html, { bundle }) {
        // Vite may leave a second carriage return when relocating the script on Windows.
        html = html.replace(/\r+\n/g, '\n');
        return html.replace(/((?:src|href)="\.\/(assets\/[^"?]+))"/g, (tag, url, file) => {
          const asset = bundle?.[file];
          if (!asset) return tag;
          const hash = createHash('sha256').update(asset.type === 'chunk' ? asset.code : asset.source).digest('hex').slice(0, 10);
          return url + '?v=' + hash + '"';
        });
      } },
    }],
    resolve: { alias: [
      { find: /^three\/addons\//, replacement: path.join(threeRoot, 'examples/jsm') + '/' },
      { find: /^three$/, replacement: path.join(threeRoot, 'build/three.module.js') },
      { find: /^@pixiv\/three-vrm$/, replacement: path.join(vrmRoot, 'three-vrm.module.js') },
    ] },
    build: {
      outDir: path.resolve(__dirname, '../runtime'),
      emptyOutDir: false,
      target: 'es2022',
      chunkSizeWarningLimit: 1800,
      rollupOptions: {
        // Keep the shared loader in activities/ so its module-relative URLs remain valid.
        external: ['../../../../packed-files.js'],
        output: {
          paths: { '../../../../packed-files.js': '../../../packed-files.js' },
          entryFileNames: 'assets/sakura-district.js', assetFileNames: 'assets/[name][extname]'
        }
      },
    },
  });
}

buildDistrictEdition().catch(error => { console.error(error); process.exitCode = 1; });
