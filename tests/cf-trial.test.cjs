const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');

const context = vm.createContext({});
for (const file of ['renderer', 'urban-quarter', 'plan', 'architecture', 'plaza-station', 'station-halls', 'fountain-court', 'island', 'campus']) {
  vm.runInContext(fs.readFileSync(require.resolve('../assets/' + file + '.js'), 'utf8'), context);
}
const campus = vm.runInContext('Campus', context);

const district = {terrain: campus, ...campus.cfCourse};
const testBoundary = [[0, 0], [96, 0], [96, 96], [0, 96]];
const testTerrain = {
  surface: () => 3,
  buildingAt: (x, z, radius) => x + radius >= 46 && x - radius <= 50 && z > 32 && z < 64,
};
const fixture = { terrain: testTerrain, boundary: testBoundary, center: [25, 45] };

test('G district uses fixed reachable bomb sites and five separate arrivals per team', async () => {
  const { createMatch, resetRound, snapshotMatch, validSnapshot } = await import('../activities/cf-trial/rules.js');
  const { siteAt, collidesSolid, hasLineOfSight, moveActor } = await import('../activities/cf-trial/map.js');
  const match = createMatch({seed: 21, ...district});
  const {sites, spawns} = match.layout;
  const replay = createMatch({seed: 22, ...district});
  const fixedPoints = match.layout.points;
  const reference = [[719,516],[732,358],[586,427],[968,306]].map(campus.mapPoint);
  fixedPoints.forEach(([x, , z], i) => {
    assert.ok(Math.hypot(x - reference[i][0], z - reference[i][1]) < 11, 'point stays near its reference location');
  });
  assert.equal(match.terrain.cover.length, 4);
  for (const site of sites) {
    const boxes = match.terrain.cover.filter(({ min, max }) =>
      Math.hypot((min[0] + max[0]) / 2 - site.x, (min[2] + max[2]) / 2 - site.z) < site.radius);
    assert.equal(boxes.length, 2);
    assert.equal(collidesSolid(site.x, site.y, site.z, 0.42, 1.72, match.terrain, district.boundary), false);
    for (const { min, max } of boxes) {
      const x = (min[0] + max[0]) / 2, z = (min[2] + max[2]) / 2;
      const eyeY = site.y + 1.6;
      assert.equal(collidesSolid(x, site.y, z, 0.42, 1.72, match.terrain, district.boundary), true);
      assert.equal(hasLineOfSight(min[0] - 0.5, eyeY, z, max[0] + 0.5, eyeY, z, match.terrain, () => null), false);
      assert.equal(hasLineOfSight(min[0] - 0.5, max[1] + 0.1, z, max[0] + 0.5, max[1] + 0.1, z, match.terrain, () => null), true);
    }
  }
  for (let round = 1; round <= 9; round++) {
    resetRound(match, round);
    resetRound(replay, round);
    assert.deepEqual(match.layout, replay.layout);
    const {points, spawns} = match.layout;
    assert.equal(new Set(points.map(p => p.join(','))).size, 4);
    assert.equal(new Set(spawns.flat().map(p => [p.x, p.z].join(','))).size, 10);
    assert.deepEqual(points, fixedPoints);
    for (const player of match.players) {
      assert.ok(Math.abs(campus.surface(player.x, player.z) - player.y) < 0.02);
      assert.equal(collidesSolid(player.x, player.y, player.z, 0.42, 1.72, campus, district.boundary), false);
    }
    const snap = snapshotMatch(match);
    assert.deepEqual(snap[3], points);
    assert.equal(validSnapshot([...snap.slice(0, 3), [[NaN, 0, 0]]]), false);
  }
  for (const teamSpawns of spawns) {
    for (const sp of teamSpawns) {
      const y = campus.surface(sp.x, sp.z);
      assert.ok(y !== null && y > 0.2, 'spawn must sit above water');
      assert.equal(collidesSolid(sp.x, y, sp.z, 0.42, 1.72, campus, campus.cfCourse.boundary), false, 'spawn must not collide with building or cover');
    }
  }

  // 验证 A/B 包点位于真实 G 区且可识别
  for (const site of sites) {
    const y = campus.surface(site.x, site.z);
    assert.equal(campus.buildingAt(site.x, site.z, 0.5, y), undefined);
    assert.equal(siteAt(site.x, y, site.z, sites)?.id, site.id);
  }

  assert.equal(hasLineOfSight(42, 4.4, 40, 54, 4.4, 40, testTerrain), false);
  assert.equal(hasLineOfSight(22, 4.4, 40, 34, 4.4, 40, testTerrain), true);
  const walker = {...spawns[0][0], vy: 0, crouch: false};
  const startX = walker.x;
  for (let i = 0; i < 6; i++) moveActor(walker, 0.25, 0, campus, district.boundary);
  assert.ok(walker.x > startX + 1);

});

test('5v5 combat preserves armor, ADS and hit feedback', async () => {
  const { BTN_FIRE, BTN_SCOPE, PHASE_LIVE, createMatch, idleInput, packWeaponTap, stepMatch } =
    await import('../activities/cf-trial/rules.js');
  const world = createMatch({ seed: 77, ...fixture });
  const idle = () => world.players.map(p => idleInput(p.yaw, p.weapon));
  while (world.phase !== PHASE_LIVE) stepMatch(world, idle());
  const ct = world.players[0];
  const t = world.players[5];
  Object.assign(ct, { x: 12, y: 3, z: 12, yaw: Math.PI / 2, pitch: -0.02 });
  Object.assign(t, { x: 18, y: 3, z: 12 });
  const inputs = idle();
  inputs[0] = [0, 0, Math.PI / 2, -0.02, BTN_FIRE | BTN_SCOPE, packWeaponTap(ct.weapon, 1)];
  stepMatch(world, inputs);
  assert.ok(t.hp < 100 && t.ac < 100);
  assert.ok(ct.lastHitCode >= 1);
});

test('a round has one bomb that can be dropped, picked up, planted, defused and reset', async () => {
  const { BOMB_CARRIED, BOMB_DROPPED, BOMB_PLANTED, BOMB_DEFUSED, BTN_USE, DEFUSE_TICKS,
    FUSE_TICKS, PHASE_LIVE, PHASE_ROUND_END, PLANT_TICKS, REASON_DEFUSED,
    createMatch, idleInput, resetRound, snapshotMatch, stepMatch, validSnapshot } =
    await import('../activities/cf-trial/rules.js');
  const world = createMatch({ seed: 77, isBotMask: Array.from({length: 10}, (_, i) => i !== 7), ...fixture });
  const step = player => {
    const inputs = world.players.map(p => idleInput(p.yaw, p.weapon));
    if (player) inputs[player.id][4] = BTN_USE;
    stepMatch(world, inputs);
  };
  const hold = (player, ticks) => { for (let i = 0; i < ticks; i++) step(player); };
  while (world.phase !== PHASE_LIVE) step();
  assert.equal(world.bomb.carrierId, 7);
  const carrier = world.players[7], attacker = world.players[5], defender = world.players[0];
  const {x, y, z} = world.layout.sites[1];
  Object.assign(attacker, {x, y, z});
  hold(attacker, PLANT_TICKS);
  assert.equal(world.bomb.state, BOMB_CARRIED);
  assert.equal(world.bomb.progress, 0);
  Object.assign(carrier, {x, y: y + 0.8, z, hp: 0, alive: false});
  step();
  assert.equal(world.bomb.state, BOMB_DROPPED);
  assert.equal(world.bomb.y, y);
  Object.assign(defender, {x, y, z});
  Object.assign(attacker, {x: x + 2.3, y, z});
  step();
  assert.equal(world.bomb.state, BOMB_DROPPED, 'defenders cannot pick up the bomb');
  attacker.x = x + 1.2;
  attacker.yaw = -Math.PI / 2;
  step();
  assert.equal(world.bomb.carrierId, attacker.id);
  hold(attacker, PLANT_TICKS - 1);
  assert.ok(world.bomb.progress > 0.9);
  step();
  assert.equal(world.bomb.progress, 0, 'releasing the key cancels plant progress');
  hold(attacker, PLANT_TICKS);
  assert.equal(world.bomb.state, BOMB_PLANTED);
  assert.ok(Math.abs(world.bomb.x - x) < 0.001, 'the planted bomb rests in front of the planter');
  assert.equal(world.bomb.y, y);
  assert.ok(Math.abs(world.bomb.z - z) < 0.001);
  assert.equal(world.bomb.siteIndex, 1);
  assert.equal(world.bomb.ticksLeft, FUSE_TICKS);
  const snap = snapshotMatch(world);
  assert.equal(validSnapshot(snap), true);
  assert.equal(snap[0][17], -1);
  assert.ok(Buffer.byteLength(JSON.stringify(snap)) < 2500);
  defender.y = y + 3;
  step(defender);
  assert.equal(world.bomb.progress, 0, 'defusing is limited to the same level');
  defender.y = y;
  hold(defender, DEFUSE_TICKS);
  assert.equal(world.bomb.state, BOMB_DEFUSED);
  assert.equal(world.phase, PHASE_ROUND_END);
  assert.equal(world.roundWinner, 0);
  assert.equal(world.roundReason, REASON_DEFUSED);
  resetRound(world, 2);
  assert.equal(world.bomb.state, BOMB_CARRIED);
  assert.equal(world.bomb.carrierId, carrier.id);
  assert.equal(world.bomb.progress, 0);
});

test('a planted bomb can win after all attackers are eliminated; defending the round timer wins before a plant', async () => {
  const { BOMB_DETONATED, BOMB_PLANTED, BTN_USE, PHASE_LIVE, PHASE_ROUND_END, PLANT_TICKS, REASON_DETONATED,
    REASON_TIME_UP, STEP_MS, createMatch, idleInput, stepMatch } = await import('../activities/cf-trial/rules.js');
  for (const planted of [true, false]) {
    const world = createMatch({ seed: 77, ...fixture });
    const idle = () => world.players.map(p => idleInput(p.yaw, p.weapon));
    while (world.phase !== PHASE_LIVE) stepMatch(world, idle());
    assert.equal(world.phaseTicksLeft * STEP_MS, 150000);
    if (planted) {
      const carrier = world.players[world.bomb.carrierId];
      const {x, y, z, radius} = world.layout.sites[0];
      Object.assign(carrier, {x: x + radius - 0.15, y, z, yaw: Math.PI / 2});
      for (let i = 0; i < PLANT_TICKS; i++) {
        const input = idle();
        input[carrier.id][4] = BTN_USE;
        stepMatch(world, input);
      }
      assert.equal(world.bomb.state, BOMB_PLANTED);
      assert.equal(world.bomb.ticksLeft * STEP_MS, 30000);
      assert.equal(world.bomb.x, carrier.x, 'planting at the edge keeps the bomb inside the site');
      world.players.filter(p => p.team === 1).forEach(p => { p.alive = false; });
      world.bomb.ticksLeft = 2;
      stepMatch(world, idle());
      assert.equal(world.phase, PHASE_LIVE);
      stepMatch(world, idle());
      assert.equal(world.bomb.state, BOMB_DETONATED);
      assert.equal(world.roundReason, REASON_DETONATED);
      assert.equal(world.tScore, 1);
    } else {
      world.phaseTicksLeft = 1;
      stepMatch(world, idle());
      assert.equal(world.roundReason, REASON_TIME_UP);
      assert.equal(world.ctScore, 1);
    }
    assert.equal(world.phase, PHASE_ROUND_END);
  }
});

test('NavGrid A* finds wall-free paths between spawns and A/B sites, and 5v5 bots advance without getting stuck', async () => {
  const { createMatch, stepMatch } = await import('../activities/cf-trial/rules.js');
  const { BotDirector } = await import('../activities/cf-trial/bots.js');

  const probe = createMatch({ ...district, seed: 2026 });
  const {sites, spawns} = probe.layout;
  const nav = probe.nav;
  // 验证双方出生点到 A、B 包点的路径。
  for (const [label, from, to] of [
    ['T->A', spawns[1][0], sites[0]],
    ['T->B', spawns[1][0], sites[1]],
    ['CT->A', spawns[0][0], sites[0]],
    ['CT->B', spawns[0][0], sites[1]],
  ]) {
    const path = nav.findPath(from.x, from.z, to.x, to.z);
    assert.ok(path.length >= 2, `A* must find path for ${label}`);
  }

  const world = createMatch({
    isBotMask: Array(10).fill(true),
    seed: 2026,
    winRounds: 2,
    terrain: campus,
    boundary: campus.cfCourse.boundary,
  });
  const bots = new BotDirector();
  const startPos = world.players.map(p => [p.x, p.z]);

  for (let i = 0; i < 360 && world.ctScore + world.tScore === 0; i++) {
    const inputs = world.players.map((_, idx) => bots.computeInput(world, idx));
    stepMatch(world, inputs);
  }

  const movedCount = world.players.filter((p, i) => Math.hypot(p.x - startPos[i][0], p.z - startPos[i][1]) > 5).length;
  assert.ok(movedCount >= 9, `expected at least 9/10 bots to navigate >5m without wall-stuck, got ${movedCount}`);

  // 回归测试：两个 AI 隔着测试墙壁时绝不能透视开火
  const w2 = createMatch({ isBotMask: Array(10).fill(true), seed: 9, ...fixture });
  const b2 = new BotDirector();
  for (let i = 0; i < 65; i++) stepMatch(w2, w2.players.map(() => [0, 0, 0, 0, 0, 0]));
  w2.players.forEach((p, idx) => { if (idx !== 0 && idx !== 5) p.alive = false; });
  w2.players[0].x = 42; w2.players[0].z = 40; w2.players[0].yaw = Math.PI / 2;
  w2.players[5].x = 54; w2.players[5].z = 40; w2.players[5].yaw = -Math.PI / 2;
  for (let k = 0; k < 20; k++) {
    const inp0 = b2.computeInput(w2, 0);
    const inp5 = b2.computeInput(w2, 5);
    assert.equal(inp0[4] & 1, 0, 'CT bot must not fire through wall');
    assert.equal(inp5[4] & 1, 0, 'T bot must not fire through wall');
    w2.tick++;
  }
});

test('DemolitionRoom supports 1-human solo 5v5 start with 9 AI bots and no frame transport', async () => {
  const { DemolitionRoom } = await import('../activities/cf-trial/room.js');
  const { idleInput } = await import('../activities/cf-trial/rules.js');

  const lockEvents = [];
  let started = null;
  let snaps = 0;
  const room = {
    ownerId: 'solo1',
    isLock: 0,
    players: [{ playerId: 'solo1', customPlayerStatus: 1, customPlayerProperties: JSON.stringify({ name: '老兵', team: 0, weapon: 0 }) }],
    updateRoomProperties: props => lockEvents.push(props),
    startFrameSync() { assert.fail('single human should not start frame sync'); },
  };

  const peer = new DemolitionRoom({
    name: '老兵',
    preferredTeam: 0,
    weapon: 0,
    terrain: campus,
    boundary: campus.cfCourse.boundary,
    input: () => idleInput(Math.PI, 0),
    onMatchStart: info => { started = info; },
    onSnapshot: () => { snaps++; },
    onFail: assert.fail,
  });
  Object.assign(peer, {
    self: 'solo1',
    room,
    phase: 'lobby',
    session: { room, roomConnected: true, disconnectedPlayers: new Set(), connectedPlayers: new Set(['solo1']) },
  });

  peer.startMatch();
  await Promise.resolve();
  assert.equal(lockEvents.length, 1);
  Object.assign(room, lockEvents[0]);
  peer.changed();

  assert.ok(started);
  assert.equal(started.mine, 0);
  assert.equal(peer.world.players.filter(p => p.isBot).length, 9);
  peer.tick();
  assert.equal(snaps, 1);
});

test('DemolitionRoom syncs 2 humans + 8 AI bots on G district, respects byte limits, and AI takes over disconnected guest', async () => {
  const { DemolitionRoom } = await import('../activities/cf-trial/room.js');
  const { idleInput } = await import('../activities/cf-trial/rules.js');

  const ids = ['hostA', 'guestB'];
  const lockEvents = [];
  const packets = [];
  const rooms = [];
  const peers = [];
  const snapshots = [[], []];

  for (const [i, id] of ids.entries()) {
    const players = [
      { playerId: 'hostA', customPlayerStatus: 1, customPlayerProperties: JSON.stringify({ name: '房主', team: 0, weapon: 0 }) },
      { playerId: 'guestB', customPlayerStatus: 1, customPlayerProperties: JSON.stringify({ name: '队员', team: 1, weapon: 1 }) },
    ];
    const room = {
      ownerId: 'hostA',
      isLock: 0,
      players,
      updateRoomProperties: props => lockEvents.push(props),
      startFrameSync() {},
      sendToClient: ({ msg }) => packets.push([i, msg, false]),
      sendFrame: msg => packets.push([i, msg, true]),
    };
    const peer = new DemolitionRoom({
      name: i === 0 ? '房主' : '队员',
      preferredTeam: i,
      weapon: i,
      terrain: { surface: campus.surface, buildingAt: campus.buildingAt },
      ...campus.cfCourse,
      input: () => idleInput(i === 0 ? Math.PI : 0, i),
      onSnapshot: s => snapshots[i].push(s),
      onFail: assert.fail,
    });
    Object.assign(peer, {
      self: id,
      room,
      phase: 'lobby',
      session: { room, roomConnected: true, disconnectedPlayers: new Set(), connectedPlayers: new Set(ids) },
    });
    rooms.push(room);
    peers.push(peer);
  }

  function deliver() {
    while (packets.length) {
      const [from, msg, isFrame] = packets.shift();
      const limit = isFrame ? 4095 : 512;
      assert.ok(Buffer.byteLength(msg) <= limit, `packet exceeded ${limit}B`);
      peers[1 - from].receive(ids[from], msg, isFrame);
    }
  }

  peers[0].startMatch();
  await Promise.resolve();
  rooms.forEach(r => Object.assign(r, lockEvents[0]));
  peers.forEach(p => p.changed());

  peers.forEach(p => { p.syncing = true; });
  peers[1].tick();
  deliver();
  peers[0].tick();
  assert.equal(peers[0].phase, 'playing');
  assert.equal(peers[0].deadline, Infinity);
  assert.match(JSON.parse(lockEvents[0].customRoomProperties).game, /^cf-demolition$/);

  for (let k = 0; k < 5; k++) {
    peers[0].tick();
    deliver();
    peers[1].tick();
    deliver();
  }
  assert.equal(snapshots[0].length, 5);
  assert.equal(snapshots[1].length, 5);
  assert.deepEqual(snapshots[0][4][0], snapshots[1][4][0]);

  assert.deepEqual(snapshots[0][4][3], snapshots[1][4][3]);
  const firstLayout = snapshots[1][4][3];
  const {resetRound} = await import('../activities/cf-trial/rules.js');
  resetRound(peers[0].world, 2);
  peers[0].tick();
  deliver();
  const next = snapshots[1].at(-1);
  assert.equal(next[0][2], 2);
  assert.deepEqual(next[3], snapshots[0].at(-1)[3]);
  assert.deepEqual(next[3], firstLayout);
  const guestSlot = peers[0].slots.indexOf('guestB');
  assert.equal(next[0][17], guestSlot, 'the guest receives its bomb carrier assignment');
  rooms[0].players = rooms[0].players.filter(p => p.playerId !== 'guestB');
  peers[0].changed();
  assert.equal(peers[0].phase, 'playing');
  assert.equal(peers[0].world.players[guestSlot].isBot, true);
});

test('DemolitionRoom transfers authority without dismissing the room on host departure, and ends cleanly once on sync timeout', async () => {
  const { DemolitionRoom } = await import('../activities/cf-trial/room.js');
  const { idleInput, snapshotMatch } = await import('../activities/cf-trial/rules.js');

  const ids = ['hostA', 'guestB'];
  const lockEvents = [];
  const packets = [];
  const rooms = [];
  const peers = [];
  const snapshots = [[], []];
  let hostDismissed = 0;
  let hostLeft = 0;
  let hostStoppedSync = 0;

  for (const [i, id] of ids.entries()) {
    const players = [
      { playerId: 'hostA', customPlayerStatus: 1, customPlayerProperties: JSON.stringify({ name: '房主', team: 0, weapon: 0 }) },
      { playerId: 'guestB', customPlayerStatus: 1, customPlayerProperties: JSON.stringify({ name: '队员', team: 1, weapon: 1 }) },
    ];
    const room = {
      ownerId: 'hostA',
      isLock: 0,
      players,
      updateRoomProperties: props => {
        lockEvents.push(props);
        if (props.ownerId) rooms.forEach(r => { r.ownerId = props.ownerId; });
      },
      startFrameSync() {},
      stopFrameSync() { hostStoppedSync++; },
      sendToClient: ({ msg }) => packets.push([i, msg, false]),
      sendFrame: msg => packets.push([i, msg, true]),
    };
    const peer = new DemolitionRoom({
      name: i === 0 ? '房主' : '队员',
      preferredTeam: i,
      weapon: i,
      fillBots: true,
      terrain: { surface: campus.surface, buildingAt: campus.buildingAt },
      ...campus.cfCourse,
      input: () => idleInput(i === 0 ? Math.PI : 0, i),
      onSnapshot: s => snapshots[i].push(s),
      onFail: assert.fail,
    });
    Object.assign(peer, {
      self: id,
      room,
      phase: 'lobby',
      session: {
        room,
        roomConnected: true,
        disconnectedPlayers: new Set(),
        connectedPlayers: new Set(ids),
        client: { dismissRoom: async () => { hostDismissed++; } },
        leaveRoom: async () => { if (i === 0) hostLeft++; },
        disconnect: async () => {},
      },
    });
    rooms.push(room);
    peers.push(peer);
  }

  function deliver() {
    while (packets.length) {
      const [from, msg, isFrame] = packets.shift();
      peers[1 - from]?.receive(ids[from], msg, isFrame);
    }
  }

  peers[0].startMatch();
  await Promise.resolve();
  rooms.forEach(r => Object.assign(r, lockEvents[0]));
  peers.forEach(p => p.changed());
  peers.forEach(p => { p.syncing = true; });
  peers[1].tick();
  deliver();
  peers[0].tick();
  for (let k = 0; k < 3; k++) {
    peers[0].tick();
    deliver();
  }
  const tickBeforeLeave = snapshots[1].at(-1)[0][0];

  await peers[0].close();
  assert.equal(hostDismissed, 0, 'host departure with remaining players must not dismiss room');
  assert.equal(hostStoppedSync, 0, 'host departure with remaining players must not stop frame sync');
  assert.equal(hostLeft, 1, 'host leaves the room gracefully');

  rooms[1].players = rooms[1].players.filter(p => p.playerId !== 'hostA');
  peers[1].changed();
  assert.equal(peers[1].owner, 'guestB');
  assert.equal(peers[1].phase, 'playing');
  assert.ok(peers[1].world, 'new host restores authoritative world');
  assert.equal(peers[1].world.players[peers[1].slots.indexOf('hostA')].isBot, true);

  peers[1].tick();
  assert.equal(snapshotMatch(peers[1].world)[0][0], tickBeforeLeave + 1);

  // 同步超时仍应只触发一次结束
  const errors = [];
  const timeoutRoom = { ownerId: 'host', players: [{ playerId: 'host' }, { playerId: 'guest' }] };
  const timeoutPeer = new DemolitionRoom({ onFail: reason => errors.push(reason) });
  Object.assign(timeoutPeer, {
    self: 'guest',
    run: 'run-1',
    owner: 'host',
    slots: ['host', null, null, null, null, 'guest', null, null, null, null],
    room: timeoutRoom,
    phase: 'playing',
    deadline: -1,
    session: { room: timeoutRoom, roomConnected: true, disconnectedPlayers: new Set(), connectedPlayers: new Set(['guest']) },
  });
  timeoutPeer.tick();
  timeoutPeer.changed();
  timeoutPeer.tick();
  assert.equal(errors.length, 1);
  assert.match(errors[0], /超时/);
});

test('gameplay effects use the active native quality level, including ultra quality', async () => {
  const { effectsForQuality } = await import('../activities/cf-trial/quality.js');
  assert.ok(effectsForQuality('high').maxSparks > effectsForQuality('balanced').maxSparks);
  assert.ok(effectsForQuality('balanced').maxSparks > effectsForQuality('low').maxSparks);
  assert.equal(effectsForQuality('ray'), effectsForQuality('high'));
});

test('the CF entrance and its marker are on walkable ground in virtual G district', () => {
  const entries=campus.viewpoints.filter(p=>p.activityId==='cf-trial');
  assert.equal(entries.length,1);
  assert.equal(entries[0].zone,'G');
  assert.equal(entries[0].virtualOnly,true);
  const [x,z]=entries[0].view;
  for (const dz of [-3.7,0,2]) {
    const y=campus.surface(x,z+dz);
    assert.ok(Number.isFinite(y));
    assert.equal(campus.buildingAt(x,z+dz,0.5,y),undefined);
  }
});

test('native G district cropping preserves original terrain attributes and removes out-of-district faces', async () => {
  const { cropDistrict } = await import('../activities/cf-trial/district.js');
  const boundary = [[0,0],[4,0],[4,3],[2,3],[2,4],[0,4]];
  const attributes = [0, 1, 0, 0.32, 0.57, 0.8, 6];
  const vertex = (x, z) => [x, 0.75 + x / 5, z, ...attributes];
  const original = new Float32Array([
    ...vertex(0.5, 0.8), ...vertex(1, 1.5), ...vertex(0.6, 1.3),
    ...vertex(3.5, 2.5), ...vertex(5, 2.7), ...vertex(3.5, 4.5),
    ...vertex(4.5, 4), ...vertex(4.8, 4.2), ...vertex(5, 4.5),
  ]);
  const source = {solid: [{key:'0,0',data:original,baseCount:3,min:[0.5,0,0.8],max:[5,2,4.5]}],
    canopy: [], distantCanopy: [], plants: [{pose:[1,0,1]}, {pose:[3,0,4]}]};
  const district = cropDistrict(source, boundary);
  const [{data, baseCount, detailBounds}] = district.solid;
  assert.deepEqual(data.slice(0, 30), original.slice(0, 30));
  assert.equal(baseCount, 3);
  assert.ok(data.length > 30 && detailBounds.max[0] <= 4 && detailBounds.max[2] <= 3);
  assert.equal(district.plants.length, 1);
  for (let i = 30; i < data.length; i += 10) {
    assert.ok(Math.abs(data[i + 1] - (0.75 + data[i] / 5)) < 1e-6);
    assert.deepEqual(data.slice(i + 3, i + 10), new Float32Array(attributes));
  }
});

test('DemolitionLobby lists compatible open rooms across pages, sorts them, and destroys client on close', async () => {
  const { DemolitionLobby, parseAvailableRoom } = await import('../activities/cf-trial/room.js');

  const validProps = JSON.stringify({ game: 'cf-demolition', version: 6, bots: true, seats: Array(10).fill(null) });
  const openRoom = {
    roomId: 'id-1',
    roomCode: 'CODE1',
    roomName: '5V5 爆破战',
    roomType: 'lianqiu-cf-demolition-v6',
    ownerId: 'p1',
    isLock: 0,
    isPrivate: 0,
    maxPlayers: 10,
    customRoomProperties: validProps,
    players: [
      { playerId: 'p1', customPlayerProperties: JSON.stringify({ name: '老张' }) },
      { playerId: 'p2', customPlayerProperties: JSON.stringify({ name: '小王' }) },
    ],
  };
  const fullRoom = {
    ...openRoom,
    roomId: 'id-2',
    roomCode: 'CODE2',
    maxPlayers: 2,
    customRoomProperties: JSON.stringify({ game: 'cf-demolition', version: 6, bots: false, seats: Array(10).fill(null) }),
  };
  const lockedRoom = { ...openRoom, roomId: 'id-3', roomCode: 'CODE3', isLock: 1 };
  const privateRoom = { ...openRoom, roomId: 'id-4', roomCode: 'CODE4', isPrivate: 1 };
  const wrongVersion = {
    ...openRoom,
    roomId: 'id-5',
    roomCode: 'CODE5',
    customRoomProperties: JSON.stringify({ game: 'cf-demolition', version: 5 }),
  };
  const emptyRoom = { ...openRoom, roomId: 'id-6', roomCode: 'CODE6', players: [] };

  assert.equal(parseAvailableRoom(lockedRoom), null);
  assert.equal(parseAvailableRoom(privateRoom), null);
  assert.equal(parseAvailableRoom(wrongVersion), null);
  assert.equal(parseAvailableRoom(emptyRoom), null);
  const parsed = parseAvailableRoom(openRoom);
  assert.deepEqual(parsed, {
    roomId: 'id-1',
    roomCode: 'CODE1',
    roomName: '5V5 爆破战',
    ownerId: 'p1',
    ownerName: '老张',
    playerCount: 2,
    maxPlayers: 10,
    fillBots: true,
    isFull: false,
  });

  let destroyed = 0;
  let initCalls = 0;
  const fakeSdk = {
    Client: class {
      constructor() {
        this.onInitResult = Object.assign(fn => { this._onInit = fn; }, { off: () => {} });
        this.onKickOff = Object.assign(() => {}, { off: () => {} });
      }
      init() {
        initCalls++;
        queueMicrotask(() => this._onInit?.(0));
        return Promise.resolve();
      }
      async getAvailableRooms({ offset }) {
        if (offset === 0) return { rooms: [fullRoom, lockedRoom], hasNext: true, offset: 2 };
        return { rooms: [openRoom, privateRoom, wrongVersion, emptyRoom], hasNext: false, offset: 2 };
      }
      destroy() {
        destroyed++;
        return Promise.resolve();
      }
    },
  };

  const lobby = new DemolitionLobby(
    { name: '测试员' },
    async () => ({ sdk: fakeSdk, config: { appId: 'a', clientId: 'c', openId: 'o', accessToken: 't' } }),
  );
  const firstList = await lobby.listRooms();
  const secondList = await lobby.listRooms();
  assert.equal(initCalls, 1);
  assert.equal(firstList.length, 2);
  assert.equal(secondList.length, 2);
  assert.equal(firstList[0].roomCode, 'CODE1');
  assert.equal(firstList[1].roomCode, 'CODE2');
  assert.equal(firstList[1].isFull, true);

  await lobby.close();
  assert.equal(destroyed, 1);
});

test('cf-trial HUD removes the redundant top-left radar mission badge and uses a tight near plane', () => {
  const indexSrc = fs.readFileSync(require.resolve('../activities/cf-trial/index.js'), 'utf8');
  const hudSrc = fs.readFileSync(require.resolve('../activities/cf-trial/hud.js'), 'utf8');
  const sceneSrc = fs.readFileSync(require.resolve('../activities/cf-trial/scene.js'), 'utf8');
  assert.equal(indexSrc.includes('cf-mission'), false);
  assert.equal(hudSrc.includes('cf-mission'), false);
  assert.ok(indexSrc.includes('cf-mode-mission'));
  assert.ok(sceneSrc.includes('near: 0.12'));
});

test('AK-47 sustained fire keeps camera recoil, yaw drift, and FOV kick bounded', async () => {
  const { createShotCamera } = await import('../activities/cf-trial/shot-camera.js');
  const { getWeapon } = await import('../activities/cf-trial/weapons.js');
  const ak = getWeapon(1);
  assert.equal(ak.code, 'ak47');

  const cam = createShotCamera();
  let maxPitch = 0;
  let maxAbsYaw = 0;
  let maxFov = 0;
  let now = 0;
  const dt = 1 / 60;
  for (let shot = 0; shot < 15; shot++) {
    cam.triggerRecoil(1, false);
    for (let f = 0; f < 6; f++) {
      now += dt * 1000;
      const kick = cam.update(now, dt);
      maxPitch = Math.max(maxPitch, kick.pitch);
      maxAbsYaw = Math.max(maxAbsYaw, Math.abs(kick.yaw));
      maxFov = Math.max(maxFov, kick.fov);
    }
  }
  assert.ok(maxPitch <= ak.recoilPitch * 2.25, `maxPitch ${maxPitch} exceeded bound`);
  assert.ok(maxAbsYaw <= ak.recoilYaw * 2.05, `maxAbsYaw ${maxAbsYaw} exceeded bound`);
  assert.ok(maxFov <= 3.5, `maxFov ${maxFov} exceeded bound`);
});

test('firearm hits record damage in shot snapshots and render floating damage numbers in shot-hud', async () => {
  const { BTN_FIRE, BTN_SCOPE, PHASE_LIVE, createMatch, idleInput, packWeaponTap, snapshotMatch, stepMatch, validSnapshot } =
    await import('../activities/cf-trial/rules.js');
  const world = createMatch({ seed: 77, ...fixture });
  const idle = () => world.players.map(p => idleInput(p.yaw, p.weapon));
  while (world.phase !== PHASE_LIVE) stepMatch(world, idle());
  const ct = world.players[0];
  const t = world.players[5];
  Object.assign(ct, { x: 12, y: 3, z: 12, yaw: Math.PI / 2, pitch: -0.02 });
  Object.assign(t, { x: 18, y: 3, z: 12 });
  const prevHp = t.hp;
  const inputs = idle();
  inputs[0] = [0, 0, Math.PI / 2, -0.02, BTN_FIRE | BTN_SCOPE, packWeaponTap(ct.weapon, 1)];
  stepMatch(world, inputs);
  const expectedDmg = prevHp - t.hp;
  assert.ok(expectedDmg > 0);
  const snap = snapshotMatch(world);
  assert.equal(validSnapshot(snap), true);
  const shotEv = snap[2].find(ev => ev[0] === 1 && ev[1] === 0 && ev[5] === 5);
  assert.ok(shotEv, 'shot event should target player 5');
  assert.equal(shotEv[7], expectedDmg);

  const makeEl = (tag = 'div') => {
    const props = new Map();
    return {
      tagName: tag,
      hidden: false,
      className: '',
      textContent: '',
      children: [],
      classList: { toggle() {} },
      style: { setProperty(k, v) { props.set(k, v); }, getPropertyValue(k) { return props.get(k); } },
      setAttribute() {},
      appendChild(child) { this.children.push(child); return child; },
      get offsetWidth() { return 0; },
    };
  };
  const dmgLayer = makeEl('div');
  const root = {
    querySelector(sel) {
      if (sel === '.cf-crosshair') return makeEl('div');
      if (sel === '.cf-hitmarker') return makeEl('div');
      if (sel === '.cf-dmg-layer') return dmgLayer;
      if (sel === '.cf-scope') return makeEl('div');
      return null;
    },
  };
  const prevDoc = globalThis.document;
  globalThis.document = { createElement: tag => makeEl(tag) };
  try {
    const { createShotHud } = await import('../activities/cf-trial/shot-hud.js');
    const shotHud = createShotHud(root);
    assert.equal(dmgLayer.children.length, 8);
    shotHud.onHit(1);
    assert.equal(dmgLayer.children.some(el => !el.hidden), false);

    shotHud.onHit(2, expectedDmg);
    const active = dmgLayer.children.find(el => !el.hidden);
    assert.ok(active, 'damage number element should be visible on hit');
    assert.equal(active.textContent, String(expectedDmg));
    assert.ok(active.className.includes('head'));

    shotHud.update({ now: performance.now() + 900, dt: 0.016, weaponId: 2, scoped: false, enabled: true });
    assert.equal(active.hidden, true);
  } finally {
    globalThis.document = prevDoc;
  }
});

test('firearm damage applies 3x headshot multiplier and distance falloff down to 70%', async () => {
  const { BTN_FIRE, BTN_SCOPE, PHASE_LIVE, createMatch, distanceDamageMultiplier, idleInput, packWeaponTap, stepMatch } =
    await import('../activities/cf-trial/rules.js');
  const { getWeapon } = await import('../activities/cf-trial/weapons.js');

  assert.equal(distanceDamageMultiplier(0, 92), 1);
  assert.ok(Math.abs(distanceDamageMultiplier(46, 92) - 0.85) < 1e-9);
  assert.ok(Math.abs(distanceDamageMultiplier(92, 92) - 0.7) < 1e-9);
  assert.ok(Math.abs(distanceDamageMultiplier(150, 92) - 0.7) < 1e-9);

  const shootAt = (dist, pitch) => {
    const world = createMatch({ seed: 77, isBotMask: Array.from({ length: 10 }, (_, i) => i !== 0), ...fixture });
    world.terrain.cover = [];
    const idle = () => world.players.map(p => idleInput(p.yaw, p.weapon));
    while (world.phase !== PHASE_LIVE) stepMatch(world, idle());
    for (const p of world.players) {
      if (p.id !== 0 && p.id !== 5) Object.assign(p, { x: 4, z: 90 });
    }
    const ct = world.players[0];
    const t = world.players[5];
    const baseDamage = getWeapon(ct.weapon).damage;
    Object.assign(ct, { x: 12, y: 3, z: 12, yaw: Math.PI / 2, pitch, alive: true });
    Object.assign(t, { x: 12 + dist, y: 3, z: 12, alive: true, hp: 100, ac: 0, crouch: false });
    const inputs = idle();
    inputs[0] = [0, 0, Math.PI / 2, pitch, BTN_FIRE | BTN_SCOPE, packWeaponTap(ct.weapon, 1)];
    stepMatch(world, inputs);
    return { dmg: 100 - t.hp, hitCode: ct.lastHitCode, baseDamage };
  };

  // Near torso hit (height ≈ 1.62 - 0.06 * 4 = 1.38 < 1.52)
  const nearTorso = shootAt(4, -0.06);
  // Near headshot (pitch = 0, height = 1.62 >= 1.52)
  const nearHead = shootAt(4, 0);
  assert.equal(nearHead.hitCode, 2);
  assert.ok(nearHead.dmg >= nearTorso.dmg * 2.9 && nearHead.dmg <= nearTorso.dmg * 3.1,
    `expected ~3x headshot damage (${nearHead.dmg} vs ${nearTorso.dmg})`);

  // Far torso hit (dist = 60m, height ≈ 1.62 - 0.006 * 60 = 1.26 < 1.52)
  const farTorso = shootAt(60, -0.006);
  assert.ok(farTorso.dmg < nearTorso.dmg, `far damage (${farTorso.dmg}) should be less than near (${nearTorso.dmg})`);
  assert.ok(farTorso.dmg >= Math.round(farTorso.baseDamage * 0.7), `far damage (${farTorso.dmg}) should stay >= 70% floor`);
});
