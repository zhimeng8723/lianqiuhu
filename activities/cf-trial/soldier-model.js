import * as T from '../monster-rise/assets/three.module.js';

export const soldierPalettes = [
  { uniform: 0x707653, seam: 0x545d40, helmet: 0x646e4c, trim: 0x444e38 },
  { uniform: 0x8c7358, seam: 0x6d5744, helmet: 0x79664f, trim: 0x584936 },
];

export const SOLDIER_BONES = {
  PELVIS: 0,
  SPINE: 1,
  CHEST: 2,
  HEAD: 3,
  SHOULDER_L: 4,
  ELBOW_L: 5,
  WRIST_L: 6,
  SHOULDER_R: 7,
  ELBOW_R: 8,
  WRIST_R: 9,
  HIP_L: 10,
  KNEE_L: 11,
  ANKLE_L: 12,
  HIP_R: 13,
  KNEE_R: 14,
  ANKLE_R: 15,
};

export const SOLDIER_METRICS = {
  PELVIS_Y: 0.905,
  SPINE_Y: 0.085,
  CHEST_Y: 0.185,
  HEAD_Y: 0.295,
  HEAD_Z: -0.008,
  SHOULDER_X: 0.205,
  SHOULDER_Y: 0.215,
  SHOULDER_Z: 0.008,
  UPPER_ARM_LEN: 0.285,
  FOREARM_LEN: 0.255,
  HIP_X: 0.102,
  THIGH_LEN: 0.420,
  SHIN_LEN: 0.390,
  ANKLE_Y: 0.095,
};

const WORLD_SPINE_Y = SOLDIER_METRICS.PELVIS_Y + SOLDIER_METRICS.SPINE_Y;
const WORLD_CHEST_Y = WORLD_SPINE_Y + SOLDIER_METRICS.CHEST_Y;
const WORLD_HEAD_Y = WORLD_CHEST_Y + SOLDIER_METRICS.HEAD_Y;
const WORLD_HEAD_Z = SOLDIER_METRICS.HEAD_Z;
const WORLD_SHOULDER_Y = WORLD_CHEST_Y + SOLDIER_METRICS.SHOULDER_Y;
const WORLD_SHOULDER_Z = SOLDIER_METRICS.SHOULDER_Z;
const WORLD_ELBOW_Y = WORLD_SHOULDER_Y - SOLDIER_METRICS.UPPER_ARM_LEN;
const WORLD_WRIST_Y = WORLD_ELBOW_Y - SOLDIER_METRICS.FOREARM_LEN;
const WORLD_KNEE_Y = SOLDIER_METRICS.PELVIS_Y - SOLDIER_METRICS.THIGH_LEN;
const WORLD_ANKLE_Y = SOLDIER_METRICS.ANKLE_Y;

const SKIN = 0xd6a485;
const SKIN_SHADE = 0xbe8b6d;
const BALACLAVA = 0x262b32;
const ARMOR = 0x262c34;
const PANEL = 0x363e49;
const HARDWARE = 0x525b68;
const STRAP = 0x1d2128;
const GLOVE = 0x242830;
const KNUCKLE = 0x3d4552;
const BOOT = 0x2a2d34;
const BOOT_SOLE = 0x181a1f;

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

// Smooth superellipse loft along Y. Each ring is [y, halfWidth, frontZ, backZ] or [y, halfWidth, frontZ, backZ, centerX].
// Soldiers face -Z. Indexed side quads ensure smooth organic shading; caps get crisp independent normals.
function makeLoft(rings, { segments = 14, power = 1.0, capBottom = true, capTop = true } = {}) {
  const outline = [];
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    const ox = Math.sign(c) * Math.pow(Math.abs(c), power);
    const oz = -Math.sign(s) * Math.pow(Math.abs(s), power);
    outline.push([ox, oz]);
  }

  const positions = [];
  const indices = [];
  const ringCount = rings.length;

  for (let r = 0; r < ringCount; r++) {
    const [y, hw, frontZ, backZ, cx = 0] = rings[r];
    const cz = (frontZ + backZ) * 0.5;
    const hz = (backZ - frontZ) * 0.5;
    for (let i = 0; i < segments; i++) {
      const [ox, oz] = outline[i];
      positions.push(cx + ox * hw, y, cz + oz * hz);
    }
  }

  for (let r = 1; r < ringCount; r++) {
    const row0 = (r - 1) * segments;
    const row1 = r * segments;
    for (let i = 0; i < segments; i++) {
      const next = (i + 1) % segments;
      indices.push(row0 + i, row0 + next, row1 + next);
      indices.push(row0 + i, row1 + next, row1 + i);
    }
  }

  if (capBottom) {
    const [y, hw, frontZ, backZ, cx = 0] = rings[0];
    if (hw > 1e-4 && backZ - frontZ > 1e-4) {
      const cz = (frontZ + backZ) * 0.5;
      const hz = (backZ - frontZ) * 0.5;
      const centerIdx = positions.length / 3;
      positions.push(cx, y, cz);
      const startIdx = positions.length / 3;
      for (let i = 0; i < segments; i++) {
        const [ox, oz] = outline[i];
        positions.push(cx + ox * hw, y, cz + oz * hz);
      }
      for (let i = 0; i < segments; i++) {
        const next = (i + 1) % segments;
        indices.push(centerIdx, startIdx + next, startIdx + i);
      }
    }
  }

  if (capTop) {
    const [y, hw, frontZ, backZ, cx = 0] = rings[ringCount - 1];
    if (hw > 1e-4 && backZ - frontZ > 1e-4) {
      const cz = (frontZ + backZ) * 0.5;
      const hz = (backZ - frontZ) * 0.5;
      const centerIdx = positions.length / 3;
      positions.push(cx, y, cz);
      const startIdx = positions.length / 3;
      for (let i = 0; i < segments; i++) {
        const [ox, oz] = outline[i];
        positions.push(cx + ox * hw, y, cz + oz * hz);
      }
      for (let i = 0; i < segments; i++) {
        const next = (i + 1) % segments;
        indices.push(centerIdx, startIdx + i, startIdx + next);
      }
    }
  }

  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Curved panoramic visor strip in head-local space facing -Z.
function makeCurvedVisor(radiusX, radiusZ, height, arcRad, thickness, centerY, centerZ, segs = 14) {
  const positions = [];
  const indices = [];
  const halfH = height * 0.5;
  const rows = [
    [-halfH, 0.88, -thickness * 0.3],
    [0, 1.0, 0],
    [halfH, 0.92, -thickness * 0.25],
  ];

  // Outer surface
  for (let r = 0; r < rows.length; r++) {
    const [dy, scale, dzOff] = rows[r];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs - 0.5;
      const ang = t * arcRad;
      const x = Math.sin(ang) * radiusX * scale;
      const z = centerZ - Math.cos(ang) * radiusZ * scale + dzOff;
      positions.push(x, centerY + dy, z);
    }
  }
  const stride = segs + 1;
  for (let r = 0; r < rows.length - 1; r++) {
    for (let i = 0; i < segs; i++) {
      const a = r * stride + i;
      const b = a + 1;
      const c = (r + 1) * stride + i;
      const d = c + 1;
      // Front faces point toward -Z (outward from head)
      indices.push(a, c, d, a, d, b);
    }
  }

  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function defaultWeightFn(boneA) {
  return () => [boneA, 0, 1, 0];
}

function blendYWeight(boneLow, boneHigh, y0, y1) {
  return (x, y) => {
    const w = smoothstep(y0, y1, y);
    if (w <= 1e-4) return [boneLow, 0, 1, 0];
    if (w >= 1 - 1e-4) return [boneHigh, 0, 1, 0];
    return [boneLow, boneHigh, 1 - w, w];
  };
}

function blendMultiYWeight(stops) {
  // stops: [[y, boneIdx], ...] sorted ascending by y
  return (x, y) => {
    if (y <= stops[0][0]) return [stops[0][1], 0, 1, 0];
    const last = stops[stops.length - 1];
    if (y >= last[0]) return [last[1], 0, 1, 0];
    for (let i = 1; i < stops.length; i++) {
      if (y <= stops[i][0]) {
        const [y0, b0] = stops[i - 1];
        const [y1, b1] = stops[i];
        if (b0 === b1) return [b0, 0, 1, 0];
        const w = smoothstep(y0, y1, y);
        return [b0, b1, 1 - w, w];
      }
    }
    return [last[1], 0, 1, 0];
  };
}

function fixedDualWeight(boneA, weightA, boneB, weightB) {
  return () => [boneA, boneB, weightA, weightB];
}

// Merges parts into a single indexed-free BufferGeometry with vertex colors, baked vertical AO shading,
// and optional skinIndex/skinWeight attributes.
function mergeParts(parts, { skinned = false, linearColors = false } = {}) {
  const transform = new T.Matrix4();
  const posVec = new T.Vector3();
  const quat = new T.Quaternion();
  const euler = new T.Euler();
  const scaleVec = new T.Vector3();
  const baseColor = new T.Color();
  const shadedColor = new T.Color();

  let totalVerts = 0;
  for (const part of parts) {
    totalVerts += part.geo.index ? part.geo.index.count : part.geo.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const skinIndices = skinned ? new Uint16Array(totalVerts * 4) : null;
  const skinWeights = skinned ? new Float32Array(totalVerts * 4) : null;

  let vertOffset = 0;
  for (const part of parts) {
    const {
      geo,
      color,
      x = 0, y = 0, z = 0,
      sx = 1, sy = 1, sz = 1,
      rx = 0, ry = 0, rz = 0,
      shade = [0.84, 1.06],
      weight = null,
    } = part;

    transform.compose(posVec.set(x, y, z), quat.setFromEuler(euler.set(rx, ry, rz)), scaleVec.set(sx, sy, sz));
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(transform);
    const pArr = g.attributes.position.array;
    const nArr = g.attributes.normal.array;
    const count = g.attributes.position.count;

    // Local Y bounds for subtle volumetric shading gradient
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 1; i < pArr.length; i += 3) {
      const py = pArr[i];
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const spanY = Math.max(1e-4, maxY - minY);
    const [sLow, sHigh] = shade;
    baseColor.setHex(color);
    if (linearColors) baseColor.convertSRGBToLinear();

    const wFn = typeof weight === 'function' ? weight : defaultWeightFn(weight ?? 0);

    for (let i = 0; i < count; i++) {
      const src3 = i * 3;
      const dst3 = (vertOffset + i) * 3;
      const vx = pArr[src3];
      const vy = pArr[src3 + 1];
      const vz = pArr[src3 + 2];
      const nx = nArr[src3];
      const ny = nArr[src3 + 1];
      const nz = nArr[src3 + 2];

      positions[dst3] = vx;
      positions[dst3 + 1] = vy;
      positions[dst3 + 2] = vz;
      normals[dst3] = nx;
      normals[dst3 + 1] = ny;
      normals[dst3 + 2] = nz;

      const tY = (vy - minY) / spanY;
      const ao = (sLow + (sHigh - sLow) * tY) * (0.93 + ny * 0.07);
      shadedColor.copy(baseColor).multiplyScalar(ao);
      colors[dst3] = shadedColor.r;
      colors[dst3 + 1] = shadedColor.g;
      colors[dst3 + 2] = shadedColor.b;

      if (skinned) {
        const dst4 = (vertOffset + i) * 4;
        const [b0, b1, w0, w1] = wFn(vx, vy, vz);
        skinIndices[dst4] = b0;
        skinIndices[dst4 + 1] = b1;
        skinIndices[dst4 + 2] = 0;
        skinIndices[dst4 + 3] = 0;
        skinWeights[dst4] = w0;
        skinWeights[dst4 + 1] = w1;
        skinWeights[dst4 + 2] = 0;
        skinWeights[dst4 + 3] = 0;
      }
    }

    vertOffset += count;
    g.dispose();
  }

  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.BufferAttribute(positions, 3));
  out.setAttribute('normal', new T.BufferAttribute(normals, 3));
  out.setAttribute('color', new T.BufferAttribute(colors, 3));
  if (skinned) {
    out.setAttribute('skinIndex', new T.Uint16BufferAttribute(skinIndices, 4));
    out.setAttribute('skinWeight', new T.Float32BufferAttribute(skinWeights, 4));
  }
  out.computeBoundingSphere();
  return out;
}

function createSharedPrimitives() {
  const geos = [];
  const track = g => { geos.push(g); return g; };
  const bevelBox = track(makeLoft([
    [-0.5, 0.42, -0.42, 0.42],
    [-0.36, 0.5, -0.5, 0.5],
    [0.36, 0.5, -0.5, 0.5],
    [0.5, 0.42, -0.42, 0.42],
  ], { segments: 8, power: 0.55 }));
  const roundPad = track(makeLoft([
    [-0.5, 0.34, -0.34, 0.34],
    [-0.22, 0.5, -0.5, 0.5],
    [0.22, 0.5, -0.5, 0.5],
    [0.5, 0.34, -0.34, 0.34],
  ], { segments: 8, power: 0.85 }));
  const cyl = track(new T.CylinderGeometry(0.5, 0.5, 1, 8));
  const box = track(new T.BoxGeometry(1, 1, 1));
  const sphere = track(new T.SphereGeometry(0.5, 8, 6));
  return {
    bevelBox,
    roundPad,
    cyl,
    box,
    sphere,
    loft: (rings, opts) => track(makeLoft(rings, opts)),
    dispose: () => { for (const g of geos) g.dispose(); },
  };
}

// Builds the full 16-bone smoothly skinned tactical operator rig + head-mounted reflective visor + skinned IFF badges.
export function buildSoldierRigGeometries({ uniform, seam, helmet, trim }) {
  const B = SOLDIER_BONES;
  const prim = createSharedPrimitives();
  const { bevelBox, roundPad, cyl, box, sphere, loft } = prim;
  const parts = [];
  const badges = [];
  const add = (geo, color, weight, opts = {}) => parts.push({ geo, color, weight, ...opts });

  // 1. Continuous anatomical torso + pelvis + waist + collar (smoothly weighted PELVIS -> SPINE -> CHEST -> HEAD)
  const torsoWeight = blendMultiYWeight([
    [0.89, B.PELVIS],
    [0.99, B.SPINE],
    [1.14, B.CHEST],
    [1.45, B.CHEST],
    [1.51, B.HEAD],
  ]);
  const torsoCore = loft([
    [0.77, 0.098, -0.080, 0.090],
    [0.83, 0.178, -0.108, 0.126],
    [0.91, 0.184, -0.114, 0.124],
    [0.99, 0.166, -0.106, 0.108],
    [1.10, 0.186, -0.114, 0.116],
    [1.23, 0.212, -0.128, 0.122],
    [1.35, 0.222, -0.118, 0.118],
    [1.425, 0.184, -0.096, 0.096],
    [1.468, 0.096, -0.072, 0.076],
  ], { segments: 16, power: 0.84 });
  add(torsoCore, uniform, torsoWeight, { shade: [0.80, 1.06] });

  // Tactical duty belt + Cobra buckle + hip drop pouches (PELVIS — matches torso power for seamless wrap)
  const belt = loft([
    [0.896, 0.200, -0.130, 0.142],
    [0.958, 0.198, -0.128, 0.140],
  ], { segments: 16, power: 0.84 });
  add(belt, STRAP, B.PELVIS, { shade: [0.85, 1.04] });
  add(bevelBox, HARDWARE, B.PELVIS, { x: 0, y: 0.927, z: -0.136, sx: 0.074, sy: 0.044, sz: 0.022 });
  add(bevelBox, PANEL, B.PELVIS, { x: -0.198, y: 0.892, z: 0.045, sx: 0.068, sy: 0.125, sz: 0.115, rz: 0.1 });
  add(bevelBox, ARMOR, B.PELVIS, { x: 0.198, y: 0.892, z: 0.032, sx: 0.064, sy: 0.12, sz: 0.105, rz: -0.1 });

  // Layered ballistic plate carrier (CHEST — crisp non-stretching armor with clean torso clearance!)
  const carrier = loft([
    [1.01, 0.194, -0.154, 0.146],
    [1.08, 0.212, -0.168, 0.156],
    [1.24, 0.218, -0.172, 0.158],
    [1.34, 0.194, -0.150, 0.140],
    [1.40, 0.152, -0.120, 0.118],
  ], { segments: 14, power: 0.65 });
  add(carrier, ARMOR, B.CHEST, { shade: [0.82, 1.08] });

  // Front SAPI contour plate + admin pouch + triple rifle magazine pouches
  add(bevelBox, PANEL, B.CHEST, { x: 0, y: 1.275, z: -0.164, sx: 0.215, sy: 0.105, sz: 0.036, rx: -0.1 });
  add(box, HARDWARE, B.CHEST, { x: 0, y: 1.298, z: -0.182, sx: 0.132, sy: 0.022, sz: 0.01 });
  for (const x of [-0.095, 0, 0.095]) {
    add(bevelBox, PANEL, B.CHEST, { x, y: 1.095, z: -0.178, sx: 0.084, sy: 0.142, sz: 0.056 });
    add(bevelBox, HARDWARE, B.CHEST, { x, y: 1.132, z: -0.205, sx: 0.072, sy: 0.044, sz: 0.016 });
    add(box, STRAP, B.CHEST, { x, y: 1.092, z: -0.208, sx: 0.018, sy: 0.052, sz: 0.012 });
  }
  // Cummerbund side panels & padded shoulder harness straps
  for (const side of [-1, 1]) {
    add(bevelBox, STRAP, B.CHEST, { x: side * 0.142, y: 1.388, z: -0.005, sx: 0.072, sy: 0.115, sz: 0.235, rz: side * 0.24 });
    add(bevelBox, PANEL, B.CHEST, { x: side * 0.202, y: 1.095, z: 0.015, sx: 0.052, sy: 0.128, sz: 0.145 });
  }
  // PTT comms clip on left chest strap
  add(bevelBox, HARDWARE, B.CHEST, { x: -0.138, y: 1.33, z: -0.132, sx: 0.034, sy: 0.052, sz: 0.026 });

  // Tactical assault pack + hydration roll + whip comms antenna on back (CHEST)
  add(bevelBox, STRAP, B.CHEST, { x: 0, y: 1.215, z: 0.158, sx: 0.295, sy: 0.36, sz: 0.082 });
  add(bevelBox, PANEL, B.CHEST, { x: 0, y: 1.265, z: 0.214, sx: 0.272, sy: 0.235, sz: 0.118 });
  add(roundPad, ARMOR, B.CHEST, { x: 0, y: 1.095, z: 0.204, sx: 0.255, sy: 0.105, sz: 0.105 });
  add(bevelBox, HARDWARE, B.CHEST, { x: 0, y: 1.318, z: 0.268, sx: 0.135, sy: 0.042, sz: 0.02 });
  add(bevelBox, HARDWARE, B.CHEST, { x: 0, y: 1.395, z: 0.198, sx: 0.095, sy: 0.024, sz: 0.032 });
  for (const side of [-1, 1]) {
    add(box, STRAP, B.CHEST, { x: side * 0.082, y: 1.22, z: 0.272, sx: 0.026, sy: 0.22, sz: 0.014 });
    add(bevelBox, HARDWARE, B.CHEST, { x: side * 0.082, y: 1.14, z: 0.28, sx: 0.034, sy: 0.028, sz: 0.014 });
  }
  // Slim comms whip antenna behind left shoulder
  add(cyl, STRAP, B.CHEST, { x: -0.118, y: 1.505, z: 0.215, sx: 0.008, sy: 0.32, sz: 0.008, rx: 0.14, rz: 0.08 });

  // 2. Neck gaiter, sculpted human head, comms headset, and high-cut FAST helmet (HEAD)
  const collarWeight = blendYWeight(B.CHEST, B.HEAD, 1.44, 1.50);
  const collar = loft([
    [1.435, 0.118, -0.095, 0.095],
    [1.475, 0.096, -0.082, 0.082],
    [1.515, 0.078, -0.072, 0.072],
  ], { segments: 14, power: 0.92 });
  add(collar, BALACLAVA, collarWeight, { shade: [0.85, 1.04] });

  const neck = loft([
    [1.495, 0.062, -0.062, 0.056],
    [1.545, 0.058, -0.060, 0.054],
  ], { segments: 14, power: 0.98 });
  add(neck, SKIN_SHADE, B.HEAD, { shade: [0.86, 1.02] });

  // Sculpted cranium, defined jawline, cheekbones & nose bridge
  const headMesh = loft([
    [1.518, 0.044, -0.094, 0.008],
    [1.545, 0.074, -0.106, 0.058],
    [1.588, 0.092, -0.110, 0.082],
    [1.635, 0.096, -0.108, 0.092],
    [1.685, 0.092, -0.098, 0.096],
    [1.725, 0.068, -0.074, 0.074],
  ], { segments: 16, power: 0.96 });
  add(headMesh, SKIN, B.HEAD, { shade: [0.88, 1.06] });

  // Subtle nose bridge & brow ridge for organic human profile (tucked cleanly below ballistic goggles)
  add(roundPad, SKIN, B.HEAD, { x: 0, y: 1.584, z: -0.108, sx: 0.024, sy: 0.034, sz: 0.020, rx: -0.20 });
  add(roundPad, SKIN_SHADE, B.HEAD, { x: 0, y: 1.552, z: -0.104, sx: 0.046, sy: 0.015, sz: 0.015 });

  // High-cut FAST tactical helmet dome (smooth 16-segment loft with lower tactical brow cut)
  const helmetDome = loft([
    [1.608, 0.116, -0.088, 0.118],
    [1.640, 0.130, -0.124, 0.132],
    [1.688, 0.126, -0.126, 0.130],
    [1.738, 0.106, -0.106, 0.108],
    [1.772, 0.068, -0.070, 0.070],
    [1.788, 0.022, -0.022, 0.022],
  ], { segments: 16, power: 0.94, capTop: true });
  add(helmetDome, helmet, B.HEAD, { shade: [0.84, 1.08] });

  // Helmet trim band, front NVG shroud mount, rear counterweight, side ARC rails & comms headset
  add(bevelBox, HARDWARE, B.HEAD, { x: 0, y: 1.674, z: -0.126, sx: 0.048, sy: 0.050, sz: 0.024, rx: -0.22 });
  add(bevelBox, ARMOR, B.HEAD, { x: 0, y: 1.648, z: 0.128, sx: 0.094, sy: 0.048, sz: 0.034, rx: 0.18 });
  add(bevelBox, trim, B.HEAD, { x: 0, y: 1.656, z: 0.006, sx: 0.256, sy: 0.022, sz: 0.252 });
  // Slim recessed tactical goggle frame & chinstrap (glossy curved lens sits cleanly in front!)
  add(bevelBox, STRAP, B.HEAD, { x: 0, y: 1.616, z: -0.094, sx: 0.178, sy: 0.040, sz: 0.040 });
  add(bevelBox, STRAP, B.HEAD, { x: 0, y: 1.522, z: -0.052, sx: 0.116, sy: 0.020, sz: 0.092 });

  for (const side of [-1, 1]) {
    // Side ARC accessory rail
    add(bevelBox, trim, B.HEAD, { x: side * 0.118, y: 1.642, z: -0.005, sx: 0.022, sy: 0.032, sz: 0.132, rz: -side * 0.12 });
    // Comms tactical earcup seated inside high-cut arch
    add(roundPad, ARMOR, B.HEAD, { x: side * 0.106, y: 1.590, z: 0.012, sx: 0.040, sy: 0.084, sz: 0.068, rx: -0.12 });
    add(roundPad, HARDWARE, B.HEAD, { x: side * 0.122, y: 1.590, z: 0.012, sx: 0.016, sy: 0.054, sz: 0.046, rx: -0.12 });
    // Chinstrap sides
    add(box, STRAP, B.HEAD, { x: side * 0.075, y: 1.556, z: -0.048, sx: 0.013, sy: 0.074, sz: 0.020, rx: 0.28, rz: -side * 0.34 });
  }
  // Curved boom mic on left cheek
  add(cyl, STRAP, B.HEAD, { x: -0.076, y: 1.564, z: -0.056, sx: 0.008, sy: 0.092, sz: 0.008, rx: 1.38, ry: 0.45 });
  add(sphere, ARMOR, B.HEAD, { x: -0.044, y: 1.558, z: -0.100, sx: 0.016, sy: 0.012, sz: 0.018 });

  // Sleek curved panoramic ballistic goggles/visor in HEAD bone local space (sits proud of recessed frame!)
  const visorGeo = makeCurvedVisor(0.104, 0.106, 0.036, 1.38, 0.008, 1.616 - WORLD_HEAD_Y, -0.014 - WORLD_HEAD_Z, 16);

  // 3. Articulated Arms — continuous smooth sleeves, forearms & sculpted tactical gloved hands
  for (const side of [-1, 1]) {
    const sx = side * SOLDIER_METRICS.SHOULDER_X;
    const sz = WORLD_SHOULDER_Z;
    const shBone = side === -1 ? B.SHOULDER_L : B.SHOULDER_R;
    const elBone = side === -1 ? B.ELBOW_L : B.ELBOW_R;
    const wrBone = side === -1 ? B.WRIST_L : B.WRIST_R;

    const armSleeveWeight = blendMultiYWeight([
      [WORLD_ELBOW_Y - 0.035, elBone],
      [WORLD_ELBOW_Y + 0.035, shBone],
      [WORLD_SHOULDER_Y + 0.055, shBone],
    ]);

    // Deltoid shoulder dome + rolled tactical sleeve
    const upperSleeve = loft([
      [WORLD_ELBOW_Y + 0.042, 0.058, sz - 0.058, sz + 0.058, sx],
      [WORLD_ELBOW_Y + 0.072, 0.068, sz - 0.066, sz + 0.066, sx],
      [WORLD_ELBOW_Y + 0.145, 0.072, sz - 0.072, sz + 0.072, sx],
      [WORLD_SHOULDER_Y - 0.02, 0.082, sz - 0.082, sz + 0.082, sx - side * 0.008],
      [WORLD_SHOULDER_Y + 0.025, 0.078, sz - 0.078, sz + 0.078, sx - side * 0.02],
      [WORLD_SHOULDER_Y + 0.058, 0.045, sz - 0.045, sz + 0.045, sx - side * 0.035],
    ], { segments: 14, power: 0.96 });
    add(upperSleeve, uniform, shBone, { shade: [0.88, 1.06] });

    // Rolled sleeve cuff band & Velcro shoulder patch
    const cuff = loft([
      [WORLD_ELBOW_Y + 0.036, 0.066, sz - 0.066, sz + 0.066, sx],
      [WORLD_ELBOW_Y + 0.068, 0.071, sz - 0.070, sz + 0.070, sx],
    ], { segments: 14, power: 0.92 });
    add(cuff, seam, shBone);
    add(bevelBox, seam, shBone, { x: sx + side * 0.072, y: WORLD_SHOULDER_Y - 0.06, z: sz, sx: 0.016, sy: 0.082, sz: 0.068 });

    // Forearm skin smoothly bridging across elbow joint down to tactical glove cuff
    const forearmMesh = loft([
      [WORLD_WRIST_Y + 0.026, 0.039, sz - 0.038, sz + 0.038, sx],
      [WORLD_WRIST_Y + 0.085, 0.045, sz - 0.044, sz + 0.044, sx],
      [WORLD_ELBOW_Y - 0.065, 0.056, sz - 0.055, sz + 0.055, sx],
      [WORLD_ELBOW_Y - 0.02, 0.055, sz - 0.054, sz + 0.054, sx],
      [WORLD_ELBOW_Y + 0.015, 0.054, sz - 0.054, sz + 0.054, sx],
      [WORLD_ELBOW_Y + 0.045, 0.052, sz - 0.052, sz + 0.052, sx],
    ], { segments: 14, power: 0.96 });
    add(forearmMesh, SKIN, armSleeveWeight, { shade: [0.89, 1.05] });

    // Contoured tactical elbow guard
    const elbowPadWeight = fixedDualWeight(shBone, 0.25, elBone, 0.75);
    add(roundPad, ARMOR, elbowPadWeight, { x: sx + side * 0.01, y: WORLD_ELBOW_Y, z: sz + 0.046, sx: 0.078, sy: 0.088, sz: 0.048 });
    add(roundPad, HARDWARE, elbowPadWeight, { x: sx + side * 0.012, y: WORLD_ELBOW_Y, z: sz + 0.062, sx: 0.054, sy: 0.062, sz: 0.024 });

    // Left-wrist tactical watch
    if (side === -1) {
      add(cyl, STRAP, elBone, { x: sx, y: WORLD_WRIST_Y + 0.046, z: sz, sx: 0.086, sy: 0.022, sz: 0.086 });
      add(bevelBox, HARDWARE, elBone, { x: sx - 0.038, y: WORLD_WRIST_Y + 0.046, z: sz - 0.01, sx: 0.018, sy: 0.032, sz: 0.034 });
    }

    // Sculpted tactical gloved hand (WRIST bone, centered around WORLD_WRIST_Y)
    add(cyl, STRAP, wrBone, { x: sx, y: WORLD_WRIST_Y + 0.018, z: sz, sx: 0.082, sy: 0.032, sz: 0.082 });
    const palm = loft([
      [WORLD_WRIST_Y - 0.068, 0.038, sz - 0.034, sz + 0.032, sx],
      [WORLD_WRIST_Y - 0.035, 0.044, sz - 0.042, sz + 0.036, sx],
      [WORLD_WRIST_Y + 0.008, 0.038, sz - 0.036, sz + 0.035, sx],
    ], { segments: 12, power: 0.76 });
    add(palm, GLOVE, wrBone, { shade: [0.88, 1.06] });
    // Carbon knuckle armor ridge & curled gripping fingers + thumb
    add(roundPad, KNUCKLE, wrBone, { x: sx + side * 0.012, y: WORLD_WRIST_Y - 0.048, z: sz - 0.036, sx: 0.062, sy: 0.026, sz: 0.026 });
    add(roundPad, GLOVE, wrBone, { x: sx - side * 0.006, y: WORLD_WRIST_Y - 0.072, z: sz - 0.012, sx: 0.068, sy: 0.042, sz: 0.052, rx: 0.35 });
    add(roundPad, GLOVE, wrBone, { x: sx - side * 0.036, y: WORLD_WRIST_Y - 0.036, z: sz - 0.028, sx: 0.028, sy: 0.048, sz: 0.034, rz: side * 0.45 });
  }

  // 4. Articulated Legs — continuous smooth trousers through knee + asymmetric thigh gear + tactical combat boots
  for (const side of [-1, 1]) {
    const lx = side * SOLDIER_METRICS.HIP_X;
    const hipBone = side === -1 ? B.HIP_L : B.HIP_R;
    const kneeBone = side === -1 ? B.KNEE_L : B.KNEE_R;
    const ankleBone = side === -1 ? B.ANKLE_L : B.ANKLE_R;

    const legWeight = blendMultiYWeight([
      [WORLD_ANKLE_Y + 0.04, ankleBone],
      [WORLD_ANKLE_Y + 0.09, kneeBone],
      [WORLD_KNEE_Y - 0.045, kneeBone],
      [WORLD_KNEE_Y + 0.045, hipBone],
      [SOLDIER_METRICS.PELVIS_Y + 0.03, hipBone],
    ]);

    const trouser = loft([
      [WORLD_ANKLE_Y + 0.055, 0.068, -0.068, 0.070, lx],
      [0.215, 0.076, -0.074, 0.082, lx],
      [0.335, 0.088, -0.082, 0.098, lx], // Gastrocnemius calf contour
      [WORLD_KNEE_Y - 0.045, 0.080, -0.082, 0.080, lx],
      [WORLD_KNEE_Y, 0.084, -0.086, 0.082, lx],
      [WORLD_KNEE_Y + 0.045, 0.090, -0.092, 0.086, lx],
      [0.675, 0.104, -0.106, 0.102, lx], // Athletic BDU thigh contour
      [0.825, 0.110, -0.108, 0.112, lx],
      [0.888, 0.092, -0.092, 0.098, lx - side * 0.014],
    ], { segments: 14, power: 0.92 });
    add(trouser, uniform, legWeight, { shade: [0.80, 1.06] });

    // Asymmetric thigh detail: left cargo pocket vs right drop-leg tactical holster (14-seg smooth straps, zero Z-fighting!)
    if (side === -1) {
      add(bevelBox, seam, hipBone, { x: lx - 0.096, y: 0.69, z: -0.008, sx: 0.044, sy: 0.15, sz: 0.132 });
      add(bevelBox, uniform, hipBone, { x: lx - 0.114, y: 0.748, z: -0.008, sx: 0.018, sy: 0.036, sz: 0.124 });
    } else {
      const thighStrapTop = loft([
        [0.716, 0.114, -0.116, 0.114, lx],
        [0.740, 0.115, -0.117, 0.115, lx],
      ], { segments: 14, power: 0.92 });
      const thighStrapBot = loft([
        [0.622, 0.108, -0.110, 0.106, lx],
        [0.646, 0.110, -0.112, 0.108, lx],
      ], { segments: 14, power: 0.92 });
      add(thighStrapTop, STRAP, hipBone);
      add(thighStrapBot, STRAP, hipBone);
      add(bevelBox, ARMOR, hipBone, { x: lx + 0.098, y: 0.68, z: -0.012, sx: 0.056, sy: 0.152, sz: 0.096 });
      add(bevelBox, HARDWARE, hipBone, { x: lx + 0.122, y: 0.70, z: -0.02, sx: 0.018, sy: 0.058, sz: 0.048 });
    }

    // Ergonomic molded tactical kneepad (14-seg smooth straps wrapping cleanly around knee!)
    const kneePadWeight = fixedDualWeight(hipBone, 0.22, kneeBone, 0.78);
    const kneeStrapTop = loft([
      [WORLD_KNEE_Y + 0.032, 0.096, -0.098, 0.093, lx],
      [WORLD_KNEE_Y + 0.054, 0.098, -0.100, 0.095, lx],
    ], { segments: 14, power: 0.92 });
    const kneeStrapBot = loft([
      [WORLD_KNEE_Y - 0.054, 0.089, -0.090, 0.092, lx],
      [WORLD_KNEE_Y - 0.032, 0.088, -0.090, 0.090, lx],
    ], { segments: 14, power: 0.92 });
    add(kneeStrapTop, STRAP, kneePadWeight);
    add(kneeStrapBot, STRAP, kneePadWeight);
    add(roundPad, ARMOR, kneePadWeight, { x: lx, y: WORLD_KNEE_Y, z: -0.092, sx: 0.134, sy: 0.136, sz: 0.052 });
    add(roundPad, HARDWARE, kneePadWeight, { x: lx, y: WORLD_KNEE_Y + 0.004, z: -0.114, sx: 0.092, sy: 0.094, sz: 0.028 });

    // Combat boot: upper shaft blends ankle->shin; sole & toe box rigid on ANKLE (exact bottom at y = 0.000!)
    const bootShaftWeight = blendYWeight(ankleBone, kneeBone, WORLD_ANKLE_Y + 0.015, WORLD_ANKLE_Y + 0.09);
    const bootShaft = loft([
      [WORLD_ANKLE_Y - 0.01, 0.064, -0.086, 0.074, lx],
      [WORLD_ANKLE_Y + 0.055, 0.068, -0.072, 0.072, lx],
      [WORLD_ANKLE_Y + 0.095, 0.070, -0.068, 0.072, lx],
    ], { segments: 14, power: 0.88 });
    add(bootShaft, BOOT, bootShaftWeight, { shade: [0.88, 1.04] });

    // Lower boot vamp + rounded toe box + lugged rubber sole (ground contact at y = 0.000)
    const bootFoot = loft([
      [0.022, 0.066, -0.180, 0.086, lx],
      [0.056, 0.068, -0.174, 0.084, lx],
      [0.082, 0.064, -0.125, 0.078, lx],
      [WORLD_ANKLE_Y + 0.008, 0.064, -0.086, 0.074, lx],
    ], { segments: 14, power: 0.82 });
    add(bootFoot, BOOT, ankleBone, { shade: [0.88, 1.05] });

    const bootSole = loft([
      [0.000, 0.070, -0.184, 0.090, lx],
      [0.026, 0.071, -0.182, 0.089, lx],
    ], { segments: 14, power: 0.72 });
    add(bootSole, BOOT_SOLE, ankleBone, { shade: [0.85, 1.0] });

    // Reinforced toe cap & boot lace tongue
    add(roundPad, PANEL, ankleBone, { x: lx, y: 0.044, z: -0.156, sx: 0.118, sy: 0.044, sz: 0.064 });
    add(bevelBox, PANEL, ankleBone, { x: lx, y: 0.118, z: -0.074, sx: 0.062, sy: 0.095, sz: 0.024, rx: 0.24 });
    for (const ly of [0.092, 0.116, 0.14]) {
      add(box, STRAP, ankleBone, { x: lx, y: ly, z: -0.086 + (ly - 0.116) * 0.24, sx: 0.054, sy: 0.009, sz: 0.01, rx: 0.24 });
    }
  }

  // 5. Team IFF glowing patches (1 draw call SkinnedMesh bound to same skeleton!)
  badges.push(
    { geo: box, color: 0xffffff, weight: B.CHEST, x: -0.048, y: 1.298, z: -0.190, sx: 0.064, sy: 0.014, sz: 0.006 },
    { geo: box, color: 0xffffff, weight: B.CHEST, x: 0, y: 1.320, z: 0.281, sx: 0.084, sy: 0.015, sz: 0.006 },
  );
  for (const side of [-1, 1]) {
    badges.push({
      geo: box,
      color: 0xffffff,
      weight: side === -1 ? B.SHOULDER_L : B.SHOULDER_R,
      x: side * (SOLDIER_METRICS.SHOULDER_X + 0.082),
      y: WORLD_SHOULDER_Y - 0.052,
      z: WORLD_SHOULDER_Z,
      sx: 0.008,
      sy: 0.018,
      sz: 0.048,
    });
  }

  const bodyGeo = mergeParts(parts, { skinned: true, linearColors: true });
  const badgeGeo = mergeParts(badges, { skinned: true, linearColors: true });
  prim.dispose();

  return { bodyGeo, visorGeo, badgeGeo };
}

// Compact, high-contrast 3rd-person weapons facing -Z with origin at right-hand pistol grip (0, 0, 0).
export function buildThirdPersonWeaponModels() {
  const prim = createSharedPrimitives();
  const { bevelBox, cyl, box, sphere } = prim;

  const STEEL = 0x5c6673;
  const DARK = 0x262c34;
  const POLY = 0x1b1f26;
  const WOOD = 0x9c6132;
  const WOOD_DARK = 0x6f401d;
  const OLIVE = 0x526546;
  const SILVER = 0xbec8d4;
  const GOLD = 0xc99c42;
  const SMOKE_COL = 0x456e62;
  const SMOKE_BAND = 0x76d6b4;
  const FLASH_BAND = 0xdbe6ff;

  const build = list => mergeParts(list.map(([geo, color, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0]) => ({
    geo, color, x, y, z, sx, sy, sz, rx, ry, rz, shade: [0.84, 1.08],
  })), { skinned: false, linearColors: true });

  // 0: Dual SMG (compact tactical SMG, one per hand)
  const smgGeo = build([
    [bevelBox, STEEL, 0, 0.055, -0.10, 0.048, 0.052, 0.30],
    [box, DARK, 0, 0.084, -0.11, 0.036, 0.014, 0.25],
    [box, POLY, 0, 0.022, -0.08, 0.044, 0.034, 0.24],
    [box, POLY, 0, -0.022, 0.01, 0.034, 0.095, 0.046, -0.22],
    [box, DARK, 0, -0.052, -0.145, 0.026, 0.135, 0.038, 0.14],
    [box, GOLD, 0, 0.062, -0.16, 0.050, 0.008, 0.032],
    [cyl, DARK, 0, 0.055, -0.29, 0.022, 0.11, 0.022, Math.PI / 2],
    [bevelBox, DARK, 0, 0.104, -0.07, 0.034, 0.034, 0.052],
  ]);

  // 1: AK-47
  const akGeo = build([
    [bevelBox, STEEL, 0, 0.058, -0.11, 0.046, 0.066, 0.32],
    [box, DARK, 0, 0.092, -0.10, 0.038, 0.018, 0.26],
    [bevelBox, WOOD, 0, 0.056, -0.35, 0.044, 0.052, 0.20],
    [cyl, WOOD_DARK, 0, 0.082, -0.35, 0.028, 0.18, 0.028, Math.PI / 2],
    [cyl, STEEL, 0, 0.065, -0.54, 0.019, 0.28, 0.019, Math.PI / 2],
    [box, DARK, 0, 0.090, -0.62, 0.012, 0.046, 0.022],
    [bevelBox, WOOD_DARK, 0, 0.032, 0.145, 0.040, 0.084, 0.24, -0.12],
    [box, WOOD_DARK, 0, -0.015, 0.005, 0.034, 0.096, 0.044, -0.26],
    [box, DARK, 0, -0.028, -0.17, 0.028, 0.11, 0.052, 0.22],
    [box, DARK, 0, -0.105, -0.20, 0.026, 0.095, 0.050, 0.45],
  ]);

  // 2: M4A1
  const m4Geo = build([
    [bevelBox, DARK, 0, 0.060, -0.11, 0.048, 0.068, 0.31],
    [cyl, STEEL, 0, 0.062, -0.35, 0.052, 0.24, 0.052, Math.PI / 2],
    [cyl, STEEL, 0, 0.064, -0.53, 0.020, 0.18, 0.020, Math.PI / 2],
    [cyl, POLY, 0, 0.064, -0.64, 0.032, 0.11, 0.032, Math.PI / 2],
    [bevelBox, POLY, 0, 0.046, 0.145, 0.040, 0.082, 0.22],
    [box, POLY, 0, -0.015, 0.005, 0.034, 0.098, 0.044, -0.24],
    [box, POLY, 0, -0.012, -0.34, 0.028, 0.082, 0.032, 0.12],
    [box, POLY, 0, -0.042, -0.17, 0.028, 0.145, 0.048, 0.10],
    [bevelBox, DARK, 0, 0.112, -0.10, 0.044, 0.048, 0.068],
  ]);

  // 3: AWM Sniper
  const awmGeo = build([
    [bevelBox, OLIVE, 0, 0.046, -0.12, 0.050, 0.072, 0.44],
    [bevelBox, OLIVE, 0, 0.034, 0.18, 0.044, 0.088, 0.24],
    [box, STEEL, 0, 0.082, -0.12, 0.040, 0.028, 0.28],
    [cyl, STEEL, 0, 0.080, -0.56, 0.024, 0.56, 0.024, Math.PI / 2],
    [bevelBox, DARK, 0, 0.080, -0.84, 0.038, 0.032, 0.065],
    [cyl, DARK, 0, 0.132, -0.14, 0.038, 0.30, 0.038, Math.PI / 2],
    [cyl, STEEL, 0, 0.132, -0.30, 0.052, 0.075, 0.052, Math.PI / 2],
    [box, DARK, 0, -0.015, -0.16, 0.034, 0.088, 0.068],
  ]);

  // 4 & 5: Sidearms (M9 dark / Desert Eagle silver-steel)
  const buildPistol = slideColor => build([
    [bevelBox, slideColor, 0, 0.056, -0.09, 0.034, 0.042, 0.21],
    [box, POLY, 0, -0.01, 0.005, 0.030, 0.095, 0.046, -0.25],
    [box, DARK, 0, 0.030, -0.075, 0.028, 0.018, 0.14],
  ]);
  const m9Geo = buildPistol(DARK);
  const deagleGeo = buildPistol(SILVER);

  // 6: Tactical Knife
  const knifeGeo = build([
    [cyl, POLY, 0, 0.0, 0.0, 0.028, 0.11, 0.034, Math.PI / 2],
    [box, DARK, 0, 0.0, -0.058, 0.018, 0.056, 0.014],
    [box, SILVER, 0, 0.004, -0.155, 0.009, 0.034, 0.18],
    [box, SILVER, 0, 0.008, -0.255, 0.008, 0.022, 0.048, -0.35],
  ]);

  // 7 / 8 / 9: Throwables
  const grenadeGeo = build([
    [sphere, OLIVE, 0, 0.01, -0.015, 0.086, 0.098, 0.086],
    [cyl, STEEL, 0, 0.064, -0.015, 0.030, 0.028, 0.030],
    [box, STEEL, 0.036, 0.032, -0.015, 0.012, 0.068, 0.022, 0, 0, 0.3],
  ]);
  const smokeGeo = build([
    [cyl, SMOKE_COL, 0, 0.01, -0.015, 0.062, 0.135, 0.062],
    [cyl, SMOKE_BAND, 0, 0.035, -0.015, 0.065, 0.024, 0.065],
    [cyl, STEEL, 0, 0.082, -0.015, 0.026, 0.020, 0.026],
  ]);
  const flashGeo = build([
    [cyl, DARK, 0, 0.01, -0.015, 0.058, 0.12, 0.058],
    [cyl, FLASH_BAND, 0, 0.024, -0.015, 0.061, 0.022, 0.061],
    [cyl, STEEL, 0, 0.065, -0.015, 0.068, 0.020, 0.068],
  ]);

  // 10: C4 Pack
  const C4_CASE = 0xeb8d28;
  const C4_LED = 0xff3b26;
  const c4Geo = build([
    [bevelBox, C4_CASE, 0, 0.02, -0.04, 0.18, 0.10, 0.13],
    [box, DARK, -0.055, 0.02, -0.04, 0.024, 0.11, 0.14],
    [box, DARK, 0.055, 0.02, -0.04, 0.024, 0.11, 0.14],
    [box, DARK, 0, 0.074, -0.04, 0.09, 0.016, 0.08],
    [box, C4_LED, 0.022, 0.084, -0.052, 0.026, 0.012, 0.026],
  ]);

  prim.dispose();

  return [
    { geometry: smgGeo, dual: true, poseType: 'dual', muzzle: [0, 0.055, -0.35], leftGrip: [0, 0, 0] },
    { geometry: akGeo, dual: false, poseType: 'rifle', muzzle: [0, 0.065, -0.69], leftGrip: [-0.014, 0.042, -0.32] },
    { geometry: m4Geo, dual: false, poseType: 'rifle', muzzle: [0, 0.064, -0.71], leftGrip: [-0.012, 0.010, -0.33] },
    { geometry: awmGeo, dual: false, poseType: 'sniper', muzzle: [0, 0.080, -0.88], leftGrip: [-0.014, 0.028, -0.35] },
    { geometry: m9Geo, dual: false, poseType: 'pistol', muzzle: [0, 0.056, -0.21], leftGrip: [-0.018, -0.012, -0.012] },
    { geometry: deagleGeo, dual: false, poseType: 'pistol', muzzle: [0, 0.056, -0.21], leftGrip: [-0.018, -0.012, -0.012] },
    { geometry: knifeGeo, dual: false, poseType: 'knife', muzzle: [0, 0, -0.24], leftGrip: null },
    { geometry: grenadeGeo, dual: false, poseType: 'throwable', muzzle: [0, 0, 0], leftGrip: null },
    { geometry: smokeGeo, dual: false, poseType: 'throwable', muzzle: [0, 0, 0], leftGrip: null },
    { geometry: flashGeo, dual: false, poseType: 'throwable', muzzle: [0, 0, 0], leftGrip: null },
    { geometry: c4Geo, dual: false, poseType: 'throwable', muzzle: [0, 0, 0], leftGrip: null },
  ];
}

// Preserved static { torsoGeo, legGeo } builder for Lake Royale & legacy callers,
// upgraded with smooth lofted silhouettes and exact y=-0.78 hip-to-sole compatibility.
function limbSpec(geo, color, start, end, width, depth) {
  const top = new T.Vector3(...start);
  const bottom = new T.Vector3(...end);
  const dir = top.clone().sub(bottom);
  const length = dir.length();
  const rot = new T.Euler().setFromQuaternion(
    new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()),
  );
  const mid = top.lerp(bottom, 0.5);
  return { geo, color, x: mid.x, y: mid.y, z: mid.z, sx: width, sy: length, sz: depth, rx: rot.x, ry: rot.y, rz: rot.z };
}

export function buildSoldierGeometries({ uniform, seam, helmet, trim }, { withProp = true } = {}) {
  const prim = createSharedPrimitives();
  const { bevelBox, roundPad, cyl, box, loft } = prim;
  const taper = loft([
    [-0.5, 0.36, -0.36, 0.36],
    [0.24, 0.5, -0.5, 0.5],
    [0.5, 0.42, -0.42, 0.42],
  ], { segments: 12, power: 0.94 });

  const shirt = loft([
    [0.75, 0.165, -0.090, 0.095],
    [0.84, 0.195, -0.115, 0.122],
    [0.98, 0.178, -0.110, 0.112],
    [1.24, 0.218, -0.128, 0.126],
    [1.375, 0.226, -0.105, 0.110],
    [1.438, 0.110, -0.078, 0.084],
  ], { segments: 14, power: 0.84 });

  const carrier = loft([
    [0.94, 0.176, -0.150, 0.142],
    [1.02, 0.205, -0.168, 0.154],
    [1.24, 0.208, -0.170, 0.154],
    [1.345, 0.168, -0.138, 0.128],
  ], { segments: 12, power: 0.65 });

  const head = loft([
    [1.45, 0.050, -0.088, 0.016],
    [1.482, 0.082, -0.108, 0.068],
    [1.548, 0.098, -0.110, 0.088],
    [1.628, 0.096, -0.094, 0.094],
  ], { segments: 14, power: 0.95 });

  const helmetShell = loft([
    [1.545, 0.122, -0.064, 0.114],
    [1.585, 0.140, -0.122, 0.136],
    [1.650, 0.136, -0.130, 0.136],
    [1.712, 0.102, -0.102, 0.106],
    [1.745, 0.048, -0.054, 0.056],
  ], { segments: 14, power: 0.94 });

  const torso = [
    { geo: shirt, color: uniform },
    { geo: carrier, color: ARMOR },
    { geo: bevelBox, color: BALACLAVA, x: 0, y: 1.415, z: 0, sx: 0.195, sy: 0.105, sz: 0.175 },
    { geo: bevelBox, color: SKIN, x: 0, y: 1.465, z: -0.01, sx: 0.118, sy: 0.10, sz: 0.132 },
    { geo: bevelBox, color: STRAP, x: 0, y: 0.897, z: 0, sx: 0.40, sy: 0.052, sz: 0.258 },
    { geo: bevelBox, color: HARDWARE, x: 0, y: 0.898, z: -0.132, sx: 0.080, sy: 0.046, sz: 0.025 },
    { geo: bevelBox, color: PANEL, x: 0, y: 1.23, z: -0.170, sx: 0.22, sy: 0.108, sz: 0.042 },
    { geo: box, color: HARDWARE, x: 0, y: 1.255, z: -0.192, sx: 0.134, sy: 0.022, sz: 0.009 },
    { geo: bevelBox, color: ARMOR, x: 0.196, y: 0.835, z: 0.024, sx: 0.072, sy: 0.134, sz: 0.104 },
    { geo: head, color: SKIN },
    { geo: helmetShell, color: helmet },
    { geo: bevelBox, color: trim, x: 0, y: 1.605, z: 0.012, sx: 0.285, sy: 0.038, sz: 0.275 },
    { geo: bevelBox, color: STRAP, x: 0, y: 1.555, z: -0.103, sx: 0.218, sy: 0.068, sz: 0.064 },
    { geo: bevelBox, color: 0x243440, x: 0, y: 1.558, z: -0.128, sx: 0.196, sy: 0.048, sz: 0.028 },
    { geo: bevelBox, color: 0x627a8c, x: 0, y: 1.572, z: -0.138, sx: 0.148, sy: 0.011, sz: 0.008 },
    { geo: bevelBox, color: STRAP, x: 0, y: 1.455, z: -0.052, sx: 0.124, sy: 0.025, sz: 0.104 },
    { geo: bevelBox, color: STRAP, x: 0, y: 1.168, z: 0.158, sx: 0.315, sy: 0.38, sz: 0.092 },
    { geo: bevelBox, color: PANEL, x: 0, y: 1.225, z: 0.220, sx: 0.292, sy: 0.252, sz: 0.128 },
    { geo: roundPad, color: ARMOR, x: 0, y: 1.058, z: 0.210, sx: 0.262, sy: 0.115, sz: 0.112 },
  ];

  for (const x of [-0.105, 0, 0.105]) {
    torso.push(
      { geo: bevelBox, color: PANEL, x, y: 1.055, z: -0.180, sx: 0.090, sy: 0.140, sz: 0.062 },
      { geo: bevelBox, color: HARDWARE, x, y: 1.092, z: -0.210, sx: 0.080, sy: 0.050, sz: 0.016 },
    );
  }
  for (const side of [-1, 1]) {
    torso.push(
      { geo: bevelBox, color: STRAP, x: side * 0.152, y: 1.35, z: -0.01, sx: 0.080, sy: 0.135, sz: 0.25, rz: side * 0.28 },
      { geo: bevelBox, color: PANEL, x: side * 0.205, y: 1.064, z: 0.028, sx: 0.062, sy: 0.128, sz: 0.135 },
      { geo: roundPad, color: ARMOR, x: side * 0.116, y: 1.558, z: 0.024, sx: 0.042, sy: 0.095, sz: 0.088, rx: -0.18 },
    );
    const elbow = side === 1 ? [0.30, 1.158, -0.118] : [-0.232, 1.142, -0.195];
    const wrist = side === 1 ? [0.116, 1.107, -0.363] : [0.078, 1.127, -0.476];
    torso.push(
      limbSpec(taper, uniform, [side * 0.220, 1.375, 0.012], elbow, 0.158, 0.156),
      { geo: roundPad, color: ARMOR, x: elbow[0] + side * 0.012, y: elbow[1] + 0.012, z: elbow[2] + 0.042, sx: 0.105, sy: 0.098, sz: 0.096, rx: 0.42, rz: side * 0.34 },
      limbSpec(taper, SKIN, elbow, wrist, 0.106, 0.100),
      { geo: roundPad, color: GLOVE, x: wrist[0], y: wrist[1] + 0.015, z: wrist[2] - 0.025, sx: 0.082, sy: 0.074, sz: 0.090, rx: 0.22 },
    );
  }

  if (withProp) {
    torso.push(
      { geo: bevelBox, color: 0x3b424c, x: 0.11, y: 1.18, z: -0.36, sx: 0.068, sy: 0.084, sz: 0.56 },
      { geo: cyl, color: 0x262c34, x: 0.11, y: 1.195, z: -0.78, sx: 0.028, sy: 0.32, sz: 0.028, rx: Math.PI / 2 },
      { geo: box, color: STRAP, x: 0.11, y: 1.09, z: -0.42, sx: 0.042, sy: 0.14, sz: 0.064, rx: 0.2 },
    );
  }

  const trousers = loft([
    [-0.636, 0.072, -0.076, 0.074],
    [-0.54, 0.084, -0.076, 0.090],
    [-0.404, 0.078, -0.084, 0.074],
    [-0.321, 0.088, -0.090, 0.078],
    [-0.166, 0.098, -0.104, 0.094],
    [-0.046, 0.102, -0.096, 0.102],
    [0.067, 0.088, -0.082, 0.086],
  ], { segments: 14, power: 0.94 });

  const boot = loft([
    [-0.780, 0.076, -0.174, 0.088],
    [-0.718, 0.080, -0.165, 0.084],
    [-0.672, 0.070, -0.090, 0.075],
    [-0.560, 0.074, -0.078, 0.075],
  ], { segments: 14, power: 0.84 });

  const legs = [
    { geo: trousers, color: uniform },
    { geo: boot, color: BOOT },
    { geo: bevelBox, color: seam, x: 0, y: -0.164, z: -0.088, sx: 0.148, sy: 0.152, sz: 0.056 },
    { geo: roundPad, color: ARMOR, x: 0, y: -0.347, z: -0.092, sx: 0.152, sy: 0.155, sz: 0.068 },
    { geo: roundPad, color: HARDWARE, x: 0, y: -0.342, z: -0.120, sx: 0.112, sy: 0.114, sz: 0.038 },
    { geo: bevelBox, color: BOOT_SOLE, x: 0, y: -0.768, z: -0.042, sx: 0.164, sy: 0.024, sz: 0.268 },
  ];

  const torsoGeo = mergeParts(torso, { skinned: false });
  const legGeo = mergeParts(legs, { skinned: false });
  prim.dispose();
  return { torsoGeo, legGeo };
}
