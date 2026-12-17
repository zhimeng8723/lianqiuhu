import { AREA, BREAK_TICKS, COLORS, DROP_DELAY, FRAME, HEIGHTS, HZ, stepActor } from './simulation.js';

const PHASES = ['countdown', 'playing', 'ended'];
const SCALE = 1000;
const GRAVITY = 22;
const ABYSS = -3.9;
const MAX_PENDING_INPUTS = 60;
const quantized = (value) => Math.round(value * SCALE);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const lerpAngle = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
const integer = (value, low, high) => Number.isSafeInteger(value) && low <= value && value <= high;

function packTiles(tiles) {
  const encoded = [];
  let zeros = 0;
  for (let i = 0; i < tiles.length; i++) {
    const value = tiles[i];
    if (value === 0) {
      zeros++;
    } else {
      if (zeros === 1) encoded.push(0);
      else if (zeros > 1) encoded.push(-zeros);
      zeros = 0;
      encoded.push(value);
    }
  }
  if (zeros === 1) encoded.push(0);
  else if (zeros > 1) encoded.push(-zeros);
  return encoded;
}

function unpackTiles(encoded, count, maxTick) {
  if (!Array.isArray(encoded) || encoded.length > count) return null;
  const tiles = [];
  for (const entry of encoded) {
    if (integer(entry, -count, -1)) {
      const zeros = -entry;
      if (tiles.length + zeros > count) return null;
      for (let i = 0; i < zeros; i++) tiles.push(0);
    } else if (integer(entry, 0, maxTick)) {
      if (tiles.length >= count) return null;
      tiles.push(entry);
    } else {
      return null;
    }
  }
  return tiles.length === count ? tiles : null;
}

function packActor(actor) {
  return [actor.x, actor.y, actor.z, actor.vx, actor.vy, actor.vz, actor.angle].map(quantized)
    .concat(actor.layer, Number(actor.grounded), actor.alive ? 0 : 1, actor.rank ?? 0);
}

export function packWorld(round, acks) {
  return [
    round.tick, round.start, PHASES.indexOf(round.phase),
    round.players.findIndex((actor) => actor.id === round.winner),
    Number(round.tie), packTiles(round.tiles),
    round.players.map((actor) => [
      ...packActor(actor),
      actor.lastJump ?? 0,
      actor.coyote ?? 0,
      actor.buffer ?? 0,
      acks?.get(actor.id) ?? 0,
    ]),
    round.helpers.map((actor) => [...packActor(actor), Number(actor.id.slice(5)), Number(actor.heavy),
      actor.drop?.id ?? -1, actor.drop?.until ?? 0]),
  ];
}

function decodeActor(row, id, name, color) {
  const [x, y, z, vx, vy, vz, angle, layer, grounded, dead, rank] = row;
  if (!row.slice(0, 7).every((value) => integer(value, -40000, 40000)) ||
      !integer(layer, 0, 2) || !integer(grounded, 0, 1) || !integer(dead, 0, 1) || !integer(rank, 0, 4)) return null;
  return { id, name, color, x: x / SCALE, y: y / SCALE, z: z / SCALE,
    vx: vx / SCALE, vy: vy / SCALE, vz: vz / SCALE, angle: angle / SCALE,
    layer, grounded: Boolean(grounded), alive: !dead, rank: rank || null };
}

export function unpackWorld(packet, seats) {
  if (!Array.isArray(packet) || packet.length !== 8) return null;
  const [tick, start, phase, winner, tie, encodedTiles, players, helpers] = packet;
  const count = AREA * HEIGHTS.length;
  if (!integer(tick, 0, 60000) || !integer(start, 0, 300) || !integer(phase, 0, 2) ||
      !integer(winner, -1, seats.length - 1) || !integer(tie, 0, 1) ||
      !Array.isArray(players) || players.length !== seats.length || !Array.isArray(helpers) || helpers.length > 6) return null;
  const tiles = unpackTiles(encodedTiles, count, tick + BREAK_TICKS);
  if (!tiles) return null;
  const actors = players.map((row, i) => {
    if (!Array.isArray(row) || row.length !== 15) return null;
    const base = decodeActor(row, seats[i].id, seats[i].name, COLORS[i]);
    const [, , , , , , , , , , , lastJump, coyote, buffer, ackSeq] = row;
    if (!base || !integer(lastJump, 0, 100000) || !integer(coyote, 0, 3) ||
        !integer(buffer, 0, 4) || !integer(ackSeq, 0, 100000000)) return null;
    return { ...base, lastJump, coyote, buffer, ackSeq };
  });
  const seen = new Set();
  const props = helpers.map((row) => {
    if (!Array.isArray(row) || row.length !== 15) return null;
    const [, , , , , , , , , , , serial, heavy, tile, until] = row;
    if (!integer(serial, 1, 6000) || seen.has(serial) || !integer(heavy, 0, 1) ||
        !integer(tile, -1, count - 1) || !integer(until, 0, tick + DROP_DELAY)) return null;
    seen.add(serial);
    const actor = decodeActor(row, 'drop-' + serial, '', heavy ? '#e49b42' : '#f3c955');
    if (!actor || tile >= 0 && Math.floor(tile / AREA) !== actor.layer) return null;
    return { ...actor, helper: true, heavy: Boolean(heavy), drop: tile >= 0 ? { id: tile, until, layer: actor.layer } : null };
  });
  if (actors.some((actor) => !actor) || props.some((actor) => !actor)) return null;
  return { tick, start, phase: PHASES[phase], winner: seats[winner]?.id ?? null, tie: Boolean(tie), tiles, players: actors, helpers: props };
}

export function createWorldTimeline({ delayTicks = 2.1, maxExtrapolationTicks = 4.5, capacity = 16 } = {}) {
  const history = [];
  const offsets = [];
  let clockOffset = 0;
  let displayTick = null;
  let lastSample = null;
  return {
    push(world, time) {
      if (history.at(-1)?.world.tick >= world.tick) return false;
      history.push({ world, time });
      if (history.length > capacity) history.shift();
      offsets.push(time - world.tick * FRAME);
      if (offsets.length > capacity) offsets.shift();
      clockOffset = Math.min(...offsets);
      if (displayTick === null) {
        displayTick = Math.max(0, world.tick - delayTicks);
        lastSample = time;
      }
      return true;
    },
    get latest() { return history.at(-1)?.world ?? null; },
    sample(now) {
      const newest = history.at(-1);
      if (!newest) return null;
      if (newest.world.phase === 'ended' || history.length < 2) {
        displayTick = newest.world.tick;
        lastSample = lastSample === null ? now : Math.max(lastSample, now);
        return newest.world;
      }
      const elapsed = lastSample === null ? 0 : Math.max(0, now - lastSample);
      const dtTicks = Math.min(8, elapsed / FRAME);
      lastSample = lastSample === null ? now : Math.max(lastSample, now);
      const oldest = history[0].world;
      const target = (now - clockOffset) / FRAME - delayTicks;
      const rate = clamp(1 + (target - dtTicks - displayTick) * 0.12, 0.85, 1.15);
      const advanced = elapsed > 1000 ? Math.max(displayTick, target) : displayTick + dtTicks * rate;
      const maxTick = newest.world.phase === 'playing' ? newest.world.tick + maxExtrapolationTicks : newest.world.tick;
      displayTick = Math.max(displayTick, oldest.tick, Math.min(maxTick, advanced));

      if (displayTick >= newest.world.tick) {
        const extraSeconds = Math.max(0, displayTick - newest.world.tick) / HZ;
        const extrapolate = (actors) => actors.map((actor) => {
          if (!actor.alive || actor.drop || extraSeconds <= 0) return actor;
          const x = actor.x + actor.vx * extraSeconds;
          const z = actor.z + actor.vz * extraSeconds;
          const y = actor.grounded
            ? actor.y
            : Math.max(ABYSS, actor.y + actor.vy * extraSeconds - 0.5 * GRAVITY * extraSeconds * extraSeconds);
          return { ...actor, x, y, z };
        });
        return {
          ...newest.world,
          tick: newest.world.tick,
          players: extrapolate(newest.world.players),
          helpers: extrapolate(newest.world.helpers),
        };
      }

      const upper = history.findIndex(({ world }) => world.tick > displayTick);
      if (upper < 1) return newest.world;
      const before = history[upper - 1].world;
      const after = history[upper].world;
      const ratio = (displayTick - before.tick) / (after.tick - before.tick);
      const interpolate = (actors, next) => actors.map((actor) => {
        const targetActor = next.find((candidate) => candidate.id === actor.id);
        if (!targetActor || !actor.alive || !targetActor.alive) return actor;
        return {
          ...actor,
          x: actor.x + (targetActor.x - actor.x) * ratio,
          y: actor.y + (targetActor.y - actor.y) * ratio,
          z: actor.z + (targetActor.z - actor.z) * ratio,
          angle: lerpAngle(actor.angle, targetActor.angle, ratio),
        };
      });
      return {
        ...before,
        tick: Math.min(newest.world.tick, Math.floor(displayTick)),
        tiles: newest.world.tiles,
        players: interpolate(before.players, after.players),
        helpers: interpolate(before.helpers, after.helpers),
      };
    },
  };
}

export function createLocalPredictor(localId) {
  const pending = [];
  let seq = 0;
  let actor = null;
  let previous = null;
  let tiles = null;
  let latestWorld = null;
  let predictedTick = 0;
  let carry = 0;
  let lastStepAt = null;
  let lastRenderAt = null;
  const offset = { x: 0, y: 0, z: 0 };

  function visualBase() {
    if (!actor) return null;
    const alpha = latestWorld?.phase === 'playing' && previous ? clamp(carry / FRAME, 0, 1) : 1;
    const from = previous ?? actor;
    return {
      x: from.x + (actor.x - from.x) * alpha,
      y: from.y + (actor.y - from.y) * alpha,
      z: from.z + (actor.z - from.z) * alpha,
      angle: lerpAngle(from.angle, actor.angle, alpha),
    };
  }

  function stepOne(input) {
    previous = { ...actor };
    const command = {
      seq: ++seq,
      x: Math.round(input.x * SCALE) / SCALE,
      z: Math.round(input.z * SCALE) / SCALE,
      jump: input.jump,
    };
    pending.push(command);
    if (pending.length > MAX_PENDING_INPUTS) pending.shift();
    predictedTick++;
    stepActor({ tick: predictedTick, tiles }, actor, command);
    actor.alive = true;
    if (actor.y < ABYSS - 0.6) actor.y = ABYSS - 0.6;
    return command;
  }

  return {
    get pendingCount() { return pending.length; },
    get latestSeq() { return seq; },
    reconcile(world, now) {
      latestWorld = world;
      const auth = world.players.find((candidate) => candidate.id === localId);
      if (!auth) return;
      const prevBase = visualBase();
      const prevVisual = prevBase
        ? { x: prevBase.x + offset.x, y: prevBase.y + offset.y, z: prevBase.z + offset.z }
        : null;
      const ackSeq = auth.ackSeq ?? 0;
      while (pending.length && pending[0].seq <= ackSeq) pending.shift();
      actor = { ...auth };
      tiles = world.tiles.slice();
      predictedTick = world.tick;
      if (world.phase !== 'playing' || !auth.alive) {
        pending.length = 0;
        previous = { ...actor };
        offset.x = offset.y = offset.z = 0;
        carry = 0;
        lastStepAt = now;
        return;
      }
      previous = { ...actor };
      for (const command of pending) {
        previous = { ...actor };
        predictedTick++;
        stepActor({ tick: predictedTick, tiles }, actor, command);
        actor.alive = true;
        if (actor.y < ABYSS - 0.6) actor.y = ABYSS - 0.6;
      }
      if (lastStepAt === null) lastStepAt = now;
      const nextBase = visualBase();
      if (prevVisual && nextBase) {
        const dx = prevVisual.x - nextBase.x;
        const dy = prevVisual.y - nextBase.y;
        const dz = prevVisual.z - nextBase.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq > 6.25 || distSq <= 0.0001) {
          offset.x = offset.y = offset.z = 0;
        } else {
          offset.x = dx;
          offset.y = dy;
          offset.z = dz;
        }
      } else {
        offset.x = offset.y = offset.z = 0;
      }
    },
    advance(now, input) {
      const auth = latestWorld?.players.find((candidate) => candidate.id === localId);
      if (!latestWorld || latestWorld.phase !== 'playing' || !actor || !auth?.alive) {
        lastStepAt = now;
        carry = 0;
        return 0;
      }
      if (lastStepAt === null) {
        lastStepAt = now;
        return 0;
      }
      const dt = Math.min(200, Math.max(0, now - lastStepAt));
      if (dt <= 0) return 0;
      lastStepAt = now;
      carry += dt;
      let added = 0;
      while (carry >= FRAME) {
        carry -= FRAME;
        stepOne(input);
        added++;
      }
      return added;
    },
    recentCommands(limit = 8) {
      return pending.slice(-limit).map((command) => [command.seq, command.x, command.z, command.jump]);
    },
    apply(sampledWorld, now) {
      if (!sampledWorld || !actor || sampledWorld.phase === 'ended') return sampledWorld;
      const auth = latestWorld?.players.find((candidate) => candidate.id === localId);
      if (!auth?.alive) return sampledWorld;
      const dt = lastRenderAt === null ? 0 : Math.min(0.1, Math.max(0, (now - lastRenderAt) / 1000));
      if (lastRenderAt === null || now > lastRenderAt) lastRenderAt = now;
      if (dt > 0 && (offset.x || offset.y || offset.z)) {
        const decay = Math.exp(-16 * dt);
        offset.x *= decay;
        offset.y *= decay;
        offset.z *= decay;
        if (offset.x * offset.x + offset.y * offset.y + offset.z * offset.z < 0.00001) {
          offset.x = offset.y = offset.z = 0;
        }
      }
      const base = visualBase();
      if (!base) return sampledWorld;
      const localPose = {
        ...actor,
        x: base.x + offset.x,
        y: base.y + offset.y,
        z: base.z + offset.z,
        angle: base.angle,
      };
      const mergedTiles = sampledWorld.tiles.slice();
      const maxVisualDeadline = sampledWorld.tick + BREAK_TICKS;
      if (tiles) {
        for (let i = 0; i < mergedTiles.length; i++) {
          if (mergedTiles[i] === 0 && tiles[i] > 0) {
            mergedTiles[i] = Math.min(tiles[i], maxVisualDeadline);
          }
        }
      }
      return {
        ...sampledWorld,
        tiles: mergedTiles,
        players: sampledWorld.players.map((candidate) => (candidate.id === localId ? localPose : candidate)),
      };
    },
  };
}
