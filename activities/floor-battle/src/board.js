import * as THREE from '../vendor/three.module.min.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { AREA, BOARD, BREAK_TICKS, HEIGHTS, padAt, tilePosition } from './simulation.js';
import { FLASH_TICKS, tileDisplay } from './tile-display.js';

const DECKS = [
  ['#ce8182', '#d98d8c', '#985e70'],
  ['#8199c0', '#8fa9c8', '#65789c'],
  ['#efd7a2', '#f8e4b6', '#d5b47e'],
];
const SKIN = new THREE.Color('#cc9966');
const EDGE_SCORCH = new THREE.Color('#6b3f46');
const EDGE_WARN = new THREE.Color('#3b1526');
const SCORCH = new THREE.Color('#432138');
const CHAR = new THREE.Color('#2c0e22');
const PULSE = new THREE.Color('#8e1d44');
const FLASH = new THREE.Color('#fff8d6');
const COUNT = AREA * HEIGHTS.length;
const MAX_DEBRIS = 144;
const ELEMENT = new THREE.Object3D();
const LOCAL = new THREE.Matrix4();
const TINT = new THREE.Color();

function canvasTexture(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function makeSoftShadow() {
  return canvasTexture(64, (ctx, size) => {
    const center = size / 2;
    const gradient = ctx.createRadialGradient(center, center, 4, center, center, center);
    gradient.addColorStop(0, 'rgba(55,36,36,.56)');
    gradient.addColorStop(0.45, 'rgba(67,40,34,.34)');
    gradient.addColorStop(1, 'rgba(67,40,34,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  });
}

function padTexture(kind) {
  return canvasTexture(128, (ctx) => {
    ctx.strokeStyle = '#263748';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 6]);
    ctx.strokeRect(10, 10, 108, 108);
    ctx.setLineDash([]);
    ctx.fillStyle = '#193c4c';
    if (kind === 'spring') {
      for (const y of [29, 58]) {
        ctx.beginPath();
        ctx.moveTo(30, y + 25);
        ctx.lineTo(64, y);
        ctx.lineTo(98, y + 25);
        ctx.lineTo(98, y + 41);
        ctx.lineTo(64, y + 18);
        ctx.lineTo(30, y + 41);
        ctx.fill();
      }
    } else {
      ctx.translate(64, 64);
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const angle = i * Math.PI / 8;
        const radius = i % 2 ? 17 : i % 4 ? 31 : 45;
        ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      }
      ctx.fill();
      ctx.fillStyle = '#fff0c4';
      ctx.fillRect(-4, -13, 8, 17);
      ctx.fillRect(-4, 9, 8, 7);
    }
  });
}

function stressTexture() {
  return canvasTexture(128, (ctx) => {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Dark recessed rim for high contrast on yellow, blue, and red/coral tiles
    ctx.strokeStyle = 'rgba(34, 14, 30, 0.78)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(10, 10, 108, 108, 10);
    ctx.stroke();
    // Subtle bright inner highlight so dark tiles also read crisply
    ctx.strokeStyle = 'rgba(255, 244, 206, 0.48)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(16, 16, 96, 96, 7);
    ctx.stroke();
    // Early branching hairline cracks
    const branches = [
      [[18, 30], [42, 46], [56, 62], [79, 71]],
      [[56, 62], [44, 83], [38, 108]],
      [[79, 71], [96, 56], [110, 48]],
    ];
    ctx.strokeStyle = 'rgba(28, 10, 24, 0.85)';
    ctx.lineWidth = 5;
    for (const points of branches) {
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 240, 194, 0.72)';
    ctx.lineWidth = 1.8;
    for (const points of branches) {
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.stroke();
    }
  });
}

function warningTexture() {
  return canvasTexture(128, (ctx) => {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const outline = () => {
      ctx.beginPath();
      ctx.moveTo(10, 17); ctx.lineTo(20, 9); ctx.lineTo(112, 10); ctx.lineTo(119, 21);
      ctx.lineTo(119, 111); ctx.lineTo(109, 119); ctx.lineTo(16, 118); ctx.lineTo(9, 108);
      ctx.closePath();
    };
    const cracks = [
      [[12, 28], [33, 42], [45, 42], [51, 60], [67, 64], [81, 90], [94, 96], [107, 118]],
      [[46, 43], [57, 33], [62, 17], [72, 10]],
      [[67, 64], [81, 60], [94, 46], [119, 43]],
      [[51, 60], [39, 68], [31, 83], [27, 112]],
    ];
    // Bold dark ink backing so warning cracks pop on every floor (especially coral-red)
    ctx.strokeStyle = '#200818';
    ctx.lineWidth = 13;
    outline();
    ctx.stroke();
    ctx.lineWidth = 9;
    for (const points of cracks) {
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.stroke();
    }
    // High-luminance glowing yellow-white danger core
    ctx.shadowColor = '#ffdd33';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = '#ffe44d';
    ctx.lineWidth = 6.2;
    outline();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = '#fffde2';
    for (const points of cracks) {
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.stroke();
    }
  });
}

function flashTexture() {
  return canvasTexture(64, (ctx) => {
    const color = ctx.createLinearGradient(0, 0, 0, 64);
    color.addColorStop(0, '#ffffff');
    color.addColorStop(0.5, '#ffeb99');
    color.addColorStop(1, '#ffdb6d');
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(6, 6, 52, 52, 6);
    ctx.stroke();
  });
}

export function makeCutaway() {
  const focus = { value: new THREE.Vector3() };
  const enabled = { value: 0 };
  return {
    update(x, y, z, strength) {
      focus.value.set(x, y, z);
      enabled.value = strength;
    },
    bind(material, ghost = false) {
      material.transparent = ghost;
      material.depthWrite = !ghost;
      material.customProgramCacheKey = () => ghost ? 'paper-faded' : 'paper-solid';
      material.onBeforeCompile = (shader) => {
        shader.uniforms.paperFocus = focus;
        shader.uniforms.paperCutaway = enabled;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 paperWorld;')
          .replace('#include <project_vertex>', `
            vec4 paperPosition = vec4(transformed, 1.0);
            #ifdef USE_INSTANCING
              paperPosition = instanceMatrix * paperPosition;
            #endif
            paperWorld = (modelMatrix * paperPosition).xyz;
            #include <project_vertex>
          `);
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 paperWorld;\nuniform vec3 paperFocus;\nuniform float paperCutaway;')
          .replace('#include <alphatest_fragment>', `
            float heightAbove = paperWorld.y - paperFocus.y;
            float cut = 0.0;
            if (paperCutaway > 0.0 && heightAbove > 0.02) {
              cut = smoothstep(0.02, 0.95, heightAbove) * paperCutaway;
            }
            #include <alphatest_fragment>
            ${ghost ? 'if (cut < 0.002 || cut > 0.995) discard; diffuseColor.a *= 1.0 - cut;'
              : 'if (cut >= 0.002) discard;'}
          `);
      };
      return material;
    },
  };
}

function instance(geometry, material, count) {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return mesh;
}

function atHeight(mesh, index, y) {
  LOCAL.makeTranslation(0, y, 0).premultiply(ELEMENT.matrix);
  mesh.setMatrixAt(index, LOCAL);
}

export function makePaperBoard(world, { paper, corrugation }, cutaway) {
  const topGeometry = new RoundedBoxGeometry(0.974, 0.112, 0.974, 1, 0.039);
  const sideGeometry = new RoundedBoxGeometry(0.931, 0.29, 0.931, 1, 0.028);
  const decalGeometry = new THREE.PlaneGeometry(0.983, 0.983).rotateX(-Math.PI / 2);
  const decal = (map) => cutaway.bind(new THREE.MeshBasicMaterial({ map, alphaTest: 0.13, side: THREE.DoubleSide }));
  const tops = instance(topGeometry, cutaway.bind(new THREE.MeshStandardMaterial({
    map: paper, bumpMap: paper, bumpScale: 0.025, roughness: 0.85,
  })), COUNT);
  const edges = instance(sideGeometry, cutaway.bind(new THREE.MeshStandardMaterial({
    map: corrugation || paper, roughness: 0.96,
  })), COUNT);
  const springs = instance(decalGeometry, decal(padTexture('spring')), COUNT);
  const blasts = instance(decalGeometry, decal(padTexture('blast')), COUNT);
  const cracks = instance(decalGeometry, decal(stressTexture()), COUNT);
  const warnings = instance(decalGeometry, decal(warningTexture()), COUNT);
  const flashes = instance(decalGeometry, decal(flashTexture()), COUNT);
  const debris = instance(new THREE.DodecahedronGeometry(0.5, 0), new THREE.MeshStandardMaterial({ roughness: 0.94 }), MAX_DEBRIS);
  const board = [edges, tops, springs, blasts, cracks, warnings, flashes, debris];
  const translucent = board.slice(0, -1).map((mesh) => {
    const ghost = instance(mesh.geometry, cutaway.bind(mesh.material.clone(), true), COUNT);
    ghost.instanceMatrix = mesh.instanceMatrix;
    ghost.visible = false;
    return ghost;
  });
  world.add(...board, ...translucent);
  const positions = Array.from({ length: COUNT }, (_, id) => {
    const { x, z, layer } = tilePosition(id);
    const cell = id % AREA;
    const col = cell % BOARD;
    const row = Math.floor(cell / BOARD);
    const rim = Math.min(col, row, BOARD - 1 - col, BOARD - 1 - row) === 0;
    const pad = padAt(id);
    return {
      x, z, y: HEIGHTS[layer], pad,
      color: new THREE.Color(pad === 'spring' ? '#51ddb5' : pad === 'blast' ? '#ff6955' :
        DECKS[layer][rim ? 2 : (col + row) % 2]),
    };
  });
  let previous = null;
  let lastTick = -1;
  const deadlines = new Float64Array(COUNT).fill(-1);
  const moving = new Set();
  let breakCount = 0;

  function update(state, renderTick) {
    if (state !== previous || lastTick !== state.tick) {
      if (state.tick < lastTick) deadlines.fill(-1);
      for (let id = 0; id < COUNT; id++) {
        if (deadlines[id] === state.tiles[id]) continue;
        deadlines[id] = state.tiles[id];
        moving.add(id);
      }
      previous = state;
      lastTick = state.tick;
    }
    let pieces = 0;
    let dirty = false;
    breakCount = 0;
    for (const index of moving) {
      const { x, y, z, pad, color } = positions[index];
      const display = tileDisplay(deadlines[index], renderTick);
      const warning = display.stage === 'warning';
      const falling = display.stage === 'falling';
      const standing = display.left > 0;
      const touched = display.stage === 'stressed';
      const t = falling ? display.amount : 0;
      const shake = warning ? Math.sin(renderTick * 2.1 + index) * (0.025 + display.amount * 0.052) : 0;
      const drift = falling ? t * (index % 2 ? -0.29 : 0.29) : 0;
      const flash = touched && display.left >= BREAK_TICKS - FLASH_TICKS;
      const size = standing ? 1 : falling ? Math.max(0, 1 - t * 0.77) : 0;
      const press = flash ? Math.sin((BREAK_TICKS - display.left) / FLASH_TICKS * Math.PI) * 0.085 : 0;
      const sink = touched ? 0.045 * display.amount : warning ? 0.055 : 0;
      ELEMENT.position.set(x + drift + shake * 0.18, y - t * t * 6.1 - press - sink, z);
      ELEMENT.rotation.set(shake + t * 4.2, (falling ? t * 0.6 : 0), shake * 0.5 + t * 1.42);
      ELEMENT.scale.setScalar(size);
      ELEMENT.updateMatrix();
      atHeight(tops, index, -0.055);
      atHeight(edges, index, -0.244);
      TINT.copy(color);
      if (touched) TINT.lerp(flash ? FLASH : SCORCH, flash ? 0.72 : 0.50 + 0.30 * display.amount);
      if (warning) {
        const beat = 0.5 + 0.5 * Math.sin(renderTick * 2.1);
        TINT.copy(CHAR).lerp(PULSE, beat * 0.65);
      } else if (falling) {
        TINT.lerp(CHAR, 0.72);
      }
      tops.setColorAt(index, TINT);
      edges.setColorAt(
        index,
        warning || falling ? EDGE_WARN : touched ? TINT.copy(SKIN).lerp(EDGE_SCORCH, 0.35 + 0.45 * display.amount) : SKIN,
      );
      const marked = standing && !warning;
      const decals = [pad === 'spring' && marked, pad === 'blast' && marked, touched && !pad, warning, flash];
      [springs, blasts, cracks, warnings, flashes].forEach((mesh, decalIndex) => {
        ELEMENT.scale.setScalar(decals[decalIndex] ? size : 0);
        ELEMENT.updateMatrix();
        atHeight(mesh, index, 0.008 + decalIndex * 0.003);
      });
      if (falling) {
        breakCount++;
        for (let chip = 0; chip < 8 && pieces < MAX_DEBRIS; chip++) {
          const angle = chip * 2.399 + index;
          const radius = 0.14 + t * (0.6 + chip % 3 * 0.37);
          ELEMENT.position.set(x + Math.cos(angle) * radius, y + t * (0.29 + chip % 3 * 0.5) - t * t * (4.5 + chip % 3), z + Math.sin(angle) * radius);
          ELEMENT.rotation.set(angle + t * 12, t * 9, angle * 0.5 + t * 6);
          ELEMENT.scale.setScalar((0.095 + chip % 4 * 0.065) * (1 - t * 0.72));
          ELEMENT.updateMatrix();
          debris.setMatrixAt(pieces, ELEMENT.matrix);
          debris.setColorAt(pieces, chip % 3 === 0 ? color : SKIN);
          pieces++;
        }
      }
      if (display.stage === 'fresh' || display.stage === 'gone') moving.delete(index);
      dirty = true;
    }
    if (dirty) {
      debris.count = pieces;
      for (const mesh of board) {
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
      translucent.forEach((ghost, i) => { ghost.instanceColor = board[i].instanceColor; });
    }
  }
  return {
    update,
    showCutaway(active) { translucent.forEach((mesh) => { mesh.visible = active; }); },
    get breakCount() { return breakCount; },
  };
}
