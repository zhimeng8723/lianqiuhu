// 单人和联机共用道具规则。前后距离按累计赛程计算，避免在双桥或相邻路段误伤。
export const ITEM_TYPES = {
  nitro: { id: 'nitro', label: '超级氮气', icon: '⚡', hint: '立刻加速并补气' },
  shield: { id: 'shield', label: '能量护盾', icon: '🛡', hint: '解除减速，5.5 秒内挡一次攻击' },
  emp: { id: 'emp', label: '电磁脉冲', icon: '🌀', hint: '减速前方 80 米内所有车手' },
  cone: { id: 'cone', label: '路障锥桶', icon: '🚧', hint: '在车后放置减速路障' },
  ice: { id: 'ice', label: '冰冻泡泡', icon: '❄️', hint: '锁定 140 米内最近的前车，延时减速' },
  thunder: { id: 'thunder', label: '雷云', icon: '⛈️', hint: '打断后方 55 米内追兵的加速并扣气' },
  gust: { id: 'gust', label: '旋风', icon: '🌪️', hint: '横向推开周围 14 米内的对手' },
  banana: { id: 'banana', label: '香蕉皮', icon: '🍌', hint: '让踩中的追兵甩尾并中断漂移' },
};

const SOLO = ['nitro', 'shield'];
const PACK = ['emp', 'cone', 'ice', 'thunder', 'gust', 'banana'];
const CHASE = ['nitro', 'ice', 'ice', 'emp'];

export function pickRandomItem(hasOpponents = false, rng = Math.random, chasing = false) {
  const pool = !hasOpponents ? SOLO : chasing ? CHASE : PACK;
  return pool[Math.floor(rng() * pool.length) % pool.length];
}

export function isTrap(type) {
  return type === 'cone' || type === 'banana';
}

export function createHazard(item, nowMs) {
  return { ...item, id: `${item.type}-${item.actorId}-${nowMs}`, ownerId: item.actorId,
    createdAtMs: nowMs, expireAtMs: nowMs + 14000 };
}

export function inAttackRange(type, actor, target) {
  if (actor.id === target.id || actor.finished || target.finished || target.ageMs > 500 || actor.ageMs > 500) return false;
  const gap = target.totalProgress - actor.totalProgress;
  if (type === 'ice') return gap > 0 && gap <= 140;
  if (type === 'emp') return gap > 0 && gap <= 80;
  if (type === 'thunder') return gap < 0 && gap >= -55;
  return type === 'gust' && Math.abs(gap) <= 14 &&
    Math.hypot(actor.x-target.x, actor.y-target.y, actor.z-target.z) <= 14;
}

export function findAttackTarget(type, actor, racers) {
  let nearest = null;
  for (const target of racers) {
    if (!inAttackRange(type, actor, target)) continue;
    if (type !== 'ice') return target;
    if (target.ice || target.iceLocked) continue;
    if (!nearest || target.totalProgress < nearest.totalProgress) nearest = target;
  }
  return nearest;
}

function blockHit(kart) {
  if (!(kart.shieldRemainingSec > 0)) return false;
  kart.shieldRemainingSec = 0;
  return true;
}

export function applyHitSlow(kart, durationSec = 1.6) {
  if (blockHit(kart)) return false;
  kart.slowRemainingSec = Math.max(kart.slowRemainingSec, durationSec);
  kart.speedMs *= 0.56;
  return true;
}

function interruptBoost(kart) {
  kart.boostRemainingSec = kart.miniTurboSec = kart.boostKickSec = 0;
}

// 复用碰撞后的短暂抓地恢复，车手仍可反打修正，不直接改位置或赛程。
function pushSideways(kart, side, speedMs, yawRate) {
  kart.impactSec = .26;
  kart.vx += Math.cos(kart.yaw) * side * speedMs;
  kart.vz += Math.sin(kart.yaw) * side * speedMs;
  kart.impactYawRate = side * yawRate;
  kart.rollRate += side * 1.1;
}

export function hitHazard(kart, hazard) {
  if (hazard.type !== 'banana') return applyHitSlow(kart, 1.5);
  if (blockHit(kart)) return false;
  const side = kart.driftDir || (kart.lateral > 0 ? -1 : 1);
  kart.driftDir = kart.driftSeconds = 0;
  pushSideways(kart, side, 4, 2.2);
  return true;
}

export function resolveAttack(item, actor, target) {
  if (!inAttackRange(item.type, actor, target)) return null;
  const base = { item: item.type, actorId: actor.id, target };
  if (item.type === 'ice') {
    if (target.id !== item.targetId || target.ice) return null;
    target.ice = { actorId: actor.id, remainingSec: 1 };
    return { ...base, type: 'ice-lock' };
  }
  if (item.type === 'emp') return { ...base, type: 'pulse-hit', slowed: applyHitSlow(target) };
  const blocked = blockHit(target);
  if (!blocked && item.type === 'thunder') {
    interruptBoost(target);
    target.boostGauge = Math.max(0, target.boostGauge - .35);
  }
  if (!blocked && item.type === 'gust') {
    const side = (target.x-actor.x)*Math.cos(target.yaw) + (target.z-actor.z)*Math.sin(target.yaw);
    pushSideways(target, side < 0 ? -1 : 1, 9, .65);
  }
  return { ...base, type: 'attack-hit', blocked };
}

// 以物理时间推进，允许在命中这一帧开盾。多次锁定不会延长倒计时。
export function stepIce(kart, dtSec) {
  kart.ice.remainingSec -= dtSec;
  if (kart.ice.remainingSec > 1e-9) return null;
  const { actorId } = kart.ice;
  kart.ice = null;
  const blocked = !applyHitSlow(kart, 1.8);
  if (!blocked) interruptBoost(kart);
  return { type: 'attack-hit', item: 'ice', actorId, target: kart, blocked };
}
