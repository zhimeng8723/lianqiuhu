import { updateDraft } from './dynamics.js';
import { resolveContact } from './contact.js';
import { sampleTrackAt } from './tracks.js';
import { FINISH_GRACE_MS, MIN_BOOST_GAUGE, advanceFinishRoll, computeRankings, createKartState, stepKartPhysics, stopKart } from './physics.js';
import { createHazard, findAttackTarget, isTrap, resolveAttack } from './items.js';

// 一帧内本地车和电脑车以相同步长推进。点按动作只交给第一次模拟。
export function stepRaceFrame(player, race, input, dtSec, track, world) {
  const events = [];
  const steps = Math.ceil(Math.min(.05, dtSec) * 120);
  if (steps <= 0) return events;
  const stepSec = Math.min(.05, dtSec) / steps;
  const held = { ...input, boost: false, useItem: false, reset: false };
  const tick = { ...world };
  for (let i = 0; i < steps; i++) {
    tick.raceElapsedMs = Math.max(0, world.raceElapsedMs - (steps - 1 - i) * stepSec * 1000);
    const controls = i === 0 ? input : held;
    events.push(...(race
      ? stepSoloRace(race, controls, stepSec, track, tick)
      : stepKartPhysics(player, controls, stepSec, track, tick)));
  }
  if (!race && world.remoteRacers && !input.reset) {
    for (const peer of world.remoteRacers) {
      if (peer.ageMs > 180) continue;
      const event = resolveContact(player, peer, true);
      if (event) events.push(event);
    }
  }
  return events;
}

// 固定配速和走线。玩家可以靠更晚刹车、漂移出弯或选道具争取名次。
const DRIVERS = [
  { name: '阿驰', vehicle: 'shuttle', slot: 0, lane: -0.8, straightMs: 23.4, cornerMs: 14.5, boostIntervalMs: 6300 },
  { name: '小岚', vehicle: 'scooter', slot: 1, lane: 0.9, straightMs: 23, cornerMs: 15.2, boostIntervalMs: 4100 },
  { name: '老周', vehicle: 'maybach', slot: 3, lane: 0.2, straightMs: 23.4, cornerMs: 13, boostIntervalMs: 7600 },
];

export function createSoloRace(track, player) {
  const rivals = DRIVERS.map(driver => createKartState({
    id: `rival-${driver.slot}`, name: driver.name, vehicle: driver.vehicle, slotIndex: driver.slot, total: 4, track,
  }));
  return { player, rivals, racers: [player, ...rivals], finishDeadlineMs: null, results: null };
}

function driveRival(kart, driver, racers, track, nowMs) {
  // 贴墙后长时间无法驶出，沿用玩家的原地复位规则，不跳过检查点。
  if (kart.touchingWall && kart.speedMs < 1) {
    kart.blockedSinceMs ??= nowMs;
    if (nowMs - kart.blockedSinceMs >= 1500) {
      kart.blockedSinceMs = null;
      return { reset: true };
    }
  } else kart.blockedSinceMs = null;
  const reach = 6 + kart.speedMs * 0.26;
  const aim = sampleTrackAt(track, kart.trackS + reach);
  const near = sampleTrackAt(track, kart.trackS + reach * 0.75);
  const bend = Math.max(Math.abs(near.curvature), Math.abs(aim.curvature));
  const straight = bend < 0.014;
  const upcoming = sampleTrackAt(track, kart.trackS + reach + 12);
  let lane = driver.lane;
  if (driver.vehicle === 'scooter') lane += Math.sign(aim.curvature) * Math.min(1, bend * 20);
  let ahead = Infinity, behind = Infinity;
  for (const other of racers) {
    if (other === kart || other.finished) continue;
    const gap = other.totalProgress - kart.totalProgress;
    if (gap > 0) ahead = Math.min(ahead, gap);
    if (gap < 0) behind = Math.min(behind, -gap);
    // 有车占线时从空侧绕过，包括刚刚并排的车；桥面留出安全余宽。
    const passDistance = Math.min(20, 10 + Math.max(0, kart.speedMs-other.speedMs)*.8);
    if (gap > -3 && gap < passDistance && Math.abs(lane - other.lateral) < 2.1) {
      const side = other.lateral > 0 ? -1 : 1;
      lane = other.lateral + side * 2.5;
    }
  }
  // 后车逼近时提前守住入弯内线，进入并排距离后不再横切。
  if (behind > 4 && behind < 13 && ahead > 11 && straight) {
    if (Math.abs(upcoming.curvature) > .014) {
      lane += Math.sign(upcoming.curvature) * (driver.vehicle === 'maybach' ? .65 : 1.15);
    }
  }
  const limit = Math.max(0, aim.halfWidth - 1.1);
  lane = Math.max(-limit, Math.min(limit, lane));
  const yaw = Math.atan2(aim.x + aim.nx * lane - kart.x, kart.z - aim.z - aim.nz * lane);
  const delta = yaw - kart.yaw;
  const steer = Math.max(-1, Math.min(1, 2.8 * Math.atan2(Math.sin(delta), Math.cos(delta))));
  // 预留急弯制动距离，小喷和加速板的余速留到入弯再消耗。
  const clearExit = straight && Math.abs(upcoming.curvature) < .018 && Math.abs(steer) < .5;
  const targetMs = bend > .032 ? driver.cornerMs : straight ? driver.straightMs : driver.cornerMs + 4;
  const boost = nowMs >= (kart.nextBoostMs ?? 1050) && clearExit && kart.speedMs > 12 &&
    kart.boostRemainingSec <= 0 && kart.miniTurboSec <= 0 && kart.boostGauge >= MIN_BOOST_GAUGE;
  let useItem = false;
  if (kart.item === 'nitro') useItem = clearExit && kart.boostRemainingSec <= 0 && kart.miniTurboSec <= 0;
  else if (kart.item === 'shield') useItem = behind < 30 || kart.slowRemainingSec > 0 || Boolean(kart.ice);
  else if (isTrap(kart.item)) useItem = behind < 35 && !kart.airborne;
  else if (kart.item) useItem = Boolean(findAttackTarget(kart.item, kart, racers));
  // 长时间等不到目标就腾出道具格，避免后续整圈只能补气。
  if (kart.item) {
    kart.itemSinceMs ??= nowMs;
    if (nowMs - kart.itemSinceMs > 6500 && !kart.airborne) useItem = true;
  }
  if (!kart.item || useItem) kart.itemSinceMs = null;
  if (boost && !useItem) kart.nextBoostMs = nowMs + driver.boostIntervalMs;
  const boostingOnStraight = straight && (kart.boostRemainingSec > 0 || kart.miniTurboSec > 0 || boost);
  const brake = Math.abs(upcoming.curvature) > .034 && kart.speedMs > 26;
  return {
    steer, throttle: brake || (kart.speedMs > targetMs + 0.8 && !boostingOnStraight) ? -0.7 : 1,
    drift: bend > 0.016 && Math.abs(steer) > 0.25 && Math.sign(steer) === Math.sign(aim.curvature),
    boost: boost && !useItem, useItem,
  };
}

export function stepSoloRace(race, playerInput, dtSec, track, world) {
  const { player, racers } = race;
  if (race.results || (race.finishDeadlineMs !== null && world.raceElapsedMs > race.finishDeadlineMs)) {
    if (!race.results) settleSoloRace(race);
    for (const kart of racers) advanceFinishRoll(kart, track, world.raceElapsedMs, world.campus, dtSec);
    return [];
  }
  for (const kart of racers) if (!kart.finished) updateDraft(kart, racers, dtSec);
  const inputs = [playerInput, ...race.rivals.map((kart, i) =>
    kart.finished ? {} : driveRival(kart, DRIVERS[i], racers, track, world.raceElapsedMs))];
  const leaderProgress = Math.max(...racers.map(kart => kart.totalProgress));
  // 同一帧先完成四辆车的物理（包括开盾），再统一结算攻击和新路障。
  const events = racers.map((kart, i) => stepKartPhysics(kart, inputs[i], dtSec, track, {
    ...world, racers, hasOpponents: true, chasing: leaderProgress - kart.totalProgress > 25, boxRespawnMs: 1600,
  }));
  const feedback = [...events[0]];
  for (let i = 0; i < racers.length; i++) {
    for (let j = i+1; j < racers.length; j++) {
      if (inputs[i].reset || inputs[j].reset) continue;
      const impact = resolveContact(racers[i], racers[j]);
      if (impact && racers[i] === player) feedback.push(impact);
    }
    for (const event of events[i]) {
      if (event.type !== 'item-used') {
        if (i !== 0 && event.actorId === player.id) feedback.push(event);
        continue;
      }
      const item = event.payload;
      if (isTrap(item.type)) {
        world.hazards.push(createHazard(item, world.raceElapsedMs));
        continue;
      }
      for (const target of racers) {
        const hit = resolveAttack(item, racers[i], target);
        if (hit && (target === player || racers[i] === player)) feedback.push(hit);
      }
    }
  }
  if (race.finishDeadlineMs === null && racers.some(kart => kart.finished)) {
    race.finishDeadlineMs = world.raceElapsedMs + FINISH_GRACE_MS;
  }
  if (race.finishDeadlineMs !== null && (world.raceElapsedMs >= race.finishDeadlineMs || racers.every(kart => kart.finished))) {
    settleSoloRace(race);
  }
  return feedback;
}

function settleSoloRace(race) {
  for (const kart of race.racers) if (!kart.finished) stopKart(kart);
  race.results = soloResults(race);
}

export function soloResults(race) {
  return computeRankings(race.racers).map(({ id, name, vehicle, finished, finishTimeMs }, i) =>
    ({ id, name, vehicle, finished, finishTimeMs, rank: i + 1 }));
}
