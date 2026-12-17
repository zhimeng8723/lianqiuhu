// 中央大桥攻守桥联机房（5 攻 5 守，支持 AI 补位）。
// 房主权威模拟；房主退出时移交权限继续对局，启用 AI 时由 AI 接管空位或掉线队员。
import { GobeSession } from '../../multiplayer/gobe-client.js';
import { openService } from '../../multiplayer/service.js';
import { BACKPACKS, DEFAULT_BACKPACK, isBackpack } from '../cf-trial/weapons.js';
import { BridgeBotDirector } from './bots.js';
import {
  ATTACKER_MAX,
  DEFENDER_MAX,
  MAX_PLAYERS,
  PHASE_MATCH_END,
  STEP_MS,
  createMatch,
  finalSummary,
  idleInput,
  restoreMatch,
  setPlayerBackpack,
  snapshotMatch,
  stepMatch,
  teamOfSlot,
  validFinalSummary,
  validInput,
  validSnapshot,
} from './rules.js';

const GAME_ID = 'bridge-siege';
const PROTOCOL_VERSION = 2;
const ROOM_TYPE = `lianqiu-${GAME_ID}-v${PROTOCOL_VERSION}`;
const encoder = new TextEncoder();

function rosterHash(slots) {
  let hash = 2166136261;
  for (const byte of encoder.encode(JSON.stringify(slots))) {
    hash = Math.imul(hash ^ byte, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function parseJson(raw, limit) {
  if (typeof raw !== 'string' || raw.length > limit || encoder.encode(raw).length > limit) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function sendQuietly(fn) {
  try {
    Promise.resolve(fn()).catch(() => {});
  } catch {
    // 下一帧重试
  }
}

function validSeats(seats) {
  return Array.isArray(seats) && seats.length === MAX_PLAYERS && seats.every(seat =>
    seat === null || Array.isArray(seat) && seat.length === 2 &&
      typeof seat[0] === 'string' && Number.isSafeInteger(seat[1]));
}

function transferRoom(room, successor) {
  return new Promise(resolve => {
    const finish = () => {
      clearTimeout(timer);
      room.onRoomPropertiesChange?.off(confirm);
      resolve();
    };
    const confirm = () => {
      if (room.ownerId === successor) finish();
    };
    const timer = setTimeout(finish, 1500);
    room.onRoomPropertiesChange?.(confirm);
    try {
      Promise.resolve(room.updateRoomProperties({ ownerId: successor })).then(confirm, finish);
    } catch {
      finish();
    }
  });
}

export function parseAvailableRoom(room) {
  if (!room || room.roomType !== ROOM_TYPE || room.isPrivate || room.isLock) return null;
  const props = parseJson(room.customRoomProperties, 4095);
  if (props?.game !== GAME_ID || props?.version !== PROTOCOL_VERSION) return null;
  if (!Array.isArray(room.players) || room.players.length === 0) return null;
  const roomCode = typeof room.roomCode === 'string' && room.roomCode.trim()
    ? room.roomCode.trim()
    : typeof room.roomId === 'string' ? room.roomId.trim() : '';
  if (!roomCode) return null;
  const maxPlayers = Number.isSafeInteger(room.maxPlayers) && room.maxPlayers > 0 ? room.maxPlayers : MAX_PLAYERS;
  const owner = room.players.find(p => p.playerId === room.ownerId) || room.players[0];
  const ownerProps = parseJson(owner?.customPlayerProperties, 512);
  const ownerName = typeof ownerProps?.name === 'string' && ownerProps.name.trim()
    ? ownerProps.name.trim().slice(0, 20)
    : '玩家';
  const roomName = typeof room.roomName === 'string' && room.roomName.trim()
    ? room.roomName.trim().slice(0, 32)
    : '中央大桥攻守桥';
  return {
    roomId: typeof room.roomId === 'string' ? room.roomId : roomCode,
    roomCode,
    roomName,
    ownerId: typeof room.ownerId === 'string' ? room.ownerId : '',
    ownerName,
    playerCount: room.players.length,
    maxPlayers,
    fillBots: Boolean(props.bots),
    isFull: room.players.length >= maxPlayers,
  };
}

export class BridgeSiegeLobby {
  constructor({ name = '战士', onError } = {}, service = openService) {
    this.name = String(name || '战士').slice(0, 24);
    this.onError = onError;
    this.service = service;
    this.session = null;
    this.closed = false;
    this.connectPromise = null;
  }

  async ensureConnected() {
    if (this.closed) throw new Error('大厅已关闭');
    if (this.session?.connected && !this.session.closed) return this.session;
    if (!this.connectPromise) {
      this.connectPromise = (async () => {
        const { sdk, config } = await this.service();
        if (this.closed) throw new Error('大厅已关闭');
        const session = new GobeSession(sdk, {
          onError: err => this.onError?.(err.message),
        });
        this.session = session;
        try {
          await session.connect({ ...config, playerName: this.name });
        } catch (err) {
          if (this.session === session) this.session = null;
          throw err;
        }
        if (this.closed) {
          throw new Error('大厅已关闭');
        }
        return session;
      })().finally(() => {
        this.connectPromise = null;
      });
    }
    return this.connectPromise;
  }

  async listRooms() {
    const session = await this.ensureConnected();
    const res = await session.client.getAvailableRooms({ roomType: ROOM_TYPE, limit: 20, sync: true });
    return (res?.rooms || [])
      .map(parseAvailableRoom)
      .filter(Boolean)
      .sort((a, b) => Number(a.isFull) - Number(b.isFull) || b.playerCount - a.playerCount);
  }

  async takeSession() {
    await this.connectPromise?.catch(() => {});
    if (this.closed) return null;
    const session = this.session?.connected ? this.session : null;
    this.session = null;
    return session;
  }

  async close() {
    this.closed = true;
    const session = this.session;
    this.session = null;
    if (session) await session.disconnect();
  }
}

export class BridgeSiegeRoom {
  constructor(
    {
      name = '战士',
      backpack = DEFAULT_BACKPACK,
      winRounds = 3,
      terrain = null,
      course = null,
      boundary = course?.boundary,
      onLobby,
      onSnapshot,
      onEvents,
      onFinal,
      onError,
      onClosed,
    },
    service = openService,
  ) {
    this.name = String(name || '战士').slice(0, 24);
    this.backpack = isBackpack(backpack) ? backpack : DEFAULT_BACKPACK;
    this.winRounds = winRounds;
    this.terrain = terrain;
    this.course = course;
    this.boundary = boundary;
    this.onLobby = onLobby;
    this.onSnapshot = onSnapshot;
    this.onEvents = onEvents;
    this.onFinal = onFinal;
    this.onError = onError;
    this.onClosed = onClosed;
    this.service = service;

    this.session = null;
    this.room = null;
    this.generation = 0;
    this.closed = false;
    this.phase = 'idle'; // idle | lobby | starting | live | ended
    this.isHost = false;
    this.fillBots = true;

    this.slots = Array(MAX_PLAYERS).fill(null);
    this.names = Array(MAX_PLAYERS).fill('');
    this.backpacks = Array(MAX_PLAYERS).fill(DEFAULT_BACKPACK);
    this.teamVersions = new Map();
    this.backpackVersions = new Map();
    this.seatHistory = new Map();
    this.teamChoice = 1; // 默认选择进攻方
    this.teamChoiceVersion = 0;
    this.backpackVersion = 0;
    this.mySlot = -1;
    this.runId = 0;
    this.seed = 0;

    this.world = null;
    this.bots = new BridgeBotDirector();
    this.remoteInputs = new Map();
    this.localInput = idleInput(0, BACKPACKS[this.backpack].primary);
    this.terrainRaycast = null;
    this.simTimer = null;
    this.inputTimer = null;
    this.lastSnap = null;
    this.lastSnapAt = 0;
    this.finalApplied = false;
    this.handshakeTimer = null;
    this.readyPlayers = new Set();
    this.inputSeq = 0;
    this.lastInputSeq = new Map();
    this.lastSendAt = 0;
    this.confirmedSeats = null;
    this.pendingRosterHash = '';
    this.pendingRunId = 0;
    this.roomPropsQueue = Promise.resolve();
  }

  get playerId() {
    return this.session?.client?.playerId || '';
  }

  async open(mode, roomCode = '', existingSession = null) {
    this.generation += 1;
    const gen = this.generation;
    try {
      if (existingSession) {
        this.session = existingSession;
        this.session.handlers.onError = err => this.onError?.(err.message);
      } else {
        const { sdk, config } = await this.service();
        if (this.closed || gen !== this.generation) return;
        this.session = new GobeSession(sdk, {
          onError: err => this.onError?.(err.message),
        });
        await this.session.connect({ ...config, playerName: this.name });
      }
      if (this.closed || gen !== this.generation) return;

      const myProps = JSON.stringify({ name: this.name, team: this.teamChoice, tv: 0, backpack: this.backpack, bv: 0 });
      const session = this.session;
      await session.enterRoom(() =>
        mode === 'create'
          ? session.client.createRoom({
              roomName: `${this.name} 的攻守桥房`,
              roomType: ROOM_TYPE,
              maxPlayers: MAX_PLAYERS,
              isPrivate: false,
              customRoomProperties: JSON.stringify({
                game: GAME_ID,
                version: PROTOCOL_VERSION,
                phase: 'lobby',
                bots: this.fillBots,
                seats: Array(MAX_PLAYERS).fill(null),
              }),
            }, { customPlayerProperties: myProps })
          : session.client.joinRoom(String(roomCode).trim(), { customPlayerProperties: myProps }),
      );
      if (this.closed || gen !== this.generation) return;

      const room = this.room = session.room;
      const props = parseJson(room.customRoomProperties, 4095);
      if (room.roomType !== ROOM_TYPE || props?.game !== GAME_ID || props?.version !== PROTOCOL_VERSION) {
        throw new Error('房间版本不兼容，请重新创建房间。');
      }

      this.bindRoom(gen);
      this.phase = 'lobby';
      this.syncLobbyState();
    } catch (err) {
      await this.close().catch(() => {});
      throw err;
    }
  }

  bindRoom(gen) {
    const listen = (event, fn) => {
      this.session.listen(this.room, event, (...args) => {
        if (!this.closed && gen === this.generation) fn(...args);
      });
    };

    listen('onJoin', () => this.syncLobbyState());
    listen('onLeave', info => this.handleLeave(info));
    listen('onDisconnect', info => this.handleLeave(info));
    listen('onRoomPropertiesChange', () => this.handleRoomProps());
    listen('onUpdateCustomProperties', () => this.syncLobbyState());
    listen('onRecvFromClient', msg => this.handleClientMessage(msg));
    listen('onStartFrameSync', () => this.handleFrameSyncStarted());
    listen('onStopFrameSync', () => this.handleFrameSyncStopped());
    listen('onRecvFrame', frames => {
      for (const frame of frames || []) {
        for (const entry of (frame?.frameInfo || []).slice(0, MAX_PLAYERS)) {
          this.handleFrameMessage(entry);
        }
      }
    });
  }

  parsePlayerProps(player) {
    const p = parseJson(player?.customPlayerProperties, 512);
    const preferredTeam = p?.team === 0 || p?.team === 1 ? p.team : null;
    const tv = Number.isSafeInteger(p?.tv) && p.tv >= 0 ? p.tv : 0;
    const backpack = isBackpack(p?.backpack) ? p.backpack : DEFAULT_BACKPACK;
    const bv = Number.isSafeInteger(p?.bv) && p.bv >= 0 ? p.bv : 0;
    const name = typeof p?.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 20) : '战士';
    return { name, preferredTeam, tv, backpack, bv };
  }

  readConfirmedSeats(props) {
    return validSeats(props?.seats) ? props.seats : null;
  }

  buildSeats(members, confirmed) {
    const seats = Array(MAX_PLAYERS).fill(null);
    const memberIds = new Set(members.map(m => m.playerId));
    if (confirmed) {
      for (let i = 0; i < MAX_PLAYERS; i++) {
        const seat = confirmed[i];
        if (seat && memberIds.has(seat[0])) seats[i] = [seat[0], seat[1]];
      }
    }
    const freeIn = team => seats.findIndex((seat, i) => !seat && teamOfSlot(i) === team);
    const assigned = id => seats.findIndex(seat => seat?.[0] === id);

    for (const member of members) {
      const info = this.parsePlayerProps(member);
      const at = assigned(member.playerId);
      const currentVersion = at >= 0 ? seats[at][1] : -1;
      const hasNewChoice = info.preferredTeam !== null && info.tv > currentVersion;
      const selected = hasNewChoice ? info.preferredTeam : at >= 0 ? teamOfSlot(at) : info.preferredTeam;
      if (selected === 0 || selected === 1) {
        const free = freeIn(selected);
        if (at >= 0 && (teamOfSlot(at) === selected || free < 0)) {
          if (hasNewChoice) seats[at][1] = info.tv;
          continue;
        }
        if (free >= 0) {
          if (at >= 0) seats[at] = null;
          seats[free] = [member.playerId, hasNewChoice ? info.tv : Math.max(0, currentVersion)];
          continue;
        }
      }
      if (at >= 0) continue;
      // 优先填入当前人数比例更低的一方
      const defCount = seats.slice(0, DEFENDER_MAX).filter(Boolean).length;
      const atkCount = seats.slice(DEFENDER_MAX).filter(Boolean).length;
      const targetTeam = atkCount / ATTACKER_MAX <= defCount / DEFENDER_MAX ? 1 : 0;
      const slot = freeIn(targetTeam) >= 0 ? freeIn(targetTeam) : freeIn(1 - targetTeam);
      if (slot >= 0) seats[slot] = [member.playerId, info.tv];
    }
    return seats;
  }

  publishLobbySeats(seats, confirmed, props) {
    if (!this.isHost || !this.room || this.phase !== 'lobby') return;
    const previous = confirmed ?? Array(MAX_PLAYERS).fill(null);
    if (JSON.stringify(seats) === JSON.stringify(previous) && props?.bots === this.fillBots) return;
    const nextProps = JSON.stringify({
      game: GAME_ID,
      version: PROTOCOL_VERSION,
      phase: 'lobby',
      bots: this.fillBots,
      seats,
    });
    if (nextProps.length > 4095 || encoder.encode(nextProps).length > 4095) return;
    this.queueRoomProps(nextProps);
  }

  queueRoomProps(customRoomProperties) {
    this.roomPropsQueue = this.roomPropsQueue
      .then(() => (this.closed || !this.room ? null : this.room.updateRoomProperties({ customRoomProperties })))
      .catch(() => {});
  }

  syncLobbyState() {
    if (!this.room) return;
    const wasHost = this.isHost;
    this.isHost = this.room.ownerId === this.playerId;
    if (this.phase !== 'lobby') {
      if (this.phase === 'live' && !wasHost && this.isHost && !this.simTimer) {
        this.promoteToHost();
      }
      return;
    }

    const props = parseJson(this.room.customRoomProperties, 4095);
    if (props && typeof props.bots === 'boolean' && !this.isHost) {
      this.fillBots = props.bots;
    }
    const members = [...(this.room.players || [])].sort((a, b) => a.playerId.localeCompare(b.playerId));
    const confirmed = this.readConfirmedSeats(props);
    const seats = this.isHost ? this.buildSeats(members, confirmed) : confirmed ?? this.buildSeats(members, null);
    this.confirmedSeats = confirmed;

    const slots = seats.map(seat => seat?.[0] || null);
    const names = Array(MAX_PLAYERS).fill('');
    const backpacks = Array(MAX_PLAYERS).fill(DEFAULT_BACKPACK);
    const byId = new Map(members.map(m => [m.playerId, this.parsePlayerProps(m)]));
    for (let i = 0; i < MAX_PLAYERS; i++) {
      const id = slots[i];
      if (!id) continue;
      const info = byId.get(id);
      if (info) {
        names[i] = info.name;
        backpacks[i] = info.backpack;
        this.teamVersions.set(id, info.tv);
        this.backpackVersions.set(id, info.bv);
      }
    }
    this.slots = slots;
    this.names = names;
    this.backpacks = backpacks;
    this.mySlot = slots.indexOf(this.playerId);

    const mineSeat = confirmed && this.mySlot >= 0 ? confirmed[this.mySlot] : null;
    const teamPending = this.teamChoiceVersion > (mineSeat?.[1] ?? 0);
    const myTeam = this.mySlot < 0 ? -1 : teamOfSlot(this.mySlot);
    if (myTeam >= 0 && !teamPending) this.teamChoice = myTeam;

    this.publishLobbySeats(seats, confirmed, props);

    const hasDef = slots.slice(0, DEFENDER_MAX).some(Boolean);
    const hasAtk = slots.slice(DEFENDER_MAX).some(Boolean);
    const canStart = this.isHost && (this.fillBots ? members.length >= 1 : hasDef && hasAtk);
    this.onLobby?.({
      roomCode: this.room.roomCode || this.room.roomId,
      isHost: this.isHost,
      fillBots: this.fillBots,
      slots: [...slots],
      names: [...names],
      backpacks: [...backpacks],
      mySlot: this.mySlot,
      myTeam,
      teamPending,
      membersCount: members.length,
      canStart,
    });
  }

  setTeam(team) {
    if (this.phase !== 'lobby' || !this.room || (team !== 0 && team !== 1)) return;
    const count = this.slots.filter((id, i) => id && teamOfSlot(i) === team).length;
    const cap = team === 0 ? DEFENDER_MAX : ATTACKER_MAX;
    if (count >= cap) return;
    this.teamChoice = team;
    this.teamChoiceVersion += 1;
    const props = JSON.stringify({
      name: this.name,
      team: this.teamChoice,
      tv: this.teamChoiceVersion,
      backpack: this.backpack,
      bv: this.backpackVersion,
    });
    if (encoder.encode(props).length <= 512) {
      sendQuietly(() => this.room.player.updateCustomProperties(props));
    }
  }

  setBackpack(backpack) {
    if (!isBackpack(backpack)) return;
    this.backpack = backpack;
    this.backpackVersion += 1;
    if (this.phase === 'lobby' && this.room) {
      const props = JSON.stringify({
        name: this.name,
        team: this.teamChoice,
        tv: this.teamChoiceVersion,
        backpack: this.backpack,
        bv: this.backpackVersion,
      });
      if (encoder.encode(props).length <= 512) {
        sendQuietly(() => this.room.player.updateCustomProperties(props));
      }
    } else if (this.phase === 'live') {
      if (this.isHost && this.world) {
        setPlayerBackpack(this.world, this.mySlot, backpack);
      } else if (this.room?.ownerId) {
        this.sendClient(this.room.ownerId, { t: 'bp', run: this.runId, bp: backpack, bv: this.backpackVersion });
      }
    }
  }

  setFillBots(enabled) {
    if (!this.isHost || this.phase !== 'lobby' || !this.room) return;
    this.fillBots = Boolean(enabled);
    this.syncLobbyState();
  }

  sendClient(recvPlayerIds, payload) {
    if (!this.room) return;
    const msg = JSON.stringify(payload);
    if (msg.length > 512 || encoder.encode(msg).length > 512) return;
    const list = Array.isArray(recvPlayerIds) ? recvPlayerIds : [recvPlayerIds];
    if (!list.length) return;
    sendQuietly(() => this.room.sendToClient({ type: 2, recvPlayerIdList: list, msg }));
  }

  sendFramePayload(payload) {
    if (!this.room) return;
    const data = JSON.stringify(payload);
    if (encoder.encode(data).length > 4095) return;
    sendQuietly(() => this.room.sendFrame(data));
  }

  async startMatch() {
    if (!this.isHost || this.phase !== 'lobby' || !this.room) return;
    const hasDef = this.slots.slice(0, DEFENDER_MAX).some(Boolean);
    const hasAtk = this.slots.slice(DEFENDER_MAX).some(Boolean);
    if (!this.fillBots && !(hasDef && hasAtk)) {
      this.onError?.('关闭 AI 补位时，防守方与进攻方均需至少 1 名玩家。');
      return;
    }

    this.phase = 'starting';
    this.runId += 1;
    this.seed = (Date.now() ^ (this.runId * 2654435761)) >>> 0 || 1;
    this.finalApplied = false;
    this.readyPlayers.clear();
    this.readyPlayers.add(this.playerId);

    const startProps = JSON.stringify({
      game: GAME_ID,
      version: PROTOCOL_VERSION,
      phase: 'starting',
      run: this.runId,
      seed: this.seed,
      bots: this.fillBots,
      slots: this.slots,
      names: this.names,
      backpacks: this.backpacks,
      hash: rosterHash(this.slots),
    });
    if (encoder.encode(startProps).length > 4095) {
      this.phase = 'lobby';
      this.onError?.('房间成员属性超限，无法开局。');
      return;
    }

    try {
      await this.roomPropsQueue;
      if (this.closed) return;
      await this.room.updateRoomProperties({ isLock: true, customRoomProperties: startProps });
      await this.room.startFrameSync();
    } catch {
      this.phase = 'lobby';
      this.onError?.('启动对局失败，请重试。');
    }
  }

  handleRoomProps() {
    if (!this.room) return;
    const props = parseJson(this.room.customRoomProperties, 4095);
    if (!props || props.game !== GAME_ID || props.version !== PROTOCOL_VERSION) return;

    if (props.phase === 'lobby' && this.phase === 'lobby') {
      this.syncLobbyState();
      return;
    }

    if ((props.phase === 'starting' || props.phase === 'live') && Array.isArray(props.slots) && props.slots.length === MAX_PLAYERS) {
      this.slots = [...props.slots];
      this.names = Array.isArray(props.names) ? [...props.names] : this.names;
      this.backpacks = Array.isArray(props.backpacks) ? [...props.backpacks] : this.backpacks;
      this.fillBots = Boolean(props.bots);
      this.mySlot = this.slots.indexOf(this.playerId);
      this.pendingRunId = Number.isSafeInteger(props.run) ? props.run : this.runId;
      this.pendingRosterHash = typeof props.hash === 'string' ? props.hash : rosterHash(this.slots);
      if (Number.isSafeInteger(props.seed)) this.seed = props.seed;
      if (this.phase === 'lobby') {
        this.phase = 'starting';
        this.runId = this.pendingRunId;
        this.finalApplied = false;
      }
    }

    // 房主移交后立即接管权威模拟
    const wasHost = this.isHost;
    this.isHost = this.room.ownerId === this.playerId;
    if (this.phase === 'live' && !wasHost && this.isHost && !this.simTimer) {
      this.promoteToHost();
    }
  }

  handleFrameSyncStarted() {
    if (this.phase === 'ended' || this.closed) return;
    if (this.isHost) {
      const others = (this.room.players || []).map(p => p.playerId).filter(id => id !== this.playerId);
      if (others.length === 0) {
        this.beginLiveHost();
        return;
      }
      this.sendClient(others, { t: 'prep', run: this.runId, hash: rosterHash(this.slots) });
      clearTimeout(this.handshakeTimer);
      this.handshakeTimer = setTimeout(() => {
        if (this.phase === 'starting' && this.isHost) this.beginLiveHost();
      }, 3500);
    } else if (this.room?.ownerId) {
      this.sendClient(this.room.ownerId, { t: 'ack', run: this.runId, hash: this.pendingRosterHash });
    }
  }

  handleFrameSyncStopped() {
    this.stopLoops();
    if (this.isHost && this.room && !this.closed) {
      sendQuietly(() => this.room.updateRoomProperties({ isLock: false }));
    }
  }

  beginLiveHost() {
    if (this.phase === 'live' || !this.isHost) return;
    clearTimeout(this.handshakeTimer);
    this.phase = 'live';
    const isBotMask = this.slots.map(id => !id && this.fillBots);
    const emptyMask = this.slots.map(id => !id && !this.fillBots);
    this.world = createMatch({
      names: this.names.map(n => n || null),
      isBotMask,
      emptyMask,
      weapons: this.backpacks,
      seed: this.seed,
      winRounds: this.winRounds,
      terrain: this.terrain,
      course: this.course,
      boundary: this.boundary,
    });
    const others = (this.room.players || []).map(p => p.playerId).filter(id => id !== this.playerId);
    if (others.length) this.sendClient(others, { t: 'go', run: this.runId });
    this.startHostLoop();
  }

  promoteToHost() {
    if (!this.lastSnap || !validSnapshot(this.lastSnap)) return;
    const isBotMask = this.slots.map(id => !id && this.fillBots);
    const emptyMask = this.slots.map(id => !id && !this.fillBots);
    this.world = createMatch({
      names: this.names.map(n => n || null),
      isBotMask,
      emptyMask,
      weapons: this.backpacks,
      seed: this.seed || 2026,
      winRounds: this.winRounds,
      terrain: this.terrain,
      course: this.course,
      boundary: this.boundary,
    });
    restoreMatch(this.world, this.lastSnap);
    this.startHostLoop();
  }

  startHostLoop() {
    this.stopLoops();
    const initial = snapshotMatch(this.world, this.runId);
    this.lastSnap = initial;
    this.lastSnapAt = Date.now();
    this.onSnapshot?.(initial);
    this.sendFramePayload({ t: 's', d: initial });

    this.simTimer = setInterval(() => {
      if (this.closed || this.phase !== 'live' || !this.world) return;
      const inputs = Array(MAX_PLAYERS);
      for (let i = 0; i < MAX_PLAYERS; i++) {
        const p = this.world.players[i];
        if (i === this.mySlot) {
          inputs[i] = this.localInput;
        } else if (p.isBot) {
          inputs[i] = this.bots.computeInput(this.world, i);
        } else {
          const pid = this.slots[i];
          inputs[i] = (pid && this.remoteInputs.get(pid)) || idleInput(p.yaw, p.weapon, p.pitch);
        }
      }
      const events = stepMatch(this.world, inputs, this.terrainRaycast);
      const snap = snapshotMatch(this.world, this.runId);
      this.lastSnap = snap;
      this.lastSnapAt = Date.now();
      this.onSnapshot?.(snap);
      if (events.length) this.onEvents?.(events);

      if (this.world.tick % 2 === 0 || this.world.phase === PHASE_MATCH_END) {
        this.sendFramePayload({ t: 's', d: snap });
      }
      if (this.world.phase === PHASE_MATCH_END && !this.finalApplied) {
        this.finalApplied = true;
        this.phase = 'ended';
        const summary = finalSummary(this.world, this.runId);
        const others = (this.room?.players || []).map(p => p.playerId).filter(id => id !== this.playerId);
        if (others.length) this.sendClient(others, { t: 'end', d: summary });
        this.stopLoops();
        sendQuietly(() => this.room?.stopFrameSync());
        this.onFinal?.(summary);
      }
    }, STEP_MS);
  }

  startClientInputLoop() {
    this.stopLoops();
    this.inputTimer = setInterval(() => {
      if (this.closed || this.phase !== 'live' || this.isHost) return;
      this.inputSeq += 1;
      const payload = { t: 'i', run: this.runId, d: [...this.localInput.slice(0, 6), this.inputSeq] };
      this.sendFramePayload(payload);
    }, STEP_MS);
  }

  handleClientMessage(msg) {
    const sender = msg?.sendPlayerId;
    const data = parseJson(msg?.msg, 512);
    if (!sender || !data) return;

    if (data.t === 'prep' && !this.isHost && data.run === this.runId) {
      if (this.room?.ownerId) {
        this.sendClient(this.room.ownerId, { t: 'ack', run: this.runId, hash: data.hash });
      }
    } else if (data.t === 'ack' && this.isHost && this.phase === 'starting' && data.run === this.runId) {
      this.readyPlayers.add(sender);
      const needed = (this.room.players || []).map(p => p.playerId);
      if (needed.every(id => this.readyPlayers.has(id))) {
        this.beginLiveHost();
      }
    } else if (data.t === 'go' && !this.isHost && data.run === this.runId) {
      this.phase = 'live';
      this.startClientInputLoop();
    } else if (data.t === 'bp' && this.isHost && this.phase === 'live' && data.run === this.runId && this.world) {
      const slot = this.slots.indexOf(sender);
      const prevV = this.backpackVersions.get(sender) || 0;
      if (slot >= 0 && Number.isSafeInteger(data.bv) && data.bv > prevV && isBackpack(data.bp)) {
        this.backpackVersions.set(sender, data.bv);
        setPlayerBackpack(this.world, slot, data.bp);
      }
    } else if (data.t === 'end' && !this.finalApplied && validFinalSummary(data.d) && data.d[0] === this.runId) {
      this.finalApplied = true;
      this.phase = 'ended';
      this.stopLoops();
      this.onFinal?.(data.d);
    }
  }

  handleFrameMessage(entry) {
    const sender = entry?.playerId;
    const data = parseJson(entry?.data, 4095);
    if (!sender || !data) return;

    if (data.t === 'i' && this.isHost && this.phase === 'live' && data.run === this.runId) {
      if (!validInput(data.d)) return;
      const seq = data.d[6] ?? 0;
      if (seq <= (this.lastInputSeq.get(sender) || 0)) return;
      this.lastInputSeq.set(sender, seq);
      this.remoteInputs.set(sender, data.d);
    } else if (data.t === 's' && !this.isHost && validSnapshot(data.d)) {
      const snap = data.d;
      if (snap[0] !== this.runId) return;
      if (this.lastSnap && snap[1] <= this.lastSnap[1]) return;
      if (this.phase === 'starting') {
        this.phase = 'live';
        this.startClientInputLoop();
      }
      this.lastSnap = snap;
      this.lastSnapAt = Date.now();
      this.onSnapshot?.(snap);
    }
  }

  handleLeave(info) {
    const leftId = info?.playerId;
    if (!leftId) return;
    if (leftId === this.playerId) {
      if (!this.closed) {
        this.close().catch(() => {});
        this.onClosed?.('已离开联机房间');
      }
      return;
    }

    if (this.phase === 'lobby') {
      this.syncLobbyState();
      return;
    }

    // 对局中掉线处理：启用 AI 时由 AI 接管，否则标记空位
    const slot = this.slots.indexOf(leftId);
    if (slot >= 0) {
      this.slots[slot] = null;
      this.remoteInputs.delete(leftId);
      if (this.world?.players[slot]) {
        const p = this.world.players[slot];
        if (this.fillBots) {
          p.isBot = true;
        } else {
          p.vacant = true;
          p.alive = false;
          p.hp = 0;
        }
      }
    }

    const wasHost = this.isHost;
    this.isHost = this.room?.ownerId === this.playerId;
    if (this.phase === 'live' && !wasHost && this.isHost && !this.simTimer) {
      this.promoteToHost();
    }
  }

  setLocalInput(input) {
    if (validInput(input)) this.localInput = input;
  }

  setTerrainRaycast(fn) {
    this.terrainRaycast = fn;
  }

  stopLoops() {
    clearInterval(this.simTimer);
    clearInterval(this.inputTimer);
    clearTimeout(this.handshakeTimer);
    this.simTimer = null;
    this.inputTimer = null;
    this.handshakeTimer = null;
  }

  async close() {
    if (this.closed) return;
    this.closed = true;
    this.generation += 1;
    this.stopLoops();
    const room = this.room;
    const session = this.session;
    const playerId = this.playerId;
    this.room = null;
    this.session = null;
    if (room && this.isHost && this.phase === 'live') {
      const successor = (room.players || []).find(p => p.playerId !== playerId)?.playerId;
      if (successor) await transferRoom(room, successor);
    }
    try { await session?.leaveRoom(); } catch {}
    await session?.disconnect();
  }
}
