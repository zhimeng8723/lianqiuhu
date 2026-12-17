export const BOARD = 12;
export const AREA = BOARD * BOARD;
export const HEIGHTS = [0, 2.7, 5.4];
export const HZ = 30;
export const FRAME = 1000 / HZ;
export const BREAK_TICKS = 66;
export const WARNING_TICKS = 18;
export const DROP_DELAY = 36;
export const COLLAPSE_TIMES = [18, 32, 46].map((seconds) => seconds * HZ);

const EMPTY_INPUT = { x: 0, z: 0, jump: 0 };
const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const SPAWNS = [[3, 3], [8, 3], [3, 8], [8, 8]];
export const COLORS = ['#3b8ddb', '#e67057', '#64a65c', '#a682d9'];
const GRAVITY = 22;
const SPEED = 3.75;
const JUMP = 6.85;
const ABYSS = -3.9;

export const center = (cell) => cell - (BOARD - 1) / 2;
const cellAt = (coordinate) => Math.floor(coordinate + BOARD / 2);
const inside = (x, z) => x >= 0 && x < BOARD && z >= 0 && z < BOARD;
export const tileId = (layer, x, z) => layer * AREA + z * BOARD + x;
export const tilePosition = (index) => {
  const cell = index % AREA;
  return { x: center(cell % BOARD), z: center(Math.floor(cell / BOARD)), layer: Math.floor(index / AREA) };
};

export function tileAt(layer, x, z) {
  const col = cellAt(x);
  const row = cellAt(z);
  return inside(col, row) ? tileId(layer, col, row) : -1;
}

export function intact(state, id, grace = 0) {
  return id >= 0 && (state.tiles[id] === 0 || state.tiles[id] > state.tick + grace);
}

// Mirror the layout so every spawn starts equally close to each kind of pad.
export function padAt(id) {
  if (id < 0) return null;
  const col = id % BOARD;
  const row = Math.floor(id / BOARD) % BOARD;
  const x = Math.min(col, BOARD - 1 - col);
  const z = Math.min(row, BOARD - 1 - row);
  const flip = Math.floor(id / AREA) % 2;
  if ((x === 2 && z === 3) || (x === 4 && z === 5)) return flip ? 'blast' : 'spring';
  if ((x === 3 && z === 2) || (x === 1 && z === 4)) return flip ? 'spring' : 'blast';
  return null;
}

function random(state) {
  state.seed = (Math.imul(state.seed, 1664525) + 1013904223) >>> 0;
  return state.seed / 4294967296;
}

function buildActor(seat, index, count) {
  const [x, z] = SPAWNS[count === 2 && index === 1 ? 3 : index];
  return {
    id: seat.id, name: seat.name, cpu: Boolean(seat.cpu), color: COLORS[index],
    x: center(x), z: center(z), y: HEIGHTS[2],
    vx: 0, vz: 0, vy: 0, angle: 0, layer: 2, grounded: true,
    alive: true, rank: null, lastJump: 0, buffer: 0, coyote: 0, target: null,
    disconnectedAt: null, forfeit: false,
  };
}

export function createRound(seats, seed = 41, countdown = HZ * 3) {
  return {
    phase: 'countdown', tick: 0, start: countdown, seed: seed >>> 0,
    nextDrop: countdown + HZ * 8, serial: 0, winner: null, tie: false,
    tiles: Array(3 * AREA).fill(0), players: seats.map((seat, i) => buildActor(seat, i, seats.length)),
    helpers: [],
  };
}

export function cleanInput(value) {
  if (!value || typeof value !== 'object') return EMPTY_INPUT;
  const axis = (n) => typeof n === 'number' && Number.isFinite(n) ? Math.max(-1, Math.min(1, n)) : 0;
  return { x: axis(value.x), z: axis(value.z), jump: Number.isSafeInteger(value.jump) && value.jump >= 0 ? value.jump : 0 };
}

function markTile(state, id, duration = BREAK_TICKS) {
  if (id >= 0 && state.tiles[id] === 0) state.tiles[id] = state.tick + duration;
}

function shortenFuse(state, id, ticks) {
  if (intact(state, id)) state.tiles[id] = Math.min(state.tiles[id] || Infinity, state.tick + ticks);
}

function blastCross(state, actor, origin) {
  const { x, z } = tilePosition(origin);
  shortenFuse(state, origin, 8);
  for (const [dx, dz] of DIRECTIONS) {
    for (let n = 1; n <= 2; n++) {
      shortenFuse(state, tileAt(actor.layer, x + dx * n, z + dz * n), 10 + n * 5);
    }
  }
}

function collapseRing(state, ring) {
  for (let z = ring; z < BOARD - ring; z++) {
    for (let x = ring; x < BOARD - ring; x++) {
      if (Math.min(x, z, BOARD - 1 - x, BOARD - 1 - z) !== ring) continue;
      for (let layer = 0; layer < HEIGHTS.length; layer++) {
        shortenFuse(state, tileId(layer, x, z), HZ + layer * 3);
      }
    }
  }
}

function chooseTarget(state, actor) {
  const startX = cellAt(actor.x);
  const startZ = cellAt(actor.z);
  const choices = [];
  const layer = actor.layer;
  for (const [dx, dz] of DIRECTIONS) {
    const near = tileAt(layer, center(startX + dx), center(startZ + dz));
    const jump = !intact(state, near, 5);
    const spring = !actor.helper && padAt(tileId(layer, startX, startZ)) === 'spring';
    let id = jump ? tileAt(layer, center(startX + dx * 2), center(startZ + dz * 2)) : near;
    if (jump && spring && !intact(state, id, 20)) {
      id = tileAt(layer, center(startX + dx * 3), center(startZ + dz * 3));
    }
    if (!intact(state, id, jump ? 20 : 8)) continue;
    const target = tilePosition(id);
    const momentum = Math.abs(actor.vx) + Math.abs(actor.vz) > 0.3 ? (actor.vx * dx + actor.vz * dz) / SPEED : 0;
    const pressure = state.players.reduce((sum, other) => {
      if (other === actor || !other.alive || other.layer !== layer) return sum;
      return sum + (Math.hypot(target.x - other.x, target.z - other.z) < 1.4 ? 0.5 : 0);
    }, 0);
    choices.push({ ...target, id, jump, score: random(state) * 1.25 + momentum * 0.48 - pressure - (state.tiles[id] ? 0.5 : 0) - (jump ? 0.3 : 0) });
  }
  choices.sort((a, b) => b.score - a.score);
  return choices[0] ?? null;
}

function computerInput(state, actor) {
  let target = actor.target;
  let jump = actor.lastJump;
  if (actor.grounded && (!target || target.layer !== actor.layer ||
      Math.hypot(target.x - actor.x, target.z - actor.z) < 0.17 || !intact(state, target.id, 4))) {
    target = actor.target = chooseTarget(state, actor);
    if (target?.jump) jump++;
    else if (target && !actor.helper && padAt(tileAt(actor.layer, actor.x, actor.z)) === 'blast' &&
      state.players.some((other) => other !== actor && other.alive && other.layer === actor.layer &&
        Math.hypot(other.x - actor.x, other.z - actor.z) < 2.6)) jump++;
  }
  if (!target || (actor.layer !== target.layer && actor.vy < 0)) return { x: 0, z: 0, jump };
  const dx = target.x - actor.x;
  const dz = target.z - actor.z;
  const length = Math.hypot(dx, dz);
  if (length < 0.04) return { x: 0, z: 0, jump };
  const pace = target.jump ? 1 : actor.helper ? (actor.heavy ? 0.62 : 0.78) : 0.8 + (actor.id.charCodeAt(actor.id.length - 1) % 4) * 0.047;
  return { x: dx / length * pace, z: dz / length * pace, jump };
}

export function stepActor(state, actor, input) {
  const magnitude = Math.max(1, Math.hypot(input.x, input.z));
  actor.vx = input.x * SPEED / magnitude;
  actor.vz = input.z * SPEED / magnitude;
  if (Math.hypot(actor.vx, actor.vz) > 0.1) actor.angle = Math.atan2(actor.vx, actor.vz);

  if (input.jump !== actor.lastJump) {
    actor.lastJump = input.jump;
    actor.buffer = 4;
  }
  const wasGrounded = actor.grounded;
  if (wasGrounded) actor.coyote = 3;
  if (actor.buffer > 0 && actor.coyote > 0) {
    const origin = tileAt(actor.layer, actor.x, actor.z);
    const pad = !actor.helper && wasGrounded && intact(state, origin) ? padAt(origin) : null;
    if (pad === 'blast') blastCross(state, actor, origin);
    actor.vy = pad === 'spring' ? 10.6 : JUMP;
    actor.grounded = false;
    actor.coyote = 0;
    actor.buffer = 0;
  }
  if (!actor.grounded) actor.coyote = Math.max(0, actor.coyote - 1);
  actor.buffer = Math.max(0, actor.buffer - 1);
  actor.x += actor.vx / HZ;
  actor.z += actor.vz / HZ;

  if (actor.grounded) {
    const id = tileAt(actor.layer, actor.x, actor.z);
    if (intact(state, id)) {
      markTile(state, id);
      return;
    }
    actor.grounded = false;
    actor.vy = 0;
  }

  const previous = actor.y;
  actor.vy -= GRAVITY / HZ;
  actor.y += actor.vy / HZ;
  if (actor.vy <= 0) {
    for (let layer = HEIGHTS.length - 1; layer >= 0; layer--) {
      const height = HEIGHTS[layer];
      const id = tileAt(layer, actor.x, actor.z);
      if (previous >= height && actor.y <= height && intact(state, id)) {
        actor.y = height;
        actor.vy = 0;
        actor.layer = layer;
        actor.grounded = true;
        markTile(state, id);
        break;
      }
    }
  }
  actor.alive = actor.y > ABYSS;
}

function spawnDrop(state, alive) {
  const capacity = Math.min(alive.length > 2 ? 3 : 2, 6 - state.helpers.length);
  if (capacity <= 0) return;
  const targets = new Set(state.helpers.filter((actor) => actor.drop).map((actor) => actor.drop.id));
  const candidates = [];
  for (let cell = 0; cell < AREA; cell++) {
    for (let layer = 2; layer >= 0; layer--) {
      const id = layer * AREA + cell;
      if (!intact(state, id)) continue;
      const { x, z } = tilePosition(id);
      if (state.tiles[id] === 0 && !targets.has(id) && alive.every((actor) => Math.hypot(x - actor.x, z - actor.z) > 1.5)) {
        const relevant = alive.some((actor) => actor.layer === layer && Math.hypot(x - actor.x, z - actor.z) < 5);
        candidates.push({ id, x, z, layer, score: random(state) + (relevant ? 0.65 : 0) });
      }
      break;
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  for (const choice of candidates.slice(0, capacity)) {
    const heavy = ++state.serial % 4 === 0;
    state.helpers.push({
      id: 'drop-' + state.serial, name: '', cpu: true, helper: true, heavy,
      color: heavy ? '#e49b42' : '#f3c955', alive: true, grounded: false,
      x: choice.x, z: choice.z, y: HEIGHTS[choice.layer] + 5,
      layer: choice.layer, angle: 0, vx: 0, vz: 0, vy: 0,
      lastJump: 0, coyote: 0, buffer: 0, target: null,
      drop: { id: choice.id, until: state.tick + DROP_DELAY, layer: choice.layer },
    });
  }
}

function moveHelper(state, actor) {
  if (!actor.drop) {
    stepActor(state, actor, computerInput(state, actor));
    return;
  }
  const { id, until, layer } = actor.drop;
  if (state.tick < until) {
    actor.y = HEIGHTS[layer] + 5 * (until - state.tick) / DROP_DELAY;
    return;
  }
  actor.drop = null;
  actor.alive = intact(state, id);
  actor.grounded = actor.alive;
  actor.y = HEIGHTS[layer];
  if (actor.alive) markTile(state, id, actor.heavy ? 42 : BREAK_TICKS);
}

export function forfeitPlayer(state, id) {
  const actor = state?.players.find((seat) => seat.id === id);
  if (actor?.alive) actor.forfeit = true;
}

export function advanceRound(state, inputs = {}) {
  if (state.phase === 'ended') return state;
  state.tick++;
  if (state.phase === 'countdown') {
    if (state.tick < state.start) return state;
    state.phase = 'playing';
    for (const actor of state.players) {
      actor.lastJump = cleanInput(inputs[actor.id]).jump;
      markTile(state, tileAt(2, actor.x, actor.z));
    }
    return state;
  }

  const ring = COLLAPSE_TIMES.indexOf(state.tick - state.start);
  if (ring >= 0) collapseRing(state, ring);
  const before = state.players.filter((actor) => actor.alive);
  for (const actor of before) {
    if (actor.forfeit) actor.alive = false;
    else stepActor(state, actor, actor.cpu ? computerInput(state, actor) : cleanInput(inputs[actor.id]));
  }
  const alive = before.filter((actor) => actor.alive);
  for (const actor of before) if (!actor.alive) actor.rank = alive.length + 1;
  if (alive.length <= 1) {
    state.phase = 'ended';
    state.winner = alive[0]?.id ?? null;
    state.tie = alive.length === 0;
    if (alive[0]) alive[0].rank = 1;
    return state;
  }

  if (state.tick >= state.nextDrop) {
    spawnDrop(state, alive);
    state.nextDrop += HZ * 8;
  }
  for (const actor of state.helpers) moveHelper(state, actor);
  state.helpers = state.helpers.filter((actor) => actor.alive);
  return state;
}
