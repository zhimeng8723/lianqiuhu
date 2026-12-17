import { GobeSession } from './gobe-client.js';
import { openService } from './service.js';

const roomType = 'lianqiu-legacy-tour-v2';
const properties = JSON.stringify({ game: 'lianqiu-legacy-tour', version: 2 });
const capacity = 100;
const bubbleDurationMs = 6000;
const parkPublishMs = 200; // 大场景低频位置同步：5 Hz（每秒 5 次）
// Free roaming uses the same static Astra as the kart trial. Rotor phase and
// other moving parts stay local. The pose sequence also orders model changes.
const tourMeta = new Map([['astra','k3'], ['helicopter','vh'], ['parachute','vp']]);
const vehicleByMeta = new Map([['k0','scooter'], ['k1','shuttle'], ['k2','maybach']]);
for (const [model, meta] of tourMeta) vehicleByMeta.set(meta,model);
const utf8 = new TextEncoder();
let sequence = 0;

function cleanText(value) {
  return typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/gu, '').trim() : '';
}

function nickname(value) {
  return Array.from(cleanText(value)).slice(0, 16).join('') || '游客';
}

function compatible(room) {
  if (room.roomType !== roomType || room.isPrivate || room.isLock) return false;
  try {
    const p = JSON.parse(room.customRoomProperties);
    return p.game === 'lianqiu-legacy-tour' && p.version === 2 && Array.isArray(room.players);
  } catch { return false; }
}

async function directory(session) {
  const rooms = new Map(), cursors = new Set();
  let offset = 0;
  while (!session.closed && cursors.size < 100 && !cursors.has(String(offset))) {
    cursors.add(String(offset));
    const page = await session.client.getAvailableRooms({ roomType, offset, limit: 20, sync: true });
    for (const room of page.rooms) if (compatible(room)) rooms.set(room.roomId, room);
    if (!page.hasNext) return rooms;
    offset = page.offset;
  }
  throw new Error('园区在线名单暂未更新');
}

function readPose(value) {
  if (typeof value !== 'string' || value.length > 220) return;
  try {
    const p = JSON.parse(value);
    if (!Array.isArray(p) || (p.length !== 6 && p.length !== 7)) return;
    if (!Number.isSafeInteger(p[0]) || p[0] <= 0) return;
    if (!p.slice(1, 5).every(n => Number.isFinite(n) && Math.abs(n) < 1e7) || typeof p[5] !== 'string') return;
    if (p.length === 7 && (typeof p[6] !== 'string' || p[6].length > 48)) return;
    return p;
  } catch {}
}

function readMetaFromRaw(value) {
  const pose = readPose(value);
  return pose?.[6] || '';
}

function sample(track, now) {
  const t = Math.min(1, Math.max(0, (now - track.at) / track.duration));
  return track.to.map((n, i) => {
    const diff = n - track.from[i];
    const delta = i === 3 ? Math.atan2(Math.sin(diff), Math.cos(diff)) : diff;
    return track.from[i] + t * delta;
  });
}

export class OnlinePark {
  constructor({ pose, status, name, onArrival, onChat, onChatError }, service = openService) {
    this.pose = pose;
    this.onArrival = onArrival;
    this.status = status;
    this.name = nickname(name);
    this.onChat = onChat;
    this.onChatError = onChatError;
    this.localMembers = new Map();
    this.latestChat = new Map();
    this.lastChatAt = -Infinity;
    this.lastChannelSendAt = -Infinity;
    this.channels = new Map();
    this.activityMeta = '';
    this.service = service;
    this.tracks = new Map();
    this.rooms = new Map();
    this.count = null;
  }

  get selfId() {
    return this.session?.client?.playerId || null;
  }

  get roomId() {
    return this.session?.room?.id || this.session?.room?.roomId || null;
  }

  setActivityMeta(meta = '') {
    const next = typeof meta === 'string' ? meta.slice(0, 48) : '';
    if (next === this.activityMeta) return;
    this.activityMeta = next;
    this.lastKey = null;
    if (this.ready && !this.closed) this.publish();
  }

  setTourVehicle(model) {
    this.setActivityMeta(tourMeta.get(model) || '');
  }

  registerChannel(tag, handlers) {
    this.channels.set(tag, handlers);
    return () => {
      if (this.channels.get(tag) === handlers) this.channels.delete(tag);
    };
  }

  getLocalPeers() {
    const peers = [];
    const selfId = this.selfId;
    for (const [id, player] of this.localMembers) {
      if (id === selfId) continue;
      const track = this.tracks.get(id);
      let name = track?.name;
      if (!name && player?.customPlayerProperties) {
        try { name = nickname(JSON.parse(player.customPlayerProperties).name); }
        catch { name = '游客'; }
      }
      const meta = track?.meta ?? readMetaFromRaw(player?.customPlayerProperties);
      peers.push({ id, name: name || '游客', meta });
    }
    return peers;
  }

  sendTargeted(targetPlayerIds, payload) {
    if (this.closed || !this.ready || !this.session?.roomConnected || !Array.isArray(targetPlayerIds)) return false;
    const selfId = this.selfId;
    const recipients = [];
    const seen = new Set();
    for (const id of targetPlayerIds) {
      if (id && id !== selfId && !seen.has(id) && this.localMembers.has(id)) {
        seen.add(id);
        recipients.push(id);
      }
    }
    if (!recipients.length) return false;
    const msg = JSON.stringify(payload);
    if (msg.length > 512 || utf8.encode(msg).length > 512) return false;
    try {
      this.session.room.sendToClient({ type: 2, recvPlayerIdList: recipients, msg });
      this.lastChannelSendAt = performance.now();
      return true;
    } catch {
      return false;
    }
  }

  async start() {
    const { sdk, config } = await this.service();
    if (this.closed) return;
    const session = this.session = new GobeSession(sdk, {
      onState: () => this.membersChanged(),
      onProperties: ({ playerId, customProperties }) => {
        if (this.localMembers.has(playerId)) {
          const prevMeta = this.tracks.get(playerId)?.meta || '';
          this.updateTrack(playerId, customProperties, performance.now());
          const nextMeta = this.tracks.get(playerId)?.meta || '';
          if (prevMeta !== nextMeta) {
            for (const ch of this.channels.values()) ch.onMembers?.();
          }
        }
      },
      onMessage: info => this.receiveMessage(info),
      onSendFailed: error => {
        const now = performance.now();
        if (this.channels.size && now - this.lastChannelSendAt < 1500 && now - this.lastChatAt > 1500) {
          for (const ch of this.channels.values()) ch.onSendFailed?.(error);
          return;
        }
        this.onChatError?.('消息未送达，请稍后重发。');
      },
      onError: error => {
        if (this.ready) this.lost(error);
      },
    });
    await session.connect({ ...config, playerName: this.name });
    if (this.closed) return;
    await session.matchRoom({ roomType, maxPlayers: capacity, customRoomProperties: properties });
    if (this.closed) return;
    this.ready = true;
    this.membersChanged();
    if (this.closed) return;
    this.onArrival?.(this.visitors());
    this.publish();
    this.timer = setInterval(() => this.publish(), parkPublishMs);
    this.refresh();
  }

  async refresh() {
    if (this.closed) return;
    try {
      const rooms = await directory(this.session);
      if (this.closed) return;
      this.rooms = rooms;
      this.directoryFailed = false;
      this.membersChanged();
    } catch {
      if (this.closed) return;
      this.directoryFailed = true;
      this.membersChanged();
    }
    if (!this.closed) this.poll = setTimeout(() => this.refresh(), 8000 + Math.random() * 4000);
  }

  updateTrack(id, value, now) {
    if (id === this.session.client.playerId) return;
    const packet = readPose(value);
    const old = this.tracks.get(id);
    if (!packet || (old && packet[0] <= old.seq)) return;
    const to = packet.slice(1, 5);
    const meta = packet[6] || '';
    const teleportThreshold = meta.startsWith('k') ? 65 : 35;
    let from = old ? sample(old, now) : to;
    if (Math.hypot(to[0]-from[0], to[1]-from[1], to[2]-from[2]) > teleportThreshold) from = to;
    this.tracks.set(id, { name: nickname(packet[5]), meta, seq: packet[0], from, to, at: now,
      duration: old ? Math.max(80, Math.min(500, now - old.at)) : 1 });
  }

  membersChanged() {
    if (this.closed || !this.ready) return;
    const { room, roomConnected, client, connectedPlayers, disconnectedPlayers } = this.session;
    if (!roomConnected || !room) { this.lost(); return; }
    const members = new Map();
    for (const [id, other] of this.rooms) {
      if (id === room.id) continue;
      for (const p of other.players) if (p.status !== 3 && p.status !== 0) members.set(p.playerId, p);
    }
    this.localMembers.clear();
    for (const p of room.players) {
      const offline = !connectedPlayers.has(p.playerId) && (p.status === 3 || p.status === 0);
      if (disconnectedPlayers.has(p.playerId) || offline) members.delete(p.playerId);
      else {
        members.set(p.playerId, p);
        this.localMembers.set(p.playerId, p);
      }
    }
    members.set(client.playerId, null);
    const now = performance.now();
    for (const [id, player] of members) {
      if (player) this.updateTrack(id, player.customPlayerProperties, now);
    }
    for (const id of this.latestChat.keys()) if (!this.localMembers.has(id)) this.latestChat.delete(id);
    for (const id of this.tracks.keys()) if (!members.has(id)) this.tracks.delete(id);
    const count = this.directoryFailed ? null : members.size;
    if (this.count !== count || !this.reported) {
      this.reported = true;
      this.count = count;
      this.status(count === null ? '正在更新在线人数…' : `园区在线 ${count} 人`);
    }
    for (const ch of this.channels.values()) ch.onMembers?.();
  }

  sendChat(value) {
    if (this.closed || !this.ready || !this.session.roomConnected) throw new Error('请先连接园区。');
    const body = cleanText(value);
    if (!body || Array.from(body).length > 96) throw new Error('请输入 1 至 96 个字。');
    const now = performance.now();
    if (now - this.lastChatAt < 1000) throw new Error('请稍等一秒再发送。');
    const msg = JSON.stringify(['chat', ++sequence, body]);
    if (utf8.encode(msg).length > 512) throw new Error('消息过长。');
    // Include the sender so even the local transcript reflects server delivery.
    this.session.room.sendToClient({ type: 0, msg });
    this.lastChatAt = now;
  }

  receiveMessage({ sendPlayerId, msg }) {
    if (!this.ready || !this.localMembers.has(sendPlayerId) || typeof msg !== 'string' ||
        msg.length > 512 || utf8.encode(msg).length > 512) return;
    let packet;
    try { packet = JSON.parse(msg); } catch { return; }
    if (!Array.isArray(packet) || !packet.length) return;
    if (packet[0] === 'chat') {
      this.receiveChat(sendPlayerId, packet);
      return;
    }
    const channel = this.channels.get(packet[0]);
    if (channel) channel.onMessage?.({ sendPlayerId, packet, msg });
  }

  receiveChat(sendPlayerId, packet) {
    if (packet.length !== 3 || packet[0] !== 'chat') return;
    const [, seq, value] = packet, body = cleanText(value);
    const chars = Array.from(body);
    if (!Number.isSafeInteger(seq) || seq <= (this.latestChat.get(sendPlayerId)?.seq || 0) ||
        !chars.length || chars.length > 96) return;
    const preview = chars.length > 20 ? chars.slice(0, 19).join('') + '…' : body;
    this.latestChat.set(sendPlayerId, { seq, preview, until: performance.now() + bubbleDurationMs });
    const self = sendPlayerId === this.session.client.playerId;
    let name = self ? this.name : this.tracks.get(sendPlayerId)?.name;
    if (!name) {
      try { name = nickname(JSON.parse(this.localMembers.get(sendPlayerId).customPlayerProperties).name); }
      catch { name = '游客'; }
    }
    this.onChat?.({ name, body, self });
  }

  publish() {
    if (this.closed || !this.session.roomConnected) return;
    const pose = this.pose().map(n => Math.round(n * 100) / 100);
    const meta = this.activityMeta;
    const key = pose.join(',') + '|' + meta;
    const now = performance.now();
    if (key === this.lastKey && now - this.lastSent < 15000) return;
    try {
      const payload = meta ? [++sequence, ...pose, this.name, meta] : [++sequence, ...pose, this.name];
      this.session.room.player.updateCustomProperties(JSON.stringify(payload));
      this.lastKey = key;
      this.lastSent = now;
    } catch { /* Retry at the next tick. */ }
  }

  visitors(now = performance.now()) {
    return Array.from(this.tracks, ([id, track]) => {
      const [x, y, z, yaw] = sample(track, now);
      const chat = this.latestChat.get(id);
      const meta = track.meta || '';
      return {
        id,
        name: track.name,
        position: [x, y, z],
        yaw,
        speech: chat && now < chat.until ? chat.preview : '',
        meta,
        vehicle: vehicleByMeta.get(meta) || null,
      };
    });
  }

  lost(error) {
    for (const ch of this.channels.values()) ch.onDisconnect?.(error);
    this.status('联机已断开', true, error);
    this.stop();
  }

  stop() {
    if (this.closed) return this.closing;
    this.closed = true;
    clearInterval(this.timer);
    clearTimeout(this.poll);
    for (const ch of this.channels.values()) ch.onDisconnect?.();
    this.channels.clear();
    this.tracks.clear();
    this.localMembers.clear();
    this.latestChat.clear();
    this.rooms.clear();
    const session = this.session;
    this.closing = (async () => {
      if (!session) return;
      try { if (this.ready && session.roomConnected) await session.leaveRoom(); }
      finally { await session.disconnect(); }
    })().catch(() => {});
    return this.closing;
  }
}
