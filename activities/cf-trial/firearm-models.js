import * as T from '../monster-rise/assets/three.module.js';

// 按材质合批静态几何体：把 40+ 个枪械/角色零散方块合并为每材质 1 个 Mesh，手机端 DrawCall 直降 80%
export class StaticBatcher {
  constructor(trackGeo) {
    this.buckets = new Map();
    this.trackGeo = trackGeo;
    this.tmpMat4 = new T.Matrix4();
    this.tmpPos = new T.Vector3();
    this.tmpQuat = new T.Quaternion();
    this.tmpEuler = new T.Euler();
    this.tmpScale = new T.Vector3();
  }

  add(protoGeo, material, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    let list = this.buckets.get(material);
    if (!list) {
      list = [];
      this.buckets.set(material, list);
    }
    this.tmpPos.set(x, y, z);
    this.tmpEuler.set(rx, ry, rz);
    this.tmpQuat.setFromEuler(this.tmpEuler);
    this.tmpScale.set(sx, sy, sz);
    this.tmpMat4.compose(this.tmpPos, this.tmpQuat, this.tmpScale);
    const cloned = protoGeo.index ? protoGeo.toNonIndexed() : protoGeo.clone();
    cloned.applyMatrix4(this.tmpMat4);
    list.push(cloned);
  }

  flush(parent, { castShadow = false, receiveShadow = false } = {}) {
    const meshes = [];
    for (const [material, geos] of this.buckets) {
      let total = 0;
      for (const g of geos) total += g.attributes.position.count;
      const pos = new Float32Array(total * 3);
      const norm = new Float32Array(total * 3);
      const uv = new Float32Array(total * 2);
      let off = 0;
      for (const g of geos) {
        const count = g.attributes.position.count;
        pos.set(g.attributes.position.array, off * 3);
        norm.set(g.attributes.normal.array, off * 3);
        if (g.attributes.uv) uv.set(g.attributes.uv.array, off * 2);
        off += count;
        g.dispose();
      }
      const merged = this.trackGeo(new T.BufferGeometry());
      merged.setAttribute('position', new T.BufferAttribute(pos, 3));
      merged.setAttribute('normal', new T.BufferAttribute(norm, 3));
      merged.setAttribute('uv', new T.BufferAttribute(uv, 2));
      merged.computeBoundingSphere();
      const mesh = new T.Mesh(merged, material);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      parent.add(mesh);
      meshes.push(mesh);
    }
    this.buckets.clear();
    return meshes;
  }
}

export function addPart(parent, geo, m, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
  const mesh = new T.Mesh(geo, m);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.rotation.set(rx, ry, rz);
  parent.add(mesh);
  return mesh;
}

export function createViewmodelHands({ sphere, cyl, cylHi, gloveMat, knuckleMat, sleeveMat }) {
  return function batchHandAndArm(batch, sideSign, x, y, z, rx = -0.2, ry = 0) {
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const put = (geo, m, lx, ly, lz, sx, sy, sz, lrx = 0, lry = 0, lrz = 0) => {
      const wx = x + lx * cosY + lz * sinY;
      const wz = z - lx * sinY + lz * cosY;
      batch.add(geo, m, wx, y + ly, wz, sx, sy, sz, rx + lrx, ry + lry, lrz);
    };
    // Sculpted tactical glove palm, padded heel & contoured dorsal plate
    put(sphere, gloveMat, 0, -0.004, 0.006, 0.086, 0.076, 0.128);
    put(sphere, gloveMat, sideSign * 0.014, -0.022, 0.036, 0.070, 0.056, 0.082);
    put(sphere, knuckleMat, sideSign * 0.006, 0.020, 0.002, 0.078, 0.030, 0.074, 0, 0, sideSign * 0.08);
    // Four segmented gripping fingers + armored knuckle caps
    for (let f = 0; f < 4; f++) {
      const fz = -0.052 + f * 0.022;
      const fy = 0.018 - f * 0.003;
      put(sphere, knuckleMat, sideSign * 0.010, fy + 0.012, fz, 0.034, 0.024, 0.022, 0, 0, sideSign * 0.12);
      put(cyl, gloveMat, -sideSign * 0.016, fy - 0.012, fz, 0.021, 0.068, 0.021, 0, 0, sideSign * 1.18);
      put(sphere, gloveMat, -sideSign * 0.044, fy - 0.024, fz, 0.022, 0.024, 0.022);
    }
    // Two-segment angled opposable thumb wrapping over grip
    put(cyl, gloveMat, sideSign * -0.028, 0.030, 0.002, 0.026, 0.054, 0.026, 0.72, 0, sideSign * 0.55);
    put(sphere, gloveMat, sideSign * -0.038, 0.044, -0.026, 0.028, 0.026, 0.042, 0.25, sideSign * -0.25, 0);
    // Layered wrist cuff + velcro strap
    put(cyl, gloveMat, 0, -0.016, 0.076, 0.084, 0.058, 0.082, Math.PI / 2 - 0.1);
    put(cyl, knuckleMat, 0, -0.014, 0.064, 0.088, 0.018, 0.086, Math.PI / 2 - 0.1);

    // Anatomically tapered forearm transitioning cleanly from wrist into rolled BDU sleeve
    const wrist = new T.Vector3(x + 0.078 * sinY, y - 0.018, z + 0.078 * cosY);
    const elbow = new T.Vector3(x + sideSign * 0.32, y - 0.36, z + 0.46);
    const arm = elbow.clone().sub(wrist);
    const length = arm.length();
    const dir = arm.clone().normalize();
    const rotation = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir));
    const lowerMid = wrist.clone().addScaledVector(dir, length * 0.15);
    const upperMid = wrist.clone().addScaledVector(dir, length * 0.64);
    const cuffPos = wrist.clone().addScaledVector(dir, length * 0.27);
    batch.add(cylHi, gloveMat, lowerMid.x, lowerMid.y, lowerMid.z, 0.091, length * 0.30, 0.089, rotation.x, rotation.y, rotation.z);
    const strap = wrist.clone();
    for (const offset of [0.032, 0.068, 0.112, 0.122]) {
      strap.copy(wrist).addScaledVector(dir, offset);
      batch.add(cylHi, knuckleMat, strap.x, strap.y, strap.z, 0.097, offset < 0.08 ? 0.021 : 0.005, 0.096, rotation.x, rotation.y, rotation.z);
    }
    batch.add(cylHi, sleeveMat, cuffPos.x, cuffPos.y, cuffPos.z, 0.119, 0.048, 0.117, rotation.x, rotation.y, rotation.z);
    batch.add(cylHi, sleeveMat, upperMid.x, upperMid.y, upperMid.z, 0.118, length * 0.76, 0.118, rotation.x, rotation.y, rotation.z);
  };
}

// 同一批静态件共用带斜边的截面。端面和侧面分别展开 UV，避免拉丝纹理在窄边上被拉伸。
function beveledBody(cut) {
  const shape = new T.Shape();
  const a = 0.5 - cut;
  shape.moveTo(-a, -0.5);
  shape.lineTo(a, -0.5);
  shape.lineTo(0.5, -a);
  shape.lineTo(0.5, a);
  shape.lineTo(a, 0.5);
  shape.lineTo(-a, 0.5);
  shape.lineTo(-0.5, a);
  shape.lineTo(-0.5, -a);
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.96, bevelSize: 0.018, bevelThickness: 0.02, bevelSegments: 1,
  }).translate(0, 0, -0.48);
  const { position, normal, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    if (Math.abs(normal.getZ(i)) > 0.9) uv.setXY(i, x + 0.5, y + 0.5);
    else uv.setXY(i, z + 0.5, (Math.abs(normal.getX(i)) > 0.5 ? y : x) + 0.5);
  }
  return geo;
}

export function buildFirearmModels({
  trackGeo, box, cyl, cylHi, sphere, plane, materials, dual = false,
  batchHandAndArm = () => {}, makeFlashStar = () => {},
}) {
  const { gunSteel, gunAnodized, gunPolymer, boltChrome, gunAccent, gunGold, gunWood, gunWoodDark,
    gunOlive, holoGlass, holoRetRed, holoRetGreen, scopeLensMat, marking } = materials;
  const panel = trackGeo(beveledBody(0.12));
  const rounded = trackGeo(beveledBody(0.28));
  const halfPi = Math.PI / 2;

  function addRail(b, start, count, y, spacing = 0.022) {
    const length = spacing * count;
    b.add(panel, gunPolymer, 0, y - 0.006, start + (length - spacing) / 2, 0.031, 0.009, length);
    for (let i = 0; i < count; i++) {
      const z = start + i * spacing;
      b.add(panel, gunSteel, 0, y, z, 0.043, 0.009, spacing * 0.64);
      b.add(box, gunAnodized, 0, y + 0.0047, z, 0.030, 0.001, spacing * 0.56);
    }
  }

  function fastener(b, x, y, z, rear = false, size = 0.011) {
    const rx = rear ? halfPi : 0, rz = rear ? 0 : halfPi;
    b.add(cyl, gunSteel, x, y, z, size, 0.003, size, rx, 0, rz);
    b.add(cyl, gunPolymer, x, y, z, size * 0.54, 0.0036, size * 0.54, rx, 0, rz);
  }

  function addBadge(b, x, y, z, width, rear = false) {
    if (marking) b.add(plane, marking, x, y, z, width, width / 4, 1, 0, rear ? 0 : -halfPi);
  }

  function supportHand(parent, y, z) {
    const hand = new T.Group();
    const b = new StaticBatcher(trackGeo);
    batchHandAndArm(b, -1, 0, 0, 0, -0.18, -0.32);
    const { gloveMat = gunPolymer, knuckleMat = gunAnodized } = materials;
    // 虎口沿外侧上抬，软垫之间保留关节折线。
    b.add(sphere, gloveMat, -0.011, 0.028, -0.012, 0.051, 0.054, 0.081, 0.72);
    b.add(rounded, gloveMat, -0.006, 0.05, -0.054, 0.034, 0.029, 0.066, 0.24, -0.12);
    b.add(sphere, gloveMat, -0.002, 0.058, -0.084, 0.03, 0.027, 0.033);
    for (let i = 0; i < 3; i++) {
      b.add(panel, knuckleMat, -0.006, 0.063 + i * 0.003, -0.048 - i * 0.011, 0.018, 0.004, 0.006, 0.24);
    }
    b.add(rounded, gloveMat, -0.035, 0.004, 0.109, 0.065, 0.016, 0.046, 0.61, -0.55, 0.11);
    b.add(panel, knuckleMat, -0.034, 0.011, 0.114, 0.049, 0.009, 0.032, 0.61, -0.55, 0.11);
    b.flush(hand);
    hand.position.set(-0.045, y, z);
    parent.add(hand);
    return { hand, rest: hand.position.clone() };
  }

  function buildSmg(side) {
    const group = new T.Group();
    const b = new StaticBatcher(trackGeo);
    b.add(panel, gunAnodized, 0, 0.018, -0.045, 0.070, 0.066, 0.42);
    b.add(panel, gunPolymer, 0, -0.027, -0.035, 0.064, 0.042, 0.365);
    b.add(rounded, gunSteel, 0, 0.018, -0.29, 0.063, 0.062, 0.138);
    addRail(b, -0.29, 19, 0.057);
    b.add(cylHi, gunSteel, 0, 0.02, -0.39, 0.025, 0.1, 0.025, halfPi);
    b.add(cylHi, gunPolymer, 0, 0.02, -0.451, 0.042, 0.095, 0.042, halfPi);
    for (let i = 0; i < 4; i++) {
      b.add(cylHi, gunSteel, 0, 0.02, -0.42 - i * 0.014, 0.044, 0.006, 0.044, halfPi);
      b.add(panel, gunPolymer, -side * 0.031, 0.021, -0.327 + i * 0.024, 0.005, 0.021, 0.012, -0.35);
    }
    b.add(panel, gunSteel, 0, 0.011, 0.142, 0.074, 0.071, 0.035);
    b.add(panel, gunPolymer, 0, 0.01, 0.167, 0.062, 0.058, 0.016);
    for (const sign of [-1, 1]) fastener(b, sign * 0.018, 0.01, 0.175, true);
    b.add(panel, gunAccent, -side * 0.036, 0.017, 0.042, 0.005, 0.012, 0.15);
    for (let i = 0; i < 3; i++) {
      b.add(box, gunGold, -side * 0.039, 0.017, 0.082 + i * 0.01, 0.001, 0.012, 0.005, -0.38);
    }
    b.add(panel, gunPolymer, 0, 0.066, -0.024, 0.06, 0.016, 0.085);
    for (const sign of [-1, 1]) {
      b.add(panel, gunSteel, sign * 0.023, 0.09, -0.02, 0.007, 0.042, 0.028);
      b.add(panel, gunAnodized, sign * 0.02, 0.11, -0.02, 0.007, 0.016, 0.028, 0, 0, sign * 0.47);
    }
    b.add(panel, gunAnodized, 0, 0.115, -0.02, 0.039, 0.006, 0.028);
    b.add(panel, gunPolymer, 0, -0.092, 0.072, 0.048, 0.125, 0.062, -0.24);
    batchHandAndArm(b, side, side * 0.014, -0.088, 0.11, -0.18, 0);
    b.flush(group);
    if (holoGlass) addPart(group, plane, holoGlass, 0, 0.092, -0.02, 0.04, 0.038, 1);
    if (holoRetRed) addPart(group, plane, holoRetRed, 0, 0.092, -0.019, 0.023, 0.023, 1);
    const bolt = addPart(group, panel, boltChrome, -side * 0.034, 0.022, -0.1, 0.01, 0.018, 0.07);
    const mag = addPart(group, panel, gunAnodized, 0, -0.102, -0.11, 0.034, 0.155, 0.05, 0.12);
    const flash = makeFlashStar(group, 0, 0.02, -0.504, 0.32);
    return { group, bolt, mag, flash, boltBaseZ: -0.1, magBaseY: -0.102 };
  }

  // 深色压纹钢与胡桃木，保留宽阔的顶部留白。
  const akRoot = new T.Group();
  {
    const b = new StaticBatcher(trackGeo);
    b.add(panel, gunAnodized, 0, -0.006, 0, 0.064, 0.078, 0.42);
    b.add(rounded, gunSteel, 0, 0.026, 0.028, 0.059, 0.059, 0.36);
    for (const z of [-0.127, -0.09, 0.087, 0.126, 0.164]) {
      b.add(rounded, gunAnodized, 0, 0.026, z, 0.063, 0.063, 0.009);
    }
    b.add(panel, gunAnodized, 0, 0.026, 0.197, 0.062, 0.054, 0.034);
    b.add(rounded, gunSteel, 0, 0.027, 0.217, 0.026, 0.019, 0.014);
    for (const z of [-0.156, -0.054, 0.113, 0.156]) fastener(b, -0.033, 0.003, z);
    addBadge(b, -0.0334, -0.006, 0.034, 0.084);
    b.add(panel, gunWood, 0, -0.007, -0.32, 0.069, 0.059, 0.26);
    b.add(rounded, gunWoodDark, 0, 0.038, -0.32, 0.049, 0.038, 0.225);
    for (const z of [-0.438, -0.215]) {
      b.add(panel, gunAnodized, 0, 0.009, z, 0.072, 0.094, 0.023);
      fastener(b, -0.037, 0.003, z);
    }
    b.add(cylHi, gunSteel, 0, 0.006, -0.57, 0.024, 0.38, 0.024, halfPi);
    b.add(cylHi, gunAnodized, 0, 0.036, -0.49, 0.029, 0.112, 0.029, halfPi);
    b.add(panel, gunSteel, 0, 0.018, -0.55, 0.03, 0.065, 0.038, -0.46);
    b.add(cylHi, gunAnodized, 0, 0.006, -0.77, 0.034, 0.065, 0.034, halfPi);
    b.add(panel, gunAnodized, 0, 0.026, -0.68, 0.023, 0.069, 0.044);
    b.add(panel, gunSteel, 0, 0.055, -0.18, 0.038, 0.021, 0.076);
    for (const sign of [-1, 1]) {
      b.add(panel, gunAnodized, sign * 0.013, 0.066, -0.154, 0.019, 0.019, 0.012);
      b.add(panel, gunAnodized, sign * 0.013, 0.063, -0.68, 0.006, 0.034, 0.018, 0, 0, -sign * 0.26);
    }
    b.add(box, gunGold, 0, 0.065, -0.68, 0.004, 0.014, 0.005);
    b.add(rounded, gunWoodDark, 0, -0.028, 0.34, 0.055, 0.095, 0.28, -0.12);
    b.add(panel, gunWoodDark, 0, -0.1, 0.12, 0.044, 0.13, 0.056, -0.28);
    batchHandAndArm(b, 1, 0.015, -0.1, 0.15, -0.24, 0);
    b.flush(akRoot);
  }
  const akSupport = supportHand(akRoot, -0.03, -0.307);
  const akBolt = addPart(akRoot, panel, boltChrome, 0.032, 0.014, -0.04, 0.018, 0.022, 0.12);
  const akMag = new T.Group();
  akMag.position.set(0, -0.125, -0.09);
  addPart(akMag, panel, gunAnodized, 0, 0.02, 0, 0.039, 0.144, 0.07, 0.18);
  addPart(akMag, panel, gunAnodized, 0, -0.087, -0.032, 0.038, 0.11, 0.069, 0.42);
  akRoot.add(akMag);
  const akFlash = makeFlashStar(akRoot, 0, 0.006, -0.81, 0.46);

  // 石墨色分层外壳、细密顶轨和双层弧形镜框。
  const m4Root = new T.Group();
  let reticle;
  {
    const b = new StaticBatcher(trackGeo);
    b.add(panel, gunAnodized, 0, -0.011, 0.004, 0.073, 0.079, 0.41);
    b.add(rounded, gunSteel, 0, 0.021, 0.009, 0.075, 0.057, 0.409);
    b.add(panel, gunPolymer, 0, 0.015, 0.203, 0.083, 0.071, 0.042);
    b.add(panel, gunAnodized, 0, 0.048, 0.198, 0.066, 0.013, 0.04);
    for (const sign of [-1, 1]) fastener(b, sign * 0.024, 0.045, 0.218, true, 0.009);
    b.add(panel, gunAnodized, 0, 0.04, 0.186, 0.11, 0.014, 0.044);
    for (let i = 0; i < 4; i++) {
      b.add(box, gunSteel, -0.055, 0.04, 0.171 + i * 0.009, 0.003, 0.013, 0.004);
    }
    b.add(panel, gunPolymer, -0.036, 0.008, 0.018, 0.005, 0.019, 0.164);
    addBadge(b, -0.039, 0.008, 0.039, 0.067);
    for (const z of [-0.157, -0.081, 0.115, 0.147]) fastener(b, -0.037, -0.004, z);
    b.add(rounded, gunAnodized, 0, 0.006, -0.355, 0.079, 0.083, 0.342);
    for (const z of [-0.514, -0.213, -0.187]) {
      b.add(rounded, gunSteel, 0, 0.006, z, 0.086, 0.088, 0.019);
    }
    for (let i = 0; i < 6; i++) {
      const z = -0.48 + i * 0.047;
      b.add(rounded, gunPolymer, -0.039, 0.004, z, 0.005, 0.018, 0.036);
      b.add(rounded, gunPolymer, -0.029, 0.036, z, 0.004, 0.013, 0.034, 0, 0, -0.78);
    }
    addRail(b, -0.506, 30, 0.056);
    b.add(cylHi, gunSteel, 0, 0.008, -0.58, 0.026, 0.28, 0.026, halfPi);
    b.add(cylHi, gunPolymer, 0, 0.008, -0.727, 0.049, 0.154, 0.049, halfPi);
    for (const z of [-0.665, -0.683, -0.792]) {
      b.add(cylHi, gunSteel, 0, 0.008, z, 0.052, 0.009, 0.052, halfPi);
    }
    b.add(panel, gunAnodized, 0, 0.066, -0.008, 0.094, 0.026, 0.13);
    b.add(panel, gunSteel, 0, 0.069, -0.015, 0.099, 0.01, 0.102);
    b.add(panel, gunPolymer, 0, 0.077, -0.028, 0.087, 0.022, 0.092);
    b.add(panel, gunSteel, 0, 0.073, -0.09, 0.069, 0.031, 0.056);
    for (const z of [-0.047, 0.016]) fastener(b, -0.051, 0.07, z, false, 0.016);

    function hood(material, width, top, inside, innerTop, z, depth) {
      const outline = new T.Shape();
      outline.moveTo(-width, 0.077);
      outline.lineTo(-width, top - 0.022);
      outline.quadraticCurveTo(-width, top, -width + 0.021, top);
      outline.lineTo(width - 0.021, top);
      outline.quadraticCurveTo(width, top, width, top - 0.022);
      outline.lineTo(width, 0.077);
      outline.closePath();
      const opening = new T.Path();
      opening.moveTo(-inside, 0.087);
      opening.lineTo(inside, 0.087);
      opening.lineTo(inside, innerTop - 0.014);
      opening.quadraticCurveTo(inside, innerTop, inside - 0.014, innerTop);
      opening.lineTo(-inside + 0.014, innerTop);
      opening.quadraticCurveTo(-inside, innerTop, -inside, innerTop - 0.014);
      opening.closePath();
      outline.holes.push(opening);
      const geo = trackGeo(new T.ExtrudeGeometry(outline, {
        depth, bevelSize: 0.0012, bevelThickness: 0.0012, bevelSegments: 2, curveSegments: 6,
      }));
      b.add(geo, material, 0, 0, z, 1, 1, 1);
    }
    hood(gunAnodized, 0.051, 0.161, 0.045, 0.154, -0.057, 0.052);
    hood(gunPolymer, 0.044, 0.153, 0.038, 0.146, -0.046, 0.033);
    addBadge(b, -0.0525, 0.111, -0.03, 0.039);
    for (const sign of [-1, 1]) {
      fastener(b, sign * 0.041, 0.081, -0.004, true, 0.009);
      b.add(panel, gunPolymer, sign * 0.029, 0.068, 0.058, 0.022, 0.016, 0.005);
      b.add(box, gunSteel, sign * 0.029, 0.068, 0.061, 0.01, 0.002, 0.001);
    }
    b.add(box, gunSteel, 0.029, 0.068, 0.061, 0.002, 0.009, 0.001);
    b.add(box, gunGold, 0, 0.068, 0.058, 0.012, 0.003, 0.002);
    for (const sign of [-1, 1]) {
      b.add(box, gunSteel, sign * 0.0415, 0.087, -0.012, 0.003, 0.009, 0.002);
      b.add(box, gunSteel, sign * 0.040, 0.111, -0.012, 0.002, 0.006, 0.002);
    }
    b.add(panel, gunPolymer, 0, -0.069, -0.32, 0.039, 0.095, 0.051, 0.14);
    b.add(rounded, gunPolymer, 0, -0.015, 0.34, 0.06, 0.098, 0.26);
    b.add(panel, gunPolymer, 0, -0.1, 0.11, 0.044, 0.13, 0.056, -0.25);
    batchHandAndArm(b, 1, 0.015, -0.1, 0.14, -0.24, 0);
    b.flush(m4Root);
  }
  const m4Support = supportHand(m4Root, -0.036, -0.315);
  if (holoGlass) addPart(m4Root, plane, holoGlass, 0, 0.116, -0.028, 0.078, 0.06, 1);
  if (holoRetGreen) reticle = addPart(m4Root, plane, holoRetGreen, 0, 0.116, -0.026, 0.035, 0.035, 1);
  const m4Bolt = addPart(m4Root, panel, boltChrome, 0.036, 0.014, -0.02, 0.012, 0.022, 0.096);
  const m4Mag = addPart(m4Root, panel, gunPolymer, 0, -0.125, -0.08, 0.042, 0.18, 0.068, 0.1);
  const m4Flash = makeFlashStar(m4Root, 0, 0.008, -0.812, 0.38);

  const awmRoot = new T.Group();
  {
    const b = new StaticBatcher(trackGeo);
    b.add(panel, gunOlive, 0, -0.015, 0.01, 0.079, 0.086, 0.61);
    b.add(rounded, gunOlive, 0, -0.025, 0.38, 0.062, 0.102, 0.24);
    b.add(rounded, gunPolymer, 0, 0.009, 0.336, 0.071, 0.064, 0.182);
    b.add(rounded, gunSteel, 0, 0.03, -0.044, 0.062, 0.047, 0.47);
    for (const z of [-0.265, -0.167, -0.04, 0.056, 0.141, 0.219]) {
      fastener(b, -0.041, -0.007, z, false, 0.016);
    }
    addBadge(b, -0.0412, -0.007, -0.104, 0.085);
    b.add(cylHi, gunAnodized, 0, 0.03, -0.54, 0.037, 0.64, 0.037, halfPi);
    b.add(panel, gunSteel, 0, 0.03, -0.88, 0.052, 0.043, 0.092);
    for (let i = 0; i < 3; i++) b.add(box, gunPolymer, -0.026, 0.03, -0.905 + i * 0.026, 0.004, 0.022, 0.012);
    addRail(b, -0.163, 14, 0.061);
    for (const z of [-0.081, 0.051]) {
      b.add(panel, gunSteel, 0, 0.081, z, 0.055, 0.043, 0.035);
      b.add(cylHi, gunSteel, 0, 0.115, z, 0.068, 0.03, 0.068, halfPi);
      fastener(b, -0.029, 0.079, z, false, 0.016);
    }
    const taper = trackGeo(new T.CylinderGeometry(0.5, 0.31, 1, 28));
    b.add(cylHi, gunAnodized, 0, 0.115, -0.04, 0.052, 0.36, 0.052, halfPi);
    for (const sign of [-1, 1]) {
      b.add(taper, gunAnodized, 0, 0.115, sign * 0.122, 0.086, 0.072, 0.086, sign * halfPi);
      b.add(cylHi, gunPolymer, 0, 0.115, sign * 0.177, 0.088, 0.058, 0.088, halfPi);
      for (let i = 0; i < 3; i++) {
        b.add(cylHi, gunSteel, 0, 0.115, sign * (0.162 + i * 0.018), 0.091, 0.006, 0.091, halfPi);
      }
    }
    b.add(cylHi, gunGold, 0, 0.115, 0.149, 0.087, 0.004, 0.087, halfPi);
    b.add(cylHi, gunSteel, 0, 0.155, -0.012, 0.048, 0.047, 0.048);
    b.add(cylHi, gunPolymer, 0, 0.175, -0.012, 0.056, 0.021, 0.056);
    b.add(cylHi, gunAnodized, 0, 0.115, -0.012, 0.044, 0.112, 0.044, 0, 0, halfPi);
    for (let i = 0; i < 20; i++) {
      const a = i * Math.PI / 10;
      b.add(box, i % 5 ? gunSteel : gunGold, 0.028 * Math.sin(a), 0.175, 0.028 * Math.cos(a) - 0.012, 0.002, 0.014, 0.002, 0, a);
    }
    b.add(cylHi, scopeLensMat, 0, 0.115, 0.206, 0.073, 0.003, 0.073, halfPi);
    batchHandAndArm(b, 1, 0.015, -0.09, 0.16, -0.22, 0);
    b.flush(awmRoot);
  }
  const awmSupport = supportHand(awmRoot, -0.042, -0.231);
  const awmBolt = new T.Group();
  awmBolt.position.set(0.034, 0.034, 0.05);
  addPart(awmBolt, cyl, boltChrome, 0.022, -0.009, 0.01, 0.014, 0.057, 0.014, 0, 0, 1.15);
  addPart(awmBolt, sphere, gunAnodized, 0.048, -0.022, 0.01, 0.033, 0.033, 0.033);
  awmRoot.add(awmBolt);
  const awmMag = addPart(awmRoot, panel, gunAnodized, 0, -0.095, -0.06, 0.045, 0.11, 0.084);
  const awmFlash = makeFlashStar(awmRoot, 0, 0.03, -0.934, 0.54);

  // 两把副武器各自保留独立轮廓、配色与活动上盖。
  function buildSidearm(heavy) {
    const group = new T.Group();
    const b = new StaticBatcher(trackGeo);
    const length = heavy ? 0.317 : 0.244;
    const width = heavy ? 0.069 : 0.056;
    const z = 0.029 - length / 2;
    b.add(panel, gunPolymer, 0, -0.018, z, width * 0.91, 0.037, length * 0.88);
    b.add(rounded, gunAnodized, 0, -0.084, -0.018, 0.05, 0.136, 0.076, -0.26);
    b.add(panel, gunPolymer, 0, -0.055, -0.108, 0.017, 0.066, 0.018, -0.28);
    b.add(panel, gunPolymer, 0, -0.077, -0.075, 0.017, 0.013, 0.058);
    b.add(cylHi, gunSteel, 0, 0.024, z - 0.025, 0.034, length - 0.04, 0.034, halfPi);
    batchHandAndArm(b, 1, 0.017, -0.065, -0.005, -0.15, 0.04);
    batchHandAndArm(b, -1, -0.036, -0.071, 0.012, -0.22, -0.46);
    b.flush(group);

    const bolt = new T.Group();
    const finish = heavy ? materials.titanium ?? gunSteel : gunAnodized;
    b.add(heavy ? panel : rounded, finish, 0, 0.023, z, width, 0.056, length);
    b.add(panel, gunPolymer, 0, 0.003, z, width + 0.001, 0.01, length * 0.96);
    b.add(panel, gunPolymer, 0, 0.022, 0.031, width * 0.72, 0.039, 0.006);
    b.add(rounded, finish, 0, 0.027, 0.036, 0.019, 0.026, 0.009);
    for (let i = 0; i < 4; i++) {
      b.add(box, gunPolymer, 0, 0.019 + i * 0.005, 0.041, 0.013, 0.002, 0.002);
    }
    if (heavy) {
      for (const sign of [-1, 1]) {
        b.add(panel, gunGold, sign * 0.026, 0.022, 0.03, 0.003, 0.022, 0.002);
      }
    }
    b.add(panel, gunPolymer, 0, 0.05, -0.008, 0.05, 0.012, 0.034);
    for (const sign of [-1, 1]) {
      b.add(panel, gunPolymer, sign * 0.016, 0.058, -0.005, 0.017, 0.016, 0.024);
      b.add(cyl, gunGold, sign * 0.016, 0.061, 0.008, 0.005, 0.002, 0.005, halfPi);
    }
    b.add(panel, gunPolymer, 0, 0.057, 0.049 - length, 0.008, 0.016, 0.024);
    b.add(box, gunGold, 0, 0.062, 0.062 - length, 0.004, 0.006, 0.002);
    for (let i = 0; i < 7; i++) {
      b.add(box, gunPolymer, -width / 2, 0.024, 0.012 - i * 0.01, 0.003, 0.027, 0.005, -0.32);
    }
    if (heavy) {
      addRail(b, -0.236, 6, 0.053, 0.019);
      b.add(panel, gunAnodized, 0, 0.015, -0.257, width * 1.04, 0.062, 0.05);
    } else {
      b.add(rounded, gunSteel, 0, 0.044, -0.14, 0.029, 0.018, 0.128);
    }
    addBadge(b, -width / 2 - 0.0015, 0.022, -0.113, 0.076);
    b.flush(bolt);
    group.add(bolt);
    const mag = addPart(group, panel, gunPolymer, 0, -0.095, -0.013, 0.043, 0.137, 0.061, -0.26);
    const flash = makeFlashStar(group, 0, 0.024, 0.013 - length, heavy ? 0.33 : 0.24);
    return { group, bolt, mag, flash, boltBaseZ: 0, magBaseY: -0.095 };
  }

  return {
    smg: buildSmg(1),
    leftSmg: dual ? buildSmg(-1) : null,
    ak: { group: akRoot, bolt: akBolt, mag: akMag, flash: akFlash, support: akSupport, boltBaseZ: -0.04, magBaseY: -0.125 },
    m4: { group: m4Root, bolt: m4Bolt, mag: m4Mag, flash: m4Flash, support: m4Support, reticle, boltBaseZ: -0.02, magBaseY: -0.125 },
    awm: { group: awmRoot, bolt: awmBolt, mag: awmMag, flash: awmFlash, support: awmSupport, boltBaseZ: 0.05, magBaseY: -0.095 },
    sidearms: plane ? [buildSidearm(false), buildSidearm(true)] : [],
  };
}

// 3 种投掷物独立高精度 PBR 模型（高爆手雷 / 烟雾弹 / 闪光弹）
export function buildThrowableModels({ trackGeo, box, cyl, cylHi, sphere, materials }) {
  const { gunSteel, gunAnodized, gunPolymer, boltChrome, gunGold, gunOlive, smokeBody, smokeBand, flashBand } = materials;

  function addPullRing(b, mat, x, y, z, r = 0.013) {
    const t = 0.004;
    b.add(box, mat, x, y + r, z, r * 1.4, t, t);
    b.add(box, mat, x, y - r, z, r * 1.4, t, t);
    b.add(box, mat, x - r, y, z, t, r * 1.4, t);
    b.add(box, mat, x + r, y, z, t, r * 1.4, t);
  }

  function makeGroup(buildFn) {
    const root = new T.Group();
    root.position.set(0, 0.024, -0.088);
    root.rotation.set(0.16, 0.28, -0.12);
    const b = new StaticBatcher(trackGeo);
    buildFn(b);
    b.flush(root);
    return root;
  }

  // 1. M67 高爆手雷：橄榄绿卵形弹体 + 破片加强筋环 + 钢制引信头 + 弧形保险握片 + 黄铜拉环
  const grenade = makeGroup(b => {
    b.add(sphere, gunOlive, 0, -0.008, 0, 0.096, 0.108, 0.096);
    b.add(cylHi, gunAnodized, 0, -0.008, 0, 0.099, 0.012, 0.099);
    b.add(cylHi, gunOlive, 0, 0.018, 0, 0.088, 0.009, 0.088);
    b.add(cylHi, gunOlive, 0, -0.032, 0, 0.086, 0.009, 0.086);
    b.add(cylHi, gunSteel, 0, 0.048, 0, 0.036, 0.026, 0.036);
    b.add(box, gunSteel, 0, 0.068, 0.003, 0.03, 0.02, 0.036);
    b.add(box, gunAnodized, 0.018, 0.068, 0.003, 0.014, 0.012, 0.032);
    b.add(box, gunSteel, 0.044, 0.024, 0.003, 0.01, 0.082, 0.024, 0, 0, 0.34);
    b.add(box, gunSteel, 0.056, -0.016, 0.003, 0.01, 0.022, 0.022, 0, 0, 0.52);
    b.add(cyl, gunGold, -0.018, 0.068, 0.003, 0.006, 0.018, 0.006, 0, 0, Math.PI / 2);
    addPullRing(b, gunGold, -0.036, 0.064, 0.003);
  });

  // 2. M18 烟雾弹：修长圆柱罐体 + 青绿战术识别环 + 冲压顶底盖与排气孔 + 长保险握片
  const smoke = makeGroup(b => {
    b.add(cylHi, smokeBody, 0, 0, 0, 0.068, 0.148, 0.068);
    b.add(cylHi, smokeBand, 0, 0.028, 0, 0.0705, 0.026, 0.0705);
    b.add(cylHi, gunSteel, 0, 0.072, 0, 0.072, 0.012, 0.072);
    b.add(cylHi, gunSteel, 0, -0.072, 0, 0.072, 0.012, 0.072);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 + 0.4;
      b.add(cyl, gunPolymer, Math.cos(a) * 0.021, 0.078, Math.sin(a) * 0.021, 0.011, 0.006, 0.011);
    }
    b.add(cylHi, gunSteel, 0, 0.085, 0, 0.026, 0.018, 0.026);
    b.add(box, gunAnodized, 0, 0.097, 0.002, 0.024, 0.016, 0.03);
    b.add(box, gunSteel, 0.036, 0.045, 0.002, 0.009, 0.106, 0.022, 0, 0, 0.12);
    b.add(cyl, boltChrome, -0.015, 0.096, 0.002, 0.006, 0.016, 0.006, 0, 0, Math.PI / 2);
    addPullRing(b, boltChrome, -0.032, 0.092, 0.002);
  });

  // 3. M84 闪光弹：阳极黑防爆主体 + 冰蓝识别环 + 重型钢制端盖 + 四向泄爆加强筋 + 黄铜拉环
  const flash = makeGroup(b => {
    b.add(cylHi, gunAnodized, 0, 0, 0, 0.064, 0.124, 0.064);
    b.add(cylHi, flashBand, 0, 0.016, 0, 0.0665, 0.022, 0.0665);
    b.add(cylHi, gunSteel, 0, 0.058, 0, 0.075, 0.022, 0.075);
    b.add(cylHi, gunSteel, 0, -0.058, 0, 0.075, 0.022, 0.075);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      b.add(box, gunSteel, Math.cos(a) * 0.031, 0, Math.sin(a) * 0.031, 0.013, 0.094, 0.013, 0, -a, 0);
      const va = (i * Math.PI) / 2;
      b.add(box, boltChrome, Math.cos(va) * 0.032, -0.014, Math.sin(va) * 0.032, 0.012, 0.018, 0.005, 0, -va, 0);
    }
    b.add(cylHi, gunSteel, 0, 0.076, 0, 0.028, 0.018, 0.028);
    b.add(box, gunSteel, 0, 0.088, 0, 0.024, 0.016, 0.032);
    b.add(box, gunAnodized, 0.037, 0.038, 0, 0.009, 0.096, 0.02, 0, 0, 0.14);
    b.add(cyl, gunGold, -0.016, 0.087, 0, 0.006, 0.016, 0.006, 0, 0, Math.PI / 2);
    addPullRing(b, gunGold, -0.032, 0.083, 0);
  });

  return { grenade, smoke, flash };
}
