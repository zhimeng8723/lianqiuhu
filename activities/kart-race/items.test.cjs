const test = require('node:test');
const assert = require('node:assert/strict');

async function grid() {
  const { buildTrack, sampleTrackAt } = await import('./tracks.js');
  const { createKartState } = await import('./physics.js');
  const { createSoloRace, stepSoloRace } = await import('./solo-race.js');
  const campus = {
    ringRoads: [{ points: [[420, 218], [420, 18], [620, 18], [620, 218], [420, 218]] }],
    surface: () => 0, buildingAt: () => undefined, isWater: () => false,
  };
  const track = buildTrack(campus);
  track.boostPads.length = 0;
  const player = createKartState({ id: 'player', track, slotIndex: 2, total: 4 });
  const race = createSoloRace(track, player);
  const world = { campus, raceElapsedMs: 5000, hazards: [] };
  for (const [i, s] of [100, 130, 110, 75].entries()) {
    const p = sampleTrackAt(track, s);
    Object.assign(race.racers[i], { passedStart: true, trackS: s, totalProgress: s, trackIndex: p.index,
      x: p.x, y: p.y, groundY: p.y, z: p.z, yaw: p.yaw, travelYaw: p.yaw });
  }
  function step(input = {}) {
    world.raceElapsedMs += 20;
    return stepSoloRace(race, input, .02, track, world);
  }
  return { player, rivals: race.rivals, step, world, track };
}

test('问号箱覆盖六种攻击，落后和独自参赛各有可用道具', async () => {
  const { pickRandomItem } = await import('./physics.js');
  const draws = (opponents, chasing) => new Set(Array.from({ length: 60 }, (_, i) =>
    pickRandomItem(opponents, () => i / 60, chasing)));
  assert.deepEqual(draws(true, false), new Set(['emp', 'cone', 'ice', 'banana', 'gust', 'thunder']));
  assert.deepEqual(draws(true, true), new Set(['nitro', 'ice', 'emp']));
  assert.deepEqual(draws(false, true), new Set(['nitro', 'shield']));
});

test('冰冻泡泡只锁最近前车，一秒后打断加速并提示使用者命中', async () => {
  const { player, rivals: [far, near, rear], step } = await grid();
  player.item = 'ice';
  const locks = step({ useItem: true }).filter(e => e.type === 'ice-lock');
  assert.equal(locks.length, 1);
  assert.equal(locks[0].target, near);
  assert.equal(far.ice, null);
  assert.equal(rear.ice, null);
  for (let i = 0; i < 49; i++) step();
  assert.ok(near.ice && !near.slowRemainingSec);
  near.boostRemainingSec = 1;
  const hit = step().find(e => e.type === 'attack-hit');
  assert.equal(hit.target, near);
  assert.equal(near.ice, null);
  assert.ok(near.slowRemainingSec > 1.7);
  assert.equal(near.boostRemainingSec, 0);
});

test('冰冻不叠加，跳过已锁定目标，找不到目标则转短加速', async () => {
  const { player, rivals: [far, near], step } = await grid();
  near.ice = { actorId: 'other', remainingSec: .5 };
  player.item = 'ice';
  step({ useItem: true });
  assert.equal(far.ice.actorId, player.id);
  assert.equal(near.ice.actorId, 'other');
  player.item = 'ice';
  const used = step({ useItem: true }).find(e => e.type === 'item-used');
  assert.equal(used.payload.fallback, true);
  assert.equal(player.boostRemainingSec, 1.2);
  assert.ok(near.ice.remainingSec < .5);
});

test('电脑会追击，命中当帧开盾能抵消冰冻且只消耗一次', async () => {
  const { player, rivals, step } = await grid();
  rivals[2].item = 'ice';
  assert.ok(step().some(e => e.type === 'ice-lock' && e.target === player));
  for (let i = 0; i < 49; i++) step();
  player.item = 'shield';
  assert.ok(step({ useItem: true }).some(e => e.blocked && e.item === 'ice'));
  assert.equal(player.slowRemainingSec, 0);
  assert.equal(player.shieldRemainingSec, 0);
  assert.equal(player.ice, null);
});

test('雷云只扣追兵的气，旋风只推近车，护盾、超距和已冲线不受影响', async () => {
  const { resolveAttack, inAttackRange } = await import('./items.js');
  const { player, rivals: [far, near, rear], step } = await grid();
  player.item = 'thunder';
  rear.boostRemainingSec = 2;
  rear.boostGauge = .2;
  step({ useItem: true });
  assert.equal(rear.boostGauge, 0);
  assert.equal(rear.boostRemainingSec, 0);
  assert.equal(near.boostGauge, .35);
  assert.equal(inAttackRange('thunder', player, { ...rear, totalProgress: player.totalProgress - 56 }), false);
  assert.equal(inAttackRange('gust', player, { ...near, finished: true }), false);
  assert.equal(inAttackRange('gust', player, { ...near, ageMs: 501 }), false);
  assert.equal(inAttackRange('gust', player, { ...near, x: player.x + 20 }), false);
  near.shieldRemainingSec = 1;
  assert.ok(resolveAttack({ type: 'gust' }, player, near).blocked);
  assert.equal(near.impactSec, 0);
  player.item = 'gust';
  step({ useItem: true });
  assert.ok(near.impactSec > 0 && Math.hypot(near.vx, near.vz) > 8);
  assert.equal(far.impactSec, 0);
  assert.equal(rear.impactSec, 0);
  assert.equal(player.impactSec, 0);
});

test('香蕉皮放在车后，避开自己、过期和不同高度的陷阱，踩中只触发一次', async () => {
  const { player, rivals, step, world, track } = await grid();
  const { stepKartPhysics } = await import('./physics.js');
  player.item = 'banana';
  step({ useItem: true });
  const [trap] = world.hazards;
  assert.equal(trap.type, 'banana');
  assert.ok(Math.abs(Math.hypot(trap.x-player.x, trap.z-player.z)-3.6) < .1);
  const kart = rivals[2];
  Object.assign(kart, { x: trap.x, z: trap.z, yaw: player.yaw, speedMs: 15, driftDir: 1 });
  const drive = () => stepKartPhysics(kart, { drift: true, steer: 1 }, .005, track, world);
  for (const invalid of [{ ownerId: kart.id }, { expireAtMs: 1 }, { y: trap.y + 5 }]) {
    world.hazards = [{ ...trap, ...invalid }];
    drive();
    assert.equal(world.hazards.length, 1);
  }
  world.hazards = [trap];
  assert.ok(drive().some(e => e.type === 'hazard-hit' && e.item === 'banana'));
  assert.equal(kart.driftDir, 0);
  assert.ok(kart.impactYawRate > 1);
  assert.equal(world.hazards.length, 0);
  assert.ok(!drive().some(e => e.type === 'hazard-hit'));
});

test('联机道具只接受本局有效成员和新序号，异常包不抢序号，锁定目标随包发送', async t => {
  const { KartRoomSession } = await import('./network.js');
  const { createGobeFixture } = require('./gobe-fixture.cjs');
  const { service, messages } = createGobeFixture();
  const received = [];
  const room = new KartRoomSession({ onRemoteItem: item => received.push(item) }, service('a'));
  const guest = new KartRoomSession({}, service('b'));
  t.after(() => Promise.all([room.close(), guest.close()]));
  await room.autoMatch();
  await guest.autoMatch();
  room.startRace();
  await new Promise(setImmediate);
  room.setRacingActive(() => null);
  messages.length = 0;
  room.sendItemEvent({ type: 'ice', targetId: 'b' });
  const msg = JSON.parse(messages[0].msg);
  assert.ok(Buffer.byteLength(messages[0].msg) <= 512 && messages[0].msg.length <= 512);
  assert.equal(msg.at(-1), 'b');
  room.sendItemEvent({ type: 'ice', targetId: '车'.repeat(200) });
  assert.equal(messages.length, 1);
  const incoming = [...msg.slice(0, -1), 'a'];
  for (const [index, value] of [[3, 'old'], [4, NaN], [5, 'unknown'], [11, 'other']]) {
    room.handleMessage('b', incoming.with(index, value));
  }
  room.handleMessage('other', incoming);
  room.handleMessage('b', incoming.with(5, 'banana').with(6, Infinity));
  assert.equal(received.length, 0);
  room.handleMessage('b', incoming);
  room.handleMessage('b', incoming);
  assert.equal(received.length, 1);
  assert.equal(received[0].targetId, 'a');
  room.members.get('b').finished = true;
  room.handleMessage('b', incoming.with(4, 2));
  assert.equal(received.length, 1);
});
