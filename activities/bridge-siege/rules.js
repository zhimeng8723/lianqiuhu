// 中央大桥攻守桥权威规则引擎（房主与单人共用）。
// 阵营规格：防守方（守桥方）最多 5 人，配备一级防弹衣（100 AC，20% 减伤）；
//           进攻方（攻桥方）最多 5 人，配备二级防弹衣（150 AC，40% 减伤）。
import { collidesSolid, moveActor, nearObjective, raycastWalls, surfaceAt } from '../cf-trial/map.js';
import { stepThrowables, throwUtility } from '../cf-trial/throwables.js';
import {
  BACKPACKS,
  DEFAULT_BACKPACK,
  GRENADE,
  KNIFE,
  SMOKE,
  THROWABLES,
  applyDamage,
  getWeapon,
  isBackpack,
  isFirearm,
  isThrowable,
  nextThrowable,
  throwableMask,
} from '../cf-trial/weapons.js';
import { bridgeTerrainWrapper, buildBridgeNav, createBridgeLayout } from './layout.js';

export const STEP_MS = 50; // 20 Hz 权威步进
export const DEFENDER_MAX = 5;
export const ATTACKER_MAX = 5;
export const MAX_PLAYERS = DEFENDER_MAX + ATTACKER_MAX;
export const TEAM_LAYOUT = Array.from({ length: MAX_PLAYERS }, (_, slot) => teamOfSlot(slot));
export const WIN_ROUNDS = 3; // 5 局 3 胜
export const ROUND_TIME_TICKS = 120_000 / STEP_MS; // 每回合 120 秒
export const FREEZE_TICKS = 3 * 20;
export const ROUND_END_TICKS = 4 * 20;
export const BREACH_TICKS = Math.round(3.5 * 20); // 占领北桥头突破区所需 3.5 秒
export const GRAVITY = 22;
export const JUMP_SPEED = 7.4;
export const BACKPACK_RADIUS_M = 10;
export const FLAG_VACANT = 128;
export const FLAG_CAN_CHANGE_BACKPACK = 256;

// 防弹衣在耐久充足时按等级抵消伤害，同时消耗对应的耐久。
export const ARMOR_SPECS = [
  { level: 1, label: '一级防弹衣', shortLabel: '一级甲', maxAc: 100, absorption: 0.20 },
  { level: 2, label: '二级防弹衣', shortLabel: '二级甲', maxAc: 150, absorption: 0.40 },
];

// 按钮位掩码（与 cf-trial/input.js 保持一致）
export const BTN_FIRE = 1;
export const BTN_JUMP = 2;
export const BTN_CROUCH = 4;
export const BTN_RELOAD = 8;
export const BTN_USE = 16;
export const BTN_SCOPE = 128;

// 阶段编码
export const PHASE_FREEZE = 0;
export const PHASE_LIVE = 1;
export const PHASE_ROUND_END = 2;
export const PHASE_MATCH_END = 3;

// 回合结算原因
export const REASON_NONE = 0;
export const REASON_DEFENDERS_ELIM = 1; // 守桥方全灭 -> 进攻方胜
export const REASON_ATTACKERS_ELIM = 2; // 攻桥方全灭 -> 防守方胜
export const REASON_BRIDGE_BREACHED = 3; // 进攻方突破并占领北桥头 -> 进攻方胜
export const REASON_TIME_UP = 4; // 倒计时结束守住大桥 -> 防守方胜

export function teamOfSlot(slot) {
  return slot < DEFENDER_MAX ? 0 : 1;
}

export function slotInTeamOf(slot) {
  return slot < DEFENDER_MAX ? slot : slot - DEFENDER_MAX;
}

export function teamCapacity(team) {
  return team === 0 ? DEFENDER_MAX : ATTACKER_MAX;
}

export function armorForTeam(team) {
  return ARMOR_SPECS[team === 1 ? 1 : 0];
}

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

const DEFAULT_DEFENDER_NAMES = ['铁桥哨兵', '北岸狙手', '路障队长', '左翼卫兵', '右翼卫兵'];
const DEFAULT_ATTACKER_NAMES = ['突击一号', '烟雾先锋', '破桥尖兵', '冲锋猎手', '火力压制'];

export function createMatch({
  names = null,
  isBotMask = null,
  emptyMask = null,
  weapons = null,
  seed = 2026,
  winRounds = WIN_ROUNDS,
  terrain = null,
  course = null,
  boundary = course?.boundary,
} = {}) {
  const effectiveCourse = course || { boundary };
  const layout = createBridgeLayout(effectiveCourse, terrain);
  const worldTerrain = bridgeTerrainWrapper(
    {
      surface: terrain?.surface && ((...args) => terrain.surface(...args)),
      buildingAt: terrain?.buildingAt && ((...args) => terrain.buildingAt(...args)),
      cover: layout.cover,
    },
    layout.deckY,
  );
  const nav = buildBridgeNav(worldTerrain, boundary, layout.deckY);

  const players = [];
  for (let i = 0; i < MAX_PLAYERS; i++) {
    const team = teamOfSlot(i);
    const slotInTeam = slotInTeamOf(i);
    const armor = armorForTeam(team);
    const backpack = weapons?.[i] ?? slotInTeam % BACKPACKS.length;
    const defaultName = team === 0 ? DEFAULT_DEFENDER_NAMES[slotInTeam] : DEFAULT_ATTACKER_NAMES[slotInTeam];
    players.push({
      id: i,
      team,
      slotInTeam,
      name: names?.[i] || defaultName,
      isBot: isBotMask ? Boolean(isBotMask[i]) : i !== DEFENDER_MAX,
      vacant: Boolean(emptyMask?.[i]),
      backpack: isBackpack(backpack) ? backpack : DEFAULT_BACKPACK,
      armorLevel: armor.level,
      maxAc: armor.maxAc,
      armorAbsorption: armor.absorption,
      inventory: [],
      x: 0, y: 0, z: 0,
      vy: 0,
      yaw: 0,
      pitch: 0,
      hp: 100,
      ac: armor.maxAc,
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
      lastHitCode: 0,
      firedThisRound: false,
      flashUntil: 0,
      utilityTick: -100,
    });
  }

  const world = {
    tick: 0,
    rng: seed >>> 0 || 1,
    winRounds,
    baseTerrain: terrain,
    terrain: worldTerrain,
    boundary,
    nav,
    layout,
    phase: PHASE_FREEZE,
    round: 1,
    defScore: 0,
    atkScore: 0,
    phaseTicksLeft: FREEZE_TICKS,
    matchWinner: -1,
    roundWinner: -1,
    roundReason: REASON_NONE,
    breach: {
      progress: 0, // 0..1
      contested: false,
      attackersInZone: 0,
      defendersInZone: 0,
    },
    players,
    throwables: [],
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
  world.throwables = [];
  world.breach = { progress: 0, contested: false, attackersInZone: 0, defendersInZone: 0 };
  world.events.push({ type: 'round_start', round: roundNumber });

  for (const p of world.players) {
    const spawn = world.layout.spawns[p.team][p.slotInTeam];
    const sy = surfaceAt(spawn.x, spawn.z, spawn.y, world.terrain) ?? spawn.y;
    const armor = armorForTeam(p.team);
    p.x = spawn.x;
    p.y = sy;
    p.z = spawn.z;
    p.vy = 0;
    p.yaw = spawn.yaw;
    p.pitch = 0;
    p.hp = p.vacant ? 0 : 100;
    p.ac = p.vacant ? 0 : armor.maxAc;
    p.armorLevel = armor.level;
    p.maxAc = armor.maxAc;
    p.armorAbsorption = armor.absorption;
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
  }
}

function equipBackpack(p, backpack) {
  const { primary, secondary } = BACKPACKS[backpack];
  p.backpack = backpack;
  for (const id of [primary, secondary, KNIFE, ...THROWABLES]) {
    const w = getWeapon(id);
    p.inventory[id] ??= { ammo: w.magSize, reserve: w.reserve };
  }
  p.weapon = primary;
  p.reloadUntil = 0;
  p.scoped = false;
}

function canChangeBackpack(world, p) {
  if (!p.alive || p.firedThisRound) return false;
  const spawn = world.layout.spawns[p.team][p.slotInTeam];
  return Math.hypot(p.x - spawn.x, p.z - spawn.z) <= BACKPACK_RADIUS_M;
}

export function setPlayerBackpack(world, id, backpack) {
  const p = world.players[id];
  if (!p || !isBackpack(backpack) || !canChangeBackpack(world, p)) return false;
  if (p.backpack === backpack) return true;
  const { primary, secondary } = BACKPACKS[backpack];
  for (const weaponId of [primary, secondary]) {
    const w = getWeapon(weaponId);
    p.inventory[weaponId] = { ammo: w.magSize, reserve: w.reserve };
  }
  equipBackpack(p, backpack);
  return true;
}

function currentSlot(p) {
  return p.inventory[p.weapon];
}

function finishReloadIfReady(world, p) {
  if (p.reloadUntil > 0 && world.tick >= p.reloadUntil) {
    const w = getWeapon(p.weapon);
    const slot = currentSlot(p);
    if (slot) {
      const need = w.magSize - slot.ammo;
      const take = Math.min(need, slot.reserve);
      slot.ammo += take;
      slot.reserve -= take;
    }
    p.reloadUntil = 0;
  }
}

function startReload(world, p) {
  if (p.reloadUntil > 0 || !isFirearm(p.weapon)) return;
  const w = getWeapon(p.weapon);
  const slot = currentSlot(p);
  if (!slot || slot.ammo >= w.magSize || slot.reserve <= 0) return;
  p.reloadUntil = world.tick + w.reloadTicks;
  p.scoped = false;
  world.events.push({ type: 'reload', actorId: p.id, weaponId: p.weapon });
}

function recordKill(world, attacker, victim, weaponId, head) {
  if (attacker && attacker.id !== victim.id) attacker.kills += 1;
  victim.deaths += 1;
  const entry = {
    tick: world.tick,
    killerId: attacker ? attacker.id : -1,
    victimId: victim.id,
    weaponId,
    head: Boolean(head),
  };
  world.killFeed.push(entry);
  if (world.killFeed.length > 5) world.killFeed.shift();
  world.events.push({ type: 'kill', ...entry });
}

function hitActor(world, attacker, victim, rawDamage, weaponId, head) {
  const res = applyDamage(victim, rawDamage, victim.armorAbsorption);
  const hitCode = res.killed ? (head ? 4 : 3) : head ? 2 : 1;
  if (attacker) {
    attacker.damageDealt += res.hpLost;
    attacker.lastHitTick = world.tick;
    attacker.lastHitCode = hitCode;
    victim.lastAttackerYaw = Math.atan2(attacker.x - victim.x, -(attacker.z - victim.z));
  }
  victim.lastDamagedTick = world.tick;
  world.events.push({
    type: 'hit',
    attackerId: attacker ? attacker.id : -1,
    victimId: victim.id,
    hpLost: res.hpLost,
    acLost: res.acLost,
    head: Boolean(head),
    hitCode,
  });
  if (res.killed) recordKill(world, attacker, victim, weaponId, head);
  return res;
}

function distanceDamageMultiplier(dist, range) {
  if (!Number.isFinite(dist) || !Number.isFinite(range) || range <= 0) return 1;
  const t = Math.min(1, Math.max(0, dist / range));
  return 1 - 0.3 * t;
}

function fireShot(world, p, moveRatio, terrainRaycast) {
  const w = getWeapon(p.weapon);
  const slot = currentSlot(p);
  if (!slot || p.reloadUntil > 0 || world.tick < p.nextFireTick) return;
  if (isFirearm(p.weapon) && slot.ammo <= 0) {
    startReload(world, p);
    return;
  }

  p.firedThisRound = true;
  p.nextFireTick = world.tick + w.fireTicks;

  if (isThrowable(p.weapon)) {
    if (slot.ammo <= 0) return;
    slot.ammo = 0;
    p.utilityTick = world.tick;
    throwUtility(world, p, direction(p.yaw, p.pitch));
    world.events.push({ type: 'throw', actorId: p.id, weaponId: p.weapon });
    switchWeapon(world, p, nextThrowable(p.weapon, throwableMask(p.inventory)) ?? BACKPACKS[p.backpack].primary);
    return;
  }

  if (p.weapon === KNIFE) {
    p.utilityTick = world.tick;
    const [dx, dy, dz] = direction(p.yaw, p.pitch);
    const ox = p.x;
    const oy = p.y + (p.crouch ? 1.18 : 1.62);
    const oz = p.z;
    const wallDist = raycastWalls(ox, oy, oz, dx, dy, dz, w.range, world.terrain, terrainRaycast);
    let bestVictim = null;
    let bestDist = Math.min(w.range, wallDist);
    for (const other of world.players) {
      if (!other.alive || other.team === p.team) continue;
      const d = Math.hypot(other.x - ox, other.y + (other.crouch ? 0.9 : 1.15) - oy, other.z - oz);
      if (d > bestDist) continue;
      const dot = ((other.x - ox) * dx + (other.z - oz) * dz) / Math.max(0.01, Math.hypot(other.x - ox, other.z - oz));
      if (dot < 0.55) continue;
      bestDist = d;
      bestVictim = other;
    }
    world.events.push({ type: 'melee', actorId: p.id });
    if (bestVictim) hitActor(world, p, bestVictim, w.damage, KNIFE, false);
    return;
  }

  slot.ammo -= 1;
  // 与 cf-trial 对齐：首发射击精准，连射时散布随连发数平滑放大
  p.burstCount = world.tick - p.shotTick > 6 ? 0 : Math.min(8, (p.burstCount || 0) + 1);
  p.shotTick = world.tick;

  const burstScale = p.isBot ? 1 : [0.24, 0.52, 0.82, 1.0, 1.12, 1.2, 1.26, 1.3, 1.34][p.burstCount] || 1.25;
  const movingFactor = moveRatio > 0.15 ? 1 : 0;
  const crouchFactor = p.crouch ? 0.62 : 1;
  const adsFactor = p.scoped ? (w.adsSpreadMult ?? 0.36) : 1;
  const spread = (w.spread * burstScale + w.moveSpread * movingFactor) * crouchFactor * adsFactor;
  const yaw = p.yaw + (nextRand(world) - 0.5) * 2 * spread;
  const pitch = Math.max(-1.25, Math.min(1.25, p.pitch + (nextRand(world) - 0.5) * 2 * spread));
  const [dx, dy, dz] = direction(yaw, pitch);

  const ox = p.x;
  const oy = p.y + (p.crouch ? 1.18 : 1.62);
  const oz = p.z;
  const wallDist = raycastWalls(ox, oy, oz, dx, dy, dz, w.range, world.terrain, terrainRaycast);

  let bestVictim = null;
  let bestDist = wallDist;
  let bestHead = false;
  for (const other of world.players) {
    if (!other.alive || other.team === p.team) continue;
    const h = other.crouch ? 1.42 : 1.88;
    const vx = other.x - ox;
    const vz = other.z - oz;
    const planar = dx * dx + dz * dz;
    if (planar < 1e-6) continue;
    const proj = (vx * dx + vz * dz) / planar;
    if (proj <= 0.15 || proj >= bestDist) continue;
    const hy = oy + dy * proj - other.y;
    if (hy < 0 || hy > h) continue;
    const radial = Math.hypot(vx - dx * proj, vz - dz * proj);
    if (radial > 0.52) continue;
    const headBottom = other.crouch ? 1.08 : 1.52;
    const headHit = hy >= headBottom && radial <= 0.30;
    bestDist = proj;
    bestVictim = other;
    bestHead = headHit;
  }

  const endX = ox + dx * bestDist;
  const endY = oy + dy * bestDist;
  const endZ = oz + dz * bestDist;
  world.events.push({
    type: 'shot',
    actorId: p.id,
    weaponId: p.weapon,
    ox, oy, oz,
    ex: endX, ey: endY, ez: endZ,
    hitPlayer: Boolean(bestVictim),
  });

  if (bestVictim) {
    const distFalloff = distanceDamageMultiplier(bestDist, w.range);
    const dmg = w.damage * (p.isBot ? 0.58 : 1) * distFalloff * (bestHead ? 2.6 : 1);
    hitActor(world, p, bestVictim, dmg, p.weapon, bestHead);
  }
  if (slot.ammo === 0 && slot.reserve > 0) startReload(world, p);
}

function endRound(world, winnerTeam, reason) {
  if (world.phase === PHASE_ROUND_END || world.phase === PHASE_MATCH_END) return;
  world.roundWinner = winnerTeam;
  world.roundReason = reason;
  if (winnerTeam === 0) world.defScore += 1;
  else world.atkScore += 1;
  world.events.push({ type: 'round_end', winner: winnerTeam, reason });

  if (world.defScore >= world.winRounds || world.atkScore >= world.winRounds) {
    world.phase = PHASE_MATCH_END;
    world.matchWinner = world.defScore >= world.winRounds ? 0 : 1;
    world.phaseTicksLeft = 0;
    world.events.push({ type: 'match_end', winner: world.matchWinner });
  } else {
    world.phase = PHASE_ROUND_END;
    world.phaseTicksLeft = ROUND_END_TICKS;
  }
}

export function stepMatch(world, inputs, terrainRaycast = null) {
  world.events.length = 0;
  if (world.phase === PHASE_MATCH_END) return world.events;
  world.tick += 1;

  if (world.phase === PHASE_ROUND_END) {
    world.phaseTicksLeft -= 1;
    if (world.phaseTicksLeft <= 0) resetRound(world, world.round + 1);
    return world.events;
  }

  if (world.phase === PHASE_FREEZE) {
    for (let i = 0; i < MAX_PLAYERS; i++) {
      const p = world.players[i];
      const inp = inputs[i];
      if (!p.alive || !inp) continue;
      p.yaw = inp[2];
      p.pitch = inp[3];
      applyEquipment(world, p, inp[5], inp[6] ?? 0);
      p.lastTapSerial = Math.max(p.lastTapSerial, unpackTapSerial(inp[5]));
    }
    world.phaseTicksLeft -= 1;
    if (world.phaseTicksLeft <= 0) {
      world.phase = PHASE_LIVE;
      world.phaseTicksLeft = ROUND_TIME_TICKS;
      world.events.push({ type: 'live' });
    }
    return world.events;
  }

  // PHASE_LIVE
  const dt = STEP_MS / 1000;
  for (let i = 0; i < MAX_PLAYERS; i++) {
    const p = world.players[i];
    const inp = inputs[i] || idleInput(p.yaw, p.weapon, p.pitch);
    if (!p.alive) continue;

    const [mx, mz, yaw, pitch, buttons, wantedWeapon, backpackRequest = 0] = inp;
    const tapSerial = unpackTapSerial(wantedWeapon);
    p.yaw = yaw;
    p.pitch = Math.max(-1.25, Math.min(1.25, pitch));
    const equipmentReady = applyEquipment(world, p, wantedWeapon, backpackRequest);
    finishReloadIfReady(world, p);

    p.crouch = Boolean(buttons & BTN_CROUCH);
    if (buttons & BTN_RELOAD) startReload(world, p);

    const w = getWeapon(p.weapon);
    const wantsScope = Boolean(buttons & BTN_SCOPE) && isFirearm(p.weapon) && p.reloadUntil === 0;
    p.scoped = wantsScope;

    const len = Math.hypot(mx, mz);
    const nx = len > 1 ? mx / len : mx;
    const nz = len > 1 ? mz / len : mz;
    const speedMult = (p.crouch ? 3.3 / 6.4 : p.scoped ? 4.0 / 6.4 : 1);
    const speed = w.moveSpeedMps * speedMult;

    const dx = nx * speed * dt;
    const dz = nz * speed * dt;
    if (dx || dz) moveActor(p, dx, dz, world.terrain, world.boundary);

    const floorY = surfaceAt(p.x, p.z, p.y, world.terrain) ?? 0;
    const onGround = p.y <= floorY + 0.04 && p.vy <= 0;
    if (onGround && (buttons & BTN_JUMP) && !p.crouch) {
      p.vy = JUMP_SPEED;
    }
    if (!onGround || p.vy > 0) {
      p.vy -= GRAVITY * dt;
      p.y += p.vy * dt;
      const landY = surfaceAt(p.x, p.z, p.y, world.terrain) ?? 0;
      if (p.y <= landY) {
        p.y = landY;
        p.vy = 0;
      }
    } else {
      p.y = floorY;
    }

    const tapped = tapSerial > p.lastTapSerial;
    p.lastTapSerial = Math.max(p.lastTapSerial, tapSerial);
    if (!equipmentReady) continue;

    if (isThrowable(p.weapon)) {
      if (tapped || (p.isBot && (buttons & BTN_FIRE))) {
        fireShot(world, p, Math.min(1, len), terrainRaycast);
      }
    } else if ((buttons & BTN_FIRE) || tapped) {
      fireShot(world, p, Math.min(1, len), terrainRaycast);
    }
  }

  stepThrowables(world, dt, terrainRaycast, (owner, victim, dmg) => {
    hitActor(world, owner, victim, dmg, GRENADE, false);
  });

  // 判定北桥头突破区占领进度
  let attackersInZone = 0;
  let defendersInZone = 0;
  let defAlive = 0;
  let atkAlive = 0;
  const zone = world.layout.breachZone;
  for (const p of world.players) {
    if (!p.alive) continue;
    if (p.team === 0) {
      defAlive += 1;
      if (nearObjective(p, zone, zone.radius)) defendersInZone += 1;
    } else {
      atkAlive += 1;
      if (nearObjective(p, zone, zone.radius)) attackersInZone += 1;
    }
  }

  world.breach.attackersInZone = attackersInZone;
  world.breach.defendersInZone = defendersInZone;
  world.breach.contested = attackersInZone > 0 && defendersInZone > 0;

  if (attackersInZone > 0 && defendersInZone === 0) {
    // 多名攻桥队员同时进区略微加快突破节奏（最高 1.5x）
    const speedBoost = 1 + Math.min(0.5, (attackersInZone - 1) * 0.25);
    world.breach.progress = Math.min(1, world.breach.progress + speedBoost / BREACH_TICKS);
  } else if (attackersInZone === 0 && world.breach.progress > 0) {
    world.breach.progress = Math.max(0, world.breach.progress - 0.35 / BREACH_TICKS);
  }

  world.phaseTicksLeft -= 1;

  if (defAlive === 0) {
    endRound(world, 1, REASON_DEFENDERS_ELIM);
  } else if (world.breach.progress >= 1) {
    endRound(world, 1, REASON_BRIDGE_BREACHED);
  } else if (atkAlive === 0) {
    endRound(world, 0, REASON_ATTACKERS_ELIM);
  } else if (world.phaseTicksLeft <= 0) {
    endRound(world, 0, REASON_TIME_UP);
  }

  return world.events;
}

function switchWeapon(world, p, id) {
  if (id === p.weapon || !p.inventory[id]) return;
  p.weapon = id;
  p.reloadUntil = 0;
  p.scoped = false;
  p.burstCount = 0;
  if (isFirearm(id)) p.nextFireTick = Math.max(p.nextFireTick, world.tick + 4);
}

function applyEquipment(world, p, packed, request = 0) {
  const backpack = request % BACKPACKS.length;
  if (
    request > 0 &&
    Math.floor(request / BACKPACKS.length) === world.round &&
    backpack !== p.backpack &&
    canChangeBackpack(world, p)
  ) {
    setPlayerBackpack(world, p.id, backpack);
  }

  const id = unpackWeaponId(packed);
  if (isThrowable(id) && (!p.inventory[id] || p.inventory[id].ammo <= 0)) return false;
  const { primary, secondary } = BACKPACKS[p.backpack];
  if (id === primary || id === secondary || id === KNIFE || isThrowable(id)) {
    switchWeapon(world, p, id);
  }
  return true;
}

const r2 = n => Math.round(n * 100) / 100;
const r3 = n => Math.round(n * 1000) / 1000;

export function snapshotMatch(world, runId = 0) {
  const players = world.players.map(p => {
    const slot = currentSlot(p);
    // 与 cf-trial/rules.js 及 cf-trial/actors.js 保持完全一致的 flags 位定义：
    // 1: alive, 2: crouch, 4: reloading, 32: scoped(ADS), 64: isBot, 128: vacant, 256: canChangeBackpack
    const flags =
      (p.alive ? 1 : 0) |
      (p.crouch ? 2 : 0) |
      (p.reloadUntil > world.tick ? 4 : 0) |
      (p.scoped ? 32 : 0) |
      (p.isBot ? 64 : 0) |
      (p.vacant ? FLAG_VACANT : 0) |
      (canChangeBackpack(world, p) ? FLAG_CAN_CHANGE_BACKPACK : 0);
    return [
      r2(p.x), r2(p.y), r2(p.z),
      r3(p.yaw), r3(p.pitch),
      p.hp, p.ac, p.weapon,
      slot ? slot.ammo : 0, slot ? slot.reserve : 0,
      flags, p.shotTick, p.kills, p.deaths,
      r2(p.lastAttackerYaw),
      world.tick - p.lastHitTick <= 8 ? p.lastHitCode : 0,
      p.backpack,
      throwableMask(p.inventory),
      Math.max(0, p.flashUntil - world.tick),
      p.utilityTick,
    ];
  });

  const breach = [
    r3(world.breach.progress),
    world.breach.contested ? 1 : 0,
    world.breach.attackersInZone,
    world.breach.defendersInZone,
  ];

  const feed = world.killFeed.map(k => [k.tick, k.killerId, k.victimId, k.weaponId, k.head ? 1 : 0]);
  const effects = world.throwables.map(t => [
    t.weaponId, r2(t.x), r2(t.y), r2(t.z), t.smoking ? 1 : 0, Math.max(0, t.until - world.tick),
  ]);

  return [
    runId, world.tick, world.phase, world.round,
    world.defScore, world.atkScore, world.phaseTicksLeft,
    world.roundWinner, world.roundReason, world.matchWinner,
    breach, players, feed, world.layout.points.map(p => p.map(r2)), effects,
  ];
}

export function validSnapshot(snap) {
  if (!Array.isArray(snap) || snap.length !== 15) return false;
  const [runId, tick, phase, round, defScore, atkScore, phaseTicksLeft, roundWinner, roundReason, matchWinner, breach, players, feed, points, effects] = snap;
  if (![runId, tick, phase, round, defScore, atkScore, phaseTicksLeft, roundWinner, roundReason, matchWinner].every(Number.isSafeInteger)) return false;
  if (phase < 0 || phase > PHASE_MATCH_END || round < 1 || round > 99) return false;
  if (!Array.isArray(breach) || breach.length !== 4 || !breach.every(Number.isFinite)) return false;
  if (!Array.isArray(players) || players.length !== MAX_PLAYERS) return false;
  if (!players.every(p => Array.isArray(p) && p.length === 20 && p.every(Number.isFinite) && isBackpack(p[16]))) return false;
  if (!Array.isArray(feed) || feed.length > 5) return false;
  if (!Array.isArray(points) || points.length !== 3 || !points.every(p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite))) return false;
  if (!Array.isArray(effects) || effects.length > MAX_PLAYERS * THROWABLES.length) return false;
  return true;
}

export function finalSummary(world, runId) {
  return [
    runId,
    world.matchWinner,
    world.defScore,
    world.atkScore,
    world.players.map(p => [p.kills, p.deaths]),
  ];
}

export function validFinalSummary(s) {
  return (
    Array.isArray(s) &&
    s.length === 5 &&
    Number.isSafeInteger(s[0]) &&
    (s[1] === 0 || s[1] === 1) &&
    Number.isSafeInteger(s[2]) &&
    Number.isSafeInteger(s[3]) &&
    Array.isArray(s[4]) &&
    s[4].length === MAX_PLAYERS &&
    s[4].every(r => Array.isArray(r) && r.length === 2 && r.every(Number.isSafeInteger))
  );
}

export function restoreMatch(world, snap) {
  if (!validSnapshot(snap)) return false;
  const [, tick, phase, round, defScore, atkScore, phaseTicksLeft, roundWinner, roundReason, matchWinner, breach, players, feed, , effects] = snap;
  world.tick = tick;
  world.phase = phase;
  world.round = round;
  world.defScore = defScore;
  world.atkScore = atkScore;
  world.phaseTicksLeft = phaseTicksLeft;
  world.roundWinner = roundWinner;
  world.roundReason = roundReason;
  world.matchWinner = matchWinner;
  world.breach = {
    progress: breach[0],
    contested: Boolean(breach[1]),
    attackersInZone: breach[2],
    defendersInZone: breach[3],
  };
  for (let i = 0; i < MAX_PLAYERS; i++) {
    const p = world.players[i];
    const r = players[i];
    const armor = armorForTeam(p.team);
    p.x = r[0]; p.y = r[1]; p.z = r[2];
    p.vy = 0;
    p.yaw = r[3]; p.pitch = r[4];
    p.hp = r[5]; p.ac = r[6];
    p.armorLevel = armor.level;
    p.maxAc = armor.maxAc;
    p.armorAbsorption = armor.absorption;
    p.backpack = r[16];
    p.inventory = [];
    equipBackpack(p, p.backpack);
    p.weapon = r[7];
    const slot = currentSlot(p);
    if (slot) {
      slot.ammo = r[8];
      slot.reserve = r[9];
    }
    THROWABLES.forEach((id, bit) => {
      if (p.inventory[id]) p.inventory[id].ammo = r[17] & (1 << bit) ? 1 : 0;
    });
    const flags = r[10];
    p.alive = Boolean(flags & 1);
    p.crouch = Boolean(flags & 2);
    p.reloadUntil = flags & 4 ? tick + 10 : 0;
    p.scoped = Boolean(flags & 32);
    p.isBot = Boolean(flags & 64);
    p.vacant = Boolean(flags & FLAG_VACANT);
    p.shotTick = r[11];
    p.kills = r[12];
    p.deaths = r[13];
    p.lastAttackerYaw = r[14];
    p.lastHitCode = r[15];
    p.flashUntil = r[18] > 0 ? tick + r[18] : 0;
    p.utilityTick = r[19];
  }
  world.killFeed = feed.map(k => ({
    tick: k[0], killerId: k[1], victimId: k[2], weaponId: k[3], head: Boolean(k[4]),
  }));
  world.throwables = effects.map(e => ({
    weaponId: e[0], x: e[1], y: e[2], z: e[3], smoking: Boolean(e[4]), until: tick + e[5],
    vx: 0, vy: 0, vz: 0, stopped: true, ownerId: 0,
  }));
  return true;
}
