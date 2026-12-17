import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMultiplayerSession } from '../network/session.js';
import { createFloorMultiplayer, FLOOR_ROOM } from '../src/online.js';
import { createRound, FRAME } from '../src/simulation.js';
import { createLocalPredictor, createWorldTimeline, packWorld, unpackWorld } from '../src/world-wire.js';

function signal() {
  const callbacks = new Set();
  const subscribe = (callback) => callbacks.add(callback);
  subscribe.off = (callback) => callbacks.delete(callback);
  subscribe.emit = (value) => { for (const callback of [...callbacks]) callback(value); };
  return subscribe;
}

function testNetwork() {
  let time = 0;
  let roomCount = 0;
  let runCount = 0;
  const rooms = new Map();
  const clients = new Map();
  const timers = new Set();
  const traffic = [];
  const lookup = [];
  const faults = [];
  const extra = [];
  const roomSignals = [
    'onJoin', 'onLeave', 'onConnect', 'onDisconnect', 'onUpdateCustomProperties', 'onDismiss',
    'onRoomPropertiesChange', 'onRoomPropertiesChangeFailed', 'onRecvFromClient', 'onSendToClientFailed',
    'onStartFrameSync', 'onStopFrameSync', 'onRecvFrame', 'onRequestFrameError',
  ];
  const properties = () => JSON.stringify({ game: FLOOR_ROOM.gameId, version: FLOOR_ROOM.version, phase: 'waiting' });

  function update(record) {
    for (const view of record.views.values()) {
      Object.assign(view, record.info, { players: [...record.members.values()] });
    }
  }

  function notify(record, type, data) {
    update(record);
    for (const view of record.views.values()) view[type].emit(data);
  }

  class Client {
    constructor({ openId }) {
      this.playerId = openId;
      clients.set(openId, this);
      for (const key of ['onInitResult', 'onJoinRoomFailed', 'onKickOff']) this[key] = signal();
    }
    async init() { queueMicrotask(() => this.onInitResult.emit(0)); }
    async getAvailableRooms(query) {
      lookup.push(query);
      return { rooms: [...rooms.values()].map(({ info, members }) => ({ ...info, players: [...members.values()] })).concat(extra), hasNext: false };
    }
    async createRoom(config, player) {
      const id = 'floor-test-' + ++roomCount;
      const record = { info: { ...config, id, roomId: id, roomCode: 'code-' + id,
        ownerId: this.playerId, roomStatus: 0, isSyncing: false }, members: new Map(), views: new Map() };
      rooms.set(id, record);
      return this.attach(record, player);
    }
    async joinRoom(code, player) {
      const record = [...rooms.values()].find(({ info }) => code === info.roomCode);
      if (!record || record.info.isLock || record.members.size >= record.info.maxPlayers) throw new Error('Room unavailable');
      return this.attach(record, player);
    }
    attach(record, player) {
      this.record = record;
      const room = Object.fromEntries(roomSignals.map((event) => [event, signal()]));
      record.members.set(this.playerId, { playerId: this.playerId, status: 1, ...player });
      record.views.set(this.playerId, room);
      notify(record, 'onJoin', { playerId: this.playerId });
      setImmediate(() => notify(record, 'onConnect', { playerId: this.playerId }));
      room.sendToClient = ({ type, msg }) => {
        assert.equal(type, 1);
        assert.ok(msg.length <= 512 && Buffer.byteLength(msg) <= 512);
        traffic.push(() => {
          for (const [id, target] of record.views) if (id !== this.playerId) {
            target.onRecvFromClient.emit({ roomId: record.info.id, sendPlayerId: this.playerId, msg });
          }
        });
      };
      room.sendFrame = (data) => {
        assert.equal(record.info.isSyncing, true);
        const messages = typeof data === 'string' ? [data] : data;
        assert.ok(messages.length <= 48 && messages.every((message) => Buffer.byteLength(message) <= 4095));
        traffic.push(() => {
          for (const [id, target] of record.views) if (id !== this.playerId) {
            target.onRecvFrame.emit([{ frameInfo: [{ playerId: this.playerId, data: messages }] }]);
          }
        });
      };
      room.updateRoomProperties = (change) => queueMicrotask(() => {
        assert.equal(record.info.ownerId, this.playerId);
        Object.assign(record.info, change);
        notify(record, 'onRoomPropertiesChange');
      });
      room.startFrameSync = async () => queueMicrotask(() => {
        assert.equal(record.info.isLock, 1);
        Object.assign(record.info, { roomStatus: 1, isSyncing: true });
        notify(record, 'onStartFrameSync');
      });
      room.stopFrameSync = async () => queueMicrotask(() => {
        Object.assign(record.info, { roomStatus: 0, isSyncing: false });
        notify(record, 'onStopFrameSync');
      });
      this.room = room;
      return room;
    }
    async leaveRoom() {
      const record = this.record;
      if (!record) return;
      record.members.delete(this.playerId);
      record.views.delete(this.playerId);
      if (record.info.ownerId === this.playerId) record.info.ownerId = record.members.keys().next().value;
      notify(record, 'onLeave', { playerId: this.playerId });
      if (!record.members.size) rooms.delete(record.info.id);
      this.record = null;
    }
    async destroy() { await this.leaveRoom(); }
  }

  function peer(name) {
    const host = { crypto: globalThis.crypto, location: new URL('https://playloop.example/game/'),
      document: { referrer: '' }, addEventListener() {}, removeEventListener() {} };
    host.parent = host;
    return createFloorMultiplayer({
      schedule(callback) { timers.add(callback); return callback; },
      cancel(callback) { timers.delete(callback); },
      now: () => time,
      makeId: () => 'floor-test-run-' + ++runCount,
      onError: (error) => faults.push(error),
      sessionFactory: (handlers) => createMultiplayerSession(handlers, {
        host, roomProfile: FLOOR_ROOM, now: () => time,
        openService: async () => ({ sdk: { Client }, config: { appId: 'test', clientId: 'test', openId: name, accessToken: 'fixture' } }),
      }),
    });
  }

  function flush({ reverse = false } = {}) {
    if (reverse) traffic.reverse();
    let limit = 1000;
    while (traffic.length && limit-- > 0) traffic.shift()();
    assert.ok(limit > 0);
  }

  function tick(count, deliver = true) {
    for (let i = 0; i < count; i++) {
      time += FRAME + 0.001;
      for (const callback of timers) callback();
      if (deliver) flush();
    }
  }

  function includeUnavailable() {
    const info = { roomId: 'unavailable', roomName: '不应该显示', roomCode: 'ignore',
      roomType: FLOOR_ROOM.roomType, roomStatus: 0, maxPlayers: 4,
      customRoomProperties: properties(), ownerId: 'owner', players: [{ playerId: 'owner' }] };
    extra.push({ ...info, roomType: 'another-game' }, { ...info, isLock: 1 }, { ...info, isPrivate: 1 },
      { ...info, players: Array(4).fill({ playerId: 'owner' }) }, { ...info, roomStatus: 1 },
      { ...info, customRoomProperties: JSON.stringify({ game: FLOOR_ROOM.gameId, version: FLOOR_ROOM.version + 1, phase: 'waiting' }) },
      { ...info, customRoomProperties: JSON.stringify({ game: FLOOR_ROOM.gameId, version: FLOOR_ROOM.version - 1, phase: 'waiting' }) });
  }
  function setConnected(id, connected) {
    const record = clients.get(id).record;
    record.members.get(id).status = connected ? 1 : 0;
    notify(record, connected ? 'onConnect' : 'onDisconnect', { playerId: id });
  }
  return { peer, tick, flush, includeUnavailable, faults, lookup, clients, setConnected };
}

test('room owner acknowledges the current ready revision and ignores older packets', async () => {
  const fixture = testNetwork();
  const host = fixture.peer('host');
  const guest = fixture.peer('guest');
  try {
    await host.connect();
    await host.create('准备测试');
    await guest.connect();
    await guest.join(guest.view().rooms[0].id);
    fixture.flush();
    guest.toggleReady();
    guest.toggleReady();
    assert.equal(guest.view().readyPending, true);
    fixture.flush({ reverse: true });
    assert.equal(host.view().players.find(player => player.id === 'guest').ready, false);
    assert.equal(host.view().canStart, false);
    assert.equal(guest.view().readyPending, false);
    guest.toggleReady();
    fixture.flush();
    assert.equal(host.view().canStart, true);
    assert.equal(guest.view().readyPending, false);
  } finally {
    await Promise.all([host.dispose(), guest.dispose()]);
  }
});

test('two GOBE clients select a public room, prepare, play and return to that room', async () => {
  const fixture = testNetwork();
  const host = fixture.peer('host');
  const guest = fixture.peer('guest');
  const lurker = fixture.peer('lurker');
  try {
    await host.connect({ playerName: '纸盒房东' });
    await host.create('测试公开房');
    fixture.includeUnavailable();
    await guest.connect({ playerName: '纸盒客人' });
    const [entry] = guest.view().rooms;
    assert.equal(guest.view().rooms.length, 1);
    assert.deepEqual([entry.name, entry.ownerName, entry.count, entry.maxPlayers], ['测试公开房', '纸盒房东', 1, 4]);
    assert.ok(fixture.lookup.every((call) => call.roomType === FLOOR_ROOM.roomType && call.sync === true));
    await guest.join(entry.id);
    fixture.flush();
    assert.equal(host.view().canStart, false);
    guest.toggleReady();
    fixture.flush();
    assert.equal(host.view().canStart, true);
    assert.equal(guest.view().canStart, false);
    await host.start();
    assert.equal(host.view().phase, 'starting');
    fixture.tick(1);
    assert.equal(host.view().phase, 'playing');
    assert.equal(guest.view().phase, 'playing');
    assert.equal(guest.view().runId, host.view().runId);
    await lurker.connect();
    assert.equal(lurker.view().rooms.length, 0);
    fixture.tick(100);
    const before = host.latest().players.find((player) => player.id === 'guest');
    const previousX = before.x;
    guest.submitInput({ x: 1, z: 0, jump: 1 });
    fixture.tick(12, false);
    fixture.flush();
    fixture.tick(12);
    assert.ok(before.x > previousX);
    assert.ok(before.y > 5.4);
    fixture.tick(160);
    assert.equal(host.latest().winner, 'host');
    assert.equal(guest.latest().winner, 'host');
    assert.deepEqual(guest.latest().tiles, host.latest().tiles);
    host.returnToRoom();
    fixture.tick(1);
    await new Promise(setImmediate);
    fixture.flush();
    assert.equal(host.view().phase, 'lobby');
    assert.equal(guest.view().phase, 'lobby');
    assert.equal(host.view().roomId, entry.id);
    assert.equal(host.view().frameSyncing, false);
    await lurker.refresh();
    assert.equal(lurker.view().rooms[0].count, 2);
    assert.deepEqual(fixture.faults, []);
  } finally {
    await Promise.all([host.dispose(), guest.dispose(), lurker.dispose()]);
  }
});

test('world snapshots retain only validated room state and never rewind after a batch', () => {
  const seats = ['one', 'two', 'three', 'four'].map((id) => ({ id, name: id }));
  const world = createRound(seats, 1);
  world.tick = 200;
  world.tiles.fill(250);
  const packet = packWorld(world);
  assert.ok(Buffer.byteLength(JSON.stringify({ type: 'game', run: 'floor-test-run-1', world: packet })) < 4095);
  const decoded = unpackWorld(packet, seats);
  assert.deepEqual(decoded.tiles, world.tiles);
  assert.equal(unpackWorld(packet.slice(0, 5), seats), null);
  const history = createWorldTimeline();
  history.push(decoded, 10);
  history.push({ ...decoded, tick: 206 }, 210);
  assert.equal(history.push({ ...decoded, tick: 205 }, 270), false);
  assert.equal(history.latest.tick, 206);
  assert.equal(history.sample(510).tick, 206);
});

test('a four-seat room starts only when everyone is ready and ends on host migration', async () => {
  const fixture = testNetwork();
  const [host, ...guests] = ['host', 'b', 'c', 'd'].map(fixture.peer);
  try {
    await host.connect();
    await host.create('四人房');
    for (const guest of guests) {
      await guest.connect();
      await guest.join(guest.view().rooms[0].id);
    }
    fixture.flush();
    assert.equal(host.view().players.length, 4);
    guests[0].toggleReady();
    guests[1].toggleReady();
    fixture.flush();
    assert.equal(host.view().canStart, false);
    guests[2].toggleReady();
    fixture.flush();
    await host.start();
    fixture.tick(2);
    assert.equal(guests[2].latest().players.length, 4);
    assert.equal(guests[2].view().phase, 'playing');
    await host.leave();
    await new Promise(setImmediate);
    fixture.flush();
    for (const guest of guests) {
      assert.equal(guest.view().phase, 'lobby');
      assert.equal(guest.view().frameSyncing, false);
      assert.equal(guest.latest(), null);
    }
    assert.equal(guests[0].view().isHost, true);
  } finally {
    await Promise.all([host, ...guests].map((peer) => peer.dispose()));
  }
});

test('a brief guest disconnect preserves their seat, while leaving forfeits it', async () => {
  const fixture = testNetwork();
  const host = fixture.peer('host');
  const guest = fixture.peer('guest');
  try {
    await host.connect();
    await host.create('重连测试');
    await guest.connect();
    await guest.join(guest.view().rooms[0].id);
    guest.toggleReady();
    fixture.flush();
    await host.start();
    fixture.tick(2);
    const actor = () => host.latest().players.find(player=>player.id === 'guest');
    const runId = host.view().runId;
    fixture.setConnected('guest', false);
    fixture.tick(30);
    assert.equal(host.view().players.find(player=>player.id === 'guest').connected, false);
    assert.equal(actor().alive, true);
    fixture.setConnected('guest', true);
    fixture.tick(5);
    assert.equal(guest.view().runId, runId);
    assert.equal(actor().alive, true);
    await guest.leave();
    fixture.tick(2);
    assert.equal(actor().forfeit, true);
    fixture.tick(host.latest().start-host.latest().tick+2);
    assert.equal(actor().alive, false);
  } finally {
    await Promise.all([host.dispose(), guest.dispose()]);
  }
});

test('RLE tile packing compresses sparse boards losslessly and rejects malformed encodings', () => {
  const seats = ['one', 'two', 'three', 'four'].map((id) => ({ id, name: id }));
  const empty = createRound(seats, 1);
  empty.tick = 120;
  const emptyPacket = packWorld(empty);
  assert.ok(Buffer.byteLength(JSON.stringify(emptyPacket)) < 450);
  assert.deepEqual(unpackWorld(emptyPacket, seats).tiles, empty.tiles);

  const sparse = createRound(seats, 1);
  sparse.tick = 180;
  sparse.tiles[0] = 200;
  sparse.tiles[1] = 0;
  sparse.tiles[2] = 210;
  sparse.tiles[200] = 220;
  sparse.tiles[431] = 240;
  const sparsePacket = packWorld(sparse, new Map([['one', 12], ['two', 9]]));
  assert.ok(Buffer.byteLength(JSON.stringify(sparsePacket)) < 500);
  const decoded = unpackWorld(sparsePacket, seats);
  assert.deepEqual(decoded.tiles, sparse.tiles);
  assert.equal(decoded.players[0].ackSeq, 12);
  assert.equal(decoded.players[1].ackSeq, 9);

  const overflow = structuredClone(emptyPacket);
  overflow[5] = [-500];
  assert.equal(unpackWorld(overflow, seats), null);

  const truncated = structuredClone(emptyPacket);
  truncated[5] = [-100];
  assert.equal(unpackWorld(truncated, seats), null);
});

test('guest predicts local movement and jump immediately while network packets are held, then reconciles cleanly', async () => {
  const fixture = testNetwork();
  const host = fixture.peer('host');
  const guest = fixture.peer('guest');
  try {
    await host.connect({ playerName: '房主' });
    await host.create('低延迟测试房');
    await guest.connect({ playerName: '加入者' });
    await guest.join(guest.view().rooms[0].id);
    fixture.flush();
    guest.toggleReady();
    fixture.flush();
    await host.start();
    fixture.tick(95);

    const startGuest = guest.sample().players.find((player) => player.id === 'guest');
    const startX = startGuest.x;
    const startY = startGuest.y;

    // Hold all network delivery for 6 ticks (~200ms) while guest moves right and jumps.
    guest.submitInput({ x: 1, z: 0, jump: 1 });
    fixture.tick(6, false);

    // Before ANY host snapshot arrives back, guest already sees immediate local movement and jump.
    const predicted = guest.sample().players.find((player) => player.id === 'guest');
    assert.ok(predicted.x > startX + 0.5, 'guest should predict horizontal movement immediately');
    assert.ok(predicted.y > startY + 0.5, 'guest should predict jump immediately');
    // Host has not received the held input yet.
    const hostGuestBefore = host.latest().players.find((player) => player.id === 'guest');
    assert.ok(Math.abs(hostGuestBefore.x - startX) < 0.01);

    // Deliver the burst and run several more ticks; host and guest converge smoothly.
    fixture.flush();
    fixture.tick(10);
    const hostGuestAfter = host.latest().players.find((player) => player.id === 'guest');
    const guestAfter = guest.sample().players.find((player) => player.id === 'guest');
    assert.ok(hostGuestAfter.x > startX + 1.0);
    assert.ok(Math.abs(guestAfter.x - hostGuestAfter.x) < 0.6);
    assert.deepEqual(fixture.faults, []);
  } finally {
    await Promise.all([host.dispose(), guest.dispose()]);
  }
});

test('timeline extrapolates briefly through jitter without rewinding and predictor reconciles authoritative falls', () => {
  const seats = [{ id: 'host', name: 'H' }, { id: 'guest', name: 'G' }];
  const w1 = createRound(seats, 1, 1);
  w1.phase = 'playing';
  w1.tick = 10;
  w1.players[0].vx = 3;
  const w2 = structuredClone(w1);
  w2.tick = 12;
  w2.players[0].x += 3 * (2 / 30);

  const timeline = createWorldTimeline();
  assert.equal(timeline.push(w1, 100), true);
  assert.equal(timeline.push(w2, 167), true);
  const mid = timeline.sample(210);
  const late = timeline.sample(310);
  assert.ok(late.players[0].x > mid.players[0].x, 'remote player should continue smoothly during short packet gap');
  assert.ok(late.tick >= mid.tick && late.tick <= w2.tick);
  // Burst of older packet is rejected and never rewinds display tick.
  assert.equal(timeline.push({ ...w1, tick: 11 }, 320), false);

  // Predictor reconciles cleanly when host authoritatively drops the guest onto a lower layer.
  const predictor = createLocalPredictor('guest');
  predictor.reconcile(w2, 200);
  predictor.advance(200 + FRAME * 3 + 1, { x: 1, z: 0, jump: 0 });
  assert.equal(predictor.pendingCount, 3);
  const dropped = structuredClone(w2);
  dropped.tick = 15;
  dropped.players[1].layer = 1;
  dropped.players[1].y = 2.7;
  dropped.players[1].ackSeq = 3;
  predictor.reconcile(dropped, 300);
  assert.equal(predictor.pendingCount, 0);
  const applied = predictor.apply(dropped, 300);
  const local = applied.players.find((p) => p.id === 'guest');
  assert.equal(local.layer, 1);
  assert.ok(Math.abs(local.y - 2.7) < 0.01);
});

test('host rejects malformed input batches while accepting valid sliding windows', async () => {
  const fixture = testNetwork();
  const host = fixture.peer('host');
  const guest = fixture.peer('guest');
  try {
    await host.connect();
    await host.create('校验测试房');
    await guest.connect();
    await guest.join(guest.view().rooms[0].id);
    fixture.flush();
    guest.toggleReady();
    fixture.flush();
    await host.start();
    fixture.tick(95);

    const runId = host.view().runId;
    const guestRoom = fixture.clients.get('guest').room;
    const beforeX = host.latest().players.find((p) => p.id === 'guest').x;

    // Send malformed batches: non-ascending seq, NaN, oversized batch (> 8), backwards jump.
    const badPayloads = [
      [[2, 1, 0, 0], [2, 1, 0, 0]],
      [[3, Number.NaN, 0, 0]],
      Array.from({ length: 9 }, (_, i) => [10 + i, 1, 0, 0]),
      [[4, 1, 0, 2], [5, 1, 0, 1]],
    ];
    for (const inputs of badPayloads) {
      guestRoom.sendFrame(JSON.stringify({
        game: FLOOR_ROOM.gameId, version: FLOOR_ROOM.version,
        data: { type: 'game', run: runId, inputs },
      }));
    }
    fixture.flush();
    fixture.tick(4);
    assert.equal(host.latest().players.find((p) => p.id === 'guest').x, beforeX);

    // Now send a valid input via guest API and verify it moves normally.
    guest.submitInput({ x: -1, z: 0, jump: 1 });
    fixture.tick(6);
    assert.ok(host.latest().players.find((p) => p.id === 'guest').x < beforeX);
    assert.deepEqual(fixture.faults, []);
  } finally {
    await Promise.all([host.dispose(), guest.dispose()]);
  }
});
