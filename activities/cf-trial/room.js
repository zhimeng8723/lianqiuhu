// 5V5 爆破战由房主模拟。房主退出时移交房主权限继续对局（不解散房间），启用 AI 时由 AI 接管掉线队员。

import { GobeSession } from '../../multiplayer/gobe-client.js';
import { openService } from '../../multiplayer/service.js';
import { BotDirector } from './bots.js';
import { BACKPACKS, DEFAULT_BACKPACK, isBackpack } from './weapons.js';
import {
  MAX_PLAYERS,
  PHASE_MATCH_END,
  STEP_MS,
  TEAM_SIZE,
  createMatch,
  finalSummary,
  idleInput,
  restoreMatch,
  snapshotMatch,
  stepMatch,
  validFinalSummary,
  validInput,
  validSnapshot,
} from './rules.js';

const GAME_ID = 'cf-demolition';
const PROTOCOL_VERSION = 6;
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
    : '5V5 爆破战';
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

export class DemolitionLobby {
  constructor({ name = '战士', onError } = {}, service = openService) {
    this.name = String(name || '战士').slice(0, 24);
    this.onError = onError;
    this.service = service;
    this.session = null;
    this.closed = false;
    this.connectPromise = null;
  }

  async ensureConnected() {
    if (this.closed) throw new Error('大厅连接已关闭。');
    if (this.session?.connected && !this.session.closed) return this.session;
    if (this.connectPromise) return this.connectPromise;
    this.connectPromise = (async () => {
      const { sdk, config } = await this.service();
      if (this.closed) throw new Error('大厅连接已关闭。');
      const session = new GobeSession(sdk, {
        onError: err => {
          if (this.session === session) this.session = null;
          if (!this.closed) this.onError?.(err);
        },
      });
      this.session = session;
      try {
        await session.connect({ ...config, playerName: this.name });
        if (this.closed) {
          await session.disconnect().catch(() => {});
          throw new Error('大厅连接已关闭。');
        }
        return session;
      } catch (err) {
        if (this.session === session) this.session = null;
        await session.disconnect().catch(() => {});
        throw err;
      } finally {
        this.connectPromise = null;
      }
    })();
    return this.connectPromise;
  }

  async listRooms() {
    const session = await this.ensureConnected();
    if (this.closed) return [];
    const rooms = new Map();
    const cursors = new Set();
    let offset = 0;
    while (!this.closed && !session.closed && cursors.size < 20 && !cursors.has(String(offset))) {
      cursors.add(String(offset));
      const page = await session.client.getAvailableRooms({ roomType: ROOM_TYPE, offset, limit: 20, sync: true });
      for (const room of page?.rooms || []) {
        const entry = parseAvailableRoom(room);
        if (entry) rooms.set(entry.roomId || entry.roomCode, entry);
      }
      if (!page?.hasNext) break;
      offset = page.offset;
    }
    return [...rooms.values()].sort((a, b) =>
      Number(a.isFull) - Number(b.isFull) || b.playerCount - a.playerCount);
  }

  close() {
    if (this.closed) return this.closing;
    this.closed = true;
    const pending = this.connectPromise?.catch(() => {});
    this.closing = (async () => {
      await pending;
      const session = this.session;
      this.session = null;
      if (session) await session.disconnect().catch(() => {});
    })();
    return this.closing;
  }
}

export class DemolitionRoom {
  constructor(
    { name, preferredTeam = 0, weapon = DEFAULT_BACKPACK, fillBots = true, terrain = null, boundary = null, center, layoutAnchors, terrainRaycast = null, input, onLobby, onStatus, onMatchStart, onSnapshot, onEnd, onFail },
    service = openService,
  ) {
    Object.assign(this, {
      name: String(name || '战士').slice(0, 24),
      preferredTeam: preferredTeam === 1 ? 1 : 0,
      weapon: isBackpack(weapon) ? weapon : DEFAULT_BACKPACK,
      fillBots,
      terrain,
      boundary, center, layoutAnchors,
      terrainRaycast,
      input,
      onLobby,
      onStatus,
      onMatchStart,
      onSnapshot,
      onEnd,
      onFail,
      service,
    });
    this.phase = 'joining';
    this.seq = 0;
    this.lastTick = -1;
    this.lastSnapshot = null;
    this.weapons = null;
    this.confirmed = new Set();
    this.departed = new Set();
    this.remoteInputs = new Map();
    this.propVersion = 1;
    this.bots = new BotDirector();
    this.closed = false;
  }

  playerProps() {
    return JSON.stringify({
      name: this.name,
      team: this.preferredTeam,
      weapon: this.weapon,
      v: this.propVersion,
    });
  }

  async join(roomCode = '') {
    const { sdk, config } = await this.service();
    if (this.closed) return;
    const session = (this.session = new GobeSession(sdk, {
      onState: () => this.changed(),
      onProperties: () => this.changed(),
      onError: () => this.error('联机连接已中断，请返回重试。'),
      onMessage: info => {
        if (!info.roomId || info.roomId === (this.room?.id || this.room?.roomId)) {
          this.receive(info.sendPlayerId, info.msg, false);
        }
      },
    }));

    await session.connect({ ...config, playerName: this.name });
    if (this.closed) return;

    const player = { customPlayerStatus: 1, customPlayerProperties: this.playerProps() };
    await session.enterRoom(() => roomCode
      ? session.client.joinRoom(roomCode, player)
      : session.client.createRoom({
        roomName: '5V5 爆破战',
        roomType: ROOM_TYPE,
        maxPlayers: MAX_PLAYERS,
        customRoomProperties: JSON.stringify({
          game: GAME_ID, version: PROTOCOL_VERSION, bots: this.fillBots,
          seats: Array(MAX_PLAYERS).fill(null),
        }),
      }, player));
    if (this.closed) return;

    const room = (this.room = session.room);
    this.self = session.client.playerId;
    const props = parseJson(room.customRoomProperties, 4095);
    if (room.roomType !== ROOM_TYPE || room.isLock || props?.game !== GAME_ID || props?.version !== PROTOCOL_VERSION) {
      throw new Error('该爆破房间已开赛或版本不兼容，请核对房间号。');
    }

    session.listen(room, 'onStartFrameSync', () => {
      this.syncing = true;
      this.tick();
    });
    session.listen(room, 'onStopFrameSync', () => {
      this.syncing = false;
      if (this.closed || !this.run || this.phase === 'ended' || this.localOnly) return;
      const others = this.activeMembers().some(p => p.playerId !== this.self);
      if (!others) {
        this.localOnly = true;
        this.deadline = Infinity;
        return;
      }
      if (this.room?.ownerId === this.self) {
        Promise.resolve()
          .then(() => this.room.startFrameSync())
          .catch(() => this.error('房间帧同步已停止，本局结束。'));
      }
    });
    session.listen(room, 'onUpdateCustomStatus', () => this.changed());
    session.listen(room, 'onRecvFrame', frames => {
      if (!this.syncing) return;
      for (const frame of (Array.isArray(frames) ? frames : [frames]).slice(-120)) {
        for (const entry of (frame?.frameInfo || []).slice(0, MAX_PLAYERS)) {
          if (Array.isArray(entry?.data)) {
            for (const raw of entry.data.slice(0, 48)) {
              this.receive(entry.playerId, raw, true);
            }
          }
        }
      }
    });

    this.phase = 'lobby';
    this.deadline = Infinity;
    this.timer = setInterval(() => this.tick(), STEP_MS);
    this.changed();
  }

  selectTeam(team) {
    if (this.phase !== 'lobby' || (team !== 0 && team !== 1)) return;
    this.preferredTeam = team;
    this.propVersion++;
    this.retryAt = performance.now() + 800;
    sendQuietly(() => this.room.player.updateCustomProperties(this.playerProps()));
    this.changed();
  }

  setFillBots(enabled) {
    if (this.phase !== 'lobby' || this.room.ownerId !== this.self) return;
    this.requestedBots = Boolean(enabled);
    this.changed();
  }

  activeMembers() {
    if (!this.room?.players) return [];
    return this.room.players.filter(
      p =>
        !this.session.disconnectedPlayers.has(p.playerId) &&
        (this.session.connectedPlayers.has(p.playerId) || (p.status !== 0 && p.status !== 3)),
    );
  }

  assignSeats(members, previous) {
    const present = new Set(members.map(p => p.playerId));
    const seats = previous.map(entry => present.has(entry?.[0]) ? entry : null);
    const freeIn = team => seats.findIndex((seat, i) => !seat && Math.floor(i / TEAM_SIZE) === team);
    // 先处理已入座玩家的换边，随后分配新成员。满员时保留原席位。
    const ordered = [...members].sort((a, b) =>
      Number(previous.some(seat => seat?.[0] === b.playerId)) - Number(previous.some(seat => seat?.[0] === a.playerId)) ||
      a.playerId.localeCompare(b.playerId));
    for (const { playerId, customPlayerProperties } of ordered) {
      const props = parseJson(customPlayerProperties, 512);
      const version = Number.isSafeInteger(props?.v) && props.v > 0 ? props.v : 0;
      const selected = props?.team === 1 ? 1 : 0;
      const at = seats.findIndex(entry => entry?.[0] === playerId);
      if (at >= 0 && version <= seats[at][1]) continue;
      const free = freeIn(selected);
      if (at >= 0 && (Math.floor(at / TEAM_SIZE) === selected || free < 0)) {
        seats[at] = [playerId, version];
        continue;
      }
      const target = free >= 0 ? free : freeIn(1 - selected);
      if (target < 0) continue;
      if (at >= 0) seats[at] = null;
      seats[target] = [playerId, version];
    }
    return seats;
  }

  lobbySelection(props, members) {
    const confirmed = validSeats(props?.seats) ? props.seats : null;
    const previous = confirmed ?? Array(MAX_PLAYERS).fill(null);
    const seats = this.assignSeats(members, previous);
    const fillBots = typeof props?.bots === 'boolean' ? props.bots : this.fillBots;
    const requestedBots = this.requestedBots ?? fillBots;
    const settled = !confirmed || JSON.stringify(confirmed) === JSON.stringify(seats);
    return { seats, fillBots, requestedBots, settled };
  }

  syncLobby(props, members) {
    const { seats, fillBots, requestedBots, settled } = this.lobbySelection(props, members);
    const isOwner = this.room.ownerId === this.self;
    if (!isOwner || requestedBots === fillBots) this.requestedBots = undefined;
    if (this.lobbyWrite?.data === this.room.customRoomProperties) this.lobbyWrite = null;
    if (isOwner && (!settled || requestedBots !== fillBots) &&
        (!this.lobbyWrite || performance.now() >= this.lobbyWrite.retryAt)) {
      const data = JSON.stringify({ game: GAME_ID, version: PROTOCOL_VERSION, bots: requestedBots, seats });
      this.lobbyWrite = { data, retryAt: performance.now() + 1500 };
      sendQuietly(() => this.room.updateRoomProperties({ customRoomProperties: data }));
    }

    const published = validSeats(props?.seats) ? props.seats : seats;
    const slots = published.map(seat => seat?.[0] ?? null);
    const names = slots.map(id => {
      const member = members.find(p => p.playerId === id);
      const name = parseJson(member?.customPlayerProperties, 512)?.name;
      return typeof name === 'string' ? name.slice(0, 20) : '玩家';
    });
    const mine = slots.indexOf(this.self);
    const myTeam = mine < 0 ? -1 : Math.floor(mine / TEAM_SIZE);
    const teamPending = mine < 0 || published[mine][1] < this.propVersion;
    const allReady = settled && !this.lobbyWrite && !teamPending &&
      members.every(p => p.customPlayerStatus === 1) && this.canStart(slots, fillBots);
    this.onLobby?.({
      membersCount: members.length, isOwner, allReady, slots, names, selfId: this.self,
      roomCode: this.room.roomCode, fillBots, botsPending: isOwner && this.requestedBots !== undefined,
      myTeam, teamPending, teamRejected: !teamPending && this.propVersion > 1 && myTeam !== this.preferredTeam,
    });
  }

  canStart(slots, fillBots) {
    return slots.some(Boolean) && (fillBots ||
      (slots.slice(0, TEAM_SIZE).some(Boolean) && slots.slice(TEAM_SIZE).some(Boolean)));
  }

  changed() {
    if (this.closed || !this.room || this.phase === 'ended') return;
    if (!this.session.roomConnected || this.session.room !== this.room) {
      return this.error('已离开爆破房间。');
    }

    const room = this.room;
    const props = parseJson(room.customRoomProperties, 4095);
    const members = this.activeMembers();

    // 检查是否收到锁房开局确认
    if (!this.run && room.isLock === 1 && props?.run) {
      if (
        props.game !== GAME_ID ||
        props.version !== PROTOCOL_VERSION ||
        typeof props.run !== 'string' ||
        props.run.length > 64 ||
        !Array.isArray(props.slots) ||
        props.slots.length !== MAX_PLAYERS ||
        props.owner !== room.ownerId ||
        props.roster !== rosterHash(props.slots) ||
        !props.slots.includes(this.self)
      ) {
        return this.error('开局名单校验失败，请重新加入房间。');
      }

      this.run = props.run;
      this.owner = props.owner;
      this.slots = props.slots;
      this.mine = this.slots.indexOf(this.self);
      this.humanIds = this.slots.filter(Boolean);
      if (typeof props.bots === 'boolean') this.fillBots = props.bots;
      const isBotMask = this.slots.map(id => !id && this.fillBots);
      const emptyMask = this.slots.map(id => !id && !this.fillBots);

      const names = this.slots.map(id => {
        if (!id) return null;
        const m = members.find(p => p.playerId === id);
        const mp = parseJson(m?.customPlayerProperties, 512);
        return typeof mp?.name === 'string' ? mp.name.slice(0, 20) : '战士';
      });
      const weapons = this.slots.map((id, idx) => {
        if (!id) return idx % BACKPACKS.length;
        const m = members.find(p => p.playerId === id);
        const mp = parseJson(m?.customPlayerProperties, 512);
        return isBackpack(mp?.weapon) ? mp.weapon : DEFAULT_BACKPACK;
      });
      this.weapons = weapons;

      this.names = names.map((name, i) => name || `陪练 ${i + 1}`);
      if (this.self === this.owner) {
        let seed = 0;
        for (const c of this.run) seed = (Math.imul(seed, 31) + c.charCodeAt(0)) >>> 0;
        this.world = createMatch({
          names: this.names, isBotMask, emptyMask, weapons, seed, terrain: this.terrain,
          center: this.center, boundary: this.boundary, layoutAnchors: this.layoutAnchors,
        });
      }
      this.phase = 'preparing';
      this.deadline = performance.now() + 15000;
      this.onStatus?.('房间已锁定，正在同步 5V5 战局…');

      if (this.humanIds.length === 1) {
        // 单人开房：本地模拟 + 9 个 AI 补位，无需帧同步通道
        this.localOnly = true;
        this.phase = 'playing';
        this.deadline = Infinity;
        this.onMatchStart?.({ mine: this.mine, names: this.names, slots: this.slots, yaw: this.world?.players[this.mine].yaw });
      } else if (this.self === this.owner) {
        Promise.resolve()
          .then(() => room.startFrameSync())
          .catch(() => this.error('无法启动帧同步。'));
      }
      return;
    }

    if (this.run) {
      // 房主离线或移交 -> 由在线成员接管房主继续对局
      if (room.ownerId !== this.owner || !members.some(p => p.playerId === this.owner)) {
        if (!this.handleOwnerDeparture(members)) return;
      }
      // 非房主掉线时按房间设置处理其席位。
      this.slots.forEach((id, slotIdx) => {
        if (id && id !== this.owner && !members.some(p => p.playerId === id)) {
          if (!this.departed.has(slotIdx)) {
            this.departed.add(slotIdx);
            const player = this.world?.players[slotIdx];
            if (!player) return;
            if (this.fillBots) player.isBot = true;
            else Object.assign(player, { alive: false, vacant: true, hp: 0, ac: 0 });
          }
        }
      });
      return;
    }

    if (this.phase === 'lobby') {
      this.syncLobby(props, members);
    }
  }

  handleOwnerDeparture(members) {
    const prevOwner = this.owner;
    const prevSlot = this.slots.indexOf(prevOwner);
    const activeIds = new Set(members.map(p => p.playerId));
    const eligible = id => Boolean(
      id && activeIds.has(id) && this.slots.includes(id) && !this.departed.has(this.slots.indexOf(id)),
    );
    const sdkOwner = this.room?.ownerId;
    const successor = eligible(sdkOwner)
      ? sdkOwner
      : this.slots.find((id, i) => id && id !== prevOwner && activeIds.has(id) && !this.departed.has(i));
    if (!successor) {
      this.error('房主已离开，本局结束。');
      return false;
    }
    if (prevSlot >= 0 && !activeIds.has(prevOwner)) {
      this.departed.add(prevSlot);
    }
    this.owner = successor;
    this.deadline = this.phase === 'playing' && this.self === successor ? Infinity : performance.now() + 12000;
    if (this.self === successor) {
      this.assumeAuthority();
    }
    return true;
  }

  assumeAuthority() {
    if (!this.world) {
      const isBotMask = this.slots.map(id => !id && this.fillBots);
      const emptyMask = this.slots.map(id => !id && !this.fillBots);
      let seed = 0;
      for (const c of this.run) seed = (Math.imul(seed, 31) + c.charCodeAt(0)) >>> 0;
      this.world = createMatch({
        names: this.names,
        isBotMask,
        emptyMask,
        weapons: this.weapons,
        seed,
        terrain: this.terrain,
        center: this.center,
        boundary: this.boundary,
        layoutAnchors: this.layoutAnchors,
      });
      if (this.lastSnapshot) {
        restoreMatch(this.world, this.lastSnapshot);
      }
    }
    for (const slotIdx of this.departed) {
      const player = this.world.players[slotIdx];
      if (!player) continue;
      if (this.fillBots) player.isBot = true;
      else Object.assign(player, { alive: false, vacant: true, hp: 0, ac: 0 });
    }
    const remainingGuests = this.humanIds.filter(
      id => id !== this.self && !this.departed.has(this.slots.indexOf(id)),
    );
    if (this.phase === 'preparing') {
      if (!remainingGuests.length) {
        this.localOnly = true;
        this.phase = 'playing';
        this.deadline = Infinity;
        this.onMatchStart?.({
          mine: this.mine,
          names: this.names,
          slots: this.slots,
          yaw: this.world.players[this.mine].yaw,
        });
      }
    } else if (this.phase === 'playing') {
      if (!remainingGuests.length && !this.syncing) this.localOnly = true;
      this.deadline = Infinity;
    }
  }

  startMatch() {
    if (this.phase !== 'lobby' || !this.room || this.room.ownerId !== this.self) return;
    const members = this.activeMembers();
    if (!members.length || members.some(p => p.customPlayerStatus !== 1)) return;
    const lobby = this.lobbySelection(parseJson(this.room.customRoomProperties, 4095), members);
    const slots = lobby.seats.map(seat => seat?.[0] ?? null);
    if (!lobby.settled || this.lobbyWrite || !this.canStart(slots, lobby.fillBots)) return;
    const run = Array.from(crypto.getRandomValues(new Uint32Array(2)), n => n.toString(36)).join('-');
    const props = {
      game: GAME_ID,
      version: PROTOCOL_VERSION,
      run,
      owner: this.self,
      roster: rosterHash(slots),
      slots,
      bots: lobby.fillBots,
    };
    this.phase = 'locking';
    this.deadline = performance.now() + 12000;
    this.onStatus?.('正在锁定 5V5 房间…');
    Promise.resolve()
      .then(() => this.room.updateRoomProperties({ isLock: 1, customRoomProperties: JSON.stringify(props) }))
      .catch(() => this.error('锁定房间失败，请重试。'));
  }

  send(tag, value, frame = false) {
    if (!this.room || !this.run) return;
    const msg = JSON.stringify([this.run, tag, value]);
    const limit = frame ? 4095 : 512;
    if (msg.length > limit || encoder.encode(msg).length > limit) return;
    sendQuietly(() => (frame ? this.room.sendFrame(msg) : this.room.sendToClient({ type: 1, msg })));
  }

  receive(sender, raw, frame) {
    if ((this.closed && !this.confirmFinal) || !this.run) return;
    const packet = parseJson(raw, frame ? 4095 : 512);
    if (!Array.isArray(packet) || packet.length !== 3 || packet[0] !== this.run) return;
    const [, tag, value] = packet;
    const now = performance.now();

    if (this.self === this.owner) {
      const slot = this.slots.indexOf(sender);
      if (slot < 0 || sender === this.self) return;
      if (tag === 'ready' && !frame && this.phase === 'preparing') {
        this.confirmed.add(sender);
      } else if (
        tag === 'input' &&
        frame &&
        this.phase === 'playing' &&
        Array.isArray(value) &&
        value.length === 2 &&
        Number.isSafeInteger(value[0]) &&
        validInput(value[1])
      ) {
        const prev = this.remoteInputs.get(slot);
        if (!prev || value[0] > prev.seq) {
          this.remoteInputs.set(slot, { seq: value[0], at: now, value: value[1] });
        }
      } else if (tag === 'ack' && !frame && this.finalPacket && value === this.finalPacket[0]) {
        this.confirmed.add('ack:' + sender);
        const allAcked = this.humanIds
          .filter(id => id !== this.self && !this.departed.has(this.slots.indexOf(id)))
          .every(id => this.confirmed.has('ack:' + id));
        if (allAcked) this.confirmFinal?.();
      }
      return;
    }

    // 加入端只接收来自房主的状态包与终局包
    if (sender !== this.owner) return;
    if (frame && tag === 'state' && validSnapshot(value)) {
      const tick = value[0][0];
      if (!this.syncing || tick <= this.lastTick || !['preparing', 'playing'].includes(this.phase)) return;
      if (this.phase === 'preparing') {
        this.phase = 'playing';
        this.onMatchStart?.({ mine: this.mine, names: this.names, slots: this.slots, yaw: this.world?.players[this.mine].yaw });
      }
      this.lastTick = tick;
      this.lastSnapshot = value;
      this.deadline = now + 12000;
      this.onSnapshot?.(value);
      if (value[0][1] === PHASE_MATCH_END) {
        this.phase = 'ended';
        this.send('ack', tick);
        this.onEnd?.({
          ctScore: value[0][3],
          tScore: value[0][4],
          winner: value[0][12],
        });
      }
    } else if (!frame && tag === 'end' && validFinalSummary(value)) {
      if (this.phase === 'ended') {
        this.send('ack', value[0]);
        return;
      }
      this.phase = 'ended';
      this.send('ack', value[0]);
      this.onEnd?.({ ctScore: value[1], tScore: value[2], winner: value[3] });
    }
  }

  tick() {
    if (this.closed) return;
    const now = performance.now();

    if (this.phase === 'ended') {
      if (this.finalPacket && now < this.repeatUntil && now >= this.nextEndAt) {
        this.send('end', this.finalPacket, false);
        this.nextEndAt = now + 250;
      }
      return;
    }

    if (now > this.deadline) {
      return this.error('联机同步超时，请重新加入房间。');
    }

    if (this.phase === 'lobby' && !(now < this.retryAt)) {
      this.retryAt = now + 800;
      if (this.room.players.find(p => p.playerId === this.self)?.customPlayerStatus !== 1) {
        sendQuietly(() => this.room.player.updateCustomStatus(1));
      }
      const ownProps = parseJson(this.room.players.find(p => p.playerId === this.self)?.customPlayerProperties, 512);
      if ((ownProps?.v ?? 0) < this.propVersion && this.room.player) {
        sendQuietly(() => this.room.player.updateCustomProperties(this.playerProps()));
      }
      this.changed();
      return;
    }

    if (this.localOnly && this.phase === 'playing') {
      this.stepAuthoritative(now, false);
      return;
    }

    if (!this.syncing) return;

    if (this.phase === 'preparing') {
      if (this.self === this.owner) {
        const guests = this.humanIds.filter(id => id !== this.self && !this.departed.has(this.slots.indexOf(id)));
        if (guests.every(id => this.confirmed.has(id))) {
          this.phase = 'playing';
          this.deadline = Infinity;
          this.onMatchStart?.({ mine: this.mine, names: this.names, slots: this.slots, yaw: this.world?.players[this.mine].yaw });
        }
      } else if (!(now < this.readyAt)) {
        this.send('ready', 1, false);
        this.readyAt = now + 250;
      }
      return;
    }

    if (this.phase !== 'playing') return;

    if (this.self !== this.owner) {
      const inp = this.input();
      if (!this.lastInput || inp.some((v, i) => this.lastInput[i] !== v) || now >= this.nextInputAt) {
        this.send('input', [++this.seq, inp], true);
        this.lastInput = inp;
        this.nextInputAt = now + 150;
      }
      return;
    }

    this.stepAuthoritative(now, true);
  }

  stepAuthoritative(now, broadcast) {
    const inputs = Array(MAX_PLAYERS);
    for (let i = 0; i < MAX_PLAYERS; i++) {
      const p = this.world.players[i];
      if (i === this.mine) {
        inputs[i] = this.input();
      } else if (p.isBot) {
        inputs[i] = this.bots.computeInput(this.world, i, this.terrainRaycast);
      } else {
        const rec = this.remoteInputs.get(i);
        inputs[i] = rec && now - rec.at < 600 ? rec.value : idleInput(p.yaw, p.weapon, p.pitch);
      }
    }

    stepMatch(this.world, inputs, this.terrainRaycast);
    const snap = snapshotMatch(this.world);
    if (broadcast) this.send('state', snap, true);
    this.onSnapshot?.(snap);

    if (this.world.phase === PHASE_MATCH_END) {
      this.phase = 'ended';
      if (broadcast) {
        this.finalPacket = finalSummary(this.world);
        this.repeatUntil = now + 1800;
        this.nextEndAt = now + 250;
        this.send('end', this.finalPacket, false);
      }
      this.onEnd?.({
        ctScore: this.world.ctScore,
        tScore: this.world.tScore,
        winner: this.world.matchWinner,
      });
    }
  }

  error(reason) {
    if (this.closed || this.phase === 'ended') return;
    this.phase = 'ended';
    this.onFail?.(reason);
  }

  close() {
    if (this.closed) return this.closing;
    this.closed = true;
    clearInterval(this.timer);
    const session = this.session;
    const room = this.room;
    this.closing = (async () => {
      if (!session) return;
      try {
        if (session.roomConnected && room) {
          if (this.finalPacket && performance.now() < this.repeatUntil) {
            await new Promise(resolve => {
              const done = () => {
                clearInterval(retry);
                clearTimeout(timeout);
                this.confirmFinal = null;
                resolve();
              };
              const retry = setInterval(() => this.send('end', this.finalPacket, false), 250);
              const timeout = setTimeout(done, Math.max(50, this.repeatUntil - performance.now()));
              this.confirmFinal = done;
              this.send('end', this.finalPacket, false);
            });
          }
          const members = this.activeMembers();
          const successor = this.run && this.phase !== 'ended' && members.find(
            p => p.playerId !== this.self && this.slots?.includes(p.playerId) &&
              !this.departed.has(this.slots.indexOf(p.playerId)),
          );
          if (successor) {
            if (this.self === room.ownerId) await transferRoom(room, successor.playerId);
            await session.leaveRoom();
          } else {
            if (this.syncing && this.self === this.owner) {
              await new Promise(resolve => {
                const stopped = () => {
                  clearTimeout(timeout);
                  room.onStopFrameSync.off(stopped);
                  resolve();
                };
                const timeout = setTimeout(stopped, 1500);
                room.onStopFrameSync(stopped);
                Promise.resolve()
                  .then(() => room.stopFrameSync())
                  .catch(stopped);
              });
            }
            if (this.run && this.self === room.ownerId) await session.client.dismissRoom();
            else await session.leaveRoom();
          }
        }
      } finally {
        await session.disconnect();
      }
    })().catch(() => {});
    return this.closing;
  }
}
