import { districtScenery } from './district-scene.js';
import * as T from '../../monster-rise/assets/three.module.js';
import { seeded } from './math.js';
import { MAP } from './config.js';

// r149 defaults to legacy color input; convert authored sRGB palette values before lighting.
T.ColorManagement.legacyMode = false;
export const P = {
  green: '#79b93d',
  light: '#b3dc60',
  deep: '#3f793b',
  stem: '#568737',
  dark: '#233e30',
  cream: '#fff1ca',
  gold: '#ffd269',
  orange: '#df7950',
  skin: '#8ba18a',
  skinLight: '#c5cf9b',
  cloth: '#85634c',
  pants: '#475064',
  wood: '#9e7049',
  woodLight: '#c7945a',
  metal: '#778778',
  grass: '#8ab951',
  grassLight: '#a4c969',
  dirt: '#c9b17b',
  stone: '#b6bb9b',
  roof: '#cc704d',
  plaster: '#f0dfb4'
};
// three compiles the instanced-color branch once, at a material's first draw: an
// attribute created later by setColorAt stays unread, so every instance keeps the
// material color. Allocate it before the first frame instead.
export function instancedColors(mesh, count = mesh.instanceMatrix.count) {
  mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3);
  mesh.instanceColor.setUsage(T.DynamicDrawUsage);
  return mesh;
}
const materialCache = new Map();
export function material(color) {
  if (!materialCache.has(color)) materialCache.set(color, new T.MeshLambertMaterial({
    color,
    flatShading: true
  }));
  return materialCache.get(color);
}
const shapes = {
  box: new T.BoxGeometry(1, 1, 1),
  picket: new T.ExtrudeGeometry(
    new T.Shape().moveTo(-.5, 0).lineTo(.5, 0).lineTo(.5, .88).lineTo(0, 1).lineTo(-.5, .88).lineTo(-.5, 0),
    { depth: 1, bevelEnabled: false }
  ).translate(0, 0, -.5),
  sphere: new T.IcosahedronGeometry(1, 1),
  rough: new T.IcosahedronGeometry(1, 0),
  cylinder: new T.CylinderGeometry(.5, .5, 1, 8),
  cone: new T.ConeGeometry(.5, 1, 6),
  petal: new T.SphereGeometry(1, 5, 4),
  torus: new T.TorusGeometry(.5, .11, 4, 10)
};
const transform = new T.Object3D();

// Merge by material at construction time; repeated actors share this geometry in InstancedMesh.
export class Builder {
  constructor() {
    this.groups = new Map();
  }
  add(shape, color, position = [0, 0, 0], scale = [1, 1, 1], rotation = [0, 0, 0]) {
    const geo = shapes[shape].index ? shapes[shape].toNonIndexed() : shapes[shape].clone();
    transform.position.set(...position);
    transform.scale.set(...scale);
    transform.rotation.set(...rotation);
    transform.updateMatrix();
    geo.applyMatrix4(transform.matrix);
    if (!this.groups.has(color)) this.groups.set(color, []);
    this.groups.get(color).push(geo);
    return this;
  }
  bake() {
    const result = [];
    for (const [color, geometries] of this.groups) {
      const count = geometries.reduce((sum, geo) => sum + geo.attributes.position.count, 0);
      const positions = new Float32Array(count * 3),
        normals = new Float32Array(count * 3);
      let offset = 0;
      for (const geo of geometries) {
        positions.set(geo.attributes.position.array, offset);
        normals.set(geo.attributes.normal.array, offset);
        offset += geo.attributes.position.array.length;
        geo.dispose();
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.BufferAttribute(positions, 3));
      geometry.setAttribute('normal', new T.BufferAttribute(normals, 3));
      geometry.computeBoundingSphere();
      result.push({
        geometry,
        material: material(color)
      });
    }
    this.groups.clear();
    return result;
  }
  group() {
    const group = new T.Group();
    for (const spec of this.bake()) {
      const mesh = new T.Mesh(spec.geometry, spec.material);
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  }
}
function leaf(b, x, y, z, scale = 1, yaw = 0, color = P.green) {
  b.add('rough', color, [x, y, z], [.22 * scale, .055 * scale, .48 * scale], [-.2, yaw, .18]);
}
function eyes(b, y, z, spacing = .17, scale = 1) {
  for (const side of [-1, 1]) {
    b.add('sphere', P.cream, [side * spacing, y, z], [.115 * scale, .145 * scale, .045 * scale]);
    b.add('sphere', P.dark, [side * spacing + .017, y, z + .04 * scale], [.052 * scale, .078 * scale, .026 * scale]);
    b.add('sphere', '#ffffff', [side * spacing + .005, y + .036 * scale, z + .065 * scale], [.018 * scale, .026 * scale, .01 * scale]);
  }
}
function part(name, position, build) {
  const b = new Builder();
  build(b);
  return {
    name,
    position,
    meshes: b.bake()
  };
}
export function heroTemplate() {
  return [part('body', [0, 0, 0], b => {
    b.add('rough', P.green, [0, .9, 0], [.43, .51, .32]);
    b.add('rough', P.deep, [0, .98, -.21], [.39, .32, .15]);
    for (const side of [-1, 1]) b.add('rough', P.light, [side * .28, 1.02, .2], [.22, .3, .08], [0, 0, side * -.35]);
    b.add('sphere', P.green, [0, 1.56, 0], [.5, .44, .43]);
    eyes(b, 1.57, .375, .175);
    b.add('box', P.dark, [0, 1.37, .399], [.18, .035, .025]);
    for (let i = 0; i < 5; i++) b.add('rough', i % 2 ? P.light : P.deep, [Math.sin(i * 1.25) * .31, 1.93 + i % 2 * .06, Math.cos(i * 1.25) * .2], [.16, .34, .1], [Math.cos(i) * .35, 0, -Math.sin(i) * .65]);
    b.add('cylinder', P.orange, [0, 1.22, 0], [.95, .16, .75]);
    b.add('rough', P.orange, [-.2, 1.02, -.4], [.16, .28, .05], [.6, 0, .4]);
    leaf(b, -.14, 1.22, -.34, .8, 1.1, P.light);
    leaf(b, .14, 1.08, -.35, .8, -1.1, P.light);
  }), ...[-1, 1].map(side => part(side < 0 ? 'legL' : 'legR', [side * .22, .5, 0], b => {
    b.add('cylinder', P.deep, [0, -.13, 0], [.24, .3, .22]);
    b.add('rough', P.green, [0, -.37, .13], [.24, .16, .39]);
    leaf(b, side * .1, -.35, .1, .6, side * .8, P.light);
  })), part('armL', [-.49, 1.1, 0], b => {
    b.add('rough', P.green, [0, -.16, .06], [.18, .27, .17]);
    b.add('sphere', P.light, [.14, -.27, .38], [.15, .13, .15]);
    leaf(b, -.02, -.15, -.12, .5, .4, P.light);
  }), part('armR', [.46, 1.1, 0], b => {
    b.add('rough', P.green, [0, -.13, .1], [.17, .25, .16]);
    b.add('sphere', P.light, [0, -.05, .32], [.16, .15, .15]);
    b.add('cylinder', P.deep, [0, .09, .5], [.32, .9, .32], [Math.PI / 2, 0, 0]);
    b.add('cylinder', P.light, [0, .09, .58], [.41, .25, .41], [Math.PI / 2, 0, 0]);
    b.add('cylinder', P.woodLight, [0, .09, .82], [.38, .13, .38], [Math.PI / 2, 0, 0]);
    b.add('cylinder', P.green, [0, .09, 1], [.4, .25, .4], [Math.PI / 2, 0, 0]);
    b.add('cylinder', P.dark, [0, .09, 1.13], [.24, .015, .24], [Math.PI / 2, 0, 0]);
    b.add('box', P.orange, [0, .29, .45], [.2, .12, .22]);
    leaf(b, .14, .09, .37, .5, .8, P.light);
  })];
}
// Camera-local arms and pod blaster, facing along the camera's -Z axis.
export function firstPersonWeapon(weaponId = 'pea') {
  const b = new Builder();
  b.add('rough', P.green, [.08, -.13, .22], [.095, .1, .3], [.18, 0, -.12]);
  b.add('sphere', P.light, [.05, -.045, .015], [.1, .095, .11]);
  leaf(b, .14, -.13, .16, .3, .4, P.light);
  b.add('rough', P.green, [-.15, -.18, .13], [.085, .095, .24], [0, -.55, .2]);
  b.add('sphere', P.light, [-.065, -.07, -.07], [.095, .075, .095]);
  if (weaponId === 'melon') {
    // A leaf catapult cradles a striped melon above a wooden throwing arm.
    b.add('box', P.wood, [0, -.045, -.2], [.16, .09, .58]);
    for (const side of [-1, 1]) {
      b.add('box', P.deep, [side * .16, .015, -.2], [.055, .22, .4], [0, 0, side * -.22]);
      leaf(b, side * .14, .09, -.34, .34, side * .5, P.light);
    }
    b.add('rough', P.green, [0, .11, -.32], [.17, .145, .17]);
    for (const x of [-.1, 0, .1]) b.add('rough', P.deep, [x, .13, -.447], [.022, .105, .025], [0, 0, x * -.8]);
    b.add('cylinder', P.woodLight, [0, -.05, -.09], [.37, .065, .065], [0, 0, Math.PI / 2]);
    b.add('box', P.gold, [0, .045, -.02], [.055, .085, .06]);
  } else if (weaponId === 'corn') {
    // Husk leaves surround the cob-shaped launcher; the dark mouth stays readable.
    b.add('cylinder', P.gold, [0, .025, -.22], [.22, .48, .22], [Math.PI / 2, 0, 0]);
    for (let row = 0; row < 6; row++) for (const side of [-1, 1]) {
      b.add('rough', row % 2 ? '#ffe28b' : P.gold, [side * .085, .07, -.05 - row * .065], [.047, .045, .028]);
    }
    for (const side of [-1, 1]) leaf(b, side * .11, -.02, -.22, .44, side * .35, side < 0 ? P.light : P.green);
    b.add('cylinder', P.deep, [0, .025, -.475], [.25, .08, .25], [Math.PI / 2, 0, 0]);
    b.add('cylinder', P.dark, [0, .025, -.517], [.16, .01, .16], [Math.PI / 2, 0, 0]);
    b.add('box', P.woodLight, [0, .155, -.18], [.045, .055, .07]);
  } else {
    b.add('cylinder', P.deep, [0, .02, -.13], [.18, .49, .18], [Math.PI / 2, 0, 0]);
    b.add('cylinder', P.light, [0, .02, -.17], [.23, .15, .23], [Math.PI / 2, 0, 0]);
    b.add('cylinder', P.woodLight, [0, .02, -.34], [.22, .07, .22], [Math.PI / 2, 0, 0]);
    b.add('cylinder', P.green, [0, .02, -.43], [.24, .12, .24], [Math.PI / 2, 0, 0]);
    b.add('cylinder', P.dark, [0, .02, -.497], [.15, .008, .15], [Math.PI / 2, 0, 0]);
    b.add('box', P.orange, [0, .13, -.06], [.095, .06, .13]);
    b.add('box', P.deep, [0, .16, -.32], [.035, .06, .05]);
    leaf(b, .09, .035, -.08, .28, .9, P.light);
  }
  // An angled receiver facet keeps the engraving on the gun, facing up and back
  // toward the wielder. The texture is assigned later, without requiring a DOM here.
  const healthPosition = weaponId === 'melon' ? [-.02, .05, .09] : weaponId === 'corn' ? [-.012, .04, .07] : [-.025, .065, .13];
  const healthAngle = -.62;
  b.add('box', P.deep, healthPosition, [.218, .112, .025], [healthAngle, 0, 0]);
  const group = b.group();
  const healthSurface = new T.Mesh(new T.PlaneGeometry(.202, .096), material('#b7bd8c'));
  healthSurface.name = 'weapon-health-engraving';
  healthSurface.rotation.x = healthAngle;
  healthSurface.position.set(...healthPosition).add(new T.Vector3(0, -Math.sin(healthAngle), Math.cos(healthAngle)).multiplyScalar(.0127));
  group.add(healthSurface);
  group.name = `plant-weapon-${weaponId}`;
  group.userData.weaponId = weaponId;
  group.userData.healthSurface = healthSurface;
  group.userData.muzzle = new T.Vector3(0, .02, weaponId === 'melon' ? -.49 : -.54);
  return group;
}
// Authored once and shared by all flying rounds through InstancedMesh.
export function weaponProjectileTemplate(weaponId, butter = false) {
  const b = new Builder();
  if (butter) {
    b.add('box', '#ffe28b', [0, 0, 0], [.46, .24, .34]);
    b.add('box', '#fff4ba', [0, .122, 0], [.38, .03, .26]);
  } else if (weaponId === 'melon') {
    b.add('rough', P.green, [0, 0, 0], [.22, .2, .22]);
    for (let stripe = 0; stripe < 5; stripe++) for (let section = 0; section < 5; section++) {
      const angle = stripe * Math.PI * 2 / 5, latitude = (section - 2) * .45;
      b.add('rough', P.deep, [Math.sin(angle) * Math.cos(latitude) * .217, Math.sin(latitude) * .2, Math.cos(angle) * Math.cos(latitude) * .217], [.025, .052, .025], [0, angle, 0]);
    }
    b.add('box', P.stem, [0, .215, 0], [.035, .055, .035], [0, 0, .25]);
  } else {
    b.add('rough', P.gold, [0, 0, 0], [.085, .12, .08]);
    b.add('rough', '#fff1ad', [0, .045, -.06], [.055, .065, .026]);
  }
  return b.bake();
}
// Separate hand pivots let the captain rake with either claw and brace for a charge.
export function firstPersonClaws() {
  const group = new T.Group();
  group.name = 'zombie-captain-claws';
  group.userData.hands = [-1, 1].map(side => {
    const b = new Builder();
    b.add('rough', P.cloth, [0, -.08, .22], [.13, .14, .27], [.13, side * -.16, 0]);
    b.add('rough', '#697b67', [0, -.02, .05], [.11, .11, .23], [.12, 0, 0]);
    b.add('rough', P.skinLight, [0, .015, -.1], [.14, .1, .14]);
    b.add('box', '#ab88db', [0, .035, .13], [.19, .035, .09]);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * .07;
      b.add('rough', P.skin, [x, .005, -.23], [.039, .049, .12], [.14, (i - 1.5) * -.07, 0]);
      b.add('cone', '#e7dfbb', [x, -.012, -.355 + Math.abs(i - 1.5) * .017], [.045, .13, .045], [-Math.PI / 2 + .23, 0, 0]);
    }
    b.add('rough', P.skin, [side * -.145, -.04, -.09], [.047, .06, .11], [0, side * -.65, 0]);
    b.add('cone', '#e7dfbb', [side * -.19, -.04, -.18], [.04, .09, .04], [-Math.PI / 2, 0, side * .55]);
    // Woodlike ridges and worn sleeves keep the hands readable without a texture.
    for (let i = 0; i < 3; i++) b.add('box', '#52614f', [(i - 1) * .055, .073, .015], [.013, .017, .15]);
    const hand = b.group();
    hand.userData.side = side;
    hand.scale.setScalar(.72);
    hand.position.set(side * .34, -.25, -.47);
    hand.rotation.set(.12, side * -.13, side * -.09);
    group.add(hand);
    return hand;
  });
  return group;
}
// A salvaged screen door keeps the battlefield visible between its iron bars.
export function firstPersonShield() {
  const b = new Builder();
  const iron = '#6c817b', edge = '#a8b3a0', rust = '#986c4c';
  for (const x of [-.31, .31]) {
    b.add('box', iron, [x, 0, 0], [.045, .96, .045]);
    b.add('box', edge, [x - .01, 0, -.026], [.014, .96, .009]);
  }
  for (const y of [-.48, .48]) b.add('box', iron, [0, y, 0], [.665, .055, .045]);
  for (const x of [-.22, -.11, 0, .11, .22]) b.add('box', iron, [x, 0, 0], [.016, .92, .028]);
  for (const y of [-.29, .25]) b.add('box', edge, [0, y, -.004], [.62, .025, .04]);
  b.add('box', iron, [0, -.385, .001], [.59, .12, .024]);
  for (const x of [-.27, .27]) for (const y of [-.43, .43]) {
    b.add('box', rust, [x, y, .025], [.063, .075, .012], [0, 0, x * .4]);
    b.add('sphere', edge, [x, y, .038], [.015, .015, .012]);
  }
  // The grip sits on the near side, where the captain's left claw can hold it.
  for (const y of [-.235, -.105]) b.add('box', iron, [.055, y, .055], [.028, .035, .1]);
  b.add('cylinder', '#36443f', [.055, -.17, .105], [.042, .17, .042]);
  const group = b.group();
  group.name = 'zombie-captain-iron-shield';
  group.userData.grip = new T.Vector3(.055, -.17, .105);
  return group;
}
export function enemyTemplate(type = 'normal') {
  return [part('body', [0, 0, 0], b => {
    b.add('rough', P.cloth, [0, .99, 0], [.4, .46, .29]);
    b.add('box', '#bba57c', [0, 1.04, .28], [.24, .36, .025], [0, 0, -.15]);
    b.add('sphere', P.skin, [0, 1.58, .04], [.43, .43, .37]);
    eyes(b, 1.68, .35, .17, 1.08);
    b.add('rough', P.dark, [.035, 1.41, .365], [.23, .12, .065]);
    for (let i = 0; i < 3; i++) b.add('box', P.cream, [(i - 1) * .11, 1.45, .415], [.07, .09, .025], [0, 0, (i - 1) * .15]);
    b.add('rough', P.skinLight, [-.32, 1.5, .28], [.13, .06, .045]);
    b.add('rough', P.pants, [0, .6, 0], [.31, .15, .25]);
    if (type === 'cone') {
      b.add('cone', '#ef9244', [0, 2.2, 0], [.85, .9, .85]);
      b.add('cylinder', '#fff0d3', [0, 2.14, 0], [.5, .13, .5]);
      b.add('box', '#ef9244', [0, 1.85, 0], [1, .1, .85]);
    } else if (type === 'football') {
      b.add('rough', '#b54839', [0, 1.05, 0], [.52, .44, .34]);
      for (const side of [-1, 1]) b.add('sphere', '#eee2c4', [side * .42, 1.25, 0], [.26, .17, .32]);
      b.add('rough', '#b54839', [0, 1.94, -.06], [.48, .22, .4]);
      b.add('box', P.metal, [0, 1.56, .46], [.65, .07, .06]);
      for (const x of [-.3, .3]) b.add('box', P.metal, [x, 1.72, .45], [.06, .3, .06]);
    } else if (type === 'giant') {
      b.add('rough', '#685c77', [0, 1.02, -.05], [.49, .48, .34]);
      b.add('rough', P.skin, [0, 1.91, 0], [.3, .1, .28]);
    } else {
      b.add('rough', '#4c5850', [.04, 1.96, 0], [.36, .06, .27]);
      leaf(b, -.26, 1.93, 0, .6, 1.2, P.deep);
    }
  }), ...[-1, 1].map(side => part(side < 0 ? 'legL' : 'legR', [side * .22, .61, 0], b => {
    b.add('box', P.pants, [0, -.19, 0], [.27, .41, .27], [0, 0, side * .04]);
    b.add('sphere', P.skin, [0, -.32, .06], [.14, .11, .13]);
    b.add('box', P.dark, [0, -.49, .13], [.29, .22, .48]);
  })), ...[-1, 1].map(side => part(side < 0 ? 'armL' : 'armR', [side * .45, 1.16, 0], b => {
    b.add('rough', P.cloth, [side * .03, -.16, .1], [.17, .25, .19]);
    b.add('cylinder', P.skin, [side * .01, -.29, .27], [.18, .37, .18], [1, 0, side * -.2]);
    b.add('sphere', P.skinLight, [side * .02, -.35, .47], [.15, .12, .16]);
    for (let i = 0; i < 3; i++) b.add('box', P.skin, [(i - 1) * .07, -.4, .6], [.04, .055, .18], [0, 0, .1]);
  })), ...(type === 'giant' ? [part('club', [.45, 1.16, 0], b => {
    // Same shoulder pivot and grip as armR, so windup and impact carry the weapon with the hand.
    b.add('cylinder', P.wood, [.02, .28, .47], [.25, 1.86, .25]);
    b.add('rough', P.woodLight, [.02, .98, .47], [.35, .47, .32]);
    b.add('cylinder', '#775943', [.02, 1.02, .47], [.59, .75, .59]);
    b.add('rough', P.woodLight, [.02, 1.42, .47], [.3, .1, .3]);
    for (const y of [.73, 1.21]) b.add('cylinder', P.metal, [.02, y, .47], [.64, .085, .64]);
    b.add('cylinder', P.cloth, [.02, -.35, .47], [.29, .24, .29]);
    for (const side of [-1, 1]) b.add('cone', P.metal, [.02 + side * .36, 1, .47], [.17, .3, .17], [0, 0, side * -Math.PI / 2]);
  })] : [])];
}
export function plantTemplate(type) {
  const bottom = part('root', [0, 0, 0], b => {
    b.add('cylinder', '#967441', [0, .04, 0], [1.35, .13, 1.35]);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      leaf(b, Math.sin(a) * .27, .17, Math.cos(a) * .27, .95, a, P.deep);
    }
    if (!['wall', 'cherry', 'mine', 'spikes'].includes(type)) b.add('cylinder', P.stem, [0, .5, 0], [.15, .85, .15], [0, 0, .08]);
  });
  if (type === 'frost' || type === 'repeater') return [bottom, part('head', [0, .98, 0], b => {
    const color = type === 'frost' ? '#8fdbe5' : '#559747';
    b.add('rough', color, [0, 0, 0], [.44, .36, .37]);
    for (const y of type === 'repeater' ? [-.13, .17] : [0]) {
      b.add('cylinder', color, [0, y, .4], [.4, .65, .4], [Math.PI / 2, 0, 0]);
      b.add('cylinder', P.dark, [0, y, .73], [.25, .02, .25], [Math.PI / 2, 0, 0]);
    }
    eyes(b, .13, .29, .25, .7);
    if (type === 'frost') for (let i = -1; i <= 1; i++) b.add('cone', '#d8fbff', [i * .2, .45, -.08], [.15, .35, .15], [0, 0, -i * .4]);
    else for (let i = -1; i <= 1; i++) leaf(b, i * .2, .39, -.12, .9, i, P.deep);
  })];
  if (type === 'cherry') return [bottom, part('body', [0, 0, 0], b => {
    for (const side of [-1, 1]) {
      b.add('sphere', side < 0 ? '#d44c4f' : '#ed6663', [side * .3, .4, 0], [.37, .38, .36]);
      b.add('cylinder', P.stem, [side * .18, .86, 0], [.07, .55, .07], [0, 0, side * .45]);
      b.add('sphere', P.dark, [side * .3, .5, .33], [.045, .07, .035]);
    }
    leaf(b, .1, 1.08, 0, 1, .5, P.light);
  })];
  if (type === 'mine') return [bottom, part('head', [0, .22, 0], b => {
    b.add('rough', '#c9a472', [0, 0, 0], [.54, .25, .46]);
    eyes(b, .05, .37, .18, .65);
    b.add('cylinder', P.metal, [0, .33, 0], [.07, .42, .07]);
    b.add('sphere', '#ed6460', [0, .55, 0], [.12, .12, .12]);
  })];
  if (type === 'spikes') return [part('body', [0, 0, 0], b => {
    b.add('box', '#526f42', [0, .08, 0], [1.3, .12, 1.3]);
    for (let i = 0; i < 9; i++) b.add('cone', '#e0d6a3', [(i % 3 - 1) * .32, .3, (Math.floor(i / 3) - 1) * .32], [.16, .48, .16]);
  })];
  if (type === 'shooter') return [bottom, part('head', [0, .98, 0], b => {
    b.add('rough', P.green, [0, 0, 0], [.41, .34, .38]);
    b.add('cylinder', P.light, [0, .04, .32], [.42, .62, .42], [Math.PI / 2, 0, 0]);
    b.add('cylinder', P.deep, [0, .04, .65], [.5, .13, .5], [Math.PI / 2, 0, 0]);
    b.add('cylinder', P.dark, [0, .04, .721], [.31, .02, .31], [Math.PI / 2, 0, 0]);
    for (const side of [-1, 1]) {
      b.add('sphere', P.cream, [side * .26, .12, .18], [.105, .12, .05]);
      b.add('sphere', P.dark, [side * .27, .13, .22], [.047, .07, .025]);
    }
    leaf(b, 0, .34, -.08, .8, 0, P.light);
    leaf(b, -.25, .1, -.27, .8, -1, P.light);
  })];
  if (type === 'sun') return [bottom, part('head', [0, 1.06, 0], b => {
    for (let i = 0; i < 7; i++) {
      const a = i * Math.PI * 2 / 7;
      b.add('petal', i % 2 ? P.gold : '#f4b845', [Math.sin(a) * .28, Math.cos(a) * .28, 0], [.18, .23, .11], [0, 0, -a]);
    }
    b.add('sphere', '#e8a651', [0, 0, .06], [.24, .25, .15]);
    eyes(b, .045, .19, .09, .55);
    b.add('box', '#865c30', [0, -.09, .21], [.09, .025, .02]);
    leaf(b, .18, -.49, 0, .9, .7, P.green);
  })];
  return [bottom, part('body', [0, 0, 0], b => {
    b.add('sphere', '#af824c', [0, .95, 0], [.81, .96, .69]);
    b.add('rough', '#c6995b', [.08, 1.43, -.2], [.52, .36, .36]);
    b.add('rough', '#987246', [-.28, .62, -.25], [.45, .45, .37]);
    for (const side of [-1, 1]) {
      b.add('box', '#87603c', [side * .62, 1.03, .42], [.035, .61, .023], [0, side * .32, side * -.18]);
      b.add('box', '#755335', [side * .27, 1.43, .57], [.23, .035, .025], [0, 0, side * -.13]);
    }
    eyes(b, 1.18, .625, .27, 1.35);
    b.add('box', '#634a32', [0, .78, .688], [.17, .035, .027], [0, 0, -.06]);
    // A crooked shell crack is readable from the road even when the wall is undamaged.
    for (const [x, y, z, angle] of [[-.46,1.59,.48,-.6],[-.41,1.46,.55,.5],[-.45,1.3,.58,-.25]]) b.add('box', '#6d4c30', [x,y,z], [.028,.2,.025], [0,0,angle]);
  })];
}
function courtyardGround() {
  // Paint all grass and paving onto one surface: no intersecting ground decals or stones.
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d'), rng = seeded(1287);
  const sx = canvas.width / 32, sz = canvas.height / 52;
  const rect = (x, z, width, length) => ctx.fillRect((x + 16) * sx, (z + 26) * sz, width * sx, length * sz);
  ctx.fillStyle = P.grass;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < 2100; i++) {
    ctx.fillStyle = i % 3 ? '#80af4e' : '#97bf60';
    ctx.beginPath();
    ctx.ellipse(rng() * canvas.width, rng() * canvas.height, 5 + rng() * 28, 4 + rng() * 20, rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d7c493';
  rect(-15, -25, 30, MAP.laneStart + 25);
  for (const x of MAP.lanes) {
    const left = x - MAP.laneWidth / 2, length = MAP.laneEnd - MAP.laneStart;
    ctx.fillStyle = '#947a50';
    rect(left, MAP.laneStart, MAP.laneWidth, length);
    ctx.fillStyle = '#f0dbab';
    rect(left + .1, MAP.laneStart, MAP.laneWidth - .2, length);
    ctx.fillStyle = '#d7c493';
    rect(left + .24, MAP.laneStart, MAP.laneWidth - .48, length);
    // Paving joints are texture strokes, never another coplanar mesh.
    ctx.fillStyle = '#bba677';
    for (let z = MAP.laneStart + MAP.grid; z < MAP.laneEnd; z += MAP.grid) rect(left + .24, z, MAP.laneWidth - .48, .035);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.encoding = T.sRGBEncoding;
  const ground = new T.Mesh(new T.PlaneGeometry(32, 52), new T.MeshLambertMaterial({ map: texture }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.name = 'courtyard-ground';
  return ground;
}
export function environment(scene) {
  const b = new Builder(),
    rng = seeded(1287);
  const ground = courtyardGround();
  scene.add(ground);
  // Place the five original lanes on a level event deck above Kongqiao station's roof garden.
  // Each board unit represents .6 campus metres, keeping the playable rectangle inside the roof.
  const roofX = (1279-900)*.86, roofZ = (481-580)*.86, deckY = 10;
  const campus = districtScenery();
  campus.scale.setScalar(1/.6);
  campus.position.set(-roofZ/.6,-deckY/.6,roofX/.6);
  scene.add(campus);
  b.add('box','#b2ac96',[0,-2.02,0],[32,4,52]);

  // Keep upright grass and flowers off the five paved lanes and the core plaza.
  for (let i = 0; i < 900; i++) {
    const x = rng() * 30 - 15,
      z = rng() * 50 - 25,
      s = .07 + rng() * .17;
    if (z < MAP.laneStart || MAP.lanes.some(lane => Math.abs(x - lane) < MAP.laneWidth / 2 + .2)) continue;
    if (i % 2 === 0) b.add('cone', i % 3 ? P.grass : P.deep, [x, s * .5, z], [s, s * 1.8, s], [0, rng() * 6, .12]);
    if (i % 24 === 0) {
      b.add('cylinder', P.stem, [x, .16, z], [.024, .32, .024]);
      b.add('sphere', i % 48 ? '#fff1bd' : '#fbd260', [x, .33, z], [.11, .05, .11]);
      b.add('sphere', '#e8b03f', [x, .36, z], [.035, .02, .035]);
    }
  }
  const fence = (x, z, side) => {
    b.add('box', P.wood, [x, .85, z], [.2, 1.7, .2]);
    b.add('cone', P.woodLight, [x, 1.77, z], [.27, .25, .27], [0, Math.PI / 4, 0]);
    for (const y of [.5, 1.18]) b.add('box', '#b68654', [x, y, z], [side ? .13 : 1.75, .16, side ? 1.75 : .13]);
  };
  for (let z = -24; z <= 24; z += 1.75) {
    fence(-15.7, z, true);
    fence(15.7, z, true);
  }
  for (let x = -14.7; x <= 14.7; x += 1.75) {
    fence(x, -26, false);
    if (Math.abs(x) > 5) fence(x, 26, false);
  }
  // Garden entry, stone piers, leaf crest, lanterns.
  for (const side of [-1, 1]) {
    b.add('box', P.stone, [side * 5.3, 1.4, 25.8], [1.1, 2.8, 1.1]);
    b.add('box', '#d1d1b0', [side * 5.3, 2.9, 25.8], [1.35, .25, 1.35]);
    b.add('box', P.wood, [side * 5.3, 3.65, 25.8], [.18, 1.3, .18]);
    b.add('sphere', P.gold, [side * 5.3, 4.2, 25.8], [.22, .3, .22]);
  }
  b.add('box', P.wood, [0, 3.7, 25.8], [11, .26, .24]);
  b.add('box', P.deep, [0, 3.95, 25.65], [2.2, 1.2, .14]);
  leaf(b, 0, 3.95, 25.5, 1.5, 0, P.light);
  for (let i = 0; i < 25; i++) {
    const side = i % 2 ? 1 : -1,
      x = side * (13.9 + rng()),
      z = rng() * 46 - 23;
    b.add('rough', P.stone, [x, .25, z], [.5 + rng() * .6, .35 + rng() * .5, .5 + rng() * .5]);
    leaf(b, x + .4, .28, z, .8, rng() * 6, P.deep);
  }
  // Core pedestal, housing and protective garden bed.
  b.add('cylinder', P.stone, [0, .18, -22], [4.7, .36, 4.7]);
  b.add('cylinder', '#f0ddb5', [0, .39, -22], [3.6, .2, 3.6]);
  b.add('cylinder', P.wood, [0, .61, -22], [2.3, .32, 2.3]);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    leaf(b, Math.sin(a) * 1.1, .83, -22 + Math.cos(a) * 1.1, 1.7, a, P.green);
  }
  b.add('cylinder', P.stem, [0, 1.5, -22], [.37, 1.8, .37]);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    b.add('rough', P.light, [Math.sin(a) * .48, 2.44, -22 + Math.cos(a) * .48], [.38, .9, .3], [0, a, -.25]);
  }
  const staticGroup = b.group();
  staticGroup.scale.x = -1;
  scene.add(staticGroup);
  const core = new T.Mesh(new T.IcosahedronGeometry(.43, 1), new T.MeshBasicMaterial({
    color: '#ffda65'
  }));
  core.position.set(0, 2.55, -22);
  scene.add(core);
  const coreArmor = new T.Group();
  coreArmor.position.copy(core.position);
  const armorColors = ['#edcf83', '#8db7a4', '#cce8a5'];
  for (let i = 0; i < 3; i++) {
    const layer = new T.Group(), radius = 1.14 - i * .23;
    const ring = new T.Mesh(new T.TorusGeometry(radius, .075, 5, 24), material(armorColors[i]));
    ring.rotation.x = Math.PI / 2;
    layer.add(ring);
    const b = new Builder();
    for (let j = 0; j < 4; j++) {
      const a = j * Math.PI / 2;
      b.add('rough', armorColors[i], [Math.sin(a) * radius, 0, Math.cos(a) * radius], [.2, .24, .095], [0, a, 0]);
    }
    layer.add(b.group());
    layer.rotation.x = .15 * (i - 1);
    coreArmor.add(layer);
  }
  coreArmor.visible = false;
  scene.add(coreArmor);
  // Procedural sign gives the courtyard a readable focal point.
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 128;
  const ctx = signCanvas.getContext('2d');
  ctx.fillStyle = '#2d5738';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#d0df9c';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = '#f0efcf';
  ctx.font = 'bold 52px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('孔 桥 花 园', 256, 84);
  const texture = new T.CanvasTexture(signCanvas);
  texture.encoding = T.sRGBEncoding;
  const sign = new T.Mesh(new T.PlaneGeometry(2.55, .64), new T.MeshBasicMaterial({
    map: texture
  }));
  sign.position.set(0, 3.97, 25.48);
  sign.rotation.y = Math.PI;
  scene.add(sign);
  const clouds = new Builder();
  for (let i = 0; i < 18; i++) {
    const x = rng() * 120 - 60,
      z = 25 + rng() * 50,
      y = 15 + rng() * 10;
    for (let j = 0; j < 3; j++) clouds.add('sphere', '#f6f5e4', [x + j * 2.4, y + (j === 1 ? 1 : 0), z], [3.2, 1.3, 1.9]);
  }
  scene.add(clouds.group());
  return {
    core,
    coreArmor,
    staticGroup,
    ground
  };
}
