// Export the festival's authored props for the park's vertex-colour renderer.
// The browser runs the same Three.js model factories and extracts the ink and sky pigments.
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { chromium } = require('playwright-core');

async function bake() {
  const deps = createRequire(path.resolve(process.argv[2] || __dirname, 'package.json'));
  const three = path.dirname(path.dirname(deps.resolve('three')));
  const source = path.join(__dirname, 'src');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const origin = 'http://sakura.local';
    await page.route(origin + '/**', async route => {
      const pathname = new URL(route.request().url()).pathname;
      if (pathname === '/') return route.fulfill({ contentType: 'text/html', body:
        '<meta charset="utf-8"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>' });
      const root = pathname.startsWith('/three/') ? three : source;
      const file = path.resolve(root, pathname.split('/').slice(2).join('/'));
      if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.fulfill({ status: 404 });
      return route.fulfill({ path: file, contentType: 'text/javascript' });
    });
    await page.goto(origin);
    const art = await page.evaluate(async () => {
      const [THREE, { buildSakura }, { stoneLantern }, props, { PAL }, { gradientMap }, { Pipeline }, { createPlanetSky }, paint] =
        await Promise.all(['three', '/src/vendor/world/trees.js', '/src/world/shrine-parts.js', '/src/world/festival-props.js',
          '/src/vendor/core/palette.js', '/src/vendor/core/toon.js', '/src/vendor/core/post.js', '/src/sky.js','/src/festival-style.js'].map(url => import(url)));
      const shapes = [], models = {}, shapeIds = new Map();
      function shape(geometry) {
        const points = [], faces = [], lookup = new Map();
        const pos = geometry.getAttribute('position'), index = geometry.index;
        for (let i = 0; i < (index?.count ?? pos.count); i++) {
          const j = index ? index.getX(i) : i;
          const p = [pos.getX(j), pos.getY(j), pos.getZ(j)].map(n => Math.round(n * 1000));
          const key = p.join(',');
          if (!lookup.has(key)) { lookup.set(key, points.length / 3); points.push(...p); }
          faces.push(lookup.get(key));
        }
        const key = JSON.stringify([points, faces]);
        if (!shapeIds.has(key)) { shapeIds.set(key, shapes.length); shapes.push({ points, faces }); }
        return shapeIds.get(key);
      }
      function model(name, root) {
        root.updateMatrixWorld(true);
        const parts = [];
        root.traverse(obj => {
          if (!obj.isMesh || obj.material.isShaderMaterial) return;
          const transforms = [];
          for (let i = 0; i < (obj.isInstancedMesh ? obj.count : 1); i++) {
            const m = obj.matrixWorld.clone();
            if (obj.isInstancedMesh) {
              const local = new THREE.Matrix4(); obj.getMatrixAt(i, local); m.multiply(local);
            }
            const e = m.elements;
            transforms.push([0,4,8,12,1,5,9,13,2,6,10,14].map(k => Math.round(e[k] * 10000) / 10000));
          }
          const finish = obj.name.startsWith('sakuraCanopy') ? 'blossom' : obj.name === 'festivalSilk' ? 'paper' : 'matte';
          const part = { shape: shape(obj.geometry), color: obj.material.color.getHex(), finish, transforms };
          if (obj.userData.nearOnly) part.nearOnly = true;
          parts.push(part);
        });
        models[name] = parts;
      }
      const at = { x: 0, y: 0, z: 0 };
      for (const seed of [501,502,506,190]) {
        const tree = new THREE.Group();
        buildSakura({ add: mesh => tree.add(mesh) }, [{ ...at, seed, collide: false }]);
        model('cherry' + seed, tree);
      }
      const ctx = { add() {}, collide() {} };
      model('festivalGate',props.makeFestivalGate());
      model('marketRoof',props.makeMarketRoof());
      model('silkStandard',props.makeFestivalStandard());
      model('wallHanging',props.makeWallHanging());
      model('flowerBed',props.makeFlowerBed());
      model('petal',new THREE.Mesh(props.driftingPetal(),new THREE.MeshBasicMaterial({color:PAL.petal})));
      model('stoneLantern', stoneLantern(ctx, at));
      for(const variant of [0,1]) model('silkLantern'+variant,props.makeSilkLantern({r:.30,drop:.18,variant,lit:true}));
      const pipeline = new Pipeline(null, null, null), ink = pipeline.ink.mat.uniforms;
      const sky = createPlanetSky(new THREE.Scene());
      sky.update(new THREE.Vector3(0,1,0), new THREE.Vector3(), 0);
      const rgb = color => color.toArray().map(n => +n.toFixed(5));
      const ramps = bands => Array.from(gradientMap(bands).image.data).filter((_, i) => i % 4 === 0).map(n => +(n / 255).toFixed(5));
      const style = {
        sky: ['uHaze','uMid','uTop'].map(k => rgb(sky.dome.material.uniforms[k].value)),
        ink: rgb(ink.uInk.value), sensitivity: ink.uSens.value, crease: ink.uConcave.value, creaseAmount: ink.uConcaveAmount.value,
        fade: [ink.uFadeStart.value, ink.uFadeEnd.value], bands: ramps(3), blossomBands: ramps('soft'),
        windowGLSL:paint.windowShader(),windowWGSL:paint.windowShader(true),
        horizonGLSL:paint.skylineShader(),horizonWGSL:paint.skylineShader(true),
        pavingGLSL:paint.pavingShader(),pavingWGSL:paint.pavingShader(true),
        tileGLSL:paint.tileShader(),tileWGSL:paint.tileShader(true),
        blossomGLSL:paint.blossomShader(),blossomWGSL:paint.blossomShader(true),
        petalGLSL:paint.petalShader(),petalWGSL:paint.petalShader(true),
        waterGLSL:paint.waterShader(),waterWGSL:paint.waterShader(true),
      };
      const colors = Object.fromEntries(['trunk','petal','petalDeep','onsenWood','onsenWoodDark','onsenWoodPale','stone',
        'onsenPlaster','lantern','lanternLit','torii','ink','noren','norenRed','awningGreen','awningOrange',
        'road','sidewalk','sidewalkAlt','curb','moss','grass','roofSlate','roofBlue','wallCream','glassDark'].map(k => [k,PAL[k]]));
      return { style, colors, pigments:paint.pigments, shapes, models };
    });
    const {facadePigment,paneCoordinates,wallHangingSites}=await import('./src/festival-style.js');
    const {drawFestivalRoof}=await import('./src/world/festival-roofs.js');
    const target = path.resolve(__dirname, '../runtime/assets/park-art.js');
    const header = '// Generated by source/bake-park-art.cjs from Sakura Lanterns. Sakura Crossing © 2026 Kenton Wang, MIT. See source/NOTICE.md.\n';
    const fields = Object.entries(art).map(([key,value]) => '  ' + key + ': ' + JSON.stringify(value));
    for(const fn of [facadePigment,paneCoordinates,wallHangingSites,drawFestivalRoof])fields.push('  '+fn.name+': '+fn.toString());
    fs.writeFileSync(target, header + 'const SakuraTownArt = {\n' + fields.join(',\n') + '\n};\n');
    console.log('Baked',Object.keys(art.models).length,'festival models and their shared shaders.');
  } finally { await browser.close(); }
}
bake().catch(error => { console.error(error); process.exitCode = 1; });
