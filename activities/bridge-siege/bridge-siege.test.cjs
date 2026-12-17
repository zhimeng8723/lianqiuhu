const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '../..');

function signal() {
  const listeners = new Set();
  const on = listener => listeners.add(listener);
  on.off = listener => listeners.delete(listener);
  on.emit = value => [...listeners].forEach(listener => listener(value));
  return on;
}

function loadCampus() {
  const files = [
    'urban-quarter.js',
    'plan.js',
    'architecture.js',
    'plaza-station.js',
    'station-halls.js',
    'fountain-court.js',
    'island.js',
    'campus.js',
  ];
  const code = files.map(f => fs.readFileSync(path.join(ROOT, 'assets', f), 'utf8')).join('\n') + '\nthis.Campus = Campus;';
  const ctx = {
    Math, Number, Array, Object, Set, Map, Float32Array, Uint16Array, console,
    Lake3D: { Mesh: class {} },
  };
  vm.runInNewContext(code, ctx);
  return ctx.Campus;
}

test('bridge-siege entrance is beside the G-side north approach and keeps the existing bridge corridor', () => {
  const Campus = loadCampus();
  const spot = Campus.viewpoints.find(v => v.activityId === 'bridge-siege');
  const monster = Campus.viewpoints.find(v => v.activityId === 'monster-rise');
  assert.ok(spot, 'bridge-siege viewpoint should exist');
  assert.equal(spot.zone, 'G');
  assert.equal(spot.virtualOnly, true);
  assert.ok(Campus.bridgeCourse, 'Campus.bridgeCourse should be exported');
  assert.ok(Array.isArray(Campus.bridgeCourse.boundary) && Campus.bridgeCourse.boundary.length >= 10);

  const distToMonster = Math.hypot(spot.view[0] - monster.view[0], spot.view[1] - monster.view[1]);
  assert.ok(distToMonster > 35, `expected north bridgehead to be >35m from monster-rise, got ${distToMonster}`);

  const approach = Campus.bridges.find(bridge => bridge.name === '月亮桥北引桥');
  const [u,v] = approach.axis;
  for (const point of [spot.view, spot.target]) {
    const y = Campus.surface(...point);
    assert.ok(y > 6.0 && y < 7.2, `expected north sidewalk height ~6.6m, got ${y}`);
    assert.equal(Campus.bridgeDeckAt(...point), null, 'entrance and marker should sit off the approach deck');
    assert.equal(Campus.buildingAt(...point, .5, y), undefined);
    assert.equal(Campus.isWater(point), false);
    const dx = point[0]-approach.start[0], dz = point[1]-approach.start[1];
    const t = (dx*u+dz*v)/approach.run;
    const side = -dx*v+dz*u-approach.offset(t);
    assert.ok(t > .4 && t < 1 && side > approach.width/2);
  }
  assert.ok(Campus.bridgeCourse.center[1] > monster.view[1], 'match center remains at the south bridgehead');
});

test('bridge-siege sceneBoundary scopes rendering to waterfront/bridge-adjacent CDGH buildings and excludes outer buildings', async () => {
  const Campus = loadCampus();
  const { insidePolygon } = await import('../cf-trial/map.js');
  const poly = Campus.bridgeCourse.sceneBoundary;
  assert.ok(Array.isArray(poly) && poly.length >= 4, 'bridgeCourse.sceneBoundary should be a polygon');

  // 桥面自身在裁剪范围内
  assert.ok(insidePolygon(...Campus.bridgeCourse.bridgeStart, poly));
  assert.ok(insidePolygon(...Campus.bridgeCourse.bridgeEnd, poly));

  const expectedKept = new Set(['C6', 'east-bend', 'avenue-corner', 'G4', 'copper-dome', 'G6', 'H2', 'H3']);
  for (const b of Campus.buildings) {
    const label = b.code || b.style;
    const inside = b.outline.every(([x, z]) => insidePolygon(x, z, poly));
    const anyInside = b.outline.some(([x, z]) => insidePolygon(x, z, poly));
    if (expectedKept.has(label)) {
      assert.ok(inside, `expected waterfront/bridge building ${b.zone}:${label} to be inside sceneBoundary`);
    } else if (label !== 'H1') {
      assert.equal(anyInside, false, `expected outer building ${b.zone || 'other'}:${label} to be excluded from sceneBoundary`);
    }
  }
});

test('bridge-siege fields five players per team with 20% and 40% armor absorption', async () => {
  const Campus = loadCampus();
  const rules = await import('./rules.js');
  const { applyDamage } = await import('../cf-trial/weapons.js');

  assert.equal(rules.DEFENDER_MAX, 5);
  assert.equal(rules.ATTACKER_MAX, 5);
  assert.equal(rules.MAX_PLAYERS, 10);

  const terrain = { surface: Campus.surface, buildingAt: Campus.buildingAt };
  const world = rules.createMatch({ terrain, course: Campus.bridgeCourse, boundary: Campus.bridgeCourse.boundary });

  const defenders = world.players.filter(p => p.team === 0);
  const attackers = world.players.filter(p => p.team === 1);
  assert.equal(defenders.length, 5);
  assert.equal(attackers.length, 5);
  assert.deepEqual(rules.TEAM_LAYOUT, world.players.map(p => p.team));
  assert.equal(world.players.filter(p => p.isBot).length, 9);
  assert.equal(new Set(world.players.map(p => `${p.x},${p.z}`)).size, 10);

  // 防守方一级甲：100 耐久，20% 减伤
  for (const d of defenders) {
    assert.ok(d.name);
    assert.equal(d.armorLevel, 1);
    assert.equal(d.maxAc, 100);
    assert.equal(d.ac, 100);
    assert.equal(d.armorAbsorption, 0.20);
  }
  // 进攻方二级甲：150 耐久，40% 减伤
  for (const a of attackers) {
    assert.equal(a.armorLevel, 2);
    assert.equal(a.maxAc, 150);
    assert.equal(a.ac, 150);
    assert.equal(a.armorAbsorption, 0.40);
  }

  // 同等 50 点原始伤害下，一级甲吸收 10（扣 40 HP），二级甲吸收 20（扣 30 HP）
  const defRes = applyDamage(defenders[0], 50, defenders[0].armorAbsorption);
  const atkRes = applyDamage(attackers[0], 50, attackers[0].armorAbsorption);
  assert.equal(defRes.acLost, 10);
  assert.equal(defRes.hpLost, 40);
  assert.equal(atkRes.acLost, 20);
  assert.equal(atkRes.hpLost, 30);
});

test('bridge-siege seats ten players in v2 rooms and rejects a v1 room code', async () => {
  const { BridgeSiegeRoom, parseAvailableRoom } = await import('./room.js');
  const players = Array.from({ length: 10 }, (_, i) => ({
    playerId: String(i),
    customPlayerProperties: JSON.stringify({ team: i < 5 ? 0 : 1, tv: 1 }),
  }));
  const roomInfo = {
    roomType: 'lianqiu-bridge-siege-v2',
    roomCode: 'TEST',
    ownerId: '0',
    maxPlayers: 10,
    players,
    customRoomProperties: JSON.stringify({ game: 'bridge-siege', version: 2, bots: true }),
  };
  const room = new BridgeSiegeRoom({});
  const seats = room.buildSeats(players, null);
  assert.deepEqual(seats, players.map(p => [p.playerId, 1]));
  assert.equal(parseAvailableRoom(roomInfo).isFull, true);

  const oldRoom = {
    ...roomInfo,
    roomType: 'lianqiu-bridge-siege-v1',
    maxPlayers: 8,
    players: players.slice(0, 8),
    customRoomProperties: JSON.stringify({ game: 'bridge-siege', version: 1 }),
  };
  assert.equal(parseAvailableRoom(oldRoom), null);
  let leftRoom = false;
  let destroyed = false;
  const session = {
    handlers: {},
    client: { joinRoom: async () => oldRoom },
    async enterRoom(operation) { this.room = await operation(); },
    async leaveRoom() { leftRoom = true; },
    async disconnect() { destroyed = true; },
  };
  await assert.rejects(room.open('join', 'TEST', session), /房间版本不兼容/);
  assert.equal(leftRoom, true);
  assert.equal(destroyed, true);
});

test('bridge-siege reuses the connected GOBE directory session to create a ten-seat room', async () => {
  const { BridgeSiegeLobby, BridgeSiegeRoom } = await import('./room.js');
  const packets = [];
  const sdkRoom = {
    ownerId: 'host',
    roomCode: 'TEST',
    async updateRoomProperties(props) { Object.assign(this, props); },
    sendToClient: packet => packets.push(packet),
  };
  for (const event of ['onConnect', 'onJoinFailed', 'onJoin', 'onLeave', 'onDisconnect',
    'onRoomPropertiesChange', 'onUpdateCustomProperties', 'onStartFrameSync',
    'onStopFrameSync', 'onRecvFromClient', 'onRecvFrame']) {
    sdkRoom[event] = signal();
  }

  let destroys = 0;
  class Client {
    playerId = 'host';
    onInitResult = signal();
    onJoinRoomFailed = signal();
    onKickOff = signal();
    constructor(config) { assert.equal(config.appId, 'mock-app'); }
    async init() { this.onInitResult.emit(0); }
    async getAvailableRooms({ roomType }) {
      assert.equal(roomType, 'lianqiu-bridge-siege-v2');
      return { rooms: [] };
    }
    async createRoom(config, player) {
      assert.equal(config.maxPlayers, 10);
      Object.assign(sdkRoom, config, { players: [{ ...player, playerId: this.playerId }] });
      setImmediate(() => sdkRoom.onConnect.emit({ playerId: this.playerId }));
      return sdkRoom;
    }
    async leaveRoom() {}
    async destroy() { destroys += 1; }
  }

  const lobby = new BridgeSiegeLobby({}, async () => ({ sdk: { Client }, config: { appId: 'mock-app' } }));
  let state;
  const room = new BridgeSiegeRoom({ onLobby: value => { state = value; } });
  try {
    assert.deepEqual(await lobby.listRooms(), []);
    await room.open('create', '', await lobby.takeSession());
    assert.equal(state.isHost, true);
    assert.equal(state.slots.length, 10);
    assert.equal(state.slots[5], 'host');
    room.sendClient(['peer'], { t: 'prep' });
    assert.deepEqual(packets, [{ type: 2, recvPlayerIdList: ['peer'], msg: '{"t":"prep"}' }]);
  } finally {
    await room.close();
    await lobby.close();
  }
  assert.equal(destroys, 1);
});

test('bridge-siege breach zone capture, contesting, and win conditions work deterministically', async () => {
  const Campus = loadCampus();
  const rules = await import('./rules.js');
  const terrain = { surface: Campus.surface, buildingAt: Campus.buildingAt };
  const world = rules.createMatch({ terrain, course: Campus.bridgeCourse, boundary: Campus.bridgeCourse.boundary });

  // 跳过冻结准备阶段
  const idle = Array.from({ length: rules.MAX_PLAYERS }, (_, i) => rules.idleInput(world.players[i].yaw, world.players[i].weapon));
  for (let t = 0; t < rules.FREEZE_TICKS; t++) rules.stepMatch(world, idle);
  assert.equal(world.phase, rules.PHASE_LIVE);

  const zone = world.layout.breachZone;
  const attacker = world.players[rules.DEFENDER_MAX];
  const defender = world.players[0];

  // 将一名进攻方与一名防守方同时放入北桥头突破区：应进入争夺状态且进度不涨
  attacker.x = zone.x;
  attacker.y = zone.y;
  attacker.z = zone.z;
  defender.x = zone.x + 1;
  defender.y = zone.y;
  defender.z = zone.z;
  // 把其余防守方移出突破区
  for (let i = 1; i < rules.DEFENDER_MAX; i++) {
    world.players[i].x = world.layout.spawns[1][0].x;
    world.players[i].z = world.layout.spawns[1][0].z;
  }

  rules.stepMatch(world, idle);
  assert.equal(world.breach.contested, true);
  assert.equal(world.breach.progress, 0);

  // 将防守方移出突破区，进攻方持续占领直至突破成功
  defender.x = world.layout.spawns[1][0].x;
  defender.z = world.layout.spawns[1][0].z;
  for (let t = 0; t <= rules.BREACH_TICKS + 2 && world.phase === rules.PHASE_LIVE; t++) {
    rules.stepMatch(world, idle);
  }
  assert.equal(world.phase, rules.PHASE_ROUND_END);
  assert.equal(world.roundWinner, 1);
  assert.equal(world.roundReason, rules.REASON_BRIDGE_BREACHED);
  assert.equal(world.atkScore, 1);
});

test('bridge-siege bots produce valid inputs and snapshots stay within GOBE 4095-byte frame budget', async () => {
  const Campus = loadCampus();
  const rules = await import('./rules.js');
  const { BridgeBotDirector } = await import('./bots.js');
  const terrain = { surface: Campus.surface, buildingAt: Campus.buildingAt };
  const world = rules.createMatch({ terrain, course: Campus.bridgeCourse, boundary: Campus.bridgeCourse.boundary });
  const bots = new BridgeBotDirector();

  // 运行 80 ticks（含准备 + 实战推进）
  for (let t = 0; t < rules.FREEZE_TICKS + 30; t++) {
    const inputs = Array.from({ length: rules.MAX_PLAYERS }, (_, i) => bots.computeInput(world, i));
    for (const inp of inputs) assert.equal(rules.validInput(inp), true);
    rules.stepMatch(world, inputs);
  }

  const snap = rules.snapshotMatch(world, 1);
  assert.equal(rules.validSnapshot(snap), true);
  const frameBytes = Buffer.byteLength(JSON.stringify({ t: 's', d: snap }), 'utf8');
  assert.ok(frameBytes <= 4095, `snapshot frame must fit in 4095 bytes, got ${frameBytes}`);

  // 恢复快照一致性验证
  const restored = rules.createMatch({ terrain, course: Campus.bridgeCourse, boundary: Campus.bridgeCourse.boundary });
  assert.equal(rules.restoreMatch(restored, snap), true);
  assert.equal(restored.tick, world.tick);
  assert.equal(restored.players[0].armorLevel, 1);
  assert.equal(restored.players[rules.DEFENDER_MAX].armorLevel, 2);

  const summary = rules.finalSummary({ ...world, matchWinner: 1 }, 1);
  assert.equal(rules.validFinalSummary(summary), true);
  const summaryBytes = Buffer.byteLength(JSON.stringify({ t: 'end', d: summary }), 'utf8');
  assert.ok(summaryBytes <= 512, `final summary client msg must fit in 512 bytes, got ${summaryBytes}`);
});

test('bridge-siege navgrid connects south spawns to north breach zone and attackers actively push across the bridge', async () => {
  const Campus = loadCampus();
  const rules = await import('./rules.js');
  const { BridgeBotDirector } = await import('./bots.js');
  const terrain = { surface: Campus.surface, buildingAt: Campus.buildingAt };
  const world = rules.createMatch({ terrain, course: Campus.bridgeCourse, boundary: Campus.bridgeCourse.boundary });
  const zone = world.layout.breachZone;

  for (const p of world.players) {
    const path = world.nav.findPath(p.x, p.z, zone.x, zone.z);
    assert.ok(path.length > 0, `player ${p.id} (team ${p.team}) must have a valid nav path to breach zone`);
  }

  const bots = new BridgeBotDirector();
  const [ux, uz] = world.layout.axis;
  const [bx, bz] = Campus.bridgeCourse.bridgeStart;
  const maxAlong = Array(rules.MAX_PLAYERS).fill(-999);

  for (let t = 0; t < rules.FREEZE_TICKS + 200; t++) {
    const inputs = Array.from({ length: rules.MAX_PLAYERS }, (_, i) => bots.computeInput(world, i));
    rules.stepMatch(world, inputs);
    for (const p of world.players) {
      const along = (p.x - bx) * ux + (p.z - bz) * uz;
      if (along > maxAlong[p.id]) maxAlong[p.id] = along;
    }
    if (world.phase === rules.PHASE_ROUND_END) break;
  }

  // 所有进攻方 AI 都应主动跨过南桥头向桥心/北桥头推进（不再卡在桥头）
  for (let i = rules.DEFENDER_MAX; i < rules.MAX_PLAYERS; i++) {
    assert.ok(maxAlong[i] > 35, `attacker ${i} should advance >35m along bridge, got ${maxAlong[i].toFixed(1)}m`);
  }
});

test('bridge-siege weapon flags and tap firing match cf-trial actors/input conventions', async () => {
  const Campus = loadCampus();
  const rules = await import('./rules.js');
  const { GRENADE } = await import('../cf-trial/weapons.js');
  const terrain = { surface: Campus.surface, buildingAt: Campus.buildingAt };
  const world = rules.createMatch({
    terrain,
    course: Campus.bridgeCourse,
    boundary: Campus.bridgeCourse.boundary,
    weapons: Array(rules.MAX_PLAYERS).fill(2), // 全员默认 M4A1 (id=2)
  });

  const meId = rules.DEFENDER_MAX;
  const idle = () => Array.from({ length: rules.MAX_PLAYERS }, (_, i) => rules.idleInput(world.players[i].yaw, world.players[i].weapon));
  for (let t = 0; t < rules.FREEZE_TICKS; t++) rules.stepMatch(world, idle());
  assert.equal(world.phase, rules.PHASE_LIVE);

  const me = world.players[meId];
  assert.equal(me.weapon, 2); // M4A1

  // 1. 右键开镜（BTN_SCOPE）：快照 flags 应置 bit 32（ADS），绝不置 bit 4（cf-trial 换弹位）
  const scopeInputs = idle();
  scopeInputs[meId] = [0, 0, me.yaw, 0, rules.BTN_SCOPE, rules.packWeaponTap(2, 0), 0];
  rules.stepMatch(world, scopeInputs);
  const scopeSnap = rules.snapshotMatch(world, 1);
  const scopeFlags = scopeSnap[11][meId][10];
  assert.equal(Boolean(scopeFlags & 32), true, 'M4A1 right-click ADS must set bit 32');
  assert.equal(Boolean(scopeFlags & 4), false, 'M4A1 right-click ADS must NOT set bit 4 (reload)');

  // 2. 单击点射（tapSerial 递增，无需持续按住 BTN_FIRE）应正常消耗 1 发子弹
  const ammoBefore = me.inventory[2].ammo;
  const tapInputs = idle();
  tapInputs[meId] = [0, 0, me.yaw, 0, 0, rules.packWeaponTap(2, 1), 0];
  rules.stepMatch(world, tapInputs);
  assert.equal(me.inventory[2].ammo, ammoBefore - 1, 'single tapSerial fire should consume 1 round');

  // 3. 按 R 换弹：快照 flags 应置 bit 4（reload），并清除 bit 32（ADS）
  const reloadInputs = idle();
  reloadInputs[meId] = [0, 0, me.yaw, 0, rules.BTN_RELOAD | rules.BTN_SCOPE, rules.packWeaponTap(2, 1), 0];
  rules.stepMatch(world, reloadInputs);
  const reloadSnap = rules.snapshotMatch(world, 1);
  const reloadFlags = reloadSnap[11][meId][10];
  assert.equal(Boolean(reloadFlags & 4), true, 'reloading must set bit 4');
  assert.equal(Boolean(reloadFlags & 32), false, 'reloading must clear bit 32 (ADS)');

  // 4. 投掷物切换后通过 tapSerial 松手投掷（与 cf-trial/input.js 一致）
  const switchThrow = idle();
  switchThrow[meId] = [0, 0, me.yaw, 0, 0, rules.packWeaponTap(GRENADE, 1), 0];
  for (let t = 0; t < 4; t++) rules.stepMatch(world, switchThrow);
  assert.equal(me.weapon, GRENADE);
  const releaseThrow = idle();
  releaseThrow[meId] = [0, 0, me.yaw, 0, 0, rules.packWeaponTap(GRENADE, 2), 0];
  rules.stepMatch(world, releaseThrow);
  assert.equal(me.inventory[GRENADE].ammo, 0, 'releasing throwable via tapSerial should throw grenade');
  assert.ok(world.throwables.length >= 1, 'thrown grenade should spawn in world.throwables');
});
