// 中央大桥攻守桥战术 AI：防守方卡位堵桥与争夺突破区，进攻方分三路推进并投烟破桥。
import { raycastCover } from '../cf-trial/map.js';
import { smokeObscures } from '../cf-trial/throwables.js';
import { BACKPACKS, SMOKE, isFirearm } from '../cf-trial/weapons.js';
import {
  BTN_CROUCH,
  BTN_FIRE,
  BTN_RELOAD,
  BTN_SCOPE,
  PHASE_LIVE,
  idleInput,
  packWeaponTap,
} from './rules.js';

const TEAMMATE_SEP_RADIUS_M = 2.0;
const ENEMY_SEP_RADIUS_M = 1.25;
const AWM_ID = 3;

const ROLE_PROFILES = [
  {
    name: 'rusher',
    preferredMinM: 5,
    preferredMaxM: 15,
    reactionTicks: 7,
    burstPeriod: 12,
    burstFire: 7,
    strafeAmp: 0.82,
    strafeFreq: 0.16,
    aimJitter: 0.09,
    scopeMinDistM: Infinity,
    crouchMinDistM: 28,
  },
  {
    name: 'entry',
    preferredMinM: 11,
    preferredMaxM: 28,
    reactionTicks: 8,
    burstPeriod: 13,
    burstFire: 4,
    strafeAmp: 0.55,
    strafeFreq: 0.13,
    aimJitter: 0.078,
    scopeMinDistM: 18,
    crouchMinDistM: 16,
  },
  {
    name: 'rifler',
    preferredMinM: 12,
    preferredMaxM: 32,
    reactionTicks: 8,
    burstPeriod: 14,
    burstFire: 5,
    strafeAmp: 0.6,
    strafeFreq: 0.14,
    aimJitter: 0.072,
    scopeMinDistM: 16,
    crouchMinDistM: 18,
  },
  {
    name: 'sniper',
    preferredMinM: 24,
    preferredMaxM: 65,
    reactionTicks: 10,
    burstPeriod: 24,
    burstFire: 3,
    strafeAmp: 0.16,
    strafeFreq: 0.08,
    aimJitter: 0.04,
    scopeMinDistM: 10,
    crouchMinDistM: 14,
  },
];

const SIDEARM_PROFILE = {
  name: 'sidearm',
  preferredMinM: 4,
  preferredMaxM: 15,
  reactionTicks: 7,
  burstPeriod: 11,
  burstFire: 4,
  strafeAmp: 0.7,
  strafeFreq: 0.15,
  aimJitter: 0.085,
  scopeMinDistM: Infinity,
  crouchMinDistM: 24,
};

function angleDiff(target, current) {
  return Math.atan2(Math.sin(target - current), Math.cos(target - current));
}

function getPrimaryProfile(p) {
  const primary = BACKPACKS[p.backpack]?.primary ?? 2;
  return ROLE_PROFILES[primary] ?? ROLE_PROFILES[2];
}

function computeSeparation(world, p) {
  let sepX = 0;
  let sepZ = 0;
  for (const other of world.players) {
    if (!other.alive || other.id === p.id) continue;
    if (Math.abs(other.y - p.y) > 1.6) continue;
    const dx = p.x - other.x;
    const dz = p.z - other.z;
    const d = Math.hypot(dx, dz);
    const minSep = other.team === p.team ? TEAMMATE_SEP_RADIUS_M : ENEMY_SEP_RADIUS_M;
    if (d >= minSep) continue;
    const push = (minSep - d) / minSep;
    if (d > 0.05) {
      sepX += (dx / d) * push;
      sepZ += (dz / d) * push;
    } else {
      const ang = (p.id * 1.9 + other.id * 0.7) % (Math.PI * 2);
      sepX += Math.cos(ang) * 0.8;
      sepZ += Math.sin(ang) * 0.8;
    }
  }
  const len = Math.hypot(sepX, sepZ);
  if (len > 1) {
    sepX /= len;
    sepZ /= len;
  }
  return [sepX, sepZ];
}

export class BridgeBotDirector {
  constructor() {
    this.mem = new Map();
    this.planRound = 0;
  }

  ensureRoundPlan(world) {
    if (this.planRound === world.round) return;
    this.planRound = world.round;
    this.mem.clear();
  }

  getMem(id, p) {
    let m = this.mem.get(id);
    if (!m) {
      m = {
        path: [],
        pathIdx: 0,
        repathAt: 0,
        targetId: -1,
        sawAt: -999,
        laneIndex: p.slotInTeam % 3,
        laneStep: 0,
        postIndex: p.slotInTeam,
        smokeThrown: false,
        lastX: p.x,
        lastZ: p.z,
        stuckTicks: 0,
        strafeDir: id % 2 === 0 ? 1 : -1,
        tapSerial: 0,
      };
      this.mem.set(id, m);
    }
    return m;
  }

  computeInput(world, id) {
    const p = world.players[id];
    if (!p || !p.alive) return idleInput(p?.yaw || 0, p?.weapon || 0, 0);
    this.ensureRoundPlan(world);
    const m = this.getMem(id, p);

    const { primary, secondary } = BACKPACKS[p.backpack] ?? BACKPACKS[0];
    if (world.phase !== PHASE_LIVE) return idleInput(p.yaw, primary, 0);

    const primarySlot = p.inventory[primary];
    const secondarySlot = p.inventory[secondary];
    const primaryEmpty = primarySlot && primarySlot.ammo <= 0 && primarySlot.reserve <= 0;
    let wantedWeapon = primaryEmpty && secondarySlot && (secondarySlot.ammo > 0 || secondarySlot.reserve > 0)
      ? secondary
      : primary;

    const nav = world.nav;
    const layout = world.layout;
    const zone = layout.breachZone;

    // 1. 寻找视线内敌方目标
    let bestEnemy = null;
    let bestScore = Infinity;
    for (const other of world.players) {
      if (!other.alive || other.team === p.team) continue;
      const d = Math.hypot(other.x - p.x, other.z - p.z);
      if (d > 82) continue;
      if (!nav.hasFastLOS(p.x, p.z, other.x, other.z)) continue;
      if (smokeObscures(world.throwables, p.x, p.z, other.x, other.z)) continue;
      if (world.terrain?.cover?.length) {
        const ox = p.x;
        const oy = p.y + (p.crouch ? 1.18 : 1.56);
        const oz = p.z;
        const ty = other.y + (other.crouch ? 0.9 : 1.25);
        const dist3 = Math.hypot(other.x - ox, ty - oy, other.z - oz);
        const hit = raycastCover(
          world.terrain.cover,
          [ox, oy, oz],
          [(other.x - ox) / dist3, (ty - oy) / dist3, (other.z - oz) / dist3],
          dist3,
        );
        if (hit < dist3 - 0.35) continue;
      }
      const nearZoneBonus = Math.hypot(other.x - zone.x, other.z - zone.z) < zone.radius + 8 ? -12 : 0;
      const score = d + nearZoneBonus;
      if (score < bestScore) {
        bestScore = score;
        bestEnemy = other;
      }
    }

    // 2. 确定战术移动目标
    let goalX = p.x;
    let goalZ = p.z;
    let holdPosition = false;

    if (p.team === 0) {
      // 防守方（守桥）：如果进攻方逼近或正在占领北桥头，立即回防争夺；否则分守堵桥掩体位
      const breachThreat = world.breach.progress > 0.05 || world.breach.attackersInZone > 0;
      if (breachThreat) {
        const angle = (p.slotInTeam - 1) * 0.7;
        goalX = zone.x + Math.cos(angle) * 2.6;
        goalZ = zone.z + Math.sin(angle) * 2.6;
      } else {
        const post = layout.defenderPosts[m.postIndex % layout.defenderPosts.length] || zone;
        goalX = post.x;
        goalZ = post.z;
        if (Math.hypot(goalX - p.x, goalZ - p.z) < 1.8) holdPosition = true;
      }
    } else {
      // 进攻方（攻桥）：沿左/中/右三路分段推进至北桥头突破区
      const lane = layout.attackLanes[m.laneIndex % layout.attackLanes.length];
      while (m.laneStep < lane.length - 1) {
        const wp = lane[m.laneStep];
        if (Math.hypot(wp.x - p.x, wp.z - p.z) < 4.2) m.laneStep += 1;
        else break;
      }
      const wp = lane[m.laneStep] || zone;
      goalX = wp.x;
      goalZ = wp.z;
      if (m.laneStep >= lane.length - 1 && Math.hypot(zone.x - p.x, zone.z - p.z) < zone.radius * 0.65) {
        holdPosition = true;
      }
      // 推进过桥中段时若携带烟雾弹且尚未投掷，向北桥头方向封烟掩护过桥
      if (!m.smokeThrown && m.laneStep >= 2 && p.inventory[SMOKE]?.ammo > 0 && !bestEnemy) {
        wantedWeapon = SMOKE;
      }
    }

    // 3. 寻路与防卡墙
    const moved = Math.hypot(p.x - m.lastX, p.z - m.lastZ);
    m.lastX = p.x;
    m.lastZ = p.z;
    if (!holdPosition && moved < 0.05) m.stuckTicks += 1;
    else m.stuckTicks = 0;

    if (!holdPosition && (world.tick >= m.repathAt || m.pathIdx >= m.path.length || m.stuckTicks >= 8)) {
      m.path = nav.findPath(p.x, p.z, goalX, goalZ);
      m.pathIdx = 0;
      m.repathAt = world.tick + 18 + (id % 6);
      if (m.stuckTicks >= 8) {
        m.strafeDir = -m.strafeDir;
      }
    }

    let moveWorldX = 0;
    let moveWorldZ = 0;
    if (!holdPosition) {
      let targetX = goalX;
      let targetZ = goalZ;
      if (m.path.length > 0) {
        while (m.pathIdx < m.path.length - 1) {
          const wp = m.path[m.pathIdx];
          const wx = Array.isArray(wp) ? wp[0] : wp.x;
          const wz = Array.isArray(wp) ? wp[1] : wp.z;
          if (Math.hypot(wx - p.x, wz - p.z) < 1.5) m.pathIdx += 1;
          else break;
        }
        const wp = m.path[m.pathIdx];
        if (wp) {
          targetX = Array.isArray(wp) ? wp[0] : wp.x;
          targetZ = Array.isArray(wp) ? wp[1] : wp.z;
        }
      }
      const dx = targetX - p.x;
      const dz = targetZ - p.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.35) {
        moveWorldX = dx / dist;
        moveWorldZ = dz / dist;
      }
      // 遇掩体边角短暂受阻时主动侧移绕行
      if (m.stuckTicks >= 5 && dist > 0.35) {
        const sideX = -moveWorldZ * m.strafeDir;
        const sideZ = moveWorldX * m.strafeDir;
        moveWorldX = moveWorldX * 0.4 + sideX * 0.85;
        moveWorldZ = moveWorldZ * 0.4 + sideZ * 0.85;
        if (m.stuckTicks >= 16) m.stuckTicks = 0;
      }
    }

    const [sepX, sepZ] = computeSeparation(world, p);
    moveWorldX += sepX * 0.72;
    moveWorldZ += sepZ * 0.72;

    // 4. 瞄准、开火与姿态控制
    let yaw = p.yaw;
    let pitch = 0;
    let buttons = 0;

    const activeSlot = p.inventory[p.weapon];
    const profile = p.weapon === secondary ? SIDEARM_PROFILE : getPrimaryProfile(p);

    if (wantedWeapon === SMOKE) {
      // 朝北桥头封烟
      const dx = zone.x - p.x;
      const dz = zone.z - p.z;
      const targetYaw = Math.atan2(dx, -dz);
      yaw = p.yaw + Math.max(-0.28, Math.min(0.28, angleDiff(targetYaw, p.yaw)));
      pitch = 0.16;
      if (p.weapon === SMOKE && Math.abs(angleDiff(targetYaw, yaw)) < 0.2) {
        buttons |= BTN_FIRE;
        m.tapSerial += 1;
        m.smokeThrown = true;
      }
    } else if (bestEnemy) {
      if (m.targetId !== bestEnemy.id) {
        m.targetId = bestEnemy.id;
        m.sawAt = world.tick;
      }
      const dx = bestEnemy.x - p.x;
      const dz = bestEnemy.z - p.z;
      const dist = Math.hypot(dx, dz);
      const dy = (bestEnemy.y + (bestEnemy.crouch ? 0.9 : 1.25)) - (p.y + (p.crouch ? 1.18 : 1.56));
      const desiredYaw = Math.atan2(dx, -dz);
      const desiredPitch = Math.atan2(dy, Math.max(0.5, dist));
      const jitter = Math.sin(world.tick * 0.41 + id * 2.3) * profile.aimJitter;
      yaw = p.yaw + Math.max(-0.34, Math.min(0.34, angleDiff(desiredYaw + jitter, p.yaw)));
      pitch = Math.max(-0.9, Math.min(0.9, desiredPitch + jitter * 0.45));

      const aimErr = Math.abs(angleDiff(desiredYaw, yaw));
      const reacted = world.tick - m.sawAt >= profile.reactionTicks;
      const inBurst = ((world.tick + id * 3) % profile.burstPeriod) < profile.burstFire;

      if (dist >= profile.scopeMinDistM && isFirearm(p.weapon)) buttons |= BTN_SCOPE;
      if (dist >= profile.crouchMinDistM && (holdPosition || p.team === 0 || p.weapon === AWM_ID)) {
        buttons |= BTN_CROUCH;
      }
      if (reacted && aimErr < 0.22 && inBurst && activeSlot && activeSlot.ammo > 0) {
        buttons |= BTN_FIRE;
      }

      // 交火时左右横移规避（防守方卡掩体架枪，进攻方保持主动前压过桥）
      const strafeSign = Math.sin(world.tick * profile.strafeFreq + id * 1.7) >= 0 ? m.strafeDir : -m.strafeDir;
      const perpX = Math.cos(yaw) * strafeSign * profile.strafeAmp;
      const perpZ = Math.sin(yaw) * strafeSign * profile.strafeAmp;
      if (p.team === 1 && !holdPosition) {
        // 攻桥方除狙击手远距离压制外，始终保持较强的前压推进权重
        const pushWeight = p.weapon === AWM_ID && dist > 18 ? 0.45 : 0.92;
        const strafeWeight = p.weapon === AWM_ID ? 0.35 : 0.48;
        moveWorldX = moveWorldX * pushWeight + perpX * strafeWeight;
        moveWorldZ = moveWorldZ * pushWeight + perpZ * strafeWeight;
      } else if (dist < profile.preferredMinM) {
        moveWorldX = -dx / Math.max(1, dist) * 0.6 + perpX;
        moveWorldZ = -dz / Math.max(1, dist) * 0.6 + perpZ;
      } else if (holdPosition || dist <= profile.preferredMaxM) {
        moveWorldX = moveWorldX * 0.45 + perpX;
        moveWorldZ = moveWorldZ * 0.45 + perpZ;
      } else {
        moveWorldX = moveWorldX * 0.78 + perpX * 0.5;
        moveWorldZ = moveWorldZ * 0.78 + perpZ * 0.5;
      }
    } else {
      m.targetId = -1;
      // 刚受击但没看到人时迅速转身面朝受击方向
      if (world.tick - p.lastDamagedTick <= 16) {
        yaw = p.yaw + Math.max(-0.36, Math.min(0.36, angleDiff(p.lastAttackerYaw, p.yaw)));
      } else if (Math.hypot(moveWorldX, moveWorldZ) > 0.2) {
        const moveYaw = Math.atan2(moveWorldX, -moveWorldZ);
        yaw = p.yaw + Math.max(-0.22, Math.min(0.22, angleDiff(moveYaw, p.yaw)));
      } else {
        // 守桥方默认面向南桥头架枪，攻桥方默认面向北桥头
        const defaultYaw = p.team === 0
          ? Math.atan2(-layout.axis[0], layout.axis[1])
          : Math.atan2(layout.axis[0], -layout.axis[1]);
        yaw = p.yaw + Math.max(-0.18, Math.min(0.18, angleDiff(defaultYaw, p.yaw)));
      }
      if (holdPosition && p.team === 0) buttons |= BTN_CROUCH;
    }

    // 弹匣偏空且不在近战交火时主动换弹
    if (isFirearm(p.weapon) && activeSlot && activeSlot.reserve > 0 && p.reloadUntil === 0) {
      if (activeSlot.ammo === 0 || (!bestEnemy && activeSlot.ammo < 6)) {
        buttons |= BTN_RELOAD;
      }
    }

    // 归一化 yaw 到 [-PI, PI]
    yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));

    // 归一化世界空间移动向量 (mx, mz)，与 cf-trial/input.js 保持一致
    let mx = moveWorldX;
    let mz = moveWorldZ;
    const mLen = Math.hypot(mx, mz);
    if (mLen > 1) {
      mx /= mLen;
      mz /= mLen;
    }

    return [mx, mz, yaw, pitch, buttons, packWeaponTap(wantedWeapon, m.tapSerial)];
  }
}
