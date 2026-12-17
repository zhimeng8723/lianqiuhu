// G 区爆破战，房主和单人使用同一个规则引擎。
import { createAnchorPool, createFixedLayout, createSiteCover, districtNav, roundLayout } from './layout.js';
import { collidesSolid, polygonBounds, siteAt, moveActor, nearObjective, raycastWalls, surfaceAt } from './map.js';
import { BACKPACKS, C4, DEFAULT_BACKPACK, GRENADE, KNIFE, SMOKE, THROWABLES, WEAPONS, applyDamage, getWeapon, isBackpack, isFirearm, isThrowable, nextThrowable, throwableMask } from './weapons.js';
import { stepThrowables, throwUtility } from './throwables.js';
import { NavGrid } from './nav.js';

export const STEP_MS = 50; // 20 Hz 权威步进
export const TEAM_SIZE = 5;
export const MAX_PLAYERS = 10;
export const WIN_ROUNDS = 5;
export const ROUND_TIME_TICKS = 150_000 / STEP_MS;
export const FREEZE_TICKS = 3 * 20;
export const ROUND_END_TICKS = 4 * 20;
export const FUSE_TICKS = 30_000 / STEP_MS;
export const PLANT_TICKS = 3.0 * 20;
export const DEFUSE_TICKS = 4.0 * 20;
export const BOMB_PICKUP_RADIUS = 2;
export const BOMB_DEFUSE_RADIUS = 2.6;
const PLANT_REACH_M = 1.2;
export const GRAVITY = 22;
export const JUMP_SPEED = 7.4;
export const BACKPACK_RADIUS_M = 10;
export const FLAG_VACANT = 128;
export const FLAG_CAN_CHANGE_BACKPACK = 256;

// 按钮位掩码
export const BTN_FIRE = 1;
export const BTN_JUMP = 2;
export const BTN_CROUCH = 4;
export const BTN_RELOAD = 8;
export const BTN_USE = 16;
export const BTN_SCOPE = 128; // 枪械瞄准 / 开镜

// 阶段编码
export const PHASE_FREEZE = 0;
export const PHASE_LIVE = 1;
export const PHASE_ROUND_END = 2;
export const PHASE_MATCH_END = 3;

// 炸弹状态
export const BOMB_CARRIED = 0;
export const BOMB_DROPPED = 1;
export const BOMB_PLANTED = 2;
export const BOMB_DEFUSED = 3;
export const BOMB_DETONATED = 4;

// 结算原因编码
export const REASON_NONE = 0;
export const REASON_CT_ELIM = 1;
export const REASON_T_ELIM = 2;
export const REASON_DETONATED = 3;
export const REASON_DEFUSED = 4;
export const REASON_TIME_UP = 5;

export const idleInput = (yaw = 0, weapon = 0, pitch = 0) => [0, 0, yaw, pitch, 0, weapon];

export function packWeaponTap(weaponId, tapSerial) {
  return (tapSerial << 4) | (weaponId & 15);
}
export function unpackWeaponId(packed) {
  return packed & 15;
}
export function unpackTapSerial(packed) {
  return packed >> 4;
}

export function validInput(v) {
  return (
    Array.isArray(v) &&
    (v.length === 6 || (v.length === 7 && Number.isSafeInteger(v[6]) && v[6] >= 0)) &&
    v.every(Number.isFinite) &&
    Math.abs(v[0]) <= 1.01 &&
    Math.abs(v[1]) <= 1.01 &&
    Math.abs(v[2]) <= Math.PI + 0.01 &&
    Math.abs(v[3]) <= 1.26 &&
    Number.isInteger(v[4]) &&
    v[4] >= 0 &&
    v[4] <= 255 &&
    Number.isSafeInteger(v[5]) &&
    v[5] >= 0 &&
    v[5] < 1e8
  );
}

export function direction(yaw, pitch) {
  const cp = Math.cos(pitch);
  return [Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp];
}

function nextRand(world) {
  world.rng = (Math.imul(world.rng, 1664525) + 1013904223) >>> 0;
  return world.rng / 4294967296;
}

const DEFAULT_CT_NAMES = ['深蓝猎手', '苍穹卫士', '铁壁特勤', '银翼先锋', '寒霜狙手'];
const DEFAULT_T_NAMES = ['夜影', '暴风', '影子K', '赤焰突袭', '暗鸦'];

export function createMatch({
  names = null,
  isBotMask = null,
  emptyMask = null,
  weapons = null,
  seed = 1337,
  winRounds = WIN_ROUNDS,
  terrain = null,
  boundary,
  center = terrain?.cfCourse?.center,
  layoutAnchors = terrain?.cfCourse?.layoutAnchors,
} = {}) {
  const nav = districtNav(terrain, boundary);
  const bounds = polygonBounds(boundary);
  const origin = center ?? [(bounds.minX + bounds.maxX) / 2, (bounds.minZ + bounds.maxZ) / 2];
  const anchorPool = layoutAnchors ? null : createAnchorPool(nav, origin, seed);
  const layout = layoutAnchors ? createFixedLayout(nav, origin, layoutAnchors) : null;
  const players = [];
  for (let i = 0; i < MAX_PLAYERS; i++) {
    const team = i < TEAM_SIZE ? 0 : 1;
    const slotInTeam = i % TEAM_SIZE;
    const backpack = weapons?.[i] ?? slotInTeam % BACKPACKS.length;
    const defaultName = team === 0 ? DEFAULT_CT_NAMES[slotInTeam] : DEFAULT_T_NAMES[slotInTeam];
    players.push({
      id: i,
      team,
      slotInTeam,
      name: names?.[i] || defaultName,
      isBot: isBotMask ? Boolean(isBotMask[i]) : i !== 0,
      vacant: Boolean(emptyMask?.[i]),
      backpack: isBackpack(backpack) ? backpack : DEFAULT_BACKPACK,
      inventory: [],
      x: 0, y: 0, z: 0,
      vy: 0,
      yaw: 0,
      pitch: 0,
      hp: 100,
      ac: 100,
      alive: true,
      crouch: false,
      scoped: false,
      reloadUntil: 0,
      nextFireTick: 0,
      shotTick: -100,
      burstCount: 0,
      lastTapSerial: 0,
      kills: 0,
      deaths: 0,
      damageDealt: 0,
      lastAttackerYaw: 0,
      lastDamagedTick: -100,
      lastHitTick: -100,
      lastHitCode: 0, // 0=无, 1=命中身体, 2=强命中, 3=击杀, 4=强命中击杀
      actionTicks: 0,
      actionType: 0,
    });
  }

  const world = {
    tick: 0,
    rng: seed >>> 0 || 1,
    winRounds,
    baseTerrain: terrain,
    boundary, nav, anchorPool, layout,
    phase: PHASE_FREEZE,
    round: 1,
    ctScore: 0,
    tScore: 0,
    phaseTicksLeft: FREEZE_TICKS,
    matchWinner: -1,
    roundWinner: -1,
    roundReason: REASON_NONE,
    players,
    bomb: null,
    events: [],
    killFeed: [],
  };

  resetRound(world, 1);
  return world;
}

export function resetRound(world, roundNumber) {
  world.round = roundNumber;
  world.phase = PHASE_FREEZE;
  world.phaseTicksLeft = FREEZE_TICKS;
  world.roundWinner = -1;
  world.roundReason = REASON_NONE;
  world.events.push({ type: 'round_start', round: roundNumber });

  if (world.anchorPool) world.layout = roundLayout(world.anchorPool, roundNumber);
  if (!world.terrain || world.anchorPool) {
    const base = world.baseTerrain;
    world.terrain = {
      surface: base?.surface && ((...args) => base.surface(...args)),
      buildingAt: base?.buildingAt && ((...args) => base.buildingAt(...args)),
      cover: createSiteCover(world.layout.points, base, world.boundary),
    };
    world.nav = new NavGrid(world.terrain, world.boundary, districtNav(base, world.boundary));
  }
  world.throwables = [];

  for (const p of world.players) {
    const spawn = world.layout.spawns[p.team][p.slotInTeam];
    const sy = surfaceAt(spawn.x, spawn.z, spawn.y, world.terrain) ?? spawn.y;
    p.x = spawn.x;
    p.y = sy;
    p.z = spawn.z;
    p.vy = 0;
    p.yaw = spawn.yaw;
    p.pitch = 0;
    p.hp = p.vacant ? 0 : 100;
    p.ac = p.vacant ? 0 : 100;
    p.alive = !p.vacant;
    p.crouch = false;
    p.scoped = false;
    p.inventory = [];
    equipBackpack(p, p.backpack);
    p.firedThisRound = false;
    p.flashUntil = 0;
    p.utilityTick = -100;
    p.reloadUntil = 0;
    p.nextFireTick = world.tick;
    p.burstCount = 0;
    p.actionTicks = 0;
    p.actionType = 0;
  }

  const attackers = world.players.filter(p => p.team === 1 && p.alive);
  const humanAttackers = attackers.filter(p => !p.isBot);
  const carriers = humanAttackers.length ? humanAttackers : attackers;
  world.bomb = {
    state: BOMB_CARRIED, x: 0, y: 0, z: 0,
    carrierId: carriers[(roundNumber - 1) % carriers.length]?.id ?? TEAM_SIZE,
    siteIndex: -1,
    ticksLeft: FUSE_TICKS,
    progress: 0,
    actorId: -1,
  };
}

function equipBackpack(p, backpack) {
  const { primary, secondary } = BACKPACKS[backpack];
  p.backpack = backpack;
  for (const id of [primary, secondary, KNIFE, ...THROWABLES, C4]) {
    const w = getWeapon(id);
    p.inventory[id] ??= { ammo: w.magSize, reserve: w.reserve };
  }
  p.weapon = primary;
  p.reloadUntil = 0;
  p.scoped = false;
}

function canChangeBackpack(world, p) {
  if (!p.alive || p.firedThisRound || world.phase > PHASE_LIVE) return false;
  const spawn = world.layout.points[2 + p.team];
  return Math.hypot(p.x - spawn[0], p.y - spawn[1], p.z - spawn[2]) <= BACKPACK_RADIUS_M;
}

function applyEquipment(world, p, packed, request = 0) {
  const backpack = request % BACKPACKS.length;
  if (Math.floor(request / BACKPACKS.length) === world.round &&
      backpack !== p.backpack && canChangeBackpack(world, p)) {
    equipBackpack(p, backpack);
  }

  const id = unpackWeaponId(packed);
  if (isThrowable(id) && !p.inventory[id].ammo) return false;
  const { primary, secondary } = BACKPACKS[p.backpack];
  const hasBomb = world.bomb.state === BOMB_CARRIED && world.bomb.carrierId === p.id;
  if (id === primary || id === secondary || id === KNIFE || isThrowable(id) || (id === C4 && hasBomb)) switchWeapon(world, p, id);
  if (p.weapon === C4 && !hasBomb) switchWeapon(world, p, primary);
  return true;
}

function switchWeapon(world, p, id) {
  if (id === p.weapon) return;
  p.weapon = id;
  p.reloadUntil = 0;
  p.scoped = false;
  if (isFirearm(id)) p.nextFireTick = Math.max(p.nextFireTick, world.tick + 4);
}

export function distanceDamageMultiplier(dist, range) {
  if (!Number.isFinite(dist) || !Number.isFinite(range) || range <= 0) return 1;
  const t = Math.min(1, Math.max(0, dist / range));
  return 1 - 0.3 * t;
}

function castBullet(world, shooter, yaw, pitch, weapon, terrainRaycast) {
  const eyeY = shooter.y + (shooter.crouch ? 1.18 : 1.62);
  const [dx, dy, dz] = direction(yaw, pitch);
  const wallDist = raycastWalls(shooter.x, eyeY, shooter.z, dx, dy, dz, weapon.range, world.terrain, terrainRaycast);

  let bestTarget = null;
  let bestDist = wallDist;
  let bestHeadshot = false;
  for (const target of world.players) {
    if (!target.alive || target.team === shooter.team) continue;
    const tx = target.x - shooter.x, tz = target.z - shooter.z;
    const planar = dx * dx + dz * dz;
    if (planar < 1e-6) continue;
    const distance = (tx * dx + tz * dz) / planar;
    if (distance < 0.15 || distance >= bestDist) continue;
    const height = eyeY + dy * distance - target.y;
    const maxHeight = target.crouch ? 1.42 : 1.88;
    if (height < 0 || height > maxHeight) continue;
    const lateral = Math.hypot(tx - dx * distance, tz - dz * distance);
    if (lateral > 0.52) continue;
    const headBottom = target.crouch ? 1.08 : 1.52;
    bestDist = distance;
    bestTarget = target;
    bestHeadshot = height >= headBottom && lateral <= 0.30;
  }

  return {
    hitTarget: bestTarget,
    headshot: bestHeadshot,
    dist: bestDist,
    endX: shooter.x + dx * bestDist,
    endY: eyeY + dy * bestDist,
    endZ: shooter.z + dz * bestDist,
  };
}

function recordKill(world, killer, victim, weaponId, strongHit) {
  if (killer && killer.team !== victim.team) killer.kills++;
  victim.deaths++;
  const entry = {
    tick: world.tick,
    killerId: killer ? killer.id : -1,
    killerName: killer ? killer.name : '试炼',
    killerTeam: killer ? killer.team : 1,
    victimId: victim.id,
    victimName: victim.name,
    victimTeam: victim.team,
    weaponId,
    strongHit: Boolean(strongHit),
  };
  world.killFeed.push(entry);
  if (world.killFeed.length > 5) world.killFeed.shift();
  world.events.push({ type: 'kill', ...entry });


}

function hitPlayer(world, attacker, target, weaponId, damage, headshot = false) {
  const previousArmor = target.ac;
  const { killed, hpLost } = applyDamage(target, damage * (attacker.isBot ? 0.5 : 1));
  const strongHit = Boolean(headshot) || Math.ceil(target.ac / 25) < Math.ceil(previousArmor / 25);
  attacker.damageDealt += hpLost;
  attacker.lastHitTick = world.tick;
  attacker.lastHitCode = killed ? (strongHit ? 4 : 3) : strongHit ? 2 : 1;
  target.lastDamagedTick = world.tick;
  target.lastAttackerYaw = Math.atan2(attacker.x - target.x, -(attacker.z - target.z));
  if (killed) recordKill(world, attacker, target, weaponId, strongHit);
  return { killed, strongHit, hpLost };
}

function finishRound(world, winnerTeam, reason) {
  if (world.phase === PHASE_ROUND_END || world.phase === PHASE_MATCH_END) return;
  world.roundWinner = winnerTeam;
  world.roundReason = reason;
  world.bomb.progress = 0;
  world.bomb.actorId = -1;
  if (winnerTeam === 0) world.ctScore++;
  else world.tScore++;

  world.events.push({ type: 'round_end', winner: winnerTeam, reason });

  if (world.ctScore >= world.winRounds || world.tScore >= world.winRounds) {
    world.phase = PHASE_MATCH_END;
    world.matchWinner = world.ctScore >= world.winRounds ? 0 : 1;
    world.phaseTicksLeft = 0;
    world.events.push({ type: 'match_end', winner: world.matchWinner });
  } else {
    world.phase = PHASE_ROUND_END;
    world.phaseTicksLeft = ROUND_END_TICKS;
  }
}

function stepBomb(world) {
  const { bomb, players } = world;
  bomb.progress = 0;
  bomb.actorId = -1;
  if (bomb.state === BOMB_CARRIED) {
    const carrier = players[bomb.carrierId];
    if (!carrier.alive) {
      bomb.state = BOMB_DROPPED;
      bomb.carrierId = -1;
      bomb.x = carrier.x;
      bomb.y = surfaceAt(carrier.x, carrier.z, carrier.y, world.terrain) ?? carrier.y;
      bomb.z = carrier.z;
      return;
    }
    if (carrier.actionType !== 1) return;
    bomb.progress = carrier.actionTicks / PLANT_TICKS;
    bomb.actorId = carrier.id;
    if (carrier.actionTicks < PLANT_TICKS) return;

    const site = siteAt(carrier.x, carrier.y, carrier.z, world.layout.sites);
    const x = carrier.x + Math.sin(carrier.yaw) * PLANT_REACH_M;
    const z = carrier.z - Math.cos(carrier.yaw) * PLANT_REACH_M;
    const y = surfaceAt(x, z, carrier.y, world.terrain);
    // Set the device ahead of the player where it can rest on the same clear site.
    const canReach = y !== null && y > 0.2 && Math.abs(y - carrier.y) <= 0.35 &&
      siteAt(x, y, z, world.layout.sites) === site &&
      !collidesSolid(x, y, z, 0.55, 0.45, world.terrain, world.boundary);
    const position = canReach ? { x, y, z } : { x: carrier.x, y: carrier.y, z: carrier.z };
    Object.assign(bomb, {
      state: BOMB_PLANTED, carrierId: -1, siteIndex: world.layout.sites.indexOf(site),
      ...position, progress: 0, actorId: -1,
    });
    carrier.actionTicks = 0;
    carrier.actionType = 0;
    if (carrier.weapon === C4) switchWeapon(world, carrier, BACKPACKS[carrier.backpack].primary);
    world.events.push({ type: 'bomb_planted', site: site.id, playerId: carrier.id });
    return;
  }

  if (bomb.state === BOMB_DROPPED) {
    const nextCarrier = players.find(p => p.alive && p.team === 1 && nearObjective(p, bomb, BOMB_PICKUP_RADIUS));
    if (nextCarrier) {
      bomb.state = BOMB_CARRIED;
      bomb.carrierId = nextCarrier.id;
    }
    return;
  }

  let defuser = null;
  for (const player of players) {
    if (player.alive && player.actionType === 2 && (!defuser || player.actionTicks > defuser.actionTicks)) defuser = player;
  }
  if (defuser) {
    if (defuser.actionTicks >= DEFUSE_TICKS) {
      bomb.state = BOMB_DEFUSED;
      world.events.push({ type: 'bomb_defused', playerId: defuser.id });
      finishRound(world, 0, REASON_DEFUSED);
      return;
    }
    bomb.progress = defuser.actionTicks / DEFUSE_TICKS;
    bomb.actorId = defuser.id;
  }

  if (--bomb.ticksLeft <= 0) {
    bomb.state = BOMB_DETONATED;
    finishRound(world, 1, REASON_DETONATED);
  }
}

export function stepMatch(world, inputs, terrainRaycast = null) {
  world.events = [];
  if (world.phase === PHASE_MATCH_END) return;

  world.tick++;
  const dt = STEP_MS / 1000;

  if (world.phase === PHASE_FREEZE) {
    for (let i = 0; i < MAX_PLAYERS; i++) {
      const p = world.players[i];
      const v = inputs[i];
      if (!p.alive || !validInput(v)) continue;
      p.yaw = v[2];
      p.pitch = v[3];
      applyEquipment(world, p, v[5], v[6]);
      p.lastTapSerial = Math.max(p.lastTapSerial, unpackTapSerial(v[5]));
    }
    world.phaseTicksLeft--;
    if (world.phaseTicksLeft <= 0) {
      world.phase = PHASE_LIVE;
      world.phaseTicksLeft = ROUND_TIME_TICKS;
      world.events.push({ type: 'round_live' });
    }
    return;
  }

  if (world.phase === PHASE_ROUND_END) {
      world.phaseTicksLeft--;
    if (world.phaseTicksLeft <= 0) resetRound(world, world.round + 1);
    return;
  }

  const { bomb } = world;
  for (let i = 0; i < MAX_PLAYERS; i++) {
    const p = world.players[i];
    const v = inputs[i];
    if (!p.alive) continue;
    const inp = validInput(v) ? v : idleInput(p.yaw, p.weapon);
    const [mx, mz, yaw, pitch, buttons, packedWep, backpackRequest] = inp;
    const tapSerial = unpackTapSerial(packedWep);

    p.yaw = yaw;
    p.pitch = pitch;
    const equipmentReady = applyEquipment(world, p, packedWep, backpackRequest);

    const w = getWeapon(p.weapon);
    const supply = p.inventory[p.weapon];
    p.crouch = Boolean(buttons & BTN_CROUCH);
    p.scoped = Boolean((buttons & BTN_SCOPE) && isFirearm(p.weapon) && !p.reloadUntil);

    if (p.reloadUntil && world.tick >= p.reloadUntil) {
      const need = w.magSize - supply.ammo;
      const take = Math.min(need, supply.reserve);
      supply.ammo += take;
      supply.reserve -= take;
      p.reloadUntil = 0;
    }

    if ((buttons & BTN_RELOAD) && !p.reloadUntil && supply.ammo < w.magSize && supply.reserve > 0) {
      p.reloadUntil = world.tick + w.reloadTicks;
      p.scoped = false;
      world.events.push({ type: 'reload', playerId: p.id });
    }

    const moveMag = Math.hypot(mx, mz);
    const speed = w.moveSpeedMps * (p.crouch ? 3.3 / 6.4 : p.scoped ? 4.0 / 6.4 : 1);
    if (moveMag > 0.01) {
      const scale = (speed * dt) / Math.max(1, moveMag);
      moveActor(p, mx * scale, mz * scale, world.terrain, world.boundary);
    }

    const floorY = surfaceAt(p.x, p.z, p.y, world.terrain) ?? p.y;
    if ((buttons & BTN_JUMP) && p.y <= floorY + 0.06 && p.vy <= 0) {
      p.vy = JUMP_SPEED;
    }
    p.vy -= GRAVITY * dt;
    p.y += p.vy * dt;
    if (p.y <= floorY) {
      p.y = floorY;
      p.vy = 0;
    }

    let action = 0;
    const wantPlant = (buttons & BTN_USE) || (p.weapon === C4 && (buttons & BTN_FIRE));
    if (wantPlant && moveMag < 0.1 && p.y <= floorY + 0.06) {
      if (bomb.state === BOMB_CARRIED && bomb.carrierId === p.id && siteAt(p.x, p.y, p.z, world.layout.sites)) action = 1;
      if ((buttons & BTN_USE) && bomb.state === BOMB_PLANTED && p.team === 0 && nearObjective(p, bomb, BOMB_DEFUSE_RADIUS)) action = 2;
    }
    p.actionTicks = action ? (p.actionType === action ? p.actionTicks + 1 : 1) : 0;
    p.actionType = action;

    const tapped = tapSerial > p.lastTapSerial;
    p.lastTapSerial = Math.max(p.lastTapSerial, tapSerial);
    if (action || !equipmentReady || p.weapon === C4) continue;
    if (isThrowable(p.weapon)) {
      if (tapped && supply.ammo > 0 && world.tick >= p.nextFireTick) {
        supply.ammo--;
        p.nextFireTick = world.tick + w.fireTicks;
        p.utilityTick = world.tick;
        throwUtility(world, p, direction(p.yaw, p.pitch));
        if (!supply.ammo) {
          switchWeapon(world, p, nextThrowable(p.weapon, throwableMask(p.inventory)) ?? BACKPACKS[p.backpack].primary);
        }
      }
      continue;
    }
    const wantFire = Boolean((buttons & BTN_FIRE) || tapped);
    if (p.weapon === KNIFE) {
      if (wantFire && world.tick >= p.nextFireTick) {
        p.nextFireTick = world.tick + w.fireTicks;
        p.utilityTick = world.tick;
        const { hitTarget } = castBullet(world, p, p.yaw, p.pitch, w, terrainRaycast);
        if (hitTarget) hitPlayer(world, p, hitTarget, p.weapon, w.damage);
      }
      continue;
    }
    if (wantFire && !p.reloadUntil && world.tick >= p.nextFireTick) {
      if (supply.ammo <= 0) {
        if (supply.reserve > 0) {
          p.reloadUntil = world.tick + w.reloadTicks;
          world.events.push({ type: 'reload', playerId: p.id });
        }
      } else {
        supply.ammo--;
        p.firedThisRound = true;
        p.nextFireTick = world.tick + w.fireTicks;
        // 首发射击精准（点射强命中爽快感），连射时散布随连发数平滑放大
        p.burstCount = world.tick - p.shotTick > 6 ? 0 : Math.min(8, (p.burstCount || 0) + 1);
        p.shotTick = world.tick;
        const burstScale = p.isBot ? 1 : [0.24, 0.52, 0.82, 1.0, 1.12, 1.2, 1.26, 1.3, 1.34][p.burstCount] || 1.25;
        const movingFactor = moveMag > 0.15 ? 1 : 0;
        const crouchFactor = p.crouch ? 0.62 : 1;
        const adsFactor = p.scoped ? w.adsSpreadMult : 1;
        const spread = (w.spread * burstScale + w.moveSpread * movingFactor) * crouchFactor * adsFactor;
        const syaw = p.yaw + (nextRand(world) - 0.5) * 2 * spread;
        const spitch = p.pitch + (nextRand(world) - 0.5) * 2 * spread;

        const hit = castBullet(world, p, syaw, spitch, w, terrainRaycast);
        const rawDamage = w.damage * (p.isBot ? 0.52 : 1) * (hit.headshot ? 3 : 1) * distanceDamageMultiplier(hit.dist, w.range);
        const { killed, strongHit, hpLost } = hit.hitTarget
          ? hitPlayer(world, p, hit.hitTarget, p.weapon, rawDamage, hit.headshot)
          : { killed: false, strongHit: false, hpLost: 0 };

        world.events.push({
          type: 'shot',
          playerId: p.id,
          weaponId: p.weapon,
          sx: p.x,
          sy: p.y + (p.crouch ? 1.18 : 1.56),
          sz: p.z,
          ex: hit.endX,
          ey: hit.endY,
          ez: hit.endZ,
          hitPlayer: hit.hitTarget ? hit.hitTarget.id : hit.dist < w.range ? -1 : -2,
          strongHit: strongHit,
          killed,
          damage: hpLost,
        });

        if (supply.ammo === 0 && supply.reserve > 0) {
          p.reloadUntil = world.tick + w.reloadTicks;
          world.events.push({ type: 'reload', playerId: p.id });
        }
      }
    }
  }

  stepThrowables(world, dt, terrainRaycast, (owner, target, damage) => {
    hitPlayer(world, owner, target, GRENADE, damage);
  });
  stepBomb(world);
  if (world.phase !== PHASE_LIVE) return;
  if (bomb.state !== BOMB_PLANTED) {
    world.phaseTicksLeft--;
    if (world.phaseTicksLeft <= 0) {
      finishRound(world, 0, REASON_TIME_UP);
      return;
    }
  }

  const ctAlive = world.players.filter(p => p.team === 0 && p.alive).length;
  const tAlive = world.players.filter(p => p.team === 1 && p.alive).length;
  if (ctAlive === 0) finishRound(world, 1, REASON_T_ELIM);
  else if (tAlive === 0 && bomb.state !== BOMB_PLANTED) finishRound(world, 0, REASON_CT_ELIM);
}

const q2 = v => Math.round(v * 100) / 100;
const q3 = v => Math.round(v * 1000) / 1000;

export function snapshotMatch(world) {
  const b = world.bomb;
  const header = [
    world.tick,
    world.phase,
    world.round,
    world.ctScore,
    world.tScore,
    world.phaseTicksLeft,
    b.state,
    q2(b.x),
    q2(b.y),
    q2(b.z),
    b.siteIndex,
    b.ticksLeft,
    world.matchWinner,
    world.roundWinner,
    world.roundReason,
    q2(b.progress),
    b.actorId,
    b.carrierId,
  ];
  const players = world.players.map(p => {
    const supply = p.inventory[p.weapon];
    const flags =
      (p.alive ? 1 : 0) |
      (p.crouch ? 2 : 0) |
      (p.reloadUntil > world.tick ? 4 : 0) |
      (p.actionType ? 16 : 0) |
      (p.scoped ? 32 : 0) |
      (p.isBot ? 64 : 0) |
      (p.vacant ? FLAG_VACANT : 0) |
      (canChangeBackpack(world, p) ? FLAG_CAN_CHANGE_BACKPACK : 0);
    return [
      q2(p.x),
      q2(p.y),
      q2(p.z),
      q3(p.yaw),
      q3(p.pitch),
      p.hp,
      p.ac,
      p.weapon,
      supply.ammo,
      supply.reserve,
      flags,
      p.shotTick,
      p.kills,
      p.deaths,
      p.lastDamagedTick === world.tick ? q2(p.lastAttackerYaw) : 99,
      p.lastHitTick === world.tick ? p.lastHitCode : 0,
      p.backpack,
      throwableMask(p.inventory),
      Math.max(0, p.flashUntil - world.tick),
      p.utilityTick,
    ];
  });
  const combatEvents = [];
  const objectiveEvents = [];
  for (const e of world.events) {
    if (e.type === 'bomb_planted') {
      objectiveEvents.push([4, e.site === 'A' ? 0 : 1, e.playerId]);
    } else if (e.type === 'bomb_defused') {
      objectiveEvents.push([5, e.playerId]);
    } else if (e.type === 'round_end') {
      objectiveEvents.push([6, e.winner, e.reason]);
    } else if (combatEvents.length >= 10) {
      continue;
    } else if (e.type === 'shot') {
      combatEvents.push([
        1,
        e.playerId,
        q2(e.ex),
        q2(e.ey),
        q2(e.ez),
        e.hitPlayer,
        e.killed ? (e.strongHit ? 4 : 3) : e.strongHit ? 2 : e.hitPlayer >= 0 ? 1 : 0,
        e.damage || 0,
      ]);
    } else if (e.type === 'kill') {
      combatEvents.push([2, e.killerId, e.victimId, e.weaponId, e.strongHit ? 1 : 0]);
    } else if (e.type === 'reload') {
      combatEvents.push([7, e.playerId]);
    } else if (e.type === 'utility') {
      combatEvents.push([8, e.weaponId, q2(e.x), q2(e.y), q2(e.z)]);
    }
  }
  const events = [...combatEvents.slice(0, 10 - objectiveEvents.length), ...objectiveEvents];
  const effects = world.throwables.map(t => [t.weaponId, q2(t.x), q2(t.y), q2(t.z), t.smoking ? 1 : 0]);
  return [header, players, events, world.layout.points, effects];
}

export function validSnapshot(snap) {
  if (!Array.isArray(snap) || snap.length !== 5) return false;
  const [h, players, events, points, effects] = snap;
  if (!Array.isArray(points) || points.length !== 4 || !points.every(p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite))) return false;
  if (!Array.isArray(h) || h.length !== 18 || !h.every(Number.isFinite)) return false;
  if (!Number.isSafeInteger(h[0]) || h[0] < 0) return false;
  if (!Number.isInteger(h[6]) || h[6] < BOMB_CARRIED || h[6] > BOMB_DETONATED) return false;
  const carrier = h[17];
  if (h[6] === BOMB_CARRIED) {
    if (!Number.isInteger(carrier) || carrier < TEAM_SIZE || carrier >= MAX_PLAYERS) return false;
  } else if (carrier !== -1) return false;
  if (!Array.isArray(players) || players.length !== MAX_PLAYERS) return false;
  for (const p of players) {
    if (!Array.isArray(p) || p.length !== 20 || !p.every(Number.isFinite) ||
        !Number.isInteger(p[7]) || !WEAPONS[p[7]] || !isBackpack(p[16]) ||
        !Number.isInteger(p[17]) || p[17] < 0 || p[17] >= (1 << THROWABLES.length)) return false;
  }
  if (!Array.isArray(effects) || effects.length > MAX_PLAYERS * THROWABLES.length ||
      !effects.every(e => Array.isArray(e) && e.length === 5 && e.every(Number.isFinite) &&
        isThrowable(e[0]) && (e[4] === 0 || (e[0] === SMOKE && e[4] === 1))) ||
      effects.filter(e => e[4]).length > MAX_PLAYERS) return false;
  return Array.isArray(events) && events.every(e => Array.isArray(e) && e.every(Number.isFinite));
}

export function finalSummary(world) {
  return [
    world.tick,
    world.ctScore,
    world.tScore,
    world.matchWinner,
    world.players.map(p => [p.kills, p.deaths]),
  ];
}

export function validFinalSummary(s) {
  return (
    Array.isArray(s) &&
    s.length === 5 &&
    Number.isSafeInteger(s[0]) &&
    Number.isInteger(s[1]) &&
    Number.isInteger(s[2]) &&
    (s[3] === 0 || s[3] === 1) &&
    Array.isArray(s[4]) &&
    s[4].length === MAX_PLAYERS
  );
}

export function restoreMatch(world, snap) {
  if (!validSnapshot(snap)) return false;
  const [h, players] = snap;
  if (world.round !== h[2]) resetRound(world, h[2]);
  world.tick = h[0];
  world.phase = h[1];
  world.round = h[2];
  world.ctScore = h[3];
  world.tScore = h[4];
  world.phaseTicksLeft = h[5];
  world.matchWinner = h[12];
  world.roundWinner = h[13];
  world.roundReason = h[14];
  world.bomb = {
    state: h[6],
    x: h[7],
    y: h[8],
    z: h[9],
    siteIndex: h[10],
    ticksLeft: h[11],
    progress: h[15],
    actorId: h[16],
    carrierId: h[17],
  };
  for (let i = 0; i < MAX_PLAYERS; i++) {
    const ps = players[i];
    const p = world.players[i];
    if (p.backpack !== ps[16]) equipBackpack(p, ps[16]);
    p.x = ps[0];
    p.y = ps[1];
    p.z = ps[2];
    p.yaw = ps[3];
    p.pitch = ps[4];
    p.vy = 0;
    p.hp = ps[5];
    p.ac = ps[6];
    p.weapon = ps[7];
    const flags = ps[10];
    p.alive = Boolean(flags & 1);
    p.crouch = Boolean(flags & 2);
    p.scoped = Boolean(flags & 32);
    p.isBot = Boolean(flags & 64);
    p.vacant = Boolean(flags & FLAG_VACANT);
    p.reloadUntil = flags & 4 ? world.tick + 10 : 0;
    p.actionType = flags & 16 ? (p.team === 1 ? 1 : 2) : 0;
    p.actionTicks = 0;
    p.inventory[p.weapon].ammo = ps[8];
    p.inventory[p.weapon].reserve = ps[9];
    THROWABLES.forEach((id, ti) => {
      p.inventory[id].ammo = ps[17] & (1 << ti) ? 1 : 0;
    });
    p.shotTick = ps[11];
    p.kills = ps[12];
    p.deaths = ps[13];
    p.flashUntil = ps[18] > 0 ? world.tick + ps[18] : 0;
    p.utilityTick = ps[19];
    p.nextFireTick = world.tick;
    p.lastDamagedTick = -100;
    p.lastHitTick = -100;
    p.lastHitCode = 0;
    p.burstCount = 0;
    p.lastTapSerial = 0;
  }
  world.events = [];
  world.throwables = [];
  return true;
}
