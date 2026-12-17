import { GobeSession, sdkError } from './gobe-client.js';
import { fetchGuestSession } from '../../../../multiplayer/backend-session.js';
import { resolveDeployment } from './config.js';

export const ROOM_TYPE = 'cat-mouse-gomoku-v1';
export const GAME_ID = 'cat-mouse-gomoku';
export const PROTOCOL_VERSION = 1;
export const MAX_MESSAGE_BYTES = 512;
const encoder = new TextEncoder();
const byteLength = value => encoder.encode(value).length;
const sdkTasks = new WeakMap();

function parse(value) { try { return JSON.parse(value); } catch { return null; } }
function properties(room) {
  const value = parse(room?.customRoomProperties || '');
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}
function nameOf(player) { return String(parse(player?.customPlayerProperties || '')?.name || '棋友').slice(0, 16); }
function compatible(room) {
  const props = properties(room);
  return room?.roomType === ROOM_TYPE && props.game === GAME_ID && props.version === PROTOCOL_VERSION && room.maxPlayers === 2;
}
function uniqueId(host) {
  const crypto = host.crypto || globalThis.crypto;
  if (crypto.randomUUID) return crypto.randomUUID().replaceAll('-', '');
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

export function loadHuaweiSdk(host = window) {
  if (host.GOBE?.Client) return Promise.resolve(host.GOBE);
  if (sdkTasks.has(host)) return sdkTasks.get(host);
  const task = new Promise((resolve, reject) => {
    let settled = false;
    const script = host.document.createElement('script');
    const finish = error => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      script.onload = script.onerror = null;
      if (error) { script.remove(); sdkTasks.delete(host); reject(error); }
      else resolve(host.GOBE);
    };
    const timer = setTimeout(() => finish(new Error('华为联机服务加载超时，请检查网络后重试。')), 15000);
    script.src = new URL('./vendor/GOBE.js', import.meta.url).href;
    script.onload = () => finish(host.GOBE?.Client ? null : new Error('华为联机服务加载失败，请刷新重试。'));
    script.onerror = () => finish(new Error('华为联机服务加载失败，请检查网络后重试。'));
    host.document.head.append(script);
  });
  sdkTasks.set(host, task);
  return task;
}

export class HuaweiRoomService {
  constructor({ onState = () => {}, onMessage = () => {}, onError = () => {} } = {}, dependencies = {}) {
    this.handlers = { onState, onMessage, onError };
    this.dependencies = dependencies;
    this.host = dependencies.host || globalThis.window || globalThis;
    this.instanceId = uniqueId(this.host);
    this.session = null;
    this.connectionGeneration = 0;
    this.roomGeneration = 0;
    this.observedRoom = null;
    this.validatedRoom = null;
    this.lastRoomConnected = false;
    this.roomUpdateQueue = Promise.resolve();
    this.timeouts = { properties: 10000, ...dependencies.timeouts };
  }

  getState() {
    const session = this.session;
    // A join can resolve to an unrelated room before validation. Do not expose
    // its members/messages to gameplay until the game's room contract passes.
    const room = session?.room === this.validatedRoom ? session?.room : null;
    const playerId = session?.client?.playerId || '';
    const props = properties(room);
    const players = Array.isArray(room?.players) ? room.players.map(player => ({
      id: player.playerId,
      name: nameOf(player),
      online: !session.disconnectedPlayers.has(player.playerId) &&
        // GOBE 14.0.1.300 does not refresh PlayerInfo.status in onConnect.
        // Its explicit connection event is newer evidence than that snapshot.
        (player.playerId === playerId ? session.roomConnected : session.connectedPlayers.has(player.playerId) || player.status !== 3),
    })) : [];
    return {
      connected: Boolean(session?.connected && !session.closed),
      inRoom: Boolean(room), roomConnected: Boolean(room && session.roomConnected),
      playerId, roomCode: room?.roomCode || room?.id || room?.roomId || '',
      roomId: room?.id || room?.roomId || '', ownerId: room?.ownerId || '',
      isHost: Boolean(room && playerId && room.ownerId === playerId),
      players, phase: props.phase || 'waiting', runId: typeof props.runId === 'string' ? props.runId : '',
      locked: room?.isLock === 1,
    };
  }

  notify() {
    const room = this.session?.room || null;
    const connected = Boolean(this.session?.roomConnected);
    if (room !== this.observedRoom || (this.lastRoomConnected && !connected)) {
      this.roomGeneration++;
      this.cancelRoomUpdate?.(new Error('房间连接已变化，操作已取消。'));
    }
    if (room !== this.observedRoom) this.validatedRoom = null;
    this.observedRoom = room;
    this.lastRoomConnected = connected;
    this.handlers.onState(this.getState());
  }

  connect(playerName = '棋友') {
    if (!this.disconnectTask && this.getState().connected) return Promise.resolve(this.getState());
    if (this.connectTask) return this.connectTask;
    const generation = ++this.connectionGeneration;
    const abort = this.connectionAbort = new AbortController();
    const task = this.performConnect(playerName, generation, abort);
    this.connectTask = task;
    task.then(() => { if (this.connectTask === task) this.connectTask = null; }, () => { if (this.connectTask === task) this.connectTask = null; });
    return task;
  }

  async performConnect(playerName, generation, abort) {
    const ensureCurrent = () => {
      if (generation !== this.connectionGeneration || abort.signal.aborted) throw new Error('联机连接已取消。');
    };
    await this.disconnectTask;
    ensureCurrent();
    if (this.session) await this.session.disconnect();
    ensureCurrent();
    this.session = null;
    const config = (this.dependencies.resolveDeployment || resolveDeployment)(this.host);
    const sdk = this.dependencies.sdk || await (this.dependencies.loadSdk || loadHuaweiSdk)(this.host);
    ensureCurrent();
    if (sdk.Logger) sdk.Logger.level = sdk.LogLevel?.OFF ?? 4;
    const credentials = await fetchGuestSession(this.instanceId, { endpoint: config.backendUrl, signal: abort.signal });
    ensureCurrent();
    this.playerName = String(playerName).trim().slice(0, 16) || '棋友';
    const session = new GobeSession(sdk, {
      onState: () => { if (this.session === session) this.notify(); },
      onMessage: data => { if (this.session === session) this.receive(data); },
      onError: error => { if (this.session === session) this.handlers.onError(error); },
    }, this.timeouts);
    this.session = session;
    try {
      await session.connect({ ...credentials, playerName: this.playerName, signatureUrl: config.signatureUrl });
      ensureCurrent();
      return this.getState();
    } catch (error) {
      await session.disconnect().catch(() => {});
      if (this.session === session) { this.session = null; this.notify(); }
      throw error;
    }
  }

  requireConnected() {
    if (!this.getState().connected) throw new Error('请先连接联机服务。');
    return this.session;
  }

  async listRooms() {
    const session = this.requireConnected();
    const rooms = new Map();
    let offset = 0;
    for (let page = 0; page < 10; page++) {
      let result;
      try { result = await session.client.getAvailableRooms({ roomType: ROOM_TYPE, offset, limit: 20, sync: true }); }
      catch (error) { throw sdkError(error, '暂时无法获取房间列表，请稍后刷新。', 'list'); }
      if (this.session !== session || !session.connected || session.closed) throw new Error('连接已变化，请重新刷新房间。');
      for (const room of result.rooms || []) {
        const props = properties(room);
        if (!compatible(room) || props.phase !== 'waiting' || room.roomStatus !== 0 ||
          room.isPrivate === 1 || room.isLock === 1 || !Array.isArray(room.players) ||
          room.players.length < 1 || room.players.length >= 2) continue;
        const owner = room.players.find(player => player.playerId === room.ownerId);
        const code = room.roomCode || room.roomId || room.id;
        if (!code || !owner) continue;
        rooms.set(room.roomId || room.id || code, {
          code, name: String(room.roomName || '猫鼠棋室').slice(0, 40),
          ownerName: nameOf(owner), count: room.players.length,
        });
      }
      if (!result.hasNext || result.offset == null || result.offset === offset) break;
      offset = result.offset;
    }
    return [...rooms.values()];
  }

  async createRoom() {
    const session = this.requireConnected();
    await session.createRoom({
      roomName: `${this.playerName}的猫鼠棋室`, roomType: ROOM_TYPE, maxPlayers: 2,
      customRoomProperties: JSON.stringify({ game: GAME_ID, version: PROTOCOL_VERSION, phase: 'waiting', runId: '', ownerName: this.playerName }),
    });
    if (this.session !== session || !session.roomConnected) throw new Error('房间连接已变化，请重新创建。');
    this.validatedRoom = session.room;
    this.notify();
    return this.getState();
  }

  async joinRoom(code) {
    const identity = String(code || '').trim();
    if (!identity || identity.length > 128) throw new Error('请填写有效的房间号。');
    const session = this.requireConnected();
    await session.joinRoom(identity);
    const room = session.room;
    if (!compatible(room) || properties(room).phase !== 'waiting' || room.isLock === 1 ||
      room.isPrivate === 1 || !Array.isArray(room.players) || room.players.length > 2) {
      await session.leaveRoom();
      throw new Error('该房间已开始或与当前游戏不兼容，请刷新房间列表。');
    }
    if (this.session !== session || !session.roomConnected) throw new Error('房间连接已变化，请重新加入。');
    this.validatedRoom = room;
    this.notify();
    return this.getState();
  }

  setRoomPhase(phase, runId = '') {
    if (!['waiting', 'playing'].includes(phase) || typeof runId !== 'string' || runId.length > 64 ||
      (phase === 'playing' && !/^[A-Za-z0-9_-]{1,64}$/.test(runId))) {
      return Promise.reject(new Error('对局状态无效。'));
    }
    const session = this.requireConnected();
    const room = session.room;
    const generation = this.roomGeneration;
    const perform = () => this.updateRoom(phase, phase === 'waiting' ? '' : runId, session, room, generation);
    const task = this.roomUpdateQueue.then(perform, perform);
    this.roomUpdateQueue = task.catch(() => {});
    return task;
  }

  async updateRoom(phase, runId, session, room, generation) {
    const ensureRoom = () => {
      if (!room || this.session !== session || session.room !== room || !session.roomConnected ||
        generation !== this.roomGeneration || room.ownerId !== session.client.playerId) {
        throw new Error('房间或房主已变化，状态操作已取消。');
      }
    };
    ensureRoom();
    const state = this.getState();
    if (phase === 'playing' && (state.players.length !== 2 || state.players.some(player => !player.online))) {
      throw new Error('需要两位在线棋友才能开始对局。');
    }
    const lock = phase === 'playing' ? 1 : 0;
    const matches = () => properties(room).phase === phase && properties(room).runId === runId && room.isLock === lock;
    if (!matches()) await new Promise((resolve, reject) => {
      let settled = false;
      const finish = error => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        room.onRoomPropertiesChange.off(changed);
        room.onRoomPropertiesChangeFailed?.off(failed);
        room.onDismiss.off(dismissed);
        room.onDisconnect.off(disconnected);
        room.onLeave.off(left);
        if (this.cancelRoomUpdate === finish) this.cancelRoomUpdate = null;
        error ? reject(error) : resolve();
      };
      const changed = () => {
        try { ensureRoom(); if (matches()) finish(); }
        catch (error) { finish(error); }
      };
      const failed = error => finish(sdkError(error, '房间状态更新失败，请重试。', 'properties'));
      const dismissed = () => finish(new Error('房间已解散。'));
      const disconnected = () => finish(new Error('棋友连接已中断，操作已取消。'));
      const left = () => finish(new Error('棋友已离开，操作已取消。'));
      const timer = setTimeout(() => finish(new Error('房间状态确认超时，请重试。')), this.timeouts.properties);
      this.cancelRoomUpdate = finish;
      room.onRoomPropertiesChange(changed);
      room.onRoomPropertiesChangeFailed?.(failed);
      room.onDismiss(dismissed);
      room.onDisconnect(disconnected);
      room.onLeave(left);
      try {
        room.updateRoomProperties({ isLock: lock, customRoomProperties: JSON.stringify({
          game: GAME_ID, version: PROTOCOL_VERSION, phase, runId, ownerName: this.playerName,
        }) });
      } catch (error) { failed(error); }
    });
    ensureRoom();
    this.notify();
    return this.getState();
  }

  send(message) {
    const session = this.requireConnected();
    if (!session.room || !session.roomConnected) throw new Error('房间连接尚未就绪。');
    let msg;
    try { msg = JSON.stringify(message); }
    catch { throw new Error('联机消息格式无效。'); }
    if (typeof msg !== 'string' || msg.length > MAX_MESSAGE_BYTES || byteLength(msg) > MAX_MESSAGE_BYTES) {
      throw Object.assign(new Error('联机消息超过 512 字节限制。'), { code: 102018, operation: 'send', recoverable: true });
    }
    try { session.room.sendToClient({ type: 1, msg }); }
    catch (error) { throw sdkError(error, '消息暂未送达，请等待同步重试。', 'send'); }
  }

  receive(data) {
    const state = this.getState();
    if (!state.roomConnected || typeof data?.sendPlayerId !== 'string' || data.sendPlayerId === state.playerId ||
      !state.players.some(player => player.id === data.sendPlayerId) ||
      (data.roomId && data.roomId !== state.roomId) || typeof data.msg !== 'string' ||
      data.msg.length > MAX_MESSAGE_BYTES || byteLength(data.msg) > MAX_MESSAGE_BYTES) return;
    const message = parse(data.msg);
    if (!message || typeof message !== 'object' || Array.isArray(message)) return;
    this.handlers.onMessage(message, data.sendPlayerId);
  }

  async leaveRoom() {
    this.roomGeneration++;
    this.cancelRoomUpdate?.(new Error('正在离开房间。'));
    await this.session?.leaveRoom();
    this.notify();
    return this.getState();
  }

  disconnect() {
    if (this.disconnectTask) return this.disconnectTask;
    this.connectionGeneration++;
    this.connectionAbort?.abort();
    this.roomGeneration++;
    this.cancelRoomUpdate?.(new Error('联机连接已关闭。'));
    const session = this.session;
    const task = Promise.resolve().then(async () => {
      if (session) await session.disconnect();
      if (this.session === session) this.session = null;
      this.notify();
    });
    this.disconnectTask = task;
    task.then(() => { if (this.disconnectTask === task) this.disconnectTask = null; }, () => { if (this.disconnectTask === task) this.disconnectTask = null; });
    return task;
  }
}
