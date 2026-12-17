import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dir } from '../sphere.js';
import { collidesOnSphere } from '../collision.js';
import { LAMPS, PLANET_RADIUS as R } from '../game/config.js';
import { EXPLORATION_POINTS } from '../game/exploration-config.js';
import { PUZZLE_DISTRICTS, PUZZLE_POINTS, WATER_INITIAL } from '../game/puzzle-config.js';
import { cel, flat } from '../vendor/core/toon.js';
import { box, cyl } from '../vendor/core/util.js';
import { buildCedar, buildBamboo, buildShrubs } from '../vendor/world/trees.js';
import { createTurnAnimation } from './turn-animation.js';
import { pigments } from '../festival-style.js';
import { PUZZLE_SYMBOLS, symbolPaths, drawPuzzleSymbol } from '../puzzle-symbols.js';

const TAU = Math.PI * 2;

export function buildExpandedWorld(h) {
  const { localFrame, offset, put, prop, tree, sign, bench, curveRect, staticRoot,
    addFootprint, footprints, obstacles, waterMaterial, glowMap, sampleRadius } = h;
  const regions = PUZZLE_DISTRICTS.map(region => ({ ...region, normal: dir(region.lat, region.lon) }));
  const frames = Object.fromEntries(regions.map(region => [region.id, localFrame(region.normal)]));
  const interactions = PUZZLE_POINTS.map(point => {
    const normal = dir(point.lat, point.lon), position = normal.clone().multiplyScalar(sampleRadius(normal));
    return { ...point, normal, position, focus: position.clone().addScaledVector(normal, point.height) };
  });
  const point = id => interactions.find(p => p.id === id);
  const wood = cel({ color: pigments.lacquer, bands: 3 }), dark = cel({ color: pigments.ridge, bands: 3 });
  const stone = cel({ color: pigments.stone, bands: 3 }), copper = cel({ color: pigments.gold, bands: 3 });
  const leaf = cel({ color: 0x87a47a, bands: 3 }), pink = cel({ color: 0xda9caa, bands: 3 });
  const gold = flat({ color: 0xffd18a }), dim = flat({ color: 0x958e80 });
  const flowing = flat({ color: 0x6fbac7 }), lotusPink = flat({ color: 0xe9b1bf });
  const rewardMaterials = [gold, dim, flowing, lotusPink];
  // Reading a mechanism must remain possible before the courtyard regains color.
  const symbolMaterials = Object.fromEntries(Object.entries(PUZZLE_SYMBOLS).map(([kind, colors]) =>
    [kind, Object.fromEntries(Object.entries(colors).map(([part, color]) => [part, flat({ color, cache: false })]))]));
  const enamel = flat({ color: 0xfff0cf, cache: false });
  const bezel = flat({ color: 0x5b4938, cache: false });
  const pointer = flat({ color: 0x843b30, side: THREE.DoubleSide, cache: false });
  rewardMaterials.push(enamel, bezel, pointer, ...Object.values(symbolMaterials).flatMap(Object.values));
  const counts = { houses: 0, trees: 0, cherry: 0, green: 0, cedar: 0, bamboo: 0, shrubs: 0, flowers: 0, paths: 0, microparks: 0 };
  const placements = [], houseNormals = [], treeNormals = [];
  const protectedPoints = [...LAMPS, ...EXPLORATION_POINTS, ...PUZZLE_POINTS].map(p => dir(p.lat, p.lon));
  function clear(normal, size, nearPoint = size + 2.4) {
    return !protectedPoints.some(point => point.angleTo(normal) * R < nearPoint) &&
      !collidesOnSphere(normal, footprints, size);
  }

  function vegetation(normal, type, scale, seed) {
    // Keep the complete mechanism courtyard clear, including the floor-mounted
    // rings between its control pedestals. Trunk-only point clearance is not
    // enough: a tree there would hide the symbols the player must observe.
    if (type !== 'bamboo' && regions.some(region => region.normal.angleTo(normal) * R < 8.8)) return false;
    if (!clear(normal, type === 'bamboo' ? .8 : .36, 3.1)) return false;
    if (treeNormals.some(p => p.angleTo(normal) * R < (type === 'bamboo' ? .8 : 2.4))) return false;
    const base = localFrame(normal);
    if (type === 'cherry' || type === 'green') tree(base, 0, 0, scale, seed, type === 'green');
    else {
      const object = new THREE.Group(), ctx = { add: child => object.add(child), collide() {} };
      if (type === 'cedar') buildCedar(ctx, [{ x: 0, z: 0, scale, seed, collide: false }]);
      else buildBamboo(ctx, [{ x: 0, z: 0, scale, seed, n: 7, spread: .65 }]);
      put(object, normal); addFootprint(normal, base.forward, .4, .4, type === 'bamboo' ? 3 : 4, type === 'bamboo' ? .65 : .2);
    }
    treeNormals.push(normal); placements.push({ type, normal }); counts[type]++;
    if (type !== 'bamboo') counts.trees++;
    return true;
  }
  // Establish the bamboo courtyard before surrounding broadleaf trees claim
  // its border, retaining open entrances on both new neighborhood paths.
  for (const x of [-8.5, -6, 6, 8.5]) for (const z of [-6, -3, 0, 3, 6]) {
    if (counts.bamboo < 9) vegetation(offset(frames.chimes, x, z), 'bamboo', .85, 1320 + counts.bamboo);
  }
  for (const [district, base] of Object.entries(frames)) {
    const patchMat = cel({ color: district === 'stars' ? 0x9eac95 : district === 'water' ? 0xa8b99a : 0xb3bb99, bands: 3, side: THREE.DoubleSide });
    staticRoot.add(curveRect(base, 0, 0, 13, 14, .018, patchMat));
    for (const [i, [x, z]] of [[-6, -4.5], [6.2, -4.5], [-6.2, 4.2], [6.5, 4.8], [-7.5, 0], [7.5, 0]].entries()) {
      if (district === 'chimes') vegetation(offset(base, x, z), 'bamboo', .85, 1900 + i);
      const normal = offset(base, x, z);
      if (collidesOnSphere(normal, footprints, .6)) continue;
      const shrub = new THREE.Group(); buildShrubs({ add: child => shrub.add(child) }, [{ x: 0, z: 0, r: .43, spread: .9, count: 4, seed: 1960 + i }]); put(shrub, normal); counts.shrubs++;
      const flowers = new THREE.Group();
      for (let k = 0; k < 5; k++) { const flower = new THREE.Mesh(new THREE.IcosahedronGeometry(.09, 0), pink); flower.position.set(Math.sin(k * 2.4) * .44, .34, Math.cos(k * 2.4) * .44); flowers.add(flower); flowers.add(cyl(.012, .013, .31, 4, leaf, flower.position.x, .15, flower.position.z)); counts.flowers++; }
      prop(base, x + .65, z, flowers);
    }
    bench(base, -5.5, -5.4, Math.PI / 2); bench(base, 5.5, -5.4, -Math.PI / 2);
    sign(base, -4.9, 6, regions.find(region => region.id === district).name, district === 'chimes' ? '留意竹叶、月影与落花' : district === 'water' ? '让山泉重新流进莲池' : '星、日、花，留在同一条光线上');
    for (let i = 0; i < 5; i++) {
      const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(.35 + i % 2 * .12, 0), stone); rock.scale.set(1, .65, .8); rock.position.y = .19;
      const group = new THREE.Group(); group.add(rock); prop(base, -5.3 + i * 2.6, -6.4, group);
    }
  }

  function texture(draw, width = 640, height = 384) {
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    const c = canvas.getContext('2d'); draw(c, width, height); const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; return tex;
  }
  function icon(c, kind, x, y, size, color = '#77634d') {
    c.save(); c.translate(x, y); c.fillStyle = color; c.strokeStyle = color; c.lineWidth = size * .13;
    if (kind === 'moon') { c.beginPath(); c.arc(0, 0, size, Math.PI / 3, Math.PI * 5 / 3); c.arc(size, 0, size, Math.PI * 4 / 3, Math.PI * 2 / 3, true); c.closePath(); c.fill(); }
    else if (kind === 'leaf') { c.beginPath(); c.moveTo(0, -size); c.bezierCurveTo(size * 1.2, -size * .3, size * .5, size * .7, 0, size); c.bezierCurveTo(-size, size * .3, -size * .8, -size * .6, 0, -size); c.fill(); }
    else { c.beginPath(); const n = kind === 'star' ? 10 : 80; for (let i = 0; i <= n; i++) { const a = i / n * TAU - Math.PI / 2, r = kind === 'star' ? (i % 2 ? .43 : 1) : kind === 'flower' ? .72 + .25 * Math.cos(a * 5) : .85 + .15 * Math.cos(a * 12); i ? c.lineTo(Math.cos(a) * size * r, Math.sin(a) * size * r) : c.moveTo(Math.cos(a) * size * r, Math.sin(a) * size * r); } c.closePath(); c.fill(); }
    c.restore();
  }
  function symbol(kind, material = copper, size = .2) {
    const shape = new THREE.Shape();
    if (kind === 'moon') { shape.absarc(0, 0, 1, Math.PI / 3, Math.PI * 5 / 3, false); shape.absarc(1, 0, 1, Math.PI * 4 / 3, Math.PI * 2 / 3, true); }
    else if (kind === 'leaf') { shape.moveTo(0, -1); shape.bezierCurveTo(1.2, -.3, .5, .7, 0, 1); shape.bezierCurveTo(-1, .3, -.8, -.6, 0, -1); }
    else { const n = kind === 'star' ? 10 : 60; for (let i = 0; i <= n; i++) { const a = i / n * TAU - Math.PI / 2, radius = kind === 'star' ? (i % 2 ? .43 : 1) : kind === 'flower' ? .72 + .25 * Math.cos(a * 5) : .85 + .15 * Math.cos(a * 12); i ? shape.lineTo(Math.cos(a) * radius, Math.sin(a) * radius) : shape.moveTo(Math.cos(a) * radius, Math.sin(a) * radius); } }
    shape.closePath(); const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: .08, bevelEnabled: false, curveSegments: 8 }), material); mesh.scale.setScalar(size); return mesh;
  }
  function enamelSymbol(kind, size) {
    const group = new THREE.Group(), materials = symbolMaterials[kind];
    group.name = 'puzzle-symbol-' + kind; group.userData.puzzleSymbol = kind;
    for (const { commands, detail } of symbolPaths(kind)) {
      const shape = new THREE.Shape();
      // Shared artwork uses Canvas/SVG coordinates; Three's face points upward.
      for (const [method, ...values] of commands) shape[method](...values.map((value, index) => index % 2 ? -value : value));
      const geometry = new THREE.ExtrudeGeometry(shape, { depth: .045, bevelEnabled: false, curveSegments: 10 });
      const edge = new THREE.Mesh(geometry, materials.outline); edge.scale.setScalar(size * (detail ? 1.08 : 1.12)); group.add(edge);
      const face = new THREE.Mesh(geometry, detail ? materials.detail : materials.fill); face.scale.setScalar(size); face.position.z = .025; group.add(face);
      if (detail) { edge.position.z = .05; face.position.z += .05; }
    }
    batchLocal(group); return group;
  }
  function plaque(id, title, kinds, lines) {
    const map = texture((c, w, height) => { c.fillStyle = '#e9ddc1'; c.fillRect(0, 0, w, height); c.strokeStyle = '#9d8669'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, height - 16); c.textAlign = 'center'; c.fillStyle = '#655a4b'; c.font = 'bold 37px "Microsoft YaHei",sans-serif'; c.fillText(title, w / 2, 61);
      kinds.forEach((kind, i) => { if (id === 'stars-clue') drawPuzzleSymbol(c, kind, 155 + i * 165, 146, 43); else icon(c, kind, 155 + i * 165, 146, 34); if (i < kinds.length - 1) { c.font = '34px sans-serif'; c.fillText('→', 235 + i * 165, 158); } });
      c.font = '27px "Microsoft YaHei",sans-serif'; lines.forEach((line, i) => c.fillText(line, w / 2, 251 + i * 46));
    });
    const group = new THREE.Group(); group.add(box(2.35, 1.45, .12, dark, 0, 1.2, 0));
    for (const x of [-.85, .85]) group.add(box(.1, 1.25, .1, wood, x, .625, 0));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.21, 1.32), flat({ map, side: THREE.DoubleSide, cache: false })); face.position.set(0, 1.2, .08); group.add(face);
    put(group, point(id).normal, Math.PI); return face;
  }
  plaque('chimes-clue', '风过竹梢，先后有声', ['leaf', 'moon', 'flower'], ['竹叶先应，月影随后，落花收尾', '中间叶 → 右边月 → 左边花']);
  plaque('water-clue', '山泉归池', ['leaf', 'flower'], ['泉口 → 上游↓ → 转角→ → 池边↓', '转动石槽，让水流接回山茶池']);
  const starClue = plaque('stars-clue', '星见之约', ['star', 'sun', 'flower'], ['外环寻星 · 中环见日 · 内环看花', '让三种纹样停在石针之下']);
  rewardMaterials.push(starClue.material);

  const chimes = { hanging: [], bells: [], markers: [], spinner: new THREE.Group(), lanterns: [], halos: [] };
  const lanternGlow = new THREE.SpriteMaterial({ map: glowMap, color: 0xffce85, transparent: true, opacity: .72, depthWrite: false });
  rewardMaterials.push(lanternGlow);
  const chimeFrame = new THREE.Group(); for (const x of [-4, 4]) chimeFrame.add(cyl(.085, .1, 3.4, 7, wood, x, 1.7, 0));
  chimeFrame.add(box(8.4, .14, .2, dark, 0, 3.3, 0)); put(chimeFrame, frames.chimes.normal);
  for (const x of [-4, 4]) addFootprint(offset(frames.chimes, x, 0), localFrame(offset(frames.chimes, x, 0)).forward, .22, .22, 3.4);
  for (const [i, kind] of ['moon', 'leaf', 'flower'].entries()) {
    const group = new THREE.Group(); group.add(cyl(.015, .015, .75, 5, dark, 0, 2.88, 0));
    const bell = cyl(.32, .21, .46, 10, copper, 0, 2.29, 0); group.add(bell); group.add(cyl(.35, .35, .05, 10, copper, 0, 2.06, 0));
    const emblem = symbol(kind, dark, .17); emblem.position.set(0, 2.29, -.304); emblem.rotation.y = Math.PI; group.add(emblem);
    const strip = box(.18, .5, .028, pink, 0, 1.72, 0); group.add(strip);
    const nameTex = texture(c => { c.fillStyle = '#e9ddc1'; c.fillRect(0, 0, 240, 96); c.fillStyle = '#675c4b'; c.textAlign = 'center'; c.font = 'bold 45px "Microsoft YaHei",sans-serif'; c.fillText(['月纹', '叶纹', '花纹'][i], 120, 62); }, 240, 96);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(.64, .25), flat({ map: nameTex, side: THREE.DoubleSide, cache: false })); label.position.set(0, 1.21, -.03); label.rotation.y = Math.PI; group.add(label);
    const marker = new THREE.Mesh(new THREE.SphereGeometry(.12, 7, 5), dim); marker.position.set(0, 2.67, 0); group.add(marker);
    // Swing around the suspension point, rather than tilting the entire bell from ground level.
    group.children.forEach(child => { child.position.y -= 3.25; }); group.position.y = 3.25;
    const wrapper = put(group, point('chime-' + kind).normal); wrapper.userData.dynamic = true; wrapper.name = 'chime-' + kind;
    chimes.hanging.push(group); chimes.bells.push(bell); chimes.markers.push(marker);
  }
  for (let i = 0; i < 4; i++) { const blade = symbol('leaf', copper, .32); blade.position.set(Math.sin(i * Math.PI / 2) * .42, Math.cos(i * Math.PI / 2) * .42, 0); blade.rotation.z = -i * Math.PI / 2; chimes.spinner.add(blade); }
  chimes.spinner.position.y = 2.2; const spinnerRoot = new THREE.Group(); spinnerRoot.add(cyl(.045, .055, 2.2, 6, wood, 0, 1.1, 0)); spinnerRoot.add(chimes.spinner);
  const spinnerWrapper = put(spinnerRoot, offset(frames.chimes, -4.5, 3)); spinnerWrapper.userData.dynamic = true;
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group(), lantern = new THREE.Mesh(new THREE.IcosahedronGeometry(.25, 1), dim);
    lantern.position.y = 2.85 - .25 * Math.sin(i * Math.PI / 4); g.add(lantern);
    const halo = new THREE.Sprite(lanternGlow); halo.position.copy(lantern.position); halo.scale.setScalar(1.7); g.add(halo);
    const wrapper = put(g, offset(frames.chimes, -4 + i * 2, 3.3)); wrapper.userData.dynamic = true;
    chimes.lanterns.push(lantern); chimes.halos.push(halo);
  }

  const water = { tiles: [], flows: [], wheel: new THREE.Group(), lotus: new THREE.Group(), connected: [false, false, false] };
  const source = new THREE.Group(); source.add(box(.7, 1, 1.1, stone, 0, .5, 0)); source.add(cyl(.16, .16, .5, 8, copper, .48, .7, 0));
  prop(frames.water, -5, 2, source, 0, .8, 1.1, 1.1);
  const feed = new THREE.Group(); feed.add(box(1.45, .13, .72, stone, 0, .4, 0)); feed.add(box(1.45, .025, .42, flowing, 0, .48, 0)); prop(frames.water, -3.95, 2, feed);
  for (const id of ['water-a', 'water-b', 'water-c']) {
    const group = new THREE.Group(); group.add(box(2.35, .2, 2.35, stone, 0, .15, 0));
    group.add(box(.72, .13, 1.38, dark, 0, .29, .65)); group.add(box(1.38, .13, .72, dark, .65, .29, 0));
    for (const x of [-.37, .37]) group.add(box(.1, .17, 1.35, stone, x, .4, .66));
    for (const z of [-.37, .37]) group.add(box(1.35, .17, .1, stone, .66, .4, z));
    const flow = new THREE.Group(); flow.add(box(.5, .035, 1.44, flowing, 0, .39, .64)); flow.add(box(1.44, .035, .5, flowing, .64, .39, 0)); group.add(flow);
    batchLocal(group); batchLocal(flow);
    const wrapper = put(group, point(id).normal); wrapper.userData.dynamic = true; wrapper.name = id;
    addFootprint(point(id).normal, localFrame(point(id).normal).forward, 2.35, 2.35, .56); point(id).occluder = obstacles.at(-1);
    water.tiles.push(group); water.flows.push(flow);
  }
  staticRoot.add(curveRect(frames.water, 0, -3.55, 3.4, 3.1, .045, waterMaterial));
  for (const [x, z] of [[-1.9, -3.2], [1.9, -3.2], [-1.5, -5.2], [1.5, -5.2]]) { const g = new THREE.Group(); const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(.47, 0), stone); rock.scale.y = .7; rock.position.y = .2; g.add(rock); prop(frames.water, x, z, g); }
  for (let i = 0; i < 6; i++) { const petal = symbol('leaf', lotusPink, .28); petal.rotation.x = -Math.PI / 2 + .25; petal.rotation.z = i * TAU / 6; petal.position.set(Math.sin(i * TAU / 6) * .2, .23, Math.cos(i * TAU / 6) * .2); water.lotus.add(petal); }
  const lotusWrapper = put(water.lotus, offset(frames.water, 0, -3.5)); lotusWrapper.userData.dynamic = true;
  for (let i = 0; i < 8; i++) { const paddle = box(.17, .7, .5, wood, 0, .51, 0); const pivot = new THREE.Group(); pivot.rotation.z = i * TAU / 8; pivot.add(paddle); water.wheel.add(pivot); }
  const axle = cyl(.12, .12, .6, 8, copper, 0, 0, 0); axle.rotation.x = Math.PI / 2; water.wheel.add(axle); water.wheel.position.y = .85;
  const wheelWrapper = put(water.wheel, offset(frames.water, 2.1, -3.6)); wheelWrapper.userData.dynamic = true;

  const stars = { rings: [], markers: [], constellation: new THREE.Group(), blossoms: [] };
  const ringOrigin = offset(frames.stars, 0, -2.4);
  const starPad = new THREE.Group(); starPad.add(cyl(3.35, 3.5, .17, 48, stone, 0, .085, 0)); put(starPad, ringOrigin);
  for (const [i, radius] of [2.8, 2, .95].entries()) {
    const group = new THREE.Group(); const torus = new THREE.Mesh(new THREE.TorusGeometry(radius, .1, 6, 64), copper); torus.name = 'star-ring-surface'; torus.rotation.x = Math.PI / 2; torus.position.y = .23; group.add(torus);
    const badgeRadius = [.38, .36, .32][i], size = [.31, .295, .255][i];
    ['moon', 'star', 'flower', 'sun'].forEach((kind, symbolIndex) => {
      const badge = new THREE.Group();
      badge.add(cyl(badgeRadius, badgeRadius, .065, 32, bezel, 0, .365, 0));
      badge.add(cyl(badgeRadius - .035, badgeRadius - .035, .018, 32, enamel, 0, .405, 0));
      const emblem = enamelSymbol(kind, size); emblem.rotation.x = -Math.PI / 2; emblem.position.y = .43; badge.add(emblem);
      badge.position.set(Math.sin(symbolIndex * Math.PI / 2) * radius, 0, Math.cos(symbolIndex * Math.PI / 2) * radius); group.add(badge);
    });
    batchLocal(group); const wrapper = put(group, ringOrigin); wrapper.userData.dynamic = true; wrapper.name = 'star-ring-' + i; stars.rings.push(group);
    const needleGeometry = new THREE.BufferGeometry(); needleGeometry.setAttribute('position', new THREE.Float32BufferAttribute([-.16, .43, radius + badgeRadius + .29, .16, .43, radius + badgeRadius + .29, 0, .43, radius + badgeRadius + .04], 3)); needleGeometry.computeVertexNormals();
    const needle = new THREE.Mesh(needleGeometry, pointer); needle.name = 'star-fixed-pointer-' + i;
    const g = new THREE.Group(); g.add(needle); put(g, ringOrigin);
    const id = ['stars-outer', 'stars-middle', 'stars-inner'][i], control = new THREE.Group(); control.add(cyl(.38, .45, .8, 8, stone, 0, .4, 0));
    control.add(cyl(.33, .33, .035, 32, enamel, 0, .825, 0));
    const emblem = enamelSymbol(['star', 'sun', 'flower'][i], .235); emblem.position.set(0, .85, 0); emblem.rotation.x = -Math.PI / 2; control.add(emblem);
    const marker = new THREE.Mesh(new THREE.TorusGeometry(.35, .025, 5, 32), dim); marker.position.set(0, .85, 0); marker.rotation.x = -Math.PI / 2; control.add(marker);
    const labelMap = texture(c => { c.fillStyle = '#ded7bf'; c.fillRect(0, 0, 240, 96); c.fillStyle = '#625b4d'; c.textAlign = 'center'; c.font = 'bold 48px "Microsoft YaHei",sans-serif'; c.fillText(['外环', '中环', '内环'][i], 120, 65); }, 240, 96);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(.55, .22), flat({ map: labelMap, side: THREE.DoubleSide, cache: false })); label.position.set(0, .5, .397); label.name = 'star-control-label-' + i; control.add(label);
    const wrapperControl = put(control, point(id).normal); wrapperControl.userData.dynamic = true;
    addFootprint(point(id).normal, localFrame(point(id).normal).forward, .9, .9, .85); point(id).occluder = obstacles.at(-1);
    stars.markers.push(marker);
  }
  const constellationPoints = [[-2.8, 3.1, 0], [-1.5, 4, -.8], [0, 3.4, -.5], [1.6, 4.4, -.5], [2.8, 3.3, 0]];
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(constellationPoints.map(p => new THREE.Vector3(...p))), new THREE.LineBasicMaterial({ color: 0xffd78b })); stars.constellation.add(line);
  for (const p of constellationPoints) { const mesh = new THREE.Mesh(new THREE.SphereGeometry(.085, 6, 5), gold); mesh.position.set(...p); stars.constellation.add(mesh); }
  const constellationWrapper = put(stars.constellation, ringOrigin); constellationWrapper.userData.dynamic = true;
  for (let i = 0; i < 8; i++) { const blossom = symbol('flower', gold, .15); blossom.rotation.x = -Math.PI / 2; const g = new THREE.Group(); blossom.position.y = .12; g.add(blossom); const wrapper = put(g, offset(frames.stars, Math.sin(i * TAU / 8) * 4.4, -2.4 + Math.cos(i * TAU / 8) * 4.4)); wrapper.userData.dynamic = true; stars.blossoms.push(blossom); }

  // One small instanced celebration is reused by all three courtyards.
  const celebration = new THREE.Group(); celebration.name = 'puzzle-celebration'; celebration.visible = false;
  const sparkMaterial = flat({ color: 0xffd991, transparent: true, depthWrite: false, side: THREE.DoubleSide, cache: false });
  const ringMaterial = flat({ color: 0xffd991, transparent: true, depthWrite: false, side: THREE.DoubleSide, cache: false });
  rewardMaterials.push(sparkMaterial, ringMaterial);
  const sparks = new THREE.InstancedMesh(new THREE.PlaneGeometry(.12, .23), sparkMaterial, 72);
  sparks.frustumCulled = false; sparks.count = 0; celebration.add(sparks);
  const rings = Array.from({ length: 2 }, () => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(.94, 1, 64), ringMaterial);
    ring.rotation.x = -Math.PI / 2; ring.position.y = .18; celebration.add(ring); return ring;
  });
  const celebrationRoot = put(celebration, frames.chimes.normal); celebrationRoot.userData.dynamic = true;
  const dummy = new THREE.Object3D(), struckAt = [-Infinity, -Infinity, -Infinity];
  const waterTurns = water.tiles.map(tile => createTurnAnimation(tile.rotation));
  const starTurns = stars.rings.map(ring => createTurnAnimation(ring.rotation, { direction: -1 }));
  const turnAnimations = [...waterTurns, ...starTurns];
  let time = 0, savedState = null, celebrationAt = -Infinity, celebrationDistrict = null;
  function feedbackState() {
    return { district: celebrationDistrict, active: celebration.visible, age: time - celebrationAt,
      particles: celebration.visible ? sparks.count : 0, rings: celebration.visible ? rings.filter(ring => ring.visible).length : 0 };
  }
  function feedback(result) {
    if (!result?.ok || !result.changed) return false;
    const bell = result.cue === 'solve-chimes' ? 'flower' : result.cue?.startsWith('chime-') ? result.cue.slice(6) : null;
    if (bell) struckAt[['moon', 'leaf', 'flower'].indexOf(bell)] = time;
    if (!result.completed || !frames[result.district]) return false;
    const turns = result.district === 'water' ? waterTurns : result.district === 'stars' ? starTurns : [];
    const delay = Math.max(0, ...turns.map(turn => turn.remaining));
    celebrationAt = time + delay; celebrationDistrict = result.district;
    const frame = frames[result.district]; celebrationRoot.position.copy(frame.position); celebrationRoot.quaternion.copy(frame.quaternion);
    celebration.position.set(result.district === 'water' ? -1 : 0, 0, result.district === 'stars' ? -2.4 : 0);
    celebration.visible = delay === 0; sparks.count = delay === 0 ? 72 : 0; rings.forEach(ring => { ring.visible = delay === 0; });
    return true;
  }
  function rotationRewards(puzzles) {
    const waterState = puzzles.water || {}, starState = puzzles.stars || {};
    const turns = waterState.turns || WATER_INITIAL, ports = turns.map(turn => [turn % 4, (turn + 1) % 4]);
    water.connected[0] = !waterTurns[0].moving && ports[0].includes(3);
    water.connected[1] = water.connected[0] && !waterTurns[1].moving && ports[0].includes(2) && ports[1].includes(0);
    water.connected[2] = water.connected[1] && !waterTurns[2].moving && ports[1].includes(1) && ports[2].includes(3);
    water.flows.forEach((flow, i) => { flow.visible = water.connected[i]; });
    water.lotus.visible = !!waterState.solved && waterTurns.every(turn => !turn.moving);
    const starsSolved = !!starState.solved && starTurns.every(turn => !turn.moving);
    stars.markers.forEach(marker => { marker.material = starsSolved ? gold : dim; });
    stars.constellation.visible = starsSolved; stars.blossoms.forEach(blossom => { blossom.visible = starsSolved; });
  }
  function sync(state, { instant = false } = {}) {
    if (instant) { celebrationAt = -Infinity; celebrationDistrict = null; celebration.visible = false; sparks.count = 0; struckAt.fill(-Infinity); }
    savedState = state;
    const puzzles = state?.puzzles || {}, chimeState = puzzles.chimes || {}, waterState = puzzles.water || {}, starState = puzzles.stars || {};
    const progress = Math.max(0, Math.min(3, chimeState.progress || 0));
    // Sequence progress is shown on the struck bells: leaf, moon, flower.
    chimes.markers.forEach((marker, i) => { marker.material = [1, 0, 2].slice(0, progress).includes(i) ? gold : dim; });
    chimes.bells.forEach(bell => { bell.material = chimeState.solved ? gold : copper; });
    chimes.lanterns.forEach(lantern => { lantern.material = chimeState.solved ? gold : dim; });
    chimes.halos.forEach(halo => { halo.visible = !!chimeState.solved; });
    waterTurns.forEach((turn, i) => turn.sync((waterState.turns || WATER_INITIAL)[i], { instant }));
    starTurns.forEach((turn, i) => turn.sync((starState.turns || [0, 0, 0])[i], { instant }));
    rotationRewards(puzzles);
  }
  return {
    interactions, regions, placements, houseNormals, treeNormals, chimes, water, stars, rewardMaterials,
    stats: () => ({ ...counts }), sync, feedback, feedbackState,
    update(dt, state = savedState) {
      time += dt; sync(state);
      const puzzles = state?.puzzles || {};
      turnAnimations.forEach(turn => turn.update(dt)); rotationRewards(puzzles);
      const age = time - celebrationAt;
      chimes.hanging.forEach((bell, i) => {
        const strikeAge = time - struckAt[i], strike = strikeAge < 2.8 ? Math.cos(strikeAge * 16) * .25 * Math.exp(-strikeAge * 1.5) : 0;
        const victoryAge = age - .8;
        const victory = celebrationDistrict === 'chimes' && victoryAge >= 0 && age < 5 ? Math.sin(victoryAge * 8 - i * .7) * .14 * Math.max(0, 1 - age / 5) : 0;
        bell.rotation.z = Math.sin(time * 1.7 + i) * (puzzles.chimes?.solved ? .07 : .012) + strike + victory;
      });
      celebration.visible = age >= 0 && age < 5;
      if (celebration.visible) {
        sparks.count = 72;
        sparkMaterial.opacity = Math.min(1, (5 - age) / 1.4);
        ringMaterial.opacity = .7 * Math.max(0, 1 - age / 3.5);
        rings.forEach((ring, i) => { const pulse = age - i * .35; ring.visible = pulse >= 0 && pulse < 3.5; ring.scale.setScalar(1 + Math.max(0, pulse) * 1.8); });
        for (let i = 0; i < 72; i++) {
          const angle = i * 2.39996 + age * .3, radius = .5 + (i % 9) * .36 + age * .28;
          dummy.position.set(Math.cos(angle) * radius, .7 + (i % 7) * .28 + age * (.45 + i % 3 * .12), Math.sin(angle) * radius);
          dummy.rotation.set(age + i, age * .7 + i, age * .8); dummy.scale.setScalar(.75 + i % 4 * .16);
          dummy.updateMatrix(); sparks.setMatrixAt(i, dummy.matrix);
        }
        sparks.instanceMatrix.needsUpdate = true;
      } else sparks.count = 0;
      if (puzzles.chimes?.solved) chimes.spinner.rotation.z += dt * 1.8;
      if (water.lotus.visible) { water.wheel.rotation.z -= dt * 1.15; water.lotus.position.y = Math.sin(time * 1.5) * .035; }
      stars.constellation.rotation.y = Math.sin(time * .22) * .035;
    },
  };
}

function batchLocal(group) {
  const byMaterial = new Map();
  for (const child of [...group.children]) {
    if (!child.isMesh || Array.isArray(child.material)) continue;
    const list = byMaterial.get(child.material) || []; list.push(child); byMaterial.set(child.material, list);
  }
  for (const [material, list] of byMaterial) {
    if (list.length < 2) continue;
    const geometries = list.map(mesh => { mesh.updateMatrix(); const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone(); return g.applyMatrix4(mesh.matrix); });
    const geometry = mergeGeometries(geometries, false); geometries.forEach(g => g.dispose());
    if (!geometry) continue;
    const mesh = new THREE.Mesh(geometry, material); mesh.castShadow = mesh.receiveShadow = true;
    list.forEach(child => child.removeFromParent()); group.add(mesh);
  }
}
