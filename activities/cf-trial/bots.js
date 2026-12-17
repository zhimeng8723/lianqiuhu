// G 区爆破战的人机输入。
import { nearObjective, raycastCover, siteAt } from './map.js';
import { smokeObscures } from './throwables.js';
import { BACKPACKS, isFirearm } from './weapons.js';
import {
  BOMB_DEFUSE_RADIUS,
  BOMB_CARRIED,
  BOMB_DROPPED,
  BOMB_PLANTED,
  BTN_CROUCH,
  BTN_FIRE,
  BTN_RELOAD,
  BTN_SCOPE,
  BTN_USE,
  PHASE_LIVE,
  idleInput,
  packWeaponTap,
} from './rules.js';

const TEAMMATE_SEP_RADIUS_M = 2.1;
const ENEMY_SEP_RADIUS_M = 1.25;
const HOLD_ZONE_RADIUS_M = 6.5;
const AWM_ID = 3;

// 按主武器区分战术定位：双持冲锋枪(突破)、AK-47(点射)、M4A1(全能卡点)、AWM(架点狙击)
const ROLE_PROFILES = [
  {
    name: 'rusher',
    holdRadiusM: 2.8,
    preferredMinM: 5,
    preferredMaxM: 14,
    reactionTicks: 7,
    burstPeriod: 12,
    burstFire: 7,
    strafeAmp: 0.85,
    strafeFreq: 0.16,
    aimJitter: 0.095,
    scopeMinDistM: Infinity,
    crouchMinDistM: 26,
    patrolWindow: 150,
  },
  {
    name: 'entry',
    holdRadiusM: 3.7,
    preferredMinM: 11,
    preferredMaxM: 26,
    reactionTicks: 8,
    burstPeriod: 13,
    burstFire: 3,
    strafeAmp: 0.52,
    strafeFreq: 0.13,
    aimJitter: 0.08,
    scopeMinDistM: 18,
    crouchMinDistM: 15,
    patrolWindow: 110,
  },
  {
    name: 'rifler',
    holdRadiusM: 3.9,
    preferredMinM: 10,
    preferredMaxM: 28,
    reactionTicks: 8,
    burstPeriod: 14,
    burstFire: 5,
    strafeAmp: 0.62,
    strafeFreq: 0.14,
    aimJitter: 0.075,
    scopeMinDistM: 16,
    crouchMinDistM: 18,
    patrolWindow: 120,
  },
  {
    name: 'sniper',
    holdRadiusM: 4.9,
    preferredMinM: 20,
    preferredMaxM: 50,
    reactionTicks: 10,
    burstPeriod: 24,
    burstFire: 3,
    strafeAmp: 0.18,
    strafeFreq: 0.08,
    aimJitter: 0.042,
    scopeMinDistM: 9,
    crouchMinDistM: 14,
    patrolWindow: 40,
  },
];

const SIDEARM_PROFILE = {
  name: 'sidearm',
  holdRadiusM: 3.0,
  preferredMinM: 4,
  preferredMaxM: 14,
  reactionTicks: 7,
  burstPeriod: 11,
  burstFire: 4,
  strafeAmp: 0.72,
  strafeFreq: 0.15,
  aimJitter: 0.085,
  scopeMinDistM: Infinity,
  crouchMinDistM: 24,
  patrolWindow: 110,
};

function angleDiff(target, current) {
  return Math.atan2(Math.sin(target - current), Math.cos(target - current));
}

function getPrimaryProfile(p) {
  const primary = BACKPACKS[p.backpack]?.primary ?? 2;
  return ROLE_PROFILES[primary] ?? ROLE_PROFILES[2];
}

function closestTeamMemberId(players, team, x, z) {
  let bestId = -1;
  let bestDist = Infinity;
  for (const other of players) {
    if (!other.alive || other.team !== team) continue;
    const d = Math.hypot(other.x - x, other.z - z);
    if (d < bestDist) {
      bestDist = d;
      bestId = other.id;
    }
  }
  return bestId;
}

// 在包点/目标周围按队员槽位挑选可行走且不重叠的战术站位点
function pickStandPoint(nav, centerX, centerZ, slotInTeam, radiusM, phaseRad = 0) {
  const baseAngle = phaseRad + slotInTeam * ((Math.PI * 2) / 5);
  const angleOffsets = [0, 0.45, -0.45, 0.9, -0.9, 1.45, -1.45];
  const radii = [radiusM, Math.max(2.1, radiusM * 0.72)];
  for (const requireLOS of [true, false]) {
    for (const r of radii) {
      for (const offset of angleOffsets) {
        const ang = baseAngle + offset;
        const x = centerX + Math.cos(ang) * r;
        const z = centerZ + Math.sin(ang) * r;
        const [cx, rz] = nav.worldToCell(x, z);
        if (!nav.walkable[rz * nav.cols + cx]) continue;
        if (requireLOS && !nav.hasFastLOS(x, z, centerX, centerZ)) continue;
        return { x, z };
      }
    }
  }
  return { x: centerX, z: centerZ };
}

// 计算与队友/近身敌人的防重合排斥向量
function computeSeparation(world, p) {
  let sepX = 0;
  let sepZ = 0;
  for (const other of world.players) {
    if (!other.alive || other.id === p.id) continue;
    if (Math.abs(other.y - p.y) > 1.5) continue;
    const dx = p.x - other.x;
    const dz = p.z - other.z;
    const d = Math.hypot(dx, dz);
    const minSep = other.team === p.team ? TEAMMATE_SEP_RADIUS_M : ENEMY_SEP_RADIUS_M;
    if (d >= minSep) continue;

    let rx;
    let rz;
    if (d < 0.05) {
      const ang = (p.id * 1.6180339 + other.id * 0.73) * Math.PI;
      rx = Math.cos(ang);
      rz = Math.sin(ang);
    } else {
      rx = dx / d;
      rz = dz / d;
    }
    const weight = ((minSep - d) / minSep) * (other.team === p.team ? 1.4 : 0.95);
    sepX += rx * weight;
    sepZ += rz * weight;
  }
  return [sepX, sepZ];
}

export class BotDirector {
  constructor() {
    this.world = null;
    this.round = -1;
    this.nav = null;
    this.memory = [];
  }

  assignRound(world) {
    this.world = world;
    this.nav = world.nav;
    this.round = world.round;

    // 从对局状态派生本回合的选路随机数，避免消耗判定射击用的随机序列。
    let state = (Math.imul(world.rng, 0x85ebca6b) ^ Math.imul(world.round, 0x9e3779b9)) || 1;
    const draw = count => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return Math.floor((state >>> 0) / 4294967296 * count);
    };
    const mainSite = draw(2);
    const defenseSite = (world.round + (world.rng & 1)) % 2;
    this.memory = world.players.map(p => ({
      roleGoal: world.layout.sites[p.team === 1 ? mainSite : (defenseSite + p.slotInTeam) % 2],
      preferAlternate: false,
      path: [],
      pathIdx: 0,
      pathGoal: null,
      repathAt: 0,
      lastX: p.x,
      lastZ: p.z,
      stuckTicks: 0,
      targetId: -1,
      spotTick: 0,
    }));

    const carrierId = world.bomb.carrierId;
    const teammates = world.players.filter(p => p.team === 1 && p.alive && p.isBot && p.id !== carrierId);
    for (let i = teammates.length - 1; i > 0; i--) {
      const j = draw(i + 1);
      [teammates[i], teammates[j]] = [teammates[j], teammates[i]];
    }
    // 有时全队汇合，有时拨一两人去另一个包点。带包的 AI 始终去主攻点。
    const splitCount = draw(Math.min(2, Math.floor(teammates.length / 2)) + 1);
    const alternateOffset = draw(2);
    teammates.forEach(({ id }, i) => {
      if (i < splitCount) this.memory[id].roleGoal = world.layout.sites[1 - mainSite];
      this.memory[id].preferAlternate = i % 2 === alternateOffset;
    });
    if (world.players[carrierId]?.isBot) this.memory[carrierId].preferAlternate = draw(2) === 1;
  }

  computeInput(world, playerId, terrainRaycast = null) {
    if (world !== this.world || world.round !== this.round) this.assignRound(world);
    const p = world.players[playerId];
    if (!p || !p.alive) return idleInput(0, p?.weapon || 0);
    if (world.phase !== PHASE_LIVE) return idleInput(p.yaw, p.weapon);

    const backpack = BACKPACKS[p.backpack] ?? BACKPACKS[2];
    const primary = backpack.primary;
    const secondary = backpack.secondary;
    const primaryProfile = getPrimaryProfile(p);

    const mem = this.memory[playerId];
    const bomb = world.bomb;
    const eyeY = p.y + (p.crouch ? 1.18 : 1.62);

    // 在园区建筑遮挡和游戏视野范围内寻找对手。
    const canSee = other => {
      const dx = other.x - p.x;
      const dy = other.y + (other.crouch ? 1.05 : 1.48) - eyeY;
      const dz = other.z - p.z;
      const d = Math.hypot(dx, dy, dz);
      if (d > 56 || p.flashUntil > world.tick || smokeObscures(world.throwables, p, other)) return false;
      // 前向 150° 视野限制（除非对方近距离刚开火或自己刚受击，否则无法脑后透视）
      const horiz = Math.max(0.01, Math.hypot(dx, dz));
      const fwdDot = (dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw)) / horiz;
      const heardFire = world.tick - other.shotTick <= 14 && d < 26;
      const recentlyHit = world.tick - p.lastDamagedTick <= 24;
      if (fwdDot < 0.22 && !heardFire && !recentlyHit && d > 6) return false;
      return this.nav.hasFastLOS(p.x, p.z, other.x, other.z) &&
        (d < 0.05 || raycastCover(world.terrain.cover, [p.x, eyeY, p.z], [dx / d, dy / d, dz / d], d) >= d);
    };

    // 1. 错峰索敌（3 tick 扫描一次，保留反应时间）
    let target = null;
    let targetDist = Infinity;
    if ((world.tick + playerId) % 3 === 0 || mem.targetId < 0) {
      let bestId = -1;
      for (const other of world.players) {
        if (!other.alive || other.team === p.team) continue;
        const d = Math.hypot(other.x - p.x, other.y - p.y, other.z - p.z);
        if (d >= targetDist) continue;
        if (canSee(other)) {
          target = other;
          targetDist = d;
          bestId = other.id;
        }
      }
      if (bestId !== mem.targetId) {
        mem.targetId = bestId;
        mem.spotTick = world.tick;
      }
    } else {
      const cached = world.players[mem.targetId];
      if (cached && cached.alive && cached.team !== p.team && canSee(cached)) {
        target = cached;
        targetDist = Math.hypot(cached.x - p.x, cached.y - p.y, cached.z - p.z);
      } else {
        mem.targetId = -1;
      }
    }

    // 1.5 按战况在主/副武器间切换（主枪近战打空或狙击被贴脸时切手枪应战）
    const primarySupply = p.inventory[primary];
    const secondarySupply = p.inventory[secondary];
    const hasSidearmAmmo = secondarySupply && secondarySupply.ammo > 0;
    const primaryDryClose = target && targetDist < 14 && primarySupply?.ammo === 0 && hasSidearmAmmo;
    const sniperCloseDuel = primary === AWM_ID && target && hasSidearmAmmo &&
      (targetDist < 9.5 || (targetDist < 14 && world.tick < p.nextFireTick - 6));
    const useSidearm = Boolean(primaryDryClose || sniperCloseDuel);
    const weapon = useSidearm ? secondary : primary;
    const profile = useSidearm ? SIDEARM_PROFILE : primaryProfile;

    // 2. 动态决定战术目的地（安包 / 拆包 / 捡包 / 分散守点 / 推进）
    let goalX = mem.roleGoal.x;
    let goalZ = mem.roleGoal.z;
    let buttons = 0;

    if (p.team === 1) {
      if (bomb.state === BOMB_PLANTED) {
        const stand = pickStandPoint(this.nav, bomb.x, bomb.z, p.slotInTeam, Math.max(3.6, primaryProfile.holdRadiusM), 0.35);
        goalX = stand.x;
        goalZ = stand.z;
      } else if (bomb.state === BOMB_DROPPED) {
        const retrieverId = closestTeamMemberId(world.players, 1, bomb.x, bomb.z);
        const distToBomb = Math.hypot(bomb.x - p.x, bomb.z - p.z);
        if (p.id === retrieverId || distToBomb > HOLD_ZONE_RADIUS_M) {
          goalX = bomb.x;
          goalZ = bomb.z;
        } else {
          const stand = pickStandPoint(this.nav, bomb.x, bomb.z, p.slotInTeam, primaryProfile.holdRadiusM, 0.7);
          goalX = stand.x;
          goalZ = stand.z;
        }
      } else {
        const site = mem.roleGoal;
        if (bomb.carrierId === p.id && siteAt(p.x, p.y, p.z, world.layout.sites)?.id === site.id && (!target || targetDist > 12)) {
          buttons |= BTN_USE | BTN_CROUCH;
          return [0, 0, p.yaw, 0.25, buttons, packWeaponTap(p.weapon, 0)];
        }
        const distToSite = Math.hypot(site.x - p.x, site.z - p.z);
        if (bomb.carrierId === p.id || distToSite > HOLD_ZONE_RADIUS_M) {
          goalX = site.x;
          goalZ = site.z;
        } else {
          const stand = pickStandPoint(this.nav, site.x, site.z, p.slotInTeam, primaryProfile.holdRadiusM, 0.25);
          goalX = stand.x;
          goalZ = stand.z;
        }
      }
    } else {
      if (bomb.state === BOMB_PLANTED) {
        const defuserId = closestTeamMemberId(world.players, 0, bomb.x, bomb.z);
        if (nearObjective(p, bomb, BOMB_DEFUSE_RADIUS - 0.3) && (!target || targetDist > 10)) {
          buttons |= BTN_USE | BTN_CROUCH;
          return [0, 0, Math.atan2(bomb.x - p.x, -(bomb.z - p.z)), 0.35, buttons, packWeaponTap(p.weapon, 0)];
        }
        const distToBomb = Math.hypot(bomb.x - p.x, bomb.z - p.z);
        if (p.id === defuserId || distToBomb > HOLD_ZONE_RADIUS_M) {
          goalX = bomb.x;
          goalZ = bomb.z;
        } else {
          const stand = pickStandPoint(this.nav, bomb.x, bomb.z, p.slotInTeam, Math.max(3.6, primaryProfile.holdRadiusM), 0.9);
          goalX = stand.x;
          goalZ = stand.z;
        }
      } else {
        const site = mem.roleGoal;
        const patrolPhase = (world.tick + p.slotInTeam * 83) % 420;
        const patrolling = patrolPhase > (420 - primaryProfile.patrolWindow);
        const targetSite = patrolling ? world.layout.sites[(p.slotInTeam + 1) % 2] : site;
        const distToSite = Math.hypot(targetSite.x - p.x, targetSite.z - p.z);
        if (distToSite > HOLD_ZONE_RADIUS_M) {
          goalX = targetSite.x;
          goalZ = targetSite.z;
        } else {
          const stand = pickStandPoint(this.nav, targetSite.x, targetSite.z, p.slotInTeam, primaryProfile.holdRadiusM, 0.6);
          goalX = stand.x;
          goalZ = stand.z;
        }
      }
    }

    // 3. A* 网格寻路与防卡死重规划
    const distToGoal = Math.hypot(goalX - p.x, goalZ - p.z);
    const moved = Math.hypot(p.x - mem.lastX, p.z - mem.lastZ);
    mem.lastX = p.x;
    mem.lastZ = p.z;
    if (distToGoal > 2.2 && moved < 0.04 && !target) mem.stuckTicks++;
    else mem.stuckTicks = 0;

    const objectiveState = p.team === 0 && bomb.state === BOMB_DROPPED ? BOMB_CARRIED : bomb.state;
    const previousGoal = mem.pathGoal;
    const goalChanged = !previousGoal || previousGoal.x !== goalX || previousGoal.z !== goalZ || previousGoal.state !== objectiveState;
    if (goalChanged) {
      mem.pathGoal = { x: goalX, z: goalZ, state: objectiveState };
      mem.path = [];
      mem.pathIdx = 0;
      mem.repathAt = world.tick;
    }

    const alternateFinished = mem.repathAt === Infinity && mem.pathIdx >= mem.path.length;
    if (distToGoal > 1.8 && (world.tick >= mem.repathAt || mem.stuckTicks >= 6 || alternateFinished)) {
      const alternate = mem.preferAlternate && bomb.state === BOMB_CARRIED;
      mem.preferAlternate = false;
      mem.path = alternate
        ? this.nav.findAlternatePath(p.x, p.z, goalX, goalZ)
        : this.nav.findPath(p.x, p.z, goalX, goalZ);
      mem.pathIdx = 0;
      // 绕行路线上有进展时保持路线，避免定时重算把 AI 拉回最短路。
      mem.repathAt = alternate && mem.path.length ? Infinity : world.tick + 32 + (p.id * 3) % 12;
      mem.stuckTicks = 0;
    }

    // 沿 A* 路径前进
    let steerX = goalX;
    let steerZ = goalZ;
    while (distToGoal > 1.8 && mem.pathIdx < mem.path.length) {
      const wp = mem.path[mem.pathIdx];
      if (Math.hypot(wp.x - p.x, wp.z - p.z) < 1.35) {
        mem.pathIdx++;
      } else {
        steerX = wp.x;
        steerZ = wp.z;
        break;
      }
    }

    let mx = 0;
    let mz = 0;
    const toX = steerX - p.x;
    const toZ = steerZ - p.z;
    const toDist = Math.hypot(toX, toZ);
    if (toDist > 0.6) {
      mx = toX / toDist;
      mz = toZ / toDist;
    }

    // 4. 瞄准与分定位战术交火
    const patrolGlance = Math.sin(world.tick * 0.055 + p.id * 1.9) * 0.13;
    let desiredYaw = toDist > 0.6
      ? Math.atan2(toX, -toZ) + patrolGlance
      : p.yaw + Math.sin(world.tick * 0.042 + p.id * 2.3) * 0.032;
    let desiredPitch = 0;

    // 背后受击但尚未发现敌人时，主动转向来袭方向搜敌
    if (!target && world.tick - p.lastDamagedTick <= 18) {
      desiredYaw = p.lastAttackerYaw;
    }

    if (target) {
      const dx = target.x - p.x;
      const dy = target.y + (target.crouch ? 0.92 : 1.24) - eyeY; // 瞄准躯干而非锁头
      const dz = target.z - p.z;
      const horiz = Math.max(0.1, Math.hypot(dx, dz));
      const dirX = dx / horiz;
      const dirZ = dz / horiz;
      const perpX = -dirZ;
      const perpZ = dirX;

      const jitter = Math.sin(world.tick * 0.23 + p.id * 2.1) * profile.aimJitter
        + Math.cos(world.tick * 0.13 + p.id) * (profile.aimJitter * 0.42);
      desiredYaw = Math.atan2(dx, -dz) + jitter;
      desiredPitch = Math.max(-1.0, Math.min(1.0, Math.atan2(dy, horiz) + jitter * 0.45));

      const strafeWave = Math.sin(world.tick * profile.strafeFreq + p.id * 2.4);
      const isSniper = weapon === AWM_ID;

      if (isSniper) {
        // 狙击手：中远距离开镜停步稳枪，被拉近则边退边拉开射距
        if (targetDist >= profile.scopeMinDistM && !p.reloadUntil) buttons |= BTN_SCOPE;
        if (targetDist < profile.preferredMinM) {
          mx = -dirX * 0.65 + perpX * (0.28 * strafeWave);
          mz = -dirZ * 0.65 + perpZ * (0.28 * strafeWave);
        } else {
          mx = perpX * (profile.strafeAmp * strafeWave);
          mz = perpZ * (profile.strafeAmp * strafeWave);
        }
      } else if (weapon === 0) {
        // 双持冲锋枪：高机动横移，偏远时主动斜向前压贴脸
        const push = targetDist > profile.preferredMaxM ? 0.55 : targetDist < profile.preferredMinM ? -0.3 : 0.15;
        const sAmp = profile.strafeAmp * strafeWave;
        mx = dirX * push + perpX * sAmp;
        mz = dirZ * push + perpZ * sAmp;
      } else {
        // 步枪 / 副武器：按最佳射距微调进退，并结合横向错步与远程开镜
        if (targetDist >= profile.scopeMinDistM && !p.reloadUntil) buttons |= BTN_SCOPE;
        const sAmp = (distToGoal < 2.2 ? profile.strafeAmp : profile.strafeAmp * 0.6) * strafeWave;
        if (distToGoal < 2.2) {
          const rangePush = targetDist > profile.preferredMaxM ? 0.28 : targetDist < profile.preferredMinM ? -0.35 : 0;
          mx = dirX * rangePush + perpX * sAmp;
          mz = dirZ * rangePush + perpZ * sAmp;
        } else if (targetDist < 24) {
          mx = mx * 0.78 + perpX * sAmp;
          mz = mz * 0.78 + perpZ * sAmp;
        }
      }

      const reacted = world.tick - mem.spotTick >= profile.reactionTicks;
      const aimTol = isSniper ? 0.12 : 0.24;
      if (reacted && Math.abs(angleDiff(desiredYaw, p.yaw)) < aimTol) {
        if ((world.tick + p.id * 5) % profile.burstPeriod < profile.burstFire) buttons |= BTN_FIRE;
      }

      if (targetDist > profile.crouchMinDistM && (world.tick + p.id) % 50 < 16) {
        buttons |= BTN_CROUCH;
      }
    }

    // 5. 队友/近身敌人防重合排斥力（即使已到点站定也会自动错开身位）
    const [sepX, sepZ] = computeSeparation(world, p);
    if (sepX !== 0 || sepZ !== 0) {
      mx += sepX;
      mz += sepZ;
    }

    const supply = p.inventory[weapon];
    if (supply.ammo === 0 && supply.reserve > 0) buttons |= BTN_RELOAD;

    const maxTurn = target ? (weapon === AWM_ID ? 0.18 : 0.24) : 0.24;
    const dYaw = angleDiff(desiredYaw, p.yaw);
    const smoothTurn = dYaw * (target ? 0.45 : 0.34);
    const nextYaw = p.yaw + Math.max(-maxTurn, Math.min(maxTurn, smoothTurn));
    const normYaw = Math.atan2(Math.sin(nextYaw), Math.cos(nextYaw));
    const nextPitch = p.pitch + (desiredPitch - p.pitch) * 0.35;

    const len = Math.max(1, Math.hypot(mx, mz));
    return [mx / len, mz / len, normYaw, nextPitch, buttons, packWeaponTap(weapon, 0)];
  }
}
