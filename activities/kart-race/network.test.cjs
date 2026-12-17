const assert = require('node:assert/strict');
const test = require('node:test');
const { createGobeFixture } = require('./gobe-fixture.cjs');

async function setup(t) {
  const { KartRoomSession } = await import('./network.js');
  const fixture = createGobeFixture();
  const errors = [], starts = [], ends = [], waits = [];
  const clients = [];
  t.after(async () => {
    await Promise.all(clients.map(client => client.close()));
    assert.deepEqual(fixture.rooms, []);
  });
  async function join(id, options = {}, create = false) {
    const racer = new KartRoomSession({
      name: id,
      onRaceStart: info => starts.push(info),
      onRaceEnd: info => ends.push(info),
      onFinishWait: info => waits.push(info),
      onError: message => errors.push(message),
      ...options,
    }, fixture.service(id));
    clients.push(racer);
    await racer.autoMatch({ create });
    assert.equal(racer.phase, 'lobby');
    return racer;
  }
  return { ...fixture, join, errors, starts, waits, ends };
}

async function start(...racers) {
  assert.equal(racers[0].startRace(), true);
  await new Promise(setImmediate);
  for (const racer of racers) {
    assert.equal(racer.phase, 'countdown');
    assert.equal(racer.runId, racers[0].runId);
    racer.setRacingActive(() => ({ vehicle: racer.vehicle, x: 10, y: 3, z: 1, totalProgress: 100 }));
  }
}

test('独立匹配最多五人，满房和锁房分流，允许一人开赛且不补电脑', async t => {
  const { join, rooms, starts, ends, messages } = await setup(t);
  const players = [];
  for (let i = 0; i < 5; i++) players.push(await join('p' + i, { name: '🚘'.repeat(8) }));
  const sixth = await join('p5');
  assert.equal(rooms[0].maxPlayers, 5);
  assert.equal(players[0].members.size, 5);
  assert.equal(sixth.members.size, 1);
  assert.notEqual(players[0].lobbyId, sixth.lobbyId);
  await start(sixth);
  assert.equal(starts[0].slots.length, 1);
  assert.equal(rooms[1].isLock, 1);
  assert.equal(rooms[1].isSyncing, false);
  const next = await join('p6');
  assert.notEqual(next.lobbyId, sixth.lobbyId);
  const fresh = await join('p7', {}, true);
  assert.notEqual(next.lobbyId, fresh.lobbyId);
  await start(...players);
  for (const [i, p] of players.entries()) p.reportLocalFinish(60000 + i);
  assert.equal(ends.length, 5);
  assert.deepEqual(ends[4].results.map(r => r.id), ['p0', 'p1', 'p2', 'p3', 'p4']);
  assert.ok(messages.every(({ msg }) => msg.length <= 512 && Buffer.byteLength(msg) <= 512));
});

test('选择确认不回退，非房主不能改赛道，锁定名单并等到帧同步确认后才发车', async t => {
  const { join, rooms, starts, messages } = await setup(t);
  const host = await join('h'), guest = await join('g');
  const room = rooms[0], hostView = room.clients.get('h');
  const original = room.players[1].customPlayerProperties;
  guest.setVehicle('astra');
  guest.setTrack('inner');
  assert.equal(host.trackId, 'outer');
  assert.equal(guest.startRace(), false);
  host.setTrack('inner');
  assert.equal(guest.trackId, 'inner');
  guest.toggleReady();
  assert.equal(host.startRace(), false);
  guest.toggleReady();
  room.players[1].customPlayerProperties = original;
  hostView.onUpdateCustomProperties.emit({ playerId: 'g', customProperties: original });
  assert.equal(host.members.get('g').vehicle, 'astra');
  assert.equal(host.members.get('g').prefVer, 4);

  let lock;
  const update = hostView.updateRoomProperties;
  hostView.updateRoomProperties = change => { lock = change; };
  assert.equal(host.startRace(), true);
  assert.equal(host.startRace(), false);
  assert.equal(host.phase, 'locking');
  assert.equal(room.isLock, 0);
  assert.equal(starts.length, 0);
  update(lock);
  hostView.updateRoomProperties = update;
  assert.equal(host.phase, 'preparing');
  assert.equal(starts.length, 0);
  await new Promise(setImmediate);
  assert.equal(starts.length, 2);
  assert.ok(starts.every(s => s.trackId === 'inner' && s.slots[1].vehicle === 'astra'));
  const packet = messages.find(m => JSON.parse(m.msg)[2] === 'start');
  room.clients.get('g').onRecvFromClient.emit({ sendPlayerId: 'h', ...packet });
  hostView.onStartFrameSync.emit();
  assert.equal(starts.length, 2);
});

test('赛车快照仅走帧通道，乱序、重放、异局和非成员帧均不影响插值', async t => {
  const { join, rooms, frames, messages } = await setup(t);
  const host = await join('host'), guest = await join('guest');
  await start(host, guest);
  host.lastStateSendAt = -Infinity;
  host.tickSync();
  assert.ok(frames.length);
  assert.ok(messages.every(({ msg }) => JSON.parse(msg)[2] !== 'st'));
  const [first] = frames;
  const packet = JSON.parse(first.msg);
  const view = rooms[0].clients.get('guest');
  const emit = (data, playerId = 'host') => view.onRecvFrame.emit({
    frameInfo: [{ playerId, data: [JSON.stringify(data)] }],
  });
  const newer = packet.with(4, 5).with(5, 30);
  emit(newer);
  emit(packet);
  emit(newer.with(5, 40));
  emit(newer.with(4, 7).with(3, 'old'));
  emit(newer.with(4, 8).with(5, 'bad'));
  emit(newer.with(4, 9), 'stranger');
  view.onRecvFromClient.emit({ sendPlayerId: 'host', msg: JSON.stringify(newer.with(4, 10)) });
  assert.equal(guest.remoteStates.size, 1);
  assert.equal(guest.remoteStates.get('host').seq, 5);
  assert.equal(guest.sampleRemote('host', performance.now() + 300).x, 30);
  rooms[0].clients.get('host').onSendToClientFailed.emit({});
  assert.equal(host.targetIntervalMs, 50);
  host.lastSendFailedAt = -4000;
  host.tickSync();
  assert.equal(host.targetIntervalMs, 33);
});

test('冲线宽限期内房主离开，由剩余车手接管，截止后未完赛按进度排名且只结算一次', async t => {
  const { join, ends, waits, rooms, messages } = await setup(t);
  const host = await join('host'), guest = await join('a'), other = await join('b');
  await start(host, guest, other);
  guest.reportLocalFinish(61000);
  assert.equal(ends.length, 0);
  assert.equal(waits.length, 3);
  assert.ok(waits.every(w => w.remainMs === 10000));
  const deadline = guest.finishDeadlineAt;
  await host.close();
  assert.equal(guest.isHost, true);
  assert.equal(guest.members.size, 2);
  assert.equal(guest.finishDeadlineAt, deadline);
  assert.equal(guest.expireFinishWindow(deadline - 1), false);
  assert.equal(guest.expireFinishWindow(deadline), true);
  assert.deepEqual(ends[0], ends[1]);
  assert.deepEqual(ends[0].results.map(r => [r.id, r.finished]), [['a', true], ['b', false]]);
  const final = messages.find(m => JSON.parse(m.msg)[2] === 'end');
  rooms[0].clients.get('b').onRecvFromClient.emit({ sendPlayerId: 'a', ...final });
  other.reportLocalFinish(63000);
  assert.equal(ends.length, 2);
});

test('掉线移除车手，丢失本机连接仅报错一次，已关闭会话不消费旧回调', async t => {
  const { join, rooms, errors, destroyed } = await setup(t);
  const host = await join('h'), guest = await join('g');
  await start(host, guest);
  const view = rooms[0].clients.get('h');
  view.onDisconnect.emit({ playerId: 'g' });
  assert.equal(host.members.size, 1);
  view.onDisconnect.emit({ playerId: 'h' });
  view.onDismiss.emit();
  assert.equal(errors.length, 1);
  assert.match(errors[0], /已离开/);
  await host.close();
  assert.deepEqual(destroyed, ['h']);
  view.onStartFrameSync.emit();
  assert.equal(host.closed, true);
});

test('开赛超时停止匹配，迟到的确认不能发车', async t => {
  const { join, rooms, starts, errors } = await setup(t);
  const host = await join('h');
  const view = rooms[0].clients.get('h');
  view.updateRoomProperties = () => {};
  host.startRace();
  host.deadline = -1;
  host.tickMaintenance();
  assert.match(errors[0], /超时/);
  view.onRoomPropertiesChange.emit({});
  await host.close();
  assert.equal(starts.length, 0);
});

test('丢失首次发车消息可以重试，异常成绩不能提前结束比赛', async t => {
  const { join, rooms, starts, ends } = await setup(t);
  const host = await join('h'), guest = await join('g');
  const view = rooms[0].clients.get('h');
  const send = view.sendToClient;
  view.sendToClient = () => {};
  host.startRace();
  await new Promise(setImmediate);
  assert.equal(guest.phase, 'preparing');
  view.sendToClient = send;
  guest.tickMaintenance();
  assert.equal(starts.length, 2);
  assert.equal(guest.phase, 'countdown');
  guest.setRacingActive(() => ({ vehicle: guest.vehicle, finished: true, finishTimeMs: 1 }));
  guest.tickSync();
  assert.equal(host.members.get('g').finished, false);
  host.setRacingActive(() => null);
  for (const value of [-1, 1e25, '1', null]) {
    host.handleMessage('g', ['kr', host.lobbyId, 'fin', host.runId, value]);
  }
  assert.equal(host.members.get('g').finished, false);
  host.reportLocalFinish(63000);
  guest.reportLocalFinish(65000);
  assert.equal(ends.length, 2);
  assert.deepEqual(ends[0], ends[1]);
});

test('入房后版本不匹配先释放席位再销毁客户端', async () => {
  const { KartRoomSession } = await import('./network.js');
  const fixture = createGobeFixture();
  const { sdk, config } = await fixture.service('bad')();
  let released = false;
  class Client extends sdk.Client {
    async matchRoom(options, profile) {
      return super.matchRoom({ ...options, customRoomProperties: '{}' }, profile);
    }
    async destroy() {
      released = fixture.rooms.length === 0;
      return super.destroy();
    }
  }
  const errors = [];
  const session = new KartRoomSession({ onError: msg => errors.push(msg) }, async () => ({ sdk: { Client }, config }));
  await session.autoMatch();
  await session.close();
  assert.match(errors[0], /版本不兼容/);
  assert.equal(released, true);
});

test('凭证请求中取消不会创建客户端，鉴权失败可重新匹配', async () => {
  const { KartRoomSession } = await import('./network.js');
  const fixture = createGobeFixture(), errors = [];
  const deferred = Promise.withResolvers();
  let signal;
  const cancelled = new KartRoomSession({ onError: error => errors.push(error) }, request => {
    signal = request.signal;
    return deferred.promise;
  });
  const pending = cancelled.autoMatch();
  await cancelled.close();
  assert.ok(signal.aborted);
  deferred.resolve(await fixture.service('old')());
  await pending;
  assert.equal(errors.length, 0);
  assert.equal(fixture.rooms.length, 0);
  assert.equal(fixture.destroyed.length, 0);
  const expired = new KartRoomSession({ onError: error => errors.push(error) }, async () => {
    throw new Error('游客凭证已过期');
  });
  await expired.autoMatch();
  assert.deepEqual(errors, ['游客凭证已过期']);
  assert.equal(expired.closed, true);
  const retry = new KartRoomSession({}, fixture.service('new'));
  await retry.autoMatch();
  assert.equal(retry.phase, 'lobby');
  await retry.close();
  assert.deepEqual(fixture.destroyed, ['new']);
});
