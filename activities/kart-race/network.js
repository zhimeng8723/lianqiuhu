// 独立卡丁车房间允许 1~5 名真人开赛，不补 AI。房主锁定名单、赛道和成绩。
// 选车与自动准备由带版本号的成员属性确认。离房者退出比赛，余下车手继续。
import { VEHICLE_IDS } from './models.js';
import { FINISH_GRACE_MS } from './physics.js';
import { isTrap } from './items.js';
import { KartRoom, MAX_KART_PLAYERS, parsePacket } from './room.js';

export { FINISH_GRACE_MS, MAX_KART_PLAYERS };
export const TARGET_RACE_HZ = 30;
export const BASE_SYNC_INTERVAL_MS = 33; // ~30 Hz
const BACKOFF_STEPS_MS = [33, 50, 67, 100]; // 30Hz -> 20Hz -> 15Hz -> 10Hz 自适应阶梯
const COUNTDOWN_MS = 3200;
const PEER_STALE_MS = 10000;
const PREPARE_TIMEOUT_MS = 12000;

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function round1(n) {
  return Math.round((Number(n) || 0) * 10) / 10;
}

function newRunId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join('-');
}

function vehicleToIndex(vehicleId) {
  const idx = VEHICLE_IDS.indexOf(vehicleId);
  return idx >= 0 ? idx : 1;
}

function indexToVehicle(idx) {
  return VEHICLE_IDS[idx] || 'shuttle';
}

function readMember(player, previous) {
  const p = parsePacket(player.customPlayerProperties);
  if (!Number.isSafeInteger(p?.prefVer) || p.prefVer < 1 || !VEHICLE_IDS.includes(p.vehicle) ||
      typeof p.name !== 'string' || !['inner', 'outer'].includes(p.trackId)) return previous;
  if (previous && p.prefVer <= previous.prefVer) return previous;
  return {
    id: player.playerId,
    name: p.name.slice(0, 16),
    vehicle: p.vehicle,
    trackId: p.trackId,
    ready: p.ready === true,
    prefVer: p.prefVer,
    finished: false,
    finishTimeMs: null,
  };
}

export class KartRoomSession {
  constructor({
    name = '车手',
    vehicle = 'shuttle',
    trackId = 'outer',
    onLobbyChange = () => {},
    onRaceStart = () => {},
    onRemoteItem = () => {},
    onFinishWait = () => {},
    onRaceEnd = () => {},
    onError = () => {},
  }, service) {
    this.connection = new KartRoom({
      changed: (...args) => this.reconcileMembers(...args),
      receive: (senderId, packet) => this.handleMessage(senderId, packet),
      failed: () => this.handleSendFailed(),
      disconnected: message => this.fail(message),
    }, service);
    this.name = String(name || '车手').slice(0, 16);
    this.vehicle = VEHICLE_IDS.includes(vehicle) ? vehicle : 'shuttle';
    this.trackId = trackId === 'inner' ? 'inner' : 'outer';
    this.handlers = { onLobbyChange, onRaceStart, onRemoteItem, onFinishWait, onRaceEnd, onError };

    this.phase = 'idle';
    this.members = new Map();
    this.remoteStates = new Map();
    this.prefVer = 1;
    this.ready = true;
    this.confirmed = new Set();
    this.seq = 0;
    this.itemSeq = 0;
    this.seenItemSeq = new Map();
    this.closed = false;
    this.settled = false;

    // 30 Hz 自适应发送控制
    this.backoffIndex = 0;
    this.lastSendFailedAt = 0;
    this.lastStateSendAt = -Infinity;
    this.sentTimestamps = [];
    this.currentHz = 0;
    this.stateProvider = null;
  }

  get isHost() {
    return Boolean(this.hostId && this.hostId === this.selfId);
  }

  get targetIntervalMs() {
    return BACKOFF_STEPS_MS[this.backoffIndex] || BASE_SYNC_INTERVAL_MS;
  }

  get peerIds() {
    const out = [];
    for (const id of this.members.keys()) {
      if (id !== this.selfId) out.push(id);
    }
    return out;
  }

  getRosterList() {
    return [...this.members.values()].sort((a, b) => {
      if (a.id === this.hostId) return -1;
      if (b.id === this.hostId) return 1;
      return a.id < b.id ? -1 : 1;
    });
  }

  profile() {
    const { name, vehicle, trackId, ready, prefVer } = this;
    return { name, vehicle, trackId, ready, prefVer };
  }

  async autoMatch({ create = false } = {}) {
    if (this.closed || this.phase !== 'idle') return;
    this.phase = 'joining';
    this.matchTimer = setTimeout(() => this.fail('匹配超时，请重新匹配。'), 35000);
    try {
      await this.connection.enter(this.profile(), create);
      if (this.closed) return;
      this.selfId = this.connection.selfId;
      this.lobbyId = this.connection.id;
      this.phase = 'lobby';
      this.maintTimer = setInterval(() => this.tickMaintenance(), 500);
      this.connection.update();
    } catch (error) {
      if (!this.closed) this.fail(error.message || '卡丁车匹配失败，请重试。');
    } finally {
      clearTimeout(this.matchTimer);
    }
  }

  emitLobby() {
    this.handlers.onLobbyChange({
      phase: this.phase,
      lobbyId: this.connection.room.roomCode || this.lobbyId,
      hostId: this.hostId,
      isHost: this.isHost,
      trackId: this.trackId,
      members: this.getRosterList(),
      selfId: this.selfId,
      canStart: this.canStart,
    });
  }

  get canStart() {
    return this.phase === 'lobby' && this.isHost && this.allConnected &&
      this.members.get(this.selfId)?.prefVer === this.prefVer && [...this.members.values()].every(m => m.ready);
  }

  select() {
    this.prefVer++;
    this.emitLobby();
    this.connection.select(this.profile());
  }

  setVehicle(vehicle) {
    if (this.phase !== 'lobby' || !VEHICLE_IDS.includes(vehicle) || vehicle === this.vehicle) return;
    this.vehicle = vehicle;
    this.select();
  }

  setTrack(trackId) {
    if (this.phase !== 'lobby' || !this.isHost || trackId === this.trackId) return;
    this.trackId = trackId === 'inner' ? 'inner' : 'outer';
    this.select();
  }

  toggleReady() {
    if (this.phase !== 'lobby' || this.isHost) return;
    this.ready = !this.ready;
    this.select();
  }

  reconcileMembers(players, ownerId, allConnected, lock) {
    if (this.closed || this.settled) return;
    const ids = new Set(players.map(p => p.playerId));
    if (this.phase === 'racing' || this.phase === 'countdown') {
      // 主动退出由 SDK 交接，掉线时先由仍在比赛的最小 ID 接管结算。
      for (const id of this.members.keys()) {
        if (!ids.has(id)) {
          this.members.delete(id);
          this.remoteStates.delete(id);
        }
      }
      if (this.members.has(ownerId)) this.hostId = ownerId;
      else if (!this.members.has(this.hostId)) this.hostId = [...this.members.keys()].sort()[0];
      this.checkRaceSettlement();
      return;
    }
    if (this.phase === 'preparing') {
      if (this.hostId !== ownerId || this.members.size !== ids.size || this.peerIds.some(id => !ids.has(id))) {
        return this.fail('开赛前成员已变化，请重新匹配。');
      }
      return this.prepare();
    }
    const members = new Map();
    for (const player of players) {
      const member = readMember(player, this.members.get(player.playerId));
      if (member) members.set(member.id, member);
    }
    this.members = members;
    this.hostId = ownerId;
    this.allConnected = allConnected && members.size === players.length;
    const host = members.get(ownerId);
    if (host && (!this.isHost || host.prefVer === this.prefVer)) this.trackId = host.trackId;
    if (lock) {
      if (!this.allConnected || !host || typeof lock.run !== 'string' || lock.run.length > 64 || !lock.run ||
          (this.isHost && this.requestedRun !== lock.run) || this.members.get(this.selfId)?.prefVer !== this.prefVer ||
          JSON.stringify(this.grid()) !== JSON.stringify(lock.grid) || this.trackId !== lock.trackId ||
          !this.getRosterList().every(m => m.ready)) {
        return this.fail('开赛名单或选车已变化，请重新匹配。');
      }
      this.runId = lock.run;
      this.phase = 'preparing';
      this.deadline = performance.now() + PREPARE_TIMEOUT_MS;
      this.emitLobby();
      if (this.members.size === 1) return this.beginCountdown(COUNTDOWN_MS);
      if (this.isHost) this.connection.startFrames();
      this.prepare();
    } else {
      this.emitLobby();
    }
  }

  grid() {
    return this.getRosterList().map(m => [m.id, m.prefVer]);
  }

  startRace() {
    if (!this.canStart || this.closed) return false;
    this.phase = 'locking';
    this.requestedRun = newRunId();
    this.deadline = performance.now() + PREPARE_TIMEOUT_MS;
    this.emitLobby();
    this.connection.lock({ run: this.requestedRun, trackId: this.trackId, grid: this.grid() });
    return true;
  }

  prepare() {
    if (this.phase !== 'preparing' || !this.connection.syncing) return;
    if (!this.isHost) {
      this.send('ready');
    } else if (this.peerIds.every(id => this.confirmed.has(id))) {
      this.beginCountdown(COUNTDOWN_MS);
      this.send('start', COUNTDOWN_MS);
    }
  }

  beginCountdown(countdownMs) {
    this.phase = 'countdown';
    this.startAtPerf = performance.now() + countdownMs;
    const slots = this.getRosterList();
    slots.forEach((member, index) => { member.slotIndex = index; });
    this.slots = slots;
    this.syncTimer = setInterval(() => this.tickSync(), 16);
    this.handlers.onRaceStart({
      runId: this.runId,
      trackId: this.trackId,
      countdownMs,
      startAtPerf: this.startAtPerf,
      slots,
      selfId: this.selfId,
    });
  }

  send(tag, ...values) {
    if (this.members.size < 2 || this.closed) return;
    this.connection.send(['kr', this.lobbyId, tag, this.runId, ...values]);
  }

  setCountdownProvider(provider) {
    this.stateProvider = provider;
  }

  setRacingActive(provider) {
    this.stateProvider = provider;
    if (this.phase === 'countdown') this.phase = 'racing';
  }

  sendItemEvent(payload) {
    if (this.closed || this.phase !== 'racing' || !this.runId || !this.peerIds.length) return;
    const values = [
      ++this.itemSeq,
      payload.type,
      round2(payload.x || 0),
      round2(payload.y || 0),
      round2(payload.z || 0),
      round2(payload.yaw || 0),
      payload.boxId ?? -1,
    ];
    if (payload.type === 'ice') values.push(payload.targetId);
    this.send('item', ...values);
  }

  reportLocalFinish(finishTimeMs) {
    if (this.closed || this.phase !== 'racing' || this.settled || this.expireFinishWindow()) return;
    const me = this.members.get(this.selfId);
    if (!me || me.finished || !Number.isSafeInteger(Math.round(finishTimeMs)) || finishTimeMs < 0) return;
    me.finished = true;
    me.finishTimeMs = Math.round(finishTimeMs);
    this.send('fin', me.finishTimeMs);
    this.checkRaceSettlement();
  }

  handleMessage(senderId, packet) {
    if (this.closed || this.settled || !this.runId || senderId === this.selfId || !this.members.has(senderId) ||
        !Array.isArray(packet) || packet[0] !== 'kr' || packet[1] !== this.lobbyId || packet[3] !== this.runId) return;
    const tag = packet[2];
    const now = performance.now();
    if (tag === 'ready' && this.isHost) {
      if (this.phase === 'preparing') {
        this.confirmed.add(senderId);
        this.prepare();
      } else if (this.startAtPerf > now) {
        this.send('start', Math.ceil(this.startAtPerf - now));
      }
      return;
    }
    if (tag === 'start' && this.phase === 'preparing' && senderId === this.hostId && this.connection.syncing) {
      if (Number.isInteger(packet[4]) && packet[4] > 0 && packet[4] <= COUNTDOWN_MS) this.beginCountdown(packet[4]);
      return;
    }
    if (this.expireFinishWindow(now)) return;

    if (tag === 'st' && (this.phase === 'countdown' || this.phase === 'racing')) {
      const [, , , , seq, x, y, z, yaw, speedMs, steer, driftDir, boostFlag, lap, progress, vIdx, finMs] = packet;
      if (!Number.isSafeInteger(seq) || seq <= 0 || ![x, y, z, yaw, speedMs, steer, progress].every(Number.isFinite) ||
          Math.max(Math.abs(x), Math.abs(y), Math.abs(z), Math.abs(progress)) > 1e6 || Math.abs(speedMs) > 1000 ||
          !Number.isInteger(lap) || lap < 1 || lap > 3 || !Number.isSafeInteger(finMs) || finMs < -1 ||
          (finMs >= 0 && this.phase !== 'racing') || !Number.isInteger(vIdx) ||
          VEHICLE_IDS[vIdx] !== this.members.get(senderId).vehicle) return;
      const existing = this.remoteStates.get(senderId);
      if (existing && seq <= existing.seq) return;
      const member = this.members.get(senderId);
      const sample = {
        x,
        y,
        z,
        yaw,
        speedMs,
        steer: Number(steer) || 0,
        driftDir: Number(driftDir) || 0,
        boosting: Boolean(boostFlag & 1),
        shielded: Boolean(boostFlag & 2),
        iceLocked: Boolean(boostFlag & 4),
        lap: Math.max(1, Number(lap) || 1),
        totalProgress: progress,
        vehicle: indexToVehicle(vIdx),
        finished: member.finished || finMs >= 0,
        finishTimeMs: member.finishTimeMs ?? (finMs >= 0 ? finMs : null),
      };
      const prev = existing ? this.sampleRemote(senderId, now) || existing.curr : sample;
      const durationMs = existing ? Math.max(25, Math.min(220, now - existing.arrivedAt)) : 33;
      this.remoteStates.set(senderId, {
        seq,
        prev,
        curr: sample,
        arrivedAt: now,
        durationMs,
        lastSeenAt: now,
      });
      if (sample.finished && !member.finished) {
        member.finished = true;
        member.finishTimeMs = sample.finishTimeMs;
        this.checkRaceSettlement();
      }
      return;
    }

    if (tag === 'item' && this.phase === 'racing') {
      const [, , , , seq, type, x, y, z, yaw, boxId, targetId] = packet;
      if (!Number.isSafeInteger(seq) || this.members.get(senderId).finished) return;
      if (seq <= (this.seenItemSeq.get(senderId) || 0)) return;
      if (type === 'box') {
        if (!Number.isInteger(boxId) || boxId < 0 || boxId >= 36) return;
      } else if (isTrap(type)) {
        if (![x, y, z, yaw].every(Number.isFinite)) return;
      } else if (type === 'ice') {
        if (targetId === senderId || !this.members.has(targetId)) return;
      } else if (type !== 'emp' && type !== 'gust' && type !== 'thunder') return;
      this.seenItemSeq.set(senderId, seq);
      this.handlers.onRemoteItem({ senderId, type, x, y, z, yaw, boxId, targetId });
      return;
    }

    if (tag === 'fin' && this.phase === 'racing') {
      const finMs = packet[4];
      if (!Number.isSafeInteger(finMs) || finMs < 0) return;
      const m = this.members.get(senderId);
      if (m && !m.finished) {
        m.finished = true;
        m.finishTimeMs = finMs;
        this.checkRaceSettlement();
      }
      return;
    }

    if (tag === 'fwait' && senderId === this.hostId && this.phase === 'racing') {
      const remainMs = packet[4];
      if (!this.finishDeadlineAt && Number.isSafeInteger(remainMs) && remainMs > 0 && remainMs <= FINISH_GRACE_MS) {
        this.finishDeadlineAt = now + remainMs;
        this.handlers.onFinishWait({ remainMs, finishDeadlineAt: this.finishDeadlineAt });
      }
      return;
    }

    if (tag === 'end' && senderId === this.hostId && this.phase === 'racing') {
      this.applySettlement(packet[4]);
    }
  }

  sampleRemote(playerId, now = performance.now()) {
    const rec = this.remoteStates.get(playerId);
    if (!rec) return null;
    const elapsed = now - rec.arrivedAt;
    const t = Math.max(0, Math.min(1, elapsed / rec.durationMs));
    const a = rec.prev;
    const b = rec.curr;
    const dyaw = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw));
    let x = a.x + (b.x - a.x) * t;
    let y = a.y + (b.y - a.y) * t;
    let z = a.z + (b.z - a.z) * t;
    const yaw = a.yaw + dyaw * t;
    // 超过采样窗口后做短时速度外推（上限 90ms），避免 30Hz 帧间偶发抖动
    if (elapsed > rec.durationMs) {
      const extraSec = Math.min(0.09, (elapsed - rec.durationMs) / 1000);
      x += Math.sin(yaw) * b.speedMs * extraSec;
      z -= Math.cos(yaw) * b.speedMs * extraSec;
    }
    return {
      ...b,
      ageMs: elapsed,
      x,
      y,
      z,
      yaw,
    };
  }

  getAllRemoteSnapshots(now = performance.now()) {
    const out = [];
    for (const [id, member] of this.members) {
      if (id === this.selfId) continue;
      const state = this.sampleRemote(id, now);
      if (state) {
        out.push({ id, name: member.name, slotIndex: member.slotIndex, ...state });
      }
    }
    return out;
  }

  tickSync() {
    if (this.closed || (this.phase !== 'countdown' && this.phase !== 'racing') || !this.stateProvider) return;
    if (this.members.size < 2) {
      this.currentHz = 0;
      return;
    }
    const now = performance.now();
    // 连续 3 秒未遇到流控则逐步恢复回 30 Hz
    if (this.backoffIndex > 0 && now - this.lastSendFailedAt > 3000) {
      this.backoffIndex = Math.max(0, this.backoffIndex - 1);
      this.lastSendFailedAt = now;
    }
    if (now - this.lastStateSendAt < this.targetIntervalMs) return;
    const st = this.stateProvider();
    if (!st) return;

    const flags = (st.boostRemainingSec > 0 || st.miniTurboSec > 0 ? 1 : 0) |
      (st.shieldRemainingSec > 0 ? 2 : 0) | (st.ice ? 4 : 0);
    const payload = [
      'kr',
      this.lobbyId,
      'st',
      this.runId,
      ++this.seq,
      round2(st.x),
      round2(st.y),
      round2(st.z),
      round2(st.yaw),
      round2(st.speedMs),
      round2(st.steer),
      st.driftDir || 0,
      flags,
      st.lap || 1,
      round1(st.totalProgress || 0),
      vehicleToIndex(st.vehicle),
      st.finished ? Math.round(st.finishTimeMs ?? 0) : -1,
    ];
    this.lastStateSendAt = now;
    if (this.connection.send(payload)) {
      this.sentTimestamps.push(now);
      while (this.sentTimestamps.length && now - this.sentTimestamps[0] > 1000) {
        this.sentTimestamps.shift();
      }
      this.currentHz = this.sentTimestamps.length;
    }
  }

  handleSendFailed() {
    this.lastSendFailedAt = performance.now();
    if (this.backoffIndex < BACKOFF_STEPS_MS.length - 1) {
      this.backoffIndex += 1;
    }
  }

  tickMaintenance() {
    if (this.closed) return;
    const now = performance.now();
    if (this.phase === 'lobby') {
      const pending = this.members.get(this.selfId)?.prefVer !== this.prefVer;
      if (pending || !this.members.has(this.hostId) || !this.allConnected) {
        this.lobbyDeadline ??= now + PREPARE_TIMEOUT_MS;
        if (now >= this.lobbyDeadline) return this.fail('房间成员同步超时，请重新匹配。');
        if (pending) this.connection.select(this.profile());
      } else {
        this.lobbyDeadline = null;
      }
    } else if (this.phase === 'locking' || this.phase === 'preparing') {
      if (now >= this.deadline) return this.fail('开赛同步超时，请重新匹配。');
      this.prepare();
    } else if (this.phase === 'racing') {
      if (this.expireFinishWindow(now)) return;
      if (!this.isHost && now > (this.finishDeadlineAt ?? Infinity) + PEER_STALE_MS) {
        return this.fail('等待成绩超时，请重新匹配。');
      }
      for (const id of this.peerIds) {
        if (now - (this.remoteStates.get(id)?.lastSeenAt ?? this.startAtPerf) > PEER_STALE_MS) {
          return this.fail('车手同步超时，请重新匹配。');
        }
      }
    } else if (this.settled) {
      if (this.finalPacket && now < this.repeatUntil) this.send('end', this.finalPacket);
      else this.close();
    }
  }

  expireFinishWindow(now = performance.now()) {
    if (!this.isHost || this.settled || this.finishDeadlineAt == null || now < this.finishDeadlineAt) return false;
    this.finalizeAsHost();
    return true;
  }

  checkRaceSettlement() {
    if (!this.isHost || this.settled || !this.runId) return;
    const all = this.getRosterList();
    const anyFinished = all.some(m => m.finished);
    const allFinished = all.length > 0 && all.every(m => m.finished);
    if (allFinished) {
      this.finalizeAsHost();
    } else if (anyFinished && !this.finishDeadlineAt) {
      this.finishDeadlineAt = performance.now() + FINISH_GRACE_MS;
      this.send('fwait', FINISH_GRACE_MS);
      this.handlers.onFinishWait({ remainMs: FINISH_GRACE_MS, finishDeadlineAt: this.finishDeadlineAt });
    }
  }

  finalizeAsHost() {
    if (this.settled) return;
    const list = this.getRosterList()
      .map(m => ({
        slotIndex: m.slotIndex,
        finished: m.finished,
        finishTimeMs: m.finishTimeMs,
        progress: m.id === this.selfId ? this.stateProvider?.()?.totalProgress || 0 : this.remoteStates.get(m.id)?.curr?.totalProgress || 0,
      }))
      .sort((a, b) => {
        if (a.finished && b.finished) return a.finishTimeMs - b.finishTimeMs;
        if (a.finished !== b.finished) return a.finished ? -1 : 1;
        return b.progress - a.progress;
      });
    // 座次在锁房时固定，成绩无需重复携带长昵称和玩家 ID。
    const packed = list.map(r => [r.slotIndex, r.finished ? r.finishTimeMs : -1]);
    this.finalPacket = packed;
    this.repeatUntil = performance.now() + 2000;
    this.send('end', packed);
    this.applySettlement(packed);
  }

  applySettlement(packed) {
    if (this.settled || !Array.isArray(packed) || !packed.length || packed.length > this.slots.length) return;
    const results = [];
    for (const row of packed) {
      if (!Array.isArray(row) || row.length !== 2) return;
      const [index, finMs] = row;
      const member = this.slots[index];
      if (!Number.isInteger(index) || !member || results.some(r => r.id === member.id) ||
          !Number.isSafeInteger(finMs) || finMs < -1) return;
      results.push({
        id: member.id, name: member.name, vehicle: member.vehicle,
        finished: finMs >= 0, finishTimeMs: finMs >= 0 ? finMs : null, rank: results.length + 1,
      });
    }
    if (!results.some(r => r.id === this.selfId)) return;
    this.settled = true;
    this.phase = 'ended';
    clearInterval(this.syncTimer);
    this.handlers.onRaceEnd({ runId: this.runId, results });
  }

  fail(message) {
    if (this.closed || this.settled) return;
    this.close();
    this.handlers.onError(message);
  }

  close() {
    if (this.closed) return this.closing;
    this.closed = true;
    clearTimeout(this.matchTimer);
    clearInterval(this.syncTimer);
    clearInterval(this.maintTimer);
    this.stateProvider = null;
    const successor = !this.settled && this.isHost && ['lobby', 'racing', 'countdown'].includes(this.phase)
      ? this.peerIds.sort()[0] : null;
    this.closing = this.connection.close(successor);
    return this.closing;
  }
}
