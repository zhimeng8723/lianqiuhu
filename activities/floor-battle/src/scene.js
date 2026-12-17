import * as THREE from '../vendor/three.module.min.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { HEIGHTS, intact, padAt, tileAt } from './simulation.js';
import { makeCutaway, makePaperBoard, makeSoftShadow } from './board.js';
import { presentationClock } from './tile-display.js';

function box(group, geometry, material, x, y, z, width, height, depth) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(width, height, depth);
  group.add(mesh);
  return mesh;
}

function helperModel(actor, shared) {
  const { geometry, paper } = shared;
  const root = new THREE.Group();
  const figure = new THREE.Group();
  root.add(figure);
  const baseScale = actor.heavy ? 0.92 : 0.78;
  figure.scale.setScalar(baseScale);
  const palette = {
    chassis: new THREE.MeshStandardMaterial({ color: actor.heavy ? '#2c2335' : '#353c4c', map: paper, roughness: 0.86 }),
    trim: new THREE.MeshStandardMaterial({ color: actor.heavy ? '#ff5a36' : '#ffc93c', map: paper, roughness: 0.62 }),
    visor: new THREE.MeshStandardMaterial({ color: '#181c26', roughness: 0.35 }),
    metal: new THREE.MeshStandardMaterial({ color: '#f1d479', roughness: 0.42 }),
    dark: new THREE.MeshStandardMaterial({ color: '#222631', roughness: 0.85 }),
    glow: new THREE.MeshBasicMaterial({ color: actor.heavy ? '#ff5238' : '#ffe65c' }),
  };
  // Squat crate-bot torso with high-contrast hazard belt visible from all sides
  box(figure, geometry, palette.chassis, 0, 0.42, 0, 0.62, 0.48, 0.50);
  box(figure, geometry, palette.trim, 0, 0.40, 0, 0.66, 0.14, 0.54);
  box(figure, geometry, palette.dark, 0, 0.40, 0.262, 0.36, 0.08, 0.03);
  box(figure, geometry, palette.dark, 0, 0.40, -0.262, 0.36, 0.08, 0.03);
  if (actor.heavy) {
    box(figure, geometry, palette.trim, 0, 0.25, 0.25, 0.64, 0.11, 0.09);
  }
  // Spinning brass wind-up key on the back (instantly recognizable from 3rd-person camera)
  const windupKey = new THREE.Group();
  windupKey.position.set(0, 0.46, -0.27);
  box(windupKey, geometry, palette.metal, 0, 0, -0.07, 0.07, 0.07, 0.16);
  box(windupKey, geometry, palette.metal, 0, 0, -0.16, 0.44, 0.08, 0.06);
  for (const side of [-1, 1]) {
    box(windupKey, geometry, palette.metal, side * 0.16, 0, -0.20, 0.15, 0.20, 0.055);
    box(windupKey, geometry, palette.dark, side * 0.16, 0, -0.20, 0.07, 0.10, 0.068);
  }
  figure.add(windupKey);

  // Boxy robot head with visor and glowing mischievous LED eyes
  box(figure, geometry, palette.chassis, 0, 0.90, 0, 0.74, 0.50, 0.58);
  box(figure, geometry, palette.trim, 0, 1.155, 0, 0.78, 0.09, 0.62);
  box(figure, geometry, palette.visor, 0, 0.90, 0.285, 0.60, 0.26, 0.065);
  for (const side of [-1, 1]) {
    const eye = box(figure, geometry, palette.glow, side * 0.145, 0.91, 0.325, 0.14, 0.075, 0.025);
    eye.rotation.z = side * -0.24;
    box(figure, geometry, palette.metal, side * 0.40, 0.90, 0, 0.09, 0.15, 0.15);
  }
  // Top hazard beacon & antennae
  const beacon = new THREE.Group();
  beacon.position.set(0, 1.20, 0);
  box(beacon, geometry, palette.dark, 0, 0.10, 0, 0.08, 0.20, 0.08);
  const bulb = box(beacon, geometry, palette.glow, 0, 0.26, 0, actor.heavy ? 0.21 : 0.17, actor.heavy ? 0.21 : 0.17, actor.heavy ? 0.21 : 0.17);
  bulb.rotation.set(Math.PI / 4, Math.PI / 4, 0);
  figure.add(beacon);
  if (actor.heavy) {
    for (const side of [-1, 1]) {
      const horn = box(figure, geometry, palette.trim, side * 0.27, 1.31, 0, 0.12, 0.26, 0.12);
      horn.rotation.z = side * -0.32;
    }
  }

  const arms = [-1, 1].map((side) => {
    const joint = new THREE.Group();
    joint.position.set(side * 0.38, 0.52, 0);
    box(joint, geometry, palette.dark, 0, -0.10, 0.02, 0.15, 0.20, 0.15);
    box(joint, geometry, palette.trim, 0, -0.23, 0.03, 0.19, 0.14, 0.19);
    figure.add(joint);
    return joint;
  });
  const legs = [-1, 1].map((side) => {
    const joint = new THREE.Group();
    joint.position.set(side * 0.17, 0.22, 0);
    box(joint, geometry, palette.dark, 0, -0.05, 0, 0.18, 0.15, 0.19);
    box(joint, geometry, palette.chassis, 0, -0.15, 0.04, 0.22, 0.14, 0.29);
    box(joint, geometry, palette.trim, 0, -0.205, 0.05, 0.23, 0.05, 0.30);
    figure.add(joint);
    return joint;
  });
  const canopy = makeCanopy(actor.heavy);
  root.add(canopy);
  const canopyMaterials = [];
  canopy.traverse((object) => {
    if (object.material) canopyMaterials.push(object.material);
  });
  const shadow = new THREE.Mesh(shared.shadowGeometry, shared.shadowMaterial);
  return {
    root, figure, arms, legs, canopy, marker: undefined, shadow, windupKey, beacon, baseScale,
    materials: [...Object.values(palette), ...canopyMaterials], planted: actor.grounded, impact: 0,
  };
}

function actorModel(actor, shared, selected) {
  if (actor.helper) return helperModel(actor, shared);
  const { geometry, paper } = shared;
  const root = new THREE.Group();
  const figure = new THREE.Group();
  root.add(figure);
  const palette = {
    coat: new THREE.MeshStandardMaterial({ color: actor.color, map: paper, roughness: 0.88 }),
    lid: new THREE.MeshStandardMaterial({ color: '#734a39', map: paper, roughness: 0.94 }),
    face: new THREE.MeshStandardMaterial({ color: '#ffca9e', map: paper, roughness: 0.94 }),
    white: new THREE.MeshStandardMaterial({ color: '#ffeed0', roughness: 0.82 }),
    dark: new THREE.MeshStandardMaterial({ color: '#352f38', roughness: 0.75 }),
    blue: new THREE.MeshStandardMaterial({ color: '#548fba', roughness: 0.42 }),
    heel: new THREE.MeshStandardMaterial({ color: '#9f7456', map: paper, roughness: 0.9 }),
    blush: new THREE.MeshStandardMaterial({ color: '#e88b71', roughness: 0.9 }),
  };
  box(figure, geometry, palette.coat, 0, 0.415, 0, 0.51, 0.49, 0.40);
  box(figure, geometry, palette.white, 0, 0.37, 0.206, 0.31, 0.20, 0.035);
  box(figure, geometry, palette.coat, 0, 0.375, 0.231, 0.20, 0.12, 0.025);
  box(figure, geometry, palette.lid, 0, 0.91, 0, 0.76, 0.60, 0.58);
  box(figure, geometry, palette.face, 0, 0.90, 0.30, 0.67, 0.47, 0.055);
  for (const side of [-1, 1]) {
    box(figure, geometry, palette.dark, side * 0.147, 0.925, 0.335, 0.066, 0.109, 0.022);
    box(figure, geometry, palette.white, side * 0.147 - 0.013, 0.952, 0.349, 0.015, 0.024, 0.011);
    box(figure, geometry, palette.blush, side * 0.237, 0.842, 0.328, 0.075, 0.038, 0.02);
    box(figure, geometry, palette.face, side * 0.396, 0.875, 0.054, 0.09, 0.16, 0.13);
  }
  box(figure, geometry, palette.dark, 0, 0.815, 0.333, 0.076, 0.032, 0.022);
  box(figure, geometry, palette.coat, 0, 1.201, -0.018, 0.79, 0.139, 0.63);
  for (let tuft = 0; tuft < 4; tuft++) {
    box(figure, geometry, palette.lid, tuft * 0.147 - 0.236, 1.093 - tuft % 2 * 0.038, 0.328, 0.159, 0.162, 0.067);
  }
  for (const side of [-1, 1]) {
    box(figure, geometry, palette.white, side * 0.157, 1.221, 0.329, 0.25, 0.167, 0.114).rotation.x = -0.17;
    box(figure, geometry, palette.blue, side * 0.157, 1.23, 0.391, 0.178, 0.094, 0.026);
  }
  box(figure, geometry, palette.white, 0, 1.217, 0.38, 0.095, 0.036, 0.031);
  const arms = [-1, 1].map((side) => {
    const joint = new THREE.Group();
    joint.position.set(side * 0.32, 0.535, 0);
    box(joint, geometry, palette.white, 0, -0.104, 0.024, 0.171, 0.234, 0.175);
    box(joint, geometry, palette.face, 0, -0.233, 0.028, 0.183, 0.143, 0.181);
    figure.add(joint);
    return joint;
  });
  const legs = [-1, 1].map((side) => {
    const joint = new THREE.Group();
    joint.position.set(side * 0.141, 0.24, 0);
    box(joint, geometry, palette.coat, 0, -0.052, 0, 0.174, 0.18, 0.185);
    box(joint, geometry, palette.heel, 0, -0.155, 0.061, 0.207, 0.153, 0.304);
    box(joint, geometry, palette.white, 0, -0.22, 0.062, 0.212, 0.047, 0.312);
    figure.add(joint);
    return joint;
  });
  let marker;
  if (selected) {
    marker = new THREE.Mesh(shared.marker, shared.markerMaterial);
    marker.position.y = 1.57;
    marker.rotation.z = Math.PI;
    root.add(marker);
  }
  const shadow = new THREE.Mesh(shared.shadowGeometry, shared.shadowMaterial);
  return {
    root, figure, arms, legs, canopy: undefined, marker, shadow, windupKey: undefined, beacon: undefined, baseScale: 1,
    materials: Object.values(palette), planted: actor.grounded, impact: 0,
  };
}

function makeCanopy(heavy) {
  const group = new THREE.Group();
  const segments = heavy ? 8 : 6;
  const panel = new THREE.SphereGeometry(0.77, segments, 3, 0, Math.PI * 2, 0, Math.PI * 0.48);
  const geometry = panel.toNonIndexed();
  panel.dispose();
  const coordinates = geometry.getAttribute('position');
  const patchColors = new Float32Array(coordinates.count * 3);
  const stripeDark = new THREE.Color('#353c4c');
  const ribbon = new THREE.Color(heavy ? '#ff5a36' : '#ffc93c');
  for (let i = 0; i < coordinates.count; i += 3) {
    const x = coordinates.getX(i) + coordinates.getX(i + 1) + coordinates.getX(i + 2);
    const z = coordinates.getZ(i) + coordinates.getZ(i + 1) + coordinates.getZ(i + 2);
    const sector = Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI * 2) * segments);
    const color = sector % 2 ? ribbon : stripeDark;
    for (let triangleVertex = 0; triangleVertex < 3; triangleVertex++) color.toArray(patchColors, (i + triangleVertex) * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(patchColors, 3));
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    vertexColors: true, side: THREE.DoubleSide, flatShading: true, roughness: 0.9,
  }));
  mesh.position.y = 1.85;
  mesh.scale.y = 0.52;
  mesh.scale.z = heavy ? 0.70 : 0.88;
  group.add(mesh);
  const strands = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-0.69, 1.91, 0), new THREE.Vector3(-0.17, 0.79, 0),
    new THREE.Vector3(0.69, 1.91, 0), new THREE.Vector3(0.17, 0.79, 0),
    new THREE.Vector3(0, 1.91, -0.57), new THREE.Vector3(0, 0.79, -0.1),
    new THREE.Vector3(0, 1.91, 0.57), new THREE.Vector3(0, 0.79, 0.1),
  ]);
  group.add(new THREE.LineSegments(strands, new THREE.LineBasicMaterial({ color: '#76564d' })));
  return group;
}

function disposeActor(model, shared) {
  model.root.removeFromParent();
  model.shadow.removeFromParent();
  const materials = new Set();
  model.root.traverse((object) => {
    if (object.geometry && object.geometry !== shared.geometry && object.geometry !== shared.marker) object.geometry.dispose();
    if (object.material && object.material !== shared.markerMaterial) materials.add(object.material);
  });
  materials.forEach((material) => material.dispose());
}

function targetGeometry(radius) {
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ color: '#fff1b0', side: THREE.DoubleSide });
  const segment = new THREE.RingGeometry(radius * 0.82, radius, 5, 1, 0, Math.PI / 7).rotateX(-Math.PI / 2);
  for (let i = 0; i < 8; i++) {
    const mesh = new THREE.Mesh(segment, material);
    mesh.rotation.y = i / 8 * Math.PI * 2;
    group.add(mesh);
  }
  return group;
}

export function createScene(container, art = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.append(renderer.domElement);

  const loader = new THREE.TextureLoader();
  function artTexture(url) {
    if (!url) return null;
    const texture = loader.load(url);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  const paper = artTexture(art.paper);
  const corrugation = artTexture(art.corrugation);
  const world = new THREE.Scene();
  world.add(new THREE.HemisphereLight('#dde7ff', '#91778b', 1.44));
  const sun = new THREE.DirectionalLight('#ffdda8', 1.92);
  sun.position.set(-8, 12, 7);
  world.add(sun);
  const rim = new THREE.DirectionalLight('#9cdeff', 1.32);
  rim.position.set(4, 7, -9);
  world.add(rim);
  const cutaway = makeCutaway();
  const board = makePaperBoard(world, { paper, corrugation }, cutaway);
  const visualTick = presentationClock();
  const shared = {
    geometry: new RoundedBoxGeometry(1, 1, 1, 1, 0.09), paper,
    marker: new THREE.ConeGeometry(0.12, 0.19, 3),
    markerMaterial: new THREE.MeshBasicMaterial({ color: '#fc5b47' }),
    shadowGeometry: new THREE.PlaneGeometry(1.35, 1.10).rotateX(-Math.PI / 2),
    shadowMaterial: new THREE.MeshBasicMaterial({ map: makeSoftShadow(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
  };
  const models = new Map();
  const rippleGeometry = new THREE.RingGeometry(0.84, 1, 32).rotateX(-Math.PI / 2);
  const ripples = Array.from({ length: 4 }, () => {
    const mesh = new THREE.Mesh(rippleGeometry, new THREE.MeshBasicMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    }));
    mesh.visible = false;
    world.add(mesh);
    return { mesh, start: -Infinity, reach: 1 };
  });
  let rippleIndex = 0;
  let lastWorldTick = -1;
  const targets = Array.from({ length: 6 }, () => {
    const target = targetGeometry(0.39);
    world.add(target);
    return target;
  });
  const landing = targetGeometry(0.23);
  world.add(landing);
  const camera = new THREE.PerspectiveCamera(49, 1, 0.1, 65);
  const focus = new THREE.Vector3(0, 3.8, 0);
  const destination = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const cameraOffset = new THREE.Vector3();
  const displayTarget = new THREE.Vector3();
  let framed = false;
  let viewStrength = 0;
  let cutHeight = HEIGHTS[2] + 0.55;

  let overviewView = true;
  function resize() {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    if (overviewView && camera.aspect >= 1.1) {
      camera.setViewOffset(width, height, -Math.round(width * 0.18), 0, width, height);
    } else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  function draw(state, localId, now, dt, overview = false, running = true) {
    if (overview !== overviewView) {
      overviewView = overview;
      resize();
    }
    if (state.tick < lastWorldTick || overview) {
      for (const ripple of ripples) ripple.start = -Infinity;
    }
    lastWorldTick = state.tick;
    const local = state.players.find((actor) => actor.id === localId && actor.alive)
      ?? state.players.find((actor) => actor.alive);
    const tick = visualTick(state.tick, now, running && state.phase === 'playing');
    board.update(state, tick);
    const localBody = local ? models.get(local.id)?.root.position : null;
    const localFloor = local ? HEIGHTS[local.layer] : HEIGHTS[2];
    const snapped = Boolean(local && localBody && Math.abs(localBody.y - local.y) > 2.5);
    const trackedY = local ? (snapped ? local.y : (localBody?.y ?? local.y)) : HEIGHTS[2];
    const targetCutY = (local ? Math.max(HEIGHTS[0], Math.min(trackedY, localFloor)) : HEIGHTS[2]) + 0.55;
    if (!framed || snapped) cutHeight = targetCutY;
    else cutHeight += (targetCutY - cutHeight) * (1 - Math.exp(-14 * dt));
    viewStrength += ((!overview && local ? 1 : 0) - viewStrength) * (1 - Math.exp(-10 * dt));

    const active = new Set();
    let targetIndex = 0;
    landing.visible = false;
    for (const actor of [...state.players, ...state.helpers]) {
      if (!actor.alive) continue;
      active.add(actor.id);
      let model = models.get(actor.id);
      const selected = actor.id === localId;
      if (!model) {
        model = actorModel(actor, shared, selected);
        model.root.position.set(actor.x, actor.y, actor.z);
        world.add(model.root, model.shadow);
        models.set(actor.id, model);
      }
      const { root, figure, arms, legs, canopy, shadow, windupKey, beacon, baseScale, materials } = model;
      destination.set(actor.x, actor.y, actor.z);
      if (root.position.distanceToSquared(destination) > 8) root.position.copy(destination);
      else root.position.lerp(destination, 1 - Math.exp(-(selected ? 45 : 22) * dt));
      const turn = Math.atan2(Math.sin(actor.angle - figure.rotation.y), Math.cos(actor.angle - figure.rotation.y));
      figure.rotation.y += turn * (1 - Math.exp(-17 * dt));
      const gait = Math.min(Math.hypot(actor.vx, actor.vz) / 2.8, 1);
      const motion = Math.sin(now * 0.016 + (actor.x + actor.z) * 0.6) * gait * 0.62;
      const dropping = !actor.grounded && !actor.drop && actor.y < HEIGHTS[actor.layer] - 0.11;
      figure.rotation.x = dropping ? Math.min(0.39, -actor.vy * 0.037) : actor.grounded ? gait * 0.08 : -0.14;
      figure.rotation.z = dropping ? Math.sin(now * 0.012) * 0.12 : motion * 0.05;
      for (let side = 0; side < 2; side++) {
        const sign = side ? -1 : 1;
        legs[side].rotation.x = actor.grounded ? motion * sign : -0.4 + sign * 0.45;
        arms[side].rotation.x = actor.grounded ? -motion * sign : dropping ? -1.18 : -0.45;
        arms[side].rotation.z = dropping ? sign * 0.37 : sign * 0.08;
      }
      if (windupKey) {
        windupKey.rotation.z += dt * (actor.heavy ? 9.5 : 6.5) * (0.45 + gait * 0.85);
      }
      if (beacon) {
        beacon.rotation.y += dt * (actor.heavy ? 4.2 : 2.6);
        beacon.position.y = 1.20 + Math.sin(now * 0.011 + actor.x) * 0.03;
      }
      if (actor.grounded && !model.planted) model.impact = 1;
      if (!overview && model.planted && !actor.grounded && actor.vy > 0 && model.pad) {
        const ripple = ripples[rippleIndex++ % ripples.length];
        ripple.start = tick;
        ripple.reach = model.pad === 'spring' ? 1.15 : 2.45;
        ripple.mesh.material.color.set(model.pad === 'spring' ? '#8cffe3' : '#ff875e');
        ripple.mesh.position.set(root.position.x, HEIGHTS[actor.layer] + 0.045, root.position.z);
      }
      model.pad = actor.grounded && !actor.helper ? padAt(tileAt(actor.layer, actor.x, actor.z)) : null;
      model.planted = actor.grounded;
      model.impact = Math.max(0, model.impact - dt * 4.8);
      figure.scale.set(baseScale * (1 + model.impact * 0.10), baseScale * (1 - model.impact * 0.20), baseScale);
      figure.position.y = actor.grounded ? Math.abs(motion) * 0.07 : 0;
      if (canopy) {
        canopy.visible = Boolean(actor.drop);
        canopy.rotation.z = Math.sin(now * 0.005 + actor.x) * 0.11;
      }
      const actorLevelY = actor.drop ? HEIGHTS[actor.drop.layer] : root.position.y;
      const above = !overview && local && actor !== local
        ? THREE.MathUtils.smoothstep(actorLevelY - cutHeight, 0.2, 1.3) * viewStrength
        : 0;
      const faded = above > 0.02;
      root.visible = !(actor.helper && above > 0.94);
      for (const material of materials) {
        material.transparent = faded;
        material.depthWrite = !faded;
        material.opacity = faded ? (actor.helper ? Math.max(0, 1 - above) : 1 - above * 0.82) : 1;
      }
      shadow.visible = false;
      for (let layer = HEIGHTS.length - 1; layer >= 0; layer--) {
        const height = HEIGHTS[layer];
        if (height > actor.y + 0.05 || !intact(state, tileAt(layer, actor.x, actor.z))) continue;
        if (!overview && height > cutHeight + 0.15) break;
        const gap = Math.min(4, Math.max(0, actor.y - height));
        shadow.position.set(root.position.x + gap * 0.07, height + 0.017, root.position.z - gap * 0.07);
        shadow.visible = above < 0.6;
        shadow.scale.setScalar(1 + gap * 0.16);
        if (dropping && local?.id === actor.id) {
          landing.position.set(actor.x, height + 0.029, actor.z);
          landing.visible = !overview;
        }
        break;
      }
      if (actor.drop && targetIndex < targets.length && (overview || HEIGHTS[actor.drop.layer] <= cutHeight + 0.15)) {
        const target = targets[targetIndex++];
        target.position.set(actor.x, HEIGHTS[actor.drop.layer] + 0.012, actor.z);
        target.scale.setScalar(0.82 + 0.25 * Math.max(0, actor.drop.until - state.tick) / 36);
        target.visible = true;
      }
    }
    for (const { mesh, start, reach } of ripples) {
      const progress = (tick - start) / 13;
      mesh.visible = progress >= 0 && progress < 1 && mesh.position.y <= cutHeight;
      if (mesh.visible) {
        mesh.scale.setScalar(0.24 + reach * progress);
        mesh.material.opacity = 1 - progress;
      }
    }
    for (let i = targetIndex; i < targets.length; i++) targets[i].visible = false;
    for (const [id, model] of models) {
      if (!active.has(id)) {
        disposeActor(model, shared);
        models.delete(id);
      }
    }
    if (overview) {
      displayTarget.set(0, 3.25, 0);
      const distance = Math.max(1, 1.22 / camera.aspect);
      offset.set(7.2, 8.7, 15.3).multiplyScalar(distance);
    } else {
      const body = local ? models.get(local.id)?.root.position : null;
      const floor = local ? HEIGHTS[local.layer] : 2;
      const jumpHeight = Math.max(0, (body?.y ?? floor) - floor);
      displayTarget.set(
        (body?.x ?? 0) + (local?.vx ?? 0) * 0.13,
        Math.max(-0.75, (body?.y ?? floor) - jumpHeight * 0.83 + 0.48),
        (body?.z ?? 0) - 1.20 + (local?.vz ?? 0) * 0.16,
      );
      const distance = Math.max(1, 0.77 / camera.aspect);
      offset.set(0, 5.8, 7.5).multiplyScalar(distance);
    }
    if (!framed) {
      focus.copy(displayTarget);
      cameraOffset.copy(offset);
      framed = true;
    } else {
      focus.lerp(displayTarget, 1 - Math.exp(-9 * dt));
      cameraOffset.lerp(offset, 1 - Math.exp(-10 * dt));
    }
    const body = local ? models.get(local.id)?.root.position : null;
    if (body) cutaway.update(body.x, cutHeight, body.z, viewStrength);
    board.showCutaway(Boolean(body && viewStrength > 0.005 && cutHeight < HEIGHTS[2] + 0.05));
    camera.position.copy(focus).add(cameraOffset);
    camera.lookAt(focus);
    container.style.setProperty('--sky-drift', Math.round((focus.y - 3.6) * 3.5) + 'px');
    renderer.render(world, camera);
  }
  function dispose() {
    observer.disconnect();
    const geometries = new Set([shared.geometry, shared.marker, shared.shadowGeometry]);
    const materials = new Set([shared.markerMaterial, shared.shadowMaterial]);
    const textures = new Set([paper, corrugation]);
    world.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      for (const material of [].concat(object.material || [])) materials.add(material);
      if (object.isInstancedMesh) object.dispose();
    });
    for (const material of materials) {
      if (material.map) textures.add(material.map);
      material.dispose();
    }
    geometries.forEach(geometry => geometry.dispose());
    textures.forEach(texture => texture?.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  }
  return { draw, dispose, presentation: () => ({ fallingTiles: board.breakCount, focusY: focus.y, landingVisible: landing.visible }) };
}
