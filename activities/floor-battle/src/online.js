import { createMultiplayerSession, GAME_ID, PROTOCOL_VERSION, ROOM_TYPE } from '../network/session.js';
import { FRAME, advanceRound, cleanInput, createRound, forfeitPlayer } from './simulation.js';
import { createLocalPredictor, createWorldTimeline, packWorld, unpackWorld } from './world-wire.js';

export const FLOOR_ROOM = Object.freeze({
  roomType: ROOM_TYPE, gameId: GAME_ID, version: PROTOCOL_VERSION,
  minPlayers: 2, maxPlayers: 4, playerLabel: '纸盒队员', roomLabel: '地板大逃杀',
  publicListOnly: true,
  launchError: '需要 2～4 名在线玩家才能开局。',
  joinError: '房间已开始或状态已变化，请刷新房间列表。',
});
const STALE_INPUT = 500;
const JOIN_TIMEOUT = 8000;
const START_TIMEOUT = 10000;
const SYNC_TIMEOUT = 12000;
const WORLD_INTERVAL = 60;
const INPUT_INTERVAL = 48;
const INPUT_CHANGE_MIN_INTERVAL = 24;
const INPUT_JUMP_MIN_INTERVAL = 12;
const INPUT_KEEPALIVE_INTERVAL = 200;
const MAX_INPUT_BATCH = 8;
const MAX_INPUT_QUEUE = 3;
const EMPTY = { x: 0, z: 0, jump: 0 };
const isRunId = (value) => typeof value === 'string' && /^[a-zA-Z0-9-]{12,64}$/.test(value);
const sameSeats = (players, ids) => players.length === ids.length &&
  new Set(ids).size === ids.length && players.every(({ id }) => ids.includes(id));
const inputChanged = (a, b) =>
  a.jump !== b.jump || Math.abs(a.x - b.x) > 0.05 || Math.abs(a.z - b.z) > 0.05;

const randomId = () => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(12)),
  (byte) => byte.toString(16).padStart(2, '0')).join('');
const pageId = randomId();

export function createFloorMultiplayer({
  onChange = () => {}, onError = () => {}, now = () => performance.now(),
  makeId = randomId, sessionFactory,
  schedule = setInterval, cancel = clearInterval,
} = {}) {
  let state = { players: [], connected: false, roomReady: false };
  let rooms = [];
  let phase = 'listing';
  let status = '正在连接华为联机服务…';
  let busy = false;
  let disposed = false;
  let operation = 0;
  let closedAt = null;
  let resetting = null;
  let lastList = -Infinity;
  let lastReady = -Infinity;
  let launch = null;
  let run = null;
  let localReady = false;
  let readyRevision = 0;
  let acknowledgedReady = -1;
  let localInput = EMPTY;
  const readiness = new Map();
  const missing = new Map();
  const session = (sessionFactory ?? ((callbacks) => createMultiplayerSession(callbacks, {
    roomProfile: FLOOR_ROOM, instanceId: pageId,
  })))({
    onState: roomChanged, onMessage: receive, onError: report,
  });
  const timer = schedule(tick, FRAME);

  function view() {
    const players = state.players.map((player) => ({
      ...player,
      ready: player.connected && (player.id === state.ownerId || (player.id === state.playerId ? localReady : readiness.get(player.id)?.value === true)),
    }));
    return { ...state, players, rooms, phase, status, busy: busy || Boolean(resetting),
      canStart: !busy && !resetting && phase === 'lobby' && state.roomReady && state.isHost && !state.playing && !state.frameSyncing &&
        players.length >= 2 && players.length <= 4 && players.every((player) => player.ready && player.connected),
      localReady, readyPending: !state.isHost && readyRevision !== acknowledgedReady, runId: run?.id, returning: Boolean(run?.reopen) };
  }

  function publish() {
    if (!disposed) onChange(view());
  }

  function report(error) {
    if (disposed) return;
    const code = error?.code ?? error?.errorCode;
    let detail = String(error?.message || '联机操作失败，请重试。').replace(/\b(?:https?|wss?):\/\/[^\s]+/gi, '服务地址');
    onError({ message: detail, code: /^\d{1,8}$/.test(String(code)) ? code : undefined, status: error?.status });
  }

  function send(packet) {
    if (!state.roomReady) return false;
    try { return session.send(packet); }
    catch (error) { report(error); return false; }
  }

  function announce(request = false) {
    if (!state.roomReady || phase !== 'lobby') return;
    lastReady = now();
    send({ type: 'ready', value: localReady, revision: readyRevision, request });
  }

  function clearRound() {
    launch = null;
    run = null;
    localInput = EMPTY;
    missing.clear();
  }

  function backToLobby(message) {
    clearRound();
    phase = state.roomId ? 'lobby' : 'listing';
    status = message;
    publish();
  }

  function resetRoom(message, notifyOthers = true) {
    if (resetting) return resetting;
    const id = run?.id ?? launch?.id;
    if (notifyOthers && id) send({ type: 'return', run: id });
    clearRound();
    phase = 'resetting';
    status = '正在结束帧同步并重新开放房间…';
    const task = Promise.resolve().then(async () => {
      if (state.roomReady && state.isHost) await session.setPlaying(false);
      if (disposed) return;
      backToLobby(message);
      announce(true);
    }).catch((error) => {
      report(error);
      backToLobby('房间状态暂未恢复，请退出后重新加入。');
    }).finally(() => {
      if (resetting === task) resetting = null;
      publish();
    });
    resetting = task;
    publish();
    return task;
  }

  function roomChanged(next) {
    if (disposed) return;
    const previous = state;
    state = next;
    if (!state.roomReady && state.roomId) closedAt ??= now();
    else closedAt = null;

    if (previous.roomId !== state.roomId) {
      clearRound();
      readiness.clear();
      localReady = false;
      readyRevision++;
      acknowledgedReady = -1;
      phase = state.roomId ? 'lobby' : 'listing';
      status = state.roomId ? '确认连接后即可准备。' : '选择一个公开房间加入，或创建房间。';
    }
    for (const [id] of readiness) {
      if (!state.players.some((player) => player.id === id)) readiness.delete(id);
    }
    if ((run || launch) && state.ownerId !== (run ?? launch).hostId) {
      if (state.isHost) void resetRoom('房主已变更，请重新开局。', false);
      else backToLobby('房主已变更，请等待新房主。');
    } else if (launch && !run && !sameSeats(state.players, launch.seats.map(({ id }) => id))) {
      if (state.isHost) void resetRoom('成员有变动，请重新开始。');
      else backToLobby('成员有变动，请等房主重新开始。');
    } else if (run && previous.playing && !state.playing && !resetting) {
      backToLobby('已返回房间，可以再次比赛。');
    } else if ((run || launch) && previous.frameSyncing && !state.frameSyncing && state.roomReady && !resetting) {
      if (state.isHost) void resetRoom('帧同步已中断，请重新开局。', false);
      else backToLobby('帧同步已结束，等待房主重新开局。');
    } else if (launch && state.frameSyncing && !state.isHost) {
      send({ type: 'ack', run: launch.id });
    }
    if (state.roomReady && (!previous.roomReady || previous.players.length !== state.players.length)) announce(true);
    publish();
  }

  function launchMatch(pending) {
    const host = state.playerId === pending.hostId;
    run = {
      ...pending,
      timeline: createWorldTimeline(),
      predictor: host ? null : createLocalPredictor(state.playerId),
      round: host ? createRound(pending.seats, pending.seed) : null,
      inputs: new Map(),
      acks: new Map(),
      lastSend: -Infinity,
      lastSentSeq: 0,
      lastSentInput: EMPTY,
      inputDirty: false,
      jumpPending: false,
      lastWorld: now(),
      previousTick: now(),
      carry: 0,
      finishedAt: null,
      waitingClients: new Set(pending.seats.filter((seat) => seat.id !== state.playerId).map((seat) => seat.id)),
    };
    launch = null;
    phase = 'playing';
    status = '比赛进行中';
    if (host) {
      send({ type: 'go', run: run.id });
      sendWorld();
    }
    publish();
  }

  function receiveInputs(senderId, batch) {
    if (!run.seats.some(({ id }) => id === senderId) ||
        !Array.isArray(batch) || batch.length === 0 || batch.length > MAX_INPUT_BATCH) return;
    let channel = run.inputs.get(senderId);
    const baseSeq = channel?.lastReceivedSeq ?? 0;
    let checkSeq = 0;
    let checkJump = channel?.lastReceivedJump ?? 0;
    const fresh = [];
    for (const entry of batch) {
      if (!Array.isArray(entry) || entry.length !== 4) return;
      const [seq, x, z, jump] = entry;
      if (!Number.isSafeInteger(seq) || seq <= 0 || seq > 100000000 || seq <= checkSeq ||
          !Number.isFinite(x) || !Number.isFinite(z) ||
          !Number.isSafeInteger(jump) || jump < 0 || jump > 100000) return;
      checkSeq = seq;
      if (seq <= baseSeq) continue;
      if (jump < checkJump) return;
      checkJump = jump;
      fresh.push({ ...cleanInput({ x, z, jump }), seq });
    }
    if (!fresh.length) return;
    if (!channel) {
      channel = {
        queue: [], lastReceivedSeq: 0, lastReceivedJump: 0,
        lastAppliedSeq: 0, lastApplied: null, repeated: 0, at: -Infinity,
      };
      run.inputs.set(senderId, channel);
    }
    channel.lastReceivedSeq = fresh[fresh.length - 1].seq;
    channel.lastReceivedJump = fresh[fresh.length - 1].jump;
    channel.at = now();
    for (const command of fresh) channel.queue.push(command);
    while (channel.repeated > 0 && channel.queue.length > 1) {
      const skipped = channel.queue.shift();
      channel.lastAppliedSeq = skipped.seq;
      channel.repeated--;
    }
    while (channel.queue.length > MAX_INPUT_QUEUE) {
      const dropped = channel.queue.shift();
      channel.lastAppliedSeq = dropped.seq;
    }
    run.acks.set(senderId, channel.lastAppliedSeq);
  }

  function receive({ senderId, data }) {
    if (disposed || !state.roomReady || senderId === state.playerId ||
      !state.players.some((player) => player.id === senderId) || !data) return;
    if (data.type === 'ready' && typeof data.value === 'boolean' && Number.isSafeInteger(data.revision) && data.revision >= 0) {
      if (phase !== 'lobby') return;
      const previous = readiness.get(senderId);
      if (!previous || previous.revision < data.revision) readiness.set(senderId, {value: data.value, revision: data.revision});
      if (state.isHost && readiness.get(senderId)?.revision === data.revision)
        send({ type: 'ready-ack', player: senderId, revision: data.revision });
      if (data.request === true) announce();
      publish();
      return;
    }
    if (data.type === 'ready-ack' && senderId === state.ownerId && data.player === state.playerId && data.revision === readyRevision) {
      acknowledgedReady = readyRevision;
      publish();
      return;
    }
    if (!isRunId(data.run)) return;
    const fromHost = senderId === state.ownerId;
    if (data.type === 'prepare' && fromHost && !run && state.playing && Array.isArray(data.seats) &&
      sameSeats(state.players, data.seats) && data.seats.includes(state.playerId)) {
      if (launch?.id !== data.run) {
        launch = { id: data.run, hostId: senderId, seats: data.seats.map((id) => state.players.find((player) => player.id === id)), at: now() };
        phase = 'starting';
        status = '正在确认开局…';
        publish();
      }
      if (state.frameSyncing) send({ type: 'ack', run: data.run });
      return;
    }
    if (data.type === 'ack' && state.isHost && launch?.id === data.run && launch.seats.some(({ id }) => id === senderId)) {
      launch.acks.add(senderId);
      if (launch.seats.every(({ id }) => launch.acks.has(id))) launchMatch(launch);
      return;
    }
    if (data.type === 'return' && fromHost && (run?.id === data.run || launch?.id === data.run)) {
      backToLobby('房主已返回房间。');
      return;
    }
    if (data.type === 'cancel-start' && state.isHost && launch?.id === data.run) {
      void resetRoom('有队友未能确认开局，请重试。');
      return;
    }
    // A recovered frame can arrive before "go"; a validated prepare from the
    // owner still binds this exact run and roster.
    if (!run && launch?.id === data.run && fromHost && state.frameSyncing &&
      (data.type === 'go' || data.type === 'game' && unpackWorld(data.world, launch.seats))) launchMatch(launch);
    if (!run || run.id !== data.run) return;
    if (state.isHost && data.type === 'result-ack') run.waitingClients.delete(senderId);
    if (data.type !== 'game' || !state.frameSyncing) return;
    if (state.isHost && !fromHost) {
      receiveInputs(senderId, data.inputs);
    } else if (fromHost) {
      const world = unpackWorld(data.world, run.seats);
      if (!world) return;
      const time = now();
      const accepted = run.timeline.push(world, time);
      if (accepted) {
        run.lastWorld = time;
        run.predictor?.reconcile(world, time);
      }
      if (world.phase === 'ended' && (accepted || run.timeline.latest?.tick === world.tick && run.timeline.latest.phase === 'ended')) {
        send({ type: 'result-ack', run: run.id });
        if (phase !== 'result') {
          phase = 'result';
          publish();
        }
      }
    }
  }

  function sendWorld() {
    if (!run?.round || !state.frameSyncing) return;
    if (send({ type: 'game', run: run.id, world: packWorld(run.round, run.acks) })) run.lastSend = now();
  }

  function flushGuestInputs(time, force = false) {
    if (!run?.predictor || state.isHost || phase !== 'playing' || !state.roomReady || !state.frameSyncing) return;
    const commands = run.predictor.recentCommands(MAX_INPUT_BATCH);
    if (!commands.length) return;
    const newestSeq = commands[commands.length - 1][0];
    const elapsed = time - run.lastSend;
    const hasNew = newestSeq > run.lastSentSeq;
    const jumpUrgent = run.jumpPending && hasNew && elapsed >= INPUT_JUMP_MIN_INTERVAL;
    const changeUrgent = (force || run.inputDirty) && hasNew && elapsed >= INPUT_CHANGE_MIN_INTERVAL;
    const periodic = hasNew && elapsed >= INPUT_INTERVAL;
    const keepalive = !hasNew && elapsed >= INPUT_KEEPALIVE_INTERVAL;
    if (!jumpUrgent && !changeUrgent && !periodic && !keepalive) return;
    if (send({ type: 'game', run: run.id, inputs: commands })) {
      run.lastSend = time;
      run.lastSentSeq = newestSeq;
      run.inputDirty = false;
      run.jumpPending = false;
      run.lastSentInput = localInput;
    }
  }

  function tickHost(time) {
    const game = run.round;
    if (game.phase === 'ended') {
      if (run.reopen && (!run.waitingClients.size || time - run.finishedAt >= 2000)) {
        void resetRoom('已返回房间，可以再开一局。');
        return;
      }
      if (run.waitingClients.size && time - run.lastSend >= 200 && time - run.finishedAt < 8000) sendWorld();
      return;
    }
    run.carry += Math.min(200, Math.max(0, time - run.previousTick));
    run.previousTick = time;
    while (run.carry >= FRAME && game.phase !== 'ended') {
      const controls = {};
      for (const player of game.players) {
        const member = state.players.find(({ id }) => id === player.id);
        if (!member?.connected) {
          if (!missing.has(player.id)) missing.set(player.id, time);
          if (!member || time - missing.get(player.id) >= JOIN_TIMEOUT) forfeitPlayer(game, player.id);
          controls[player.id] = { ...EMPTY, jump: player.lastJump };
          continue;
        }
        missing.delete(player.id);
        if (player.id === state.playerId) {
          controls[player.id] = localInput;
          continue;
        }
        const channel = run.inputs.get(player.id);
        if (channel && channel.queue.length > 0) {
          const next = channel.queue.shift();
          channel.lastAppliedSeq = next.seq;
          channel.lastApplied = next;
          channel.repeated = 0;
          run.acks.set(player.id, next.seq);
          controls[player.id] = next;
        } else if (channel?.lastApplied && time - channel.at <= STALE_INPUT) {
          channel.repeated = Math.min(10, channel.repeated + 1);
          controls[player.id] = channel.lastApplied;
        } else {
          controls[player.id] = { ...EMPTY, jump: player.lastJump };
        }
      }
      advanceRound(game, controls);
      run.carry -= FRAME;
    }
    if (game.phase === 'ended') {
      phase = 'result';
      run.finishedAt = time;
      sendWorld();
      publish();
    } else if (time - run.lastSend >= WORLD_INTERVAL) sendWorld();
  }

  function tick() {
    if (disposed) return;
    const time = now();
    if (closedAt !== null && time - closedAt > JOIN_TIMEOUT) {
      backToLobby('房间连接已中断，请重新加入。');
      closedAt = null;
      void leave();
      return;
    }
    if (phase === 'listing' && state.connected && !busy && time - lastList >= 5000) void refresh();
    if (phase === 'lobby' && state.roomReady && time - lastReady >= 2000) announce();
    if (launch && time - launch.at > START_TIMEOUT) {
      if (state.isHost) void resetRoom('等待队友确认超时，请重试。');
      else {
        send({ type: 'cancel-start', run: launch.id });
        backToLobby('开局超时，请等待房主重新开始。');
      }
    } else if (launch && state.isHost && time - launch.lastSend > 700) {
      launch.lastSend = time;
      send({ type: 'prepare', run: launch.id, seats: launch.seats.map(({ id }) => id) });
    }
    if (!run || !state.roomReady || !state.frameSyncing) return;
    if (state.isHost) tickHost(time);
    else if (phase === 'playing') {
      if (time - run.lastWorld > SYNC_TIMEOUT) {
        backToLobby('同步长时间未恢复，请重新入房。');
        void leave();
      } else {
        run.predictor?.advance(time, localInput);
        flushGuestInputs(time);
      }
    }
  }

  async function perform(action) {
    if (busy || disposed) return false;
    const generation = ++operation;
    busy = true;
    publish();
    try { await action(generation); return !disposed && operation === generation; }
    catch (error) { if (operation === generation) report(error); return false; }
    finally { if (operation === generation) { busy = false; publish(); } }
  }

  async function connect(config) {
    const ok = await perform(async () => {
      status = '正在连接华为联机服务…';
      publish();
      await session.connect(config);
    });
    if (ok) await refresh();
    else if (!disposed && !state.connected) { status = '华为联机暂不可用'; publish(); }
    return ok;
  }

  async function refresh() {
    if (!state.connected || state.roomId || busy) return false;
    lastList = now();
    return perform(async (generation) => {
      const available = await session.listRooms();
      if (operation !== generation || state.roomId) return;
      rooms = available;
      status = rooms.length ? '选择房间加入' : '暂无可加入房间，可以创建一个公开房间。';
    });
  }

  async function leave() {
    if (!state.roomId) return;
    const ok = await perform(async () => {
      clearRound();
      await session.leaveRoom();
      backToLobby('已离开房间。');
    });
    if (ok) await refresh();
  }

  return {
    view, connect, refresh, leave,
    create(name) {
      return perform(async () => {
        status = '正在创建房间…';
        publish();
        try {
          await session.createRoom(name?.trim().slice(0, 24) || '地板大逃杀');
          status = '房间已公开，等待玩家加入。';
        } catch (error) {
          if (!state.roomId) status = rooms.length ? '选择房间加入' : '暂无可加入房间，可以创建一个公开房间。';
          throw error;
        }
      });
    },
    async join(id) {
      const room = rooms.find((candidate) => candidate.id === id);
      if (!room) return;
      const ok = await perform(async () => {
        await session.joinRoom(room.code);
        status = '已加入房间，准备后等待房主开局。';
      });
      if (!ok && !disposed) await refresh();
    },
    toggleReady() {
      if (phase !== 'lobby' || state.isHost || !state.roomReady || busy) return;
      localReady = !localReady;
      readyRevision++;
      announce();
      publish();
    },
    start() {
      if (!view().canStart) return;
      return perform(async (generation) => {
        const seats = state.players.map(({ id, name }) => ({ id, name }));
        const id = makeId();
        const ownerId = state.ownerId;
        phase = 'starting';
        status = '正在锁定房间并开启帧同步…';
        publish();
        try {
          await session.setPlaying(true);
          if (operation !== generation || disposed) return;
          if (!state.roomReady || !state.frameSyncing || ownerId !== state.playerId ||
              !sameSeats(state.players, seats.map((seat) => seat.id)) || state.players.some((player) => !player.connected)) {
            throw new Error('房间成员或帧同步状态已变化，请重试。');
          }
          launch = { id, hostId: ownerId, seats, at: now(), lastSend: -Infinity,
            seed: Math.floor(Math.random() * 0xffffffff), acks: new Set([ownerId]) };
          status = '等待队友确认开局…';
        } catch (error) {
          if (!disposed && operation === generation) await resetRoom('开局失败，可以重新开始。', false);
          throw error;
        }
      });
    },
    returnToRoom() {
      if (!state.isHost || phase !== 'result' || !run?.round) return;
      run.reopen = true;
      status = '正在确认结算并返回房间…';
      publish();
    },
    submitInput(input) {
      const next = cleanInput(input);
      const prev = localInput;
      localInput = next;
      if (run?.predictor && !state.isHost && phase === 'playing') {
        if (next.jump > prev.jump) run.jumpPending = true;
        if (inputChanged(next, run.lastSentInput)) run.inputDirty = true;
        const time = now();
        if (run.predictor.advance(time, localInput) > 0) {
          flushGuestInputs(time, run.inputDirty || run.jumpPending);
        }
      }
    },
    sample(time = now()) {
      if (run?.round) return run.round;
      if (!run) return null;
      if (run.predictor && !state.isHost && phase === 'playing') {
        if (run.predictor.advance(time, localInput) > 0) {
          flushGuestInputs(time, run.inputDirty || run.jumpPending);
        }
      }
      const sampled = run.timeline.sample(time);
      return run.predictor ? run.predictor.apply(sampled, time) : sampled;
    },
    latest() { return run?.round ?? run?.timeline.latest ?? null; },
    async dispose() {
      if (disposed) return;
      disposed = true;
      operation++;
      cancel(timer);
      clearRound();
      try { if (state.roomReady) await session.leaveRoom(); }
      finally { await session.dispose(); }
    },
  };
}
