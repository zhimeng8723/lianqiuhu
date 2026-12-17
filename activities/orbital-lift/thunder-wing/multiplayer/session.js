import { GobeSession, transportError } from './gobe-client.js?v=coop-transport-2';
import { fetchGuestSession } from '../../../../multiplayer/backend-session.js';

export const ROOM_TYPE = 'thunder-wing-coop-v3';
export const GAME_ID = 'thunder-wing';
export const PROTOCOL_VERSION = 3;
// The service's IM payload is limited to 512 characters. The SDK's much larger
// local guard is not the service limit. Battle data uses the frame channel.
export const MAX_MESSAGE_BYTES = 96 * 1024;
export const MAX_CLIENT_MESSAGE_BYTES = 512;
export const MAX_FRAME_MESSAGE_BYTES = 4095;
export const MAX_MESSAGES_PER_SECOND = 30;
const DEFAULT_ROOM_PROFILE = Object.freeze({
  roomType: ROOM_TYPE, gameId: GAME_ID, version: PROTOCOL_VERSION,
  minPlayers: 2, maxPlayers: 2, playerLabel: '飞行员', roomLabel: '雷霆战机双人小队',
  launchError: '需要两名在线飞行员才能开始。',
  joinError: '该房间已经开始或不属于雷霆战机双人模式，请刷新大厅。',
});
const BURST_MESSAGES = 60;
const MAX_CONTROL_BYTES = 8 * 1024, MAX_FRAGMENTS = 48, ASSEMBLY_TTL = 5000;
const encoder = new TextEncoder();
const byteLength = value => encoder.encode(value).length;
let sdkTask;

function fragments(body, limit, identity) {
  if (byteLength(body) <= limit && body.length <= limit) return [body];
  const pieces = [];let chunk = '', size = 0;
  // Reserve header space and account for JSON escaping, UTF-8, and surrogate
  // pairs instead of slicing a UTF-16 string at arbitrary offsets.
  const budget = limit - 100;
  for (const character of body) {
    const cost = byteLength(JSON.stringify(character).slice(1,-1));
    if (size + cost > budget) {pieces.push(chunk);chunk='';size=0;}
    chunk += character;size += cost;
  }
  if (chunk) pieces.push(chunk);
  if (pieces.length > MAX_FRAGMENTS) throw new Error('联机状态数据分片过多。');
  return pieces.map((piece,index) => JSON.stringify(['tw2',identity,index,pieces.length,piece]));
}

function json(value) {
  try { return JSON.parse(value); } catch { return null; }
}

function roomProperties(room) {
  const value = json(room?.customRoomProperties || '');
  return value && typeof value === 'object' ? value : {};
}

function nameOf(player, fallback) {
  return String(json(player?.customPlayerProperties || '')?.name || fallback).slice(0, 24);
}

function isGameRoom(room, profile) {
  const props = roomProperties(room);
  return room?.roomType === profile.roomType && props.game === profile.gameId && props.version === profile.version;
}

function uniqueId(host) {
  if (host.crypto?.randomUUID) return host.crypto.randomUUID().replaceAll('-', '');
  const bytes = new Uint8Array(16);
  (host.crypto || globalThis.crypto).getRandomValues(bytes);
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

export function loadHuaweiSdk(host = window, url = new URL('./vendor/GOBE.js', import.meta.url).href) {
  if (host.GOBE?.Client) return Promise.resolve(host.GOBE);
  if (sdkTask) return sdkTask;
  sdkTask = new Promise((resolve, reject) => {
    const script = host.document.createElement('script');
    const fail = () => {
      clearTimeout(timer);
      script.remove();
      sdkTask = null;
      reject(new Error('华为联机服务加载失败，请检查网络后重试。'));
    };
    const timer = setTimeout(fail, 15000);
    script.src = url;
    script.onload = () => {
      if (!host.GOBE?.Client) { fail(); return; }
      clearTimeout(timer);
      resolve(host.GOBE);
    };
    script.onerror = fail;
    host.document.head.append(script);
  });
  return sdkTask;
}

export class MultiplayerSession {
  constructor({ onState = () => {}, onMessage = () => {}, onError = () => {} } = {}, dependencies = {}) {
    this.handlers = { onState, onMessage, onError };
    this.host = dependencies.host || globalThis.window || globalThis;
    this.dependencies = dependencies;
    this.profile = dependencies.roomProfile ? { ...DEFAULT_ROOM_PROFILE, ...dependencies.roomProfile } : DEFAULT_ROOM_PROFILE;
    this.instanceId = /^[a-zA-Z0-9_-]{16,64}$/.test(dependencies.instanceId ?? '')
      ? dependencies.instanceId : uniqueId(this.host);
    this.session = null;
    this.connectTask = null;
    this.connectionGeneration = 0;
    this.roomGeneration = 0;
    this.roomUpdateQueue = Promise.resolve();
    this.observedRoom = null;
    this.lastRoomReady = false;
    this.tokens = BURST_MESSAGES;
    this.lastSendAt = 0;
    this.incoming = new Map();
    this.assemblies = new Map();this.completed = new Map();this.messageSequence = 0;this.lastFrameSyncing = false;
    this.pagehide = () => { void this.disconnect().catch(() => {}); };
    this.host.addEventListener?.('pagehide', this.pagehide);
  }

  get state() {
    const session = this.session;
    const room = session?.room;
    const playerId = session?.client?.playerId || '';
    const props = roomProperties(room);
    return {
      connected: Boolean(session?.connected && !session.closed),
      roomReady: Boolean(room && session?.roomConnected),
      roomCode: room?.roomCode || room?.id || '',
      roomId: room?.id || '',
      roomName: room?.roomName || '',
      ownerId: room?.ownerId || '',
      playerId,
      players: (room?.players || []).map(player => ({
        id: player.playerId, name: nameOf(player, this.profile.playerLabel),
        connected: player.status !== 3 && !session.disconnectedPlayers.has(player.playerId),
      })),
      isHost: Boolean(room && playerId && room.ownerId === playerId),
      playing: props.phase === 'playing',
      frameSyncing: Boolean(session?.frameSyncing),
    };
  }

  invalidateRoomOperations(message = '房间已变化，状态操作已取消。') {
    ++this.roomGeneration;
    this.roomUpdateQueue = Promise.resolve();
    this.cancelRoomUpdate?.(new Error(message));
    this.resetTraffic();
  }

  notify() {
    const room = this.session?.room || null;
    const state = this.state;
    if (room !== this.observedRoom || (this.lastRoomReady && !state.roomReady)) {
      this.invalidateRoomOperations();
      this.observedRoom = room;
    }
    this.lastRoomReady = state.roomReady;
    if (state.frameSyncing !== this.lastFrameSyncing) {
      this.lastFrameSyncing=state.frameSyncing;this.assemblies.clear();this.completed.clear();
    }
    this.handlers.onState(state);
  }

  connect(config = {}) {
    if (this.state.connected) return Promise.resolve(this.state);
    if (this.connectTask) return this.connectTask;
    this.connectTask = this.connectInternal(config).finally(() => { this.connectTask = null; });
    return this.connectTask;
  }

  async connectInternal(config) {
    const generation = ++this.connectionGeneration;
    if (this.session) await this.session.disconnect();
    const host = this.host;
    const sdk = this.dependencies.sdk || await loadHuaweiSdk(host, config.sdkUrl);
    if (generation !== this.connectionGeneration) throw new Error('联机连接已取消。');
    // SDK INFO logs contain room messages and internal connection details.
    if (sdk.Logger) sdk.Logger.level = sdk.LogLevel?.OFF ?? 4;
    const credentials = await fetchGuestSession(this.instanceId, { endpoint: config.backendUrl });

    if (generation !== this.connectionGeneration) throw new Error('联机连接已取消。');
    const label = this.profile.playerLabel;
    this.playerName = String(config.playerName || `${label} ${this.instanceId.slice(-4)}`).trim().slice(0, 24) || label;
    const session = new GobeSession(sdk, {
      onState: () => this.notify(),
      onMessage: message => this.receive(message),
      onFrame: (message,room) => this.receiveFrames(message,room),
      onError: error => this.handlers.onError(error),
    });
    this.session = session;
    try {
      await session.connect({ ...credentials, appVersion: '1.0.0', authMode: 'token',
        playerName: this.playerName, signatureUrl: config.signatureUrl || '' });
      return this.state;
    } catch (error) {
      if (this.session === session) this.session = null;
      this.notify();
      throw error;
    }
  }

  requireConnected() {
    if (!this.state.connected) throw new Error('请先连接联机服务。');
    return this.session;
  }

  async listRooms() {
    const session = this.requireConnected();
    const profile = this.profile;
    const rooms = new Map();
    let offset = 0;
    // Follow SDK pagination, with a bound to avoid a malformed service cursor
    // turning a lobby refresh into an endless request loop.
    for (let page = 0; page < 10; page++) {
      const result = await session.client.getAvailableRooms({ roomType: profile.roomType, offset, limit: 20, sync: true });
      for (const room of result.rooms || []) {
        const props = roomProperties(room);
        if (!isGameRoom(room, profile) || props.phase !== 'waiting' || room.roomStatus !== 0
          || room.isPrivate === 1 || room.isLock === 1 || room.maxPlayers !== profile.maxPlayers
          || !Array.isArray(room.players) || room.players.length >= room.maxPlayers) continue;
        const owner = room.players?.find(player => player.playerId === room.ownerId);
        rooms.set(room.roomId, { id: room.roomId, code: room.roomCode || room.roomId,
          name: String(room.roomName || profile.roomLabel).slice(0, 40),
          ownerName: owner ? nameOf(owner, profile.playerLabel) : String(props.ownerName || profile.playerLabel).slice(0, 24),
          count: room.players?.length || 0, maxPlayers: profile.maxPlayers });
      }
      if (!result.hasNext || result.offset === offset || result.offset == null) break;
      offset = result.offset;
    }
    return [...rooms.values()];
  }

  async createRoom(name = '') {
    const session = this.requireConnected();
    const { roomType, maxPlayers, gameId, version } = this.profile;
    await session.createRoom({ roomName: String(name).trim().slice(0, 40) || `${this.playerName}的小队`,
      roomType, maxPlayers,
      customRoomProperties: JSON.stringify({ game: gameId, version,
        phase: 'waiting', ownerName: this.playerName }) });
    this.resetTraffic();
    return this.state;
  }

  async joinRoom(code) {
    const session = this.requireConnected();
    const identity = String(code || '').trim();
    if (!identity || identity.length > 128) throw new Error('请选择有效房间。');
    await session.joinRoom(identity);
    if (!isGameRoom(session.room, this.profile) || session.room.maxPlayers !== this.profile.maxPlayers
      || (this.profile.publicListOnly && (session.room.isLock === 1 || session.room.isPrivate === 1))
      || roomProperties(session.room).phase !== 'waiting') {
      await session.leaveRoom();
      throw new Error(this.profile.joinError);
    }
    this.resetTraffic();
    return this.state;
  }

  async setPlaying(playing) {
    const session = this.requireConnected();
    const room = session.room;
    const generation = this.roomGeneration;
    const perform = async () => {
      if (generation !== this.roomGeneration || this.session !== session || session.room !== room) {
        throw new Error('房间已变化，状态操作已取消。');
      }
      return this.updatePlaying(Boolean(playing), session, room, generation);
    };
    // Never let a new start observe stale playing/lock properties while an
    // earlier unlock is still awaiting its service acknowledgment.
    const task = this.roomUpdateQueue.then(perform, perform);
    this.roomUpdateQueue = task.catch(() => {});
    return task;
  }

  async updatePlaying(playing, session, room, generation) {
    const ensureRoom=() => {
      if (generation !== this.roomGeneration || this.session !== session || session.room !== room || !session.roomConnected) throw new Error('房间已变化，状态操作已取消。');
    };
    ensureRoom();
    if (!room || !this.state.roomReady) throw new Error('房间连接尚未就绪。');
    if (!this.state.isHost) throw new Error('只有房主可以开始或重置小队任务。');
    const { minPlayers, maxPlayers, launchError } = this.profile;
    if (playing && (this.state.players.length < minPlayers || this.state.players.length > maxPlayers || this.state.players.some(player => !player.connected))) {
      throw new Error(launchError);
    }
    const phase = playing ? 'playing' : 'waiting';
    const lock = playing ? 1 : 0;
    if (!playing) await this.updateFrameSync(false,session,room);
    ensureRoom();
    if (roomProperties(room).phase !== phase || room.isLock !== lock) {
    await new Promise((resolve, reject) => {
      let settled = false;
      const finish = error => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        this.cancelRoomUpdate = null;
        room.onRoomPropertiesChange.off(changed);
        room.onRoomPropertiesChangeFailed?.off(failed);
        room.onDismiss.off(dismissed);
        room.onDisconnect.off(disconnected);
        error ? reject(error) : resolve();
      };
      const changed = () => {
        if (roomProperties(room).phase === phase && room.isLock === lock) finish();
      };
      const failed = error => finish(error);
      const dismissed = () => finish(new Error('房间已解散。'));
      const disconnected = info => { if (info?.playerId === session.client.playerId) finish(new Error('房间连接已断开。')); };
      const timer = setTimeout(() => finish(new Error('房间状态更新超时，请重试。')), 10000);
      this.cancelRoomUpdate = finish;
      room.onRoomPropertiesChange(changed);
      room.onRoomPropertiesChangeFailed?.(failed);
      room.onDismiss(dismissed);
      room.onDisconnect(disconnected);
      try {
        room.updateRoomProperties({ isLock: lock, customRoomProperties: JSON.stringify({
          ...roomProperties(room), phase, ownerName: this.playerName,
        }) });
      } catch (error) { finish(error); }
    });
    }
    ensureRoom();
    if (playing) await this.updateFrameSync(true,session,room);
    ensureRoom();
    this.notify();
    return this.state;
  }

  async updateFrameSync(syncing,session,room) {
    if (session.frameSyncing === syncing) return;
    if (typeof room.startFrameSync !== 'function' || typeof room.onStartFrameSync !== 'function') throw new Error('联机服务缺少帧同步能力，请刷新游戏。');
    const event = syncing ? 'onStartFrameSync' : 'onStopFrameSync';
    const method = syncing ? 'startFrameSync' : 'stopFrameSync';
    await new Promise((resolve,reject) => {
      let settled=false;
      const finish=error => {
        if(settled)return;settled=true;clearTimeout(timer);this.cancelRoomUpdate=null;
        room[event].off(changed);room.onDismiss.off(dismissed);room.onDisconnect.off(disconnected);
        error ? reject(error) : resolve();
      };
      const changed=() => finish(this.session !== session || session.room !== room ? new Error('房间已变化。') : null);
      const dismissed=() => finish(new Error('房间已解散。'));
      const disconnected=info => {if(info?.playerId === session.client.playerId)finish(new Error('房间连接已断开。'));};
      const timer=setTimeout(() => finish(new Error('帧同步状态确认超时，请重试。')),10000);
      this.cancelRoomUpdate=finish;room[event](changed);room.onDismiss(dismissed);room.onDisconnect(disconnected);
      Promise.resolve().then(() => {
        if(settled)return;
        if(this.session !== session || session.room !== room || !session.roomConnected)throw new Error('房间已变化。');
        return room[method]();
      }).catch(finish);
    });
  }

  resetTraffic() {
    this.tokens = BURST_MESSAGES;
    this.lastSendAt = 0;
    this.incoming.clear();
    this.assemblies.clear();this.completed.clear();
  }

  send(data) {
    try {return this.sendPacket(data);} catch(error) {throw error?.operation === 'send' ? error : transportError(error);}
  }

  sendPacket(data) {
    const session = this.requireConnected();
    if (!this.state.roomReady) throw new Error('请先进入已连接的房间。');
    const msg = JSON.stringify({ game: this.profile.gameId, version: this.profile.version, data });
    const frame = data?.type === 'game';
    if (byteLength(msg) > (frame ? MAX_MESSAGE_BYTES : MAX_CONTROL_BYTES)) throw transportError(new Error('联机状态数据过大。'));
    if (frame && !session.frameSyncing) return false;
    const packets = fragments(msg,frame ? MAX_FRAME_MESSAGE_BYTES : MAX_CLIENT_MESSAGE_BYTES,`${this.instanceId.slice(0,12)}-${++this.messageSequence}`);
    const now = (this.dependencies.now || Date.now)();
    this.tokens = Math.min(BURST_MESSAGES, this.tokens + Math.max(0, now - this.lastSendAt) * MAX_MESSAGES_PER_SECOND / 1000);
    this.lastSendAt = now;
    const cost = frame ? 1 : packets.length;
    if (this.tokens < cost) return false;
    this.tokens-=cost;
    try {
      if (frame) session.room.sendFrame(packets.length === 1 ? packets[0] : packets);
      else for (const packet of packets) session.room.sendToClient({ type:1, msg:packet });
      return true;
    } catch (error) {throw transportError(error);}
  }

  receive(message) {
    const room = this.session?.room;
    // Use the SDK's authenticated sender, never a claimed ID in game JSON.
    if (!room || message.roomId !== room.id || typeof message.sendPlayerId !== 'string'
      || !room.players.some(player => player.playerId === message.sendPlayerId)
      || message.sendPlayerId === this.state.playerId
      || typeof message.msg !== 'string' || message.msg.length > MAX_CLIENT_MESSAGE_BYTES
      || byteLength(message.msg) > MAX_CLIENT_MESSAGE_BYTES) return;
    const now = (this.dependencies.now || Date.now)();
    const prior = this.incoming.get(message.sendPlayerId) || { count: 0, since: now };
    if (now - prior.since >= 1000) { prior.count = 0; prior.since = now; }
    if (++prior.count > BURST_MESSAGES) return;
    this.incoming.set(message.sendPlayerId, prior);
    this.receivePacket(message.sendPlayerId,message.msg,'room');
  }

  receiveFrames(message,room) {
    if (this.session?.room !== room || !this.session.frameSyncing) return;
    const frames=Array.isArray(message) ? message : [message];
    if (frames.length > 120) return;
    for (const frame of frames) {
      // Recovered frames can contain the only final result packet. The lobby's
      // runId and combat sequence checks reject older runs and state regressions.
      if (!Array.isArray(frame?.frameInfo) || frame.frameInfo.length > 8) continue;
      for (const player of frame.frameInfo) {
        if (player?.playerId === this.state.playerId || !room.players.some(member => member.playerId === player?.playerId)
          || !Array.isArray(player.data) || player.data.length > 200) continue;
        for (const packet of player.data) if (typeof packet === 'string' && packet.length <= MAX_FRAME_MESSAGE_BYTES && byteLength(packet) <= MAX_FRAME_MESSAGE_BYTES) {
          this.receivePacket(player.playerId,packet,'frame');
        }
      }
    }
  }

  receivePacket(senderId,packet,channel) {
    const time=(this.dependencies.now || Date.now)();
    for (const [key,value] of this.assemblies) if(time-value.at>ASSEMBLY_TTL)this.assemblies.delete(key);
    for (const [key,value] of this.completed) if(time-value>ASSEMBLY_TTL*2)this.completed.delete(key);
    let envelope=json(packet);
    if (Array.isArray(envelope)) {
      const [tag,identity,index,count,piece]=envelope;
      if (envelope.length !== 5 || tag !== 'tw2' || typeof identity !== 'string' || identity.length > 64 || !/^[A-Za-z0-9_-]+$/.test(identity)
        || !Number.isInteger(index) || !Number.isInteger(count) || count<2 || count>MAX_FRAGMENTS || index<0 || index>=count || typeof piece !== 'string')return;
      const key=`${channel}:${senderId}:${identity}`;
      if(this.completed.has(key))return;
      let assembly=this.assemblies.get(key);
      if(!assembly) {
        if(this.assemblies.size>=32)return;
        assembly={at:time,count,pieces:new Map(),size:0};this.assemblies.set(key,assembly);
      }
      if(assembly.count!==count || assembly.pieces.has(index) && assembly.pieces.get(index)!==piece){this.assemblies.delete(key);this.markCompleted(key,time);return;}
      if(assembly.pieces.has(index))return;
      assembly.size+=byteLength(piece);
      if(assembly.size>(channel==='frame'?MAX_MESSAGE_BYTES:MAX_CONTROL_BYTES)){this.assemblies.delete(key);this.markCompleted(key,time);return;}
      assembly.pieces.set(index,piece);
      if(assembly.pieces.size!==count)return;
      const body=Array.from({length:count},(_,i)=>assembly.pieces.get(i)).join('');
      this.assemblies.delete(key);this.markCompleted(key,time);
      envelope=json(body);
    }
    if (envelope?.game !== this.profile.gameId || envelope.version !== this.profile.version || !envelope.data || typeof envelope.data !== 'object' || Array.isArray(envelope.data)
      || (channel==='frame') !== (envelope.data.type==='game')) return;
    this.handlers.onMessage({senderId,data:envelope.data});
  }

  markCompleted(key,time) {
    this.completed.set(key,time);
    if(this.completed.size>256)this.completed.delete(this.completed.keys().next().value);
  }

  async leaveRoom() {
    this.invalidateRoomOperations('已离开房间。');
    if (this.session) await this.session.leaveRoom();
    this.resetTraffic();
    return this.state;
  }

  async disconnect() {
    ++this.connectionGeneration;
    this.invalidateRoomOperations('联机连接已关闭。');
    const session = this.session;
    if (session) await session.disconnect();
    await this.connectTask?.catch(() => {});
    if (this.session === session) this.session = null;
    this.resetTraffic();
    this.notify();
  }

  async dispose() {
    this.host.removeEventListener?.('pagehide', this.pagehide);
    await this.disconnect();
  }
}

export function createMultiplayerSession(handlers, dependencies) {
  return new MultiplayerSession(handlers, dependencies);
}

export default MultiplayerSession;
