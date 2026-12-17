import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dir } from '../sphere.js';
import { EXPLORATION_POINTS, HIDDEN_SHRINE, EXPLORATION_LAMP, HIDDEN_LAMP_POINT } from '../game/exploration-config.js';
import { cel, flat } from '../vendor/core/toon.js';
import { box, cyl } from '../vendor/core/util.js';
import { buildCedar, buildBamboo, buildShrubs } from '../vendor/world/trees.js';
import { createTurnAnimation } from './turn-animation.js';
import { createFoxfireGuide } from './foxfire-guide.js';

// Small radial neighborhoods reuse Sakura Crossing's houses and vegetation.
// Clear paths connect the clues; the bamboo side door owns a real collider.
export function buildExplorationWorld(h) {
  const { localFrame, offset, put, prop, tree, sign, curveRect,
    staticRoot, addFootprint, footprints, obstacles, stoneMaterial, waterMaterial, colorRevival, sampleRadius } = h;
  const wood = cel({ color: 0x957457, bands: 3 });
  const darkWood = cel({ color: 0x675952, bands: 3 });
  const stone = cel({ color: 0xa7aaa0, bands: 3 });
  const reed = cel({ color: 0xa6ad72, bands: 3 });
  const red = cel({ color: 0xc47772, bands: 3 });
  const paper = cel({ color: 0xe8dbc0, bands: 3 });
  const interactions = EXPLORATION_POINTS.map(point => {
    const normal = dir(point.lat, point.lon), position = normal.clone().multiplyScalar(sampleRadius(normal));
    return { ...point, normal, position, focus: position.clone().addScaledVector(normal, point.height) };
  });
  const point = id => interactions.find(p => p.id === id);
  const trail = localFrame(point('trail').normal);
  const shrine = localFrame(dir(HIDDEN_SHRINE.lat, HIDDEN_SHRINE.lon));

  // The clue is a real illustrated old photograph, legible from either side.
  function canvasTexture(draw, width = 512, height = 384) {
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    const c = canvas.getContext('2d'); draw(c, width, height);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
  }
  const photoTexture = canvasTexture((c, w, height) => {
    c.fillStyle = '#e5d2ae'; c.fillRect(0, 0, w, height);
    c.fillStyle = '#c7ba97'; c.fillRect(22, 20, w - 44, 270);
    c.fillStyle = '#7d7054'; c.fillRect(22, 220, w - 44, 70);
    c.strokeStyle = '#6b5543'; c.lineWidth = 22;
    for (const direction of [-1, 1]) { c.beginPath(); c.moveTo(255, 258); c.lineTo(255 + direction * 50, 102); c.stroke(); }
    for (const [x, y, r] of [[157, 100, 64], [219, 73, 70], [297, 76, 68], [359, 110, 59]]) {
      c.fillStyle = '#ad8e82'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    c.strokeStyle = '#d9c8a6'; c.lineWidth = 7; c.beginPath(); c.moveTo(252, 285); c.quadraticCurveTo(335, 220, 435, 213); c.stroke();
    c.fillStyle = '#574938'; c.font = 'bold 28px "Microsoft YaHei",sans-serif'; c.textAlign = 'center';
    c.fillText('双生樱 · 两干同根', 256, 330); c.font = '21px "Microsoft YaHei",sans-serif'; c.fillText('树后石径，通往忘却的小祠', 256, 364);
  });
  const photoBoard = new THREE.Group();
  for (const x of [-.57, .57]) photoBoard.add(box(.08, 1.7, .08, wood, x, .85, 0));
  photoBoard.add(box(1.6, 1.2, .12, darkWood, 0, 1.2, 0));
  const photograph = new THREE.Mesh(new THREE.PlaneGeometry(1.43, 1.07), flat({ map: photoTexture, side: THREE.DoubleSide, cache: false }));
  photograph.position.set(0, 1.2, .075); photoBoard.add(photograph);
  batchLocal(photoBoard);
  const photoWrapper = put(photoBoard, point('photo').normal);
  photoWrapper.name = 'old-photo-board'; photoWrapper.userData.dynamic = true;

  // Two trunks share the same root and canopy: a visible landmark, not a marker.
  const twin = new THREE.Group(), bark = cel({ color: 0x87735d, bands: 3 });
  for (const side of [-1, 1]) {
    const trunk = cyl(.13, .24, 2.3, 7, bark, side * .28, 1.13, 0); trunk.rotation.z = side * -.19; twin.add(trunk);
  }
  const root = cyl(.28, .38, .27, 7, bark, 0, .13, 0); twin.add(root);
  prop(trail, -2.4, .1, twin, 0, .8, .6, 2.4);
  tree(trail, -2.95, -.15, .68, 742); tree(trail, -1.85, -.15, .68, 745);
  sign(trail, 1.8, .4, '双生樱', '两干同根，石径在后');

  function vegetation(base, x, z, kind, scale, seed) {
    const normal = offset(base, x, z);
    // Keep every authored route clear, including the bend behind the twin tree.
    if (footprints[0].contact(normal, .8)) return;
    const object = new THREE.Group(), ctx = { add: child => object.add(child), collide() {} };
    if (kind === 'cedar') buildCedar(ctx, [{ x: 0, z: 0, scale, seed, collide: false }]);
    else if (kind === 'bamboo') buildBamboo(ctx, [{ x: 0, z: 0, scale, seed, n: 6, spread: .6 }]);
    else buildShrubs(ctx, [{ x: 0, z: 0, r: scale, count: 4, spread: .7, seed }]);
    put(object, normal);
    if (kind !== 'shrubs') addFootprint(normal, localFrame(normal).forward, .4, .4, 2.5, kind === 'bamboo' ? .65 : .2);
  }
  // Dense outer silhouettes with lower planting on the path edge retain sightlines.
  for (const [i, [x, z]] of [[-6, 7], [5.5, 6], [-5, 2], [5, 1], [-6, -3.5], [5.5, -4], [-7, -8], [5, -8.5], [0, -10]].entries()) {
    if (i % 3 === 0) tree(trail, x, z, .69, 760 + i, true);
    else vegetation(trail, x, z, 'cedar', .48 + (i % 2) * .08, 760 + i);
  }
  for (const [i, [x, z]] of [[-4.1, 5], [3.8, 3], [-3.8, -2.8], [3.9, -4.4], [-5, -6.5]].entries()) vegetation(trail, x, z, 'shrubs', .45, 785 + i);
  for (const [i, [x, z]] of [[-7.7, 4.5], [-7.4, .5], [-7.2, -3.8], [8.8, -3.7], [7.7, 4.4]].entries()) vegetation(shrine, x, z, 'bamboo', .85, 810 + i);
  for (const [i, [x, z]] of [[-9, 7], [-8.5, -7], [7.7, -7], [10, 2]].entries()) vegetation(shrine, x, z, 'cedar', .52, 825 + i);

  staticRoot.add(curveRect(shrine, 0, 0, 10.7, 10, .027, stoneMaterial));
  function fence(x, z, length, axis) {
    const g = new THREE.Group(), alongX = axis === 'x';
    for (let i = 0; i <= Math.ceil(length / .34); i++) {
      const t = -length / 2 + length * i / Math.ceil(length / .34);
      g.add(cyl(.035, .045, 1.12, 5, reed, alongX ? t : 0, .56, alongX ? 0 : t));
    }
    for (const y of [.3, .86]) g.add(box(alongX ? length : .07, .07, alongX ? .07 : length, darkWood, 0, y, 0));
    prop(shrine, x, z, g, 0, alongX ? length : .16, alongX ? .16 : length, 1.15);
  }
  fence(-5.4, 0, 10, 'z'); fence(0, -5, 10.8, 'x');
  fence(-3.5, 5, 3.8, 'x'); fence(3.5, 5, 3.8, 'x');
  fence(5.4, -3.2, 3.6, 'z'); fence(5.4, 3.2, 3.6, 'z');
  const arch = new THREE.Group(); for (const x of [-1.6, 1.6]) arch.add(cyl(.105, .12, 2.6, 7, red, x, 1.3, 0));
  arch.add(box(3.75, .19, .33, darkWood, 0, 2.55, 0)); arch.add(box(3.4, .14, .17, red, 0, 2.15, 0)); prop(shrine, 0, 5, arch);
  sign(shrine, -2.5, 6.1, '忘れ小祠', '石狐仍守着未完的约定');

  // The four directions are established by actual scenery around the statues.
  const ancient = tree(shrine, 0, -6.7, 1.18, 850); ancient.name = 'hidden-ancient-sakura';
  staticRoot.add(curveRect(shrine, 7.4, 0, 1.55, 10.5, .037, waterMaterial));
  for (const [x, z, s] of [[-7.3, -1.7, .65], [-7.8, -.6, .9], [-6.9, .4, .45]]) {
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), stone); rock.scale.set(1, .7, .85); rock.position.y = s * .45;
    const g = new THREE.Group(); g.add(rock); prop(shrine, x, z, g, 0, s * 1.5, s * 1.2, s);
  }
  const muralTexture = canvasTexture((c, w, height) => {
    c.fillStyle = '#e4d7b5'; c.fillRect(0, 0, w, height);
    c.strokeStyle = '#9b5d59'; c.lineWidth = 12; c.strokeRect(14, 14, w - 28, height - 28);
    c.strokeStyle = '#6b9daa'; c.lineWidth = 20; c.beginPath(); c.moveTo(45, 135);
    c.bezierCurveTo(150, 80, 200, 190, 300, 142); c.bezierCurveTo(385, 100, 400, 157, 465, 126); c.stroke();
    c.fillStyle = '#936c7c'; c.font = 'bold 42px "Microsoft YaHei",sans-serif'; c.textAlign = 'center';
    c.fillText('花纹复现', 256, 73);
    c.font = '29px "Microsoft YaHei",sans-serif'; c.fillText('循蓝色水纹，拉开竹篱木闩', 256, 236);
    c.font = '31px "Microsoft YaHei",sans-serif'; c.fillText('通往祭典小院', 256, 307);
  });
  const mural = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.48), flat({ map: muralTexture, side: THREE.DoubleSide, cache: false }));
  mural.position.y = 1.35; const muralGroup = new THREE.Group(); muralGroup.add(mural);
  const muralWrapper = put(muralGroup, point('mural').normal); muralWrapper.userData.dynamic = true; muralWrapper.name = 'revived-fox-mural';
  // An undecorated plaster panel is present before the color wave reveals ink.
  const backing = new THREE.Group(); backing.add(box(2.27, 1.65, .09, paper, 0, 1.35, -.065)); put(backing, point('mural').normal);

  function foxStatue(id) {
    const g = new THREE.Group(), pale = cel({ color: 0xd0cdc0, bands: 3 }), nose = cel({ color: 0x575754, bands: 3 });
    g.add(box(.85, .16, .85, stone, 0, .08, 0));
    const body = new THREE.Mesh(new THREE.IcosahedronGeometry(.39, 1), pale); body.scale.set(.7, 1.25, .75); body.position.set(0, .59, -.08); g.add(body);
    for (const x of [-.18, .18]) g.add(cyl(.065, .09, .56, 6, pale, x, .43, .16));
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(.28, 1), pale); head.position.set(0, 1.03, .06); g.add(head);
    for (const x of [-.17, .17]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(.12, .31, 4), pale); ear.position.set(x, 1.32, .035); g.add(ear); }
    const muzzle = new THREE.Mesh(new THREE.ConeGeometry(.14, .36, 5), pale); muzzle.rotation.x = Math.PI / 2; muzzle.position.set(0, 1, .32); g.add(muzzle);
    const tip = new THREE.Mesh(new THREE.IcosahedronGeometry(.055, 0), nose); tip.position.set(0, 1, .5); g.add(tip);
    for (const x of [-.13, .13]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(.035, 5, 4), nose); eye.position.set(x, 1.1, .265); g.add(eye); }
    const tail = new THREE.Mesh(new THREE.IcosahedronGeometry(.25, 1), pale); tail.scale.set(.75, 1.4, .8); tail.position.set(.27, .38, -.32); tail.rotation.z = -.45; g.add(tail);
    g.add(box(.39, .22, .045, red, 0, .81, .25));
    batchLocal(g);
    const wrapper = put(g, point(id).normal); wrapper.userData.dynamic = true; wrapper.name = id;
    addFootprint(point(id).normal, localFrame(point(id).normal).forward, .85, .85, 1.45);
    point(id).occluder = obstacles.at(-1);
    return { wrapper, group: g };
  }
  const foxes = [foxStatue('fox-left'), foxStatue('fox-right')];
  const foxfire = createFoxfireGuide({ foxNormals: ['fox-left', 'fox-right'].map(id => point(id).normal), lampNormal: dir(HIDDEN_LAMP_POINT.lat, HIDDEN_LAMP_POINT.lon), sampleRadius });
  staticRoot.parent.add(foxfire.group);
  const gateNormal = point('gate').normal, gateFrame = localFrame(gateNormal);
  const gateGroup = new THREE.Group(), hinge = new THREE.Group(); hinge.position.z = -1.25; gateGroup.add(hinge);
  for (const z of [-1.3, 1.3]) gateGroup.add(cyl(.07, .08, 1.6, 6, darkWood, 0, .8, z));
  for (let i = 0; i < 10; i++) hinge.add(cyl(.045, .05, 1.35, 5, reed, 0, .7, .12 + i * .25));
  for (const y of [.33, 1.05]) hinge.add(box(.1, .09, 2.5, darkWood, 0, y, 1.25));
  batchLocal(hinge); batchLocal(gateGroup);
  const gateWrapper = put(gateGroup, gateNormal); gateWrapper.userData.dynamic = true; gateWrapper.name = 'bamboo-shortcut-gate';
  const gateFootprint = addFootprint(gateNormal, gateFrame.forward, .22, 2.65, 1.5), gateObstacle = obstacles.at(-1);
  gateObstacle.name = 'bamboo-gate-collision';
  point('gate').occluder = gateObstacle;
  point('mural').focus.addScaledVector(localFrame(point('mural').normal).forward, .16);
  // A low plank crossing makes the side route legible over the creek.
  staticRoot.add(curveRect(shrine, 7.4, 0, 3.1, 2.2, .065, cel({ color: 0xb49c7d, bands: 3, side: THREE.DoubleSide })));
  let gateOpen = false, gateAmount = 0, navRevision = 0;
  const foxTurns = foxes.map(fox => createTurnAnimation(fox.group.rotation));
  const remove = (array, item) => { const index = array.indexOf(item); if (index >= 0) array.splice(index, 1); };
  function revealMural(state) {
    mural.visible = !!state?.lit?.includes(EXPLORATION_LAMP) && colorRevival.sample(point('mural').normal).amount > .85;
  }
  return {
    interactions, foxes, foxfire, mural, gate: gateWrapper, gateFootprint, gateObstacle,
    get navigationRevision() { return navRevision; },
    get muralVisible() { return mural.visible; },
    sync(state, { instant = false } = {}) {
      const exploration = state?.exploration || {}, nextOpen = !!exploration.gate;
      if (nextOpen !== gateOpen) {
        gateOpen = nextOpen; navRevision++;
        if (gateOpen) { remove(footprints, gateFootprint); remove(obstacles, gateObstacle); }
        else { if (!footprints.includes(gateFootprint)) footprints.push(gateFootprint); if (!obstacles.includes(gateObstacle)) obstacles.push(gateObstacle); }
      }
      if (instant) gateAmount = gateOpen ? 1 : 0;
      hinge.rotation.y = gateAmount * Math.PI / 2;
      foxTurns.forEach((turn, i) => turn.sync((exploration.fox?.[i] || 0) % 4, { instant }));
      if (instant || !exploration.solved || state.lit.includes(EXPLORATION_LAMP) || !foxTurns.some(turn => turn.moving)) foxfire.sync(state, { instant });
      revealMural(state);
    },
    update(dt, state) {
      const turnRemaining = Math.max(...foxTurns.map(turn => turn.remaining));
      foxTurns.forEach(turn => turn.update(dt));
      if (!foxTurns.some(turn => turn.moving)) foxfire.sync(state);
      foxfire.update(Math.max(0, dt - turnRemaining));
      gateAmount = THREE.MathUtils.damp(gateAmount, gateOpen ? 1 : 0, 5, dt); hinge.rotation.y = gateAmount * Math.PI / 2;
      revealMural(state);
    },
  };
}

// Moving a complete statue or door does not require separate draws per piece.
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
