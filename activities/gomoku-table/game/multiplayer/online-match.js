const VERSION = 1;
const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const encoder = new TextEncoder();
const activePhases = new Set(['starting', 'playing', 'finished']);
const validRun = value => typeof value === 'string' && /^[A-Za-z0-9_-]{8,48}$/.test(value);
const integer = value => Number.isSafeInteger(value) && value >= 0;

// A move is one byte (0..224). Even a full 225-move board fits in one
// 300-character history, keeping the authoritative snapshot below 512 bytes.
export function encodeHistory(moves) {
  const bytes = moves.map(move => move.row * 15 + move.col);
  let encoded = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], b = bytes[i + 1], c = bytes[i + 2];
    encoded += BASE64[a >> 2];
    encoded += BASE64[((a & 3) << 4) | ((b ?? 0) >> 4)];
    if (b !== undefined) encoded += BASE64[((b & 15) << 2) | ((c ?? 0) >> 6)];
    if (c !== undefined) encoded += BASE64[c & 63];
  }
  return encoded;
}

export function decodeHistory(encoded) {
  if (typeof encoded !== 'string' || encoded.length > 300 || encoded.length % 4 === 1 || !/^[A-Za-z0-9+/]*$/.test(encoded)) return null;
  const moves = [];
  let bits = 0, count = 0;
  for (const character of encoded) {
    bits = (bits << 6) | BASE64.indexOf(character);
    count += 6;
    if (count >= 8) {
      count -= 8;
      const point = (bits >> count) & 255;
      if (point >= 225) return null;
      moves.push({ row: Math.floor(point / 15), col: point % 15 });
    }
  }
  if (moves.length > 225 || (bits & ((1 << count) - 1)) !== 0) return null;
  return moves;
}

export class OnlineMatch {
  constructor({ Game, send, onChange = () => {}, onNotice = () => {}, now = Date.now,
    setIntervalImpl = (...args) => globalThis.setInterval(...args),
    clearIntervalImpl = (...args) => globalThis.clearInterval(...args),
    retryMs = 1000, timeoutMs = 15000, startTimeoutMs = 10000 } = {}) {
    if (typeof Game !== 'function' || typeof send !== 'function') throw new TypeError('Game and send are required.');
    this.Game = Game;
    this.send = send;
    this.onChange = onChange;
    this.onNotice = onNotice;
    this.now = now;
    // Browser timer methods require their Window receiver. Default wrappers
    // preserve it even though the injected functions are called as methods.
    this.setInterval = setIntervalImpl;
    this.clearInterval = clearIntervalImpl;
    this.retryMs = retryMs;
    this.timeoutMs = timeoutMs;
    this.startTimeoutMs = startTimeoutMs;
    this.room = null;
    this.timer = null;
    this.destroyed = false;
    this.readySequence = 0;
    this.peerReadySequence = -1;
    this.inputSequence = 0;
    this.requestSequence = 0;
    this.ready = false;
    this.peerReady = false;
    this.lastWarning = -Infinity;
    this._resetRound();
  }

  _resetRound() {
    this.game = new this.Game(15);
    this.phase = 'waiting';
    this.runId = '';
    this.revision = 0;
    this.peerRevision = 0;
    this.lastInput = 0;
    this.pendingInput = null;
    this.proposal = null;
    this.decision = null;
    this.completedDecisions = new Map();
    this.rematchApproved = false;
    this.stage = '';
    this.reason = '';
    this.runOwnerId = '';
    this.runPeerId = '';
    this.lastPeerAt = this.now();
  }

  _ensureTimer() {
    if (this.timer == null && !this.destroyed) {
      this.timer = this.setInterval(() => this._tick(), this.retryMs);
      this.timer?.unref?.();
    }
  }

  _stopTimer() {
    if (this.timer != null) this.clearInterval(this.timer);
    this.timer = null;
  }

  _peer() { return this.room?.players?.find(player => player.id !== this.room.playerId); }

  _bothOnline() {
    const room = this.room;
    return Boolean(room?.connected && room.inRoom && room.roomConnected && room.players?.length === 2 &&
      room.players.every(player => player.online) && room.players.some(player => player.id === room.playerId) &&
      room.players.some(player => player.id === room.ownerId));
  }

  getState() {
    const host = Boolean(this.room?.isHost);
    const localPlayer = this.room?.inRoom ? host ? 1 : 2 : 0;
    const summarize = proposal => proposal ? {
      id: proposal.id, from: proposal.player === localPlayer ? 'self' : 'peer', revision: proposal.revision,
    } : null;
    const blocked = this.pendingInput || this.proposal || this.decision || this.rematchApproved;
    return {
      phase: this.phase, game: this.game, localPlayer, runId: this.runId,
      revision: this.revision, ready: this.ready, peerReady: this.peerReady,
      canStart: host && this.phase === 'waiting' && this.ready && this.peerReady && this._bothOnline(),
      canMove: this.phase === 'playing' && this._bothOnline() && !blocked &&
        this.game.currentPlayer === localPlayer && (!host || this.peerRevision >= this.revision),
      pendingMove: Boolean(this.pendingInput || (host && this.peerRevision < this.revision)),
      undoRequest: this.proposal?.kind === 'u' ? summarize(this.proposal) : null,
      rematchRequest: this.proposal?.kind === 'm' ? summarize(this.proposal) : null,
      reason: this.reason,
    };
  }

  _changed() { if (!this.destroyed) this.onChange(this.getState()); }
  _notice(type, message) { if (!this.destroyed) this.onNotice({ type, message }); }

  _send(message) {
    if (this.destroyed || !this.room?.roomConnected) return false;
    const packet = { g: VERSION, ...message };
    const encoded = JSON.stringify(packet);
    if (encoded.length > 512 || encoder.encode(encoded).length > 512) throw new RangeError('联机消息超过 512 字节。');
    const failed = () => {
      if (this.now() - this.lastWarning > 5000) {
        this.lastWarning = this.now();
        this._notice('recovering', '网络有些波动，正在重试同步。');
      }
    };
    try {
      const result = this.send(packet);
      if (result?.catch) result.catch(failed);
      return true;
    } catch (_) { failed(); return false; }
  }

  setRoom(snapshot) {
    if (this.destroyed) return;
    const previous = this.room;
    const previousId = previous?.roomId || previous?.roomCode || '';
    const nextId = snapshot?.inRoom ? snapshot.roomId || snapshot.roomCode || '' : '';
    this.room = snapshot;
    if (previousId && !nextId && (activePhases.has(this.phase) || this.phase === 'interrupted')) {
      if (this.phase !== 'interrupted') this.abort('房间连接已结束，本局已中断。', false);
      else this._changed();
      return;
    }
    if (previousId !== nextId || (!previous?.inRoom && snapshot?.inRoom)) {
      this._stopTimer();
      this._resetRound();
      this.readySequence = 0;
      this.peerReadySequence = -1;
      this.ready = Boolean(snapshot?.isHost && snapshot?.inRoom);
      this.peerReady = false;
      if (nextId) this._ensureTimer();
      this._changed();
      this._sendReady();
      return;
    }
    if (activePhases.has(this.phase) && (!this._bothOnline() || snapshot.ownerId !== this.runOwnerId ||
      this._peer()?.id !== this.runPeerId)) {
      this.abort(snapshot?.ownerId !== this.runOwnerId ? '房主已变更，请重新创建或加入对局。' : '有玩家离开或断线，本局已中断。');
      return;
    }
    if (this.phase === 'waiting' && previous?.players?.map(player => player.id).sort().join() !== snapshot?.players?.map(player => player.id).sort().join()) {
      this.peerReady = false;
      this.peerReadySequence = -1;
      this.ready = Boolean(snapshot?.isHost);
      this.readySequence++;
    }
    this._changed();
    if (this.phase === 'waiting') this._sendReady();
  }

  _sendReady() {
    if (this.phase === 'waiting' && this._peer()) this._send({ t: 'ready', n: this.readySequence, y: this.ready });
  }

  setReady(value) {
    if (this.phase !== 'waiting' || !this.room?.inRoom) return false;
    this.ready = Boolean(value);
    this.readySequence++;
    this._sendReady();
    this._changed();
    return true;
  }

  start(runId, { rematch = false } = {}) {
    if (!validRun(runId) || !this.room?.isHost || !this._bothOnline() || !this.room.locked || this.room.phase !== 'playing' || this.room.runId !== runId) return false;
    if (rematch ? !this.rematchApproved : !this.getState().canStart) return false;
    this._beginPreparation(runId);
    this.stage = 'prepare';
    this._send({ t: 'prepare', r: runId });
    this._changed();
    return true;
  }

  _beginPreparation(runId) {
    this._resetRound();
    this.runId = runId;
    this.runOwnerId = this.room.ownerId;
    this.runPeerId = this._peer().id;
    this.phase = 'starting';
    this.startedAt = this.now();
    this._ensureTimer();
  }

  _snapshot() {
    this._send({ t: 'state', r: this.runId, v: this.revision, h: encodeHistory(this.game.moves), a: this.lastInput });
  }

  _applySnapshot(message) {
    if (!integer(message.v) || message.v < this.revision || !integer(message.a)) return;
    const moves = decodeHistory(message.h);
    if (!moves) return;
    const next = new this.Game(15);
    for (const move of moves) if (!next.play(move.row, move.col).ok) return;
    if (message.v === this.revision && encodeHistory(this.game.moves) !== message.h) return;
    const previousRevision = this.revision;
    this.game = next;
    this.revision = message.v;
    this.phase = next.winner || next.draw ? 'finished' : 'playing';
    if (this.pendingInput && (message.a >= this.pendingInput.id || message.v > this.pendingInput.revision)) this.pendingInput = null;
    if (this.proposal && message.v > this.proposal.revision) this.proposal = null;
    this._send({ t: 'ack', r: this.runId, v: this.revision });
    if (message.v !== previousRevision) this._notice('board-updated');
    this._changed();
  }

  move(row, col) {
    if (!this.getState().canMove || !this.game.isInside(row, col) || this.game.board[row][col]) return false;
    if (this.room.isHost) {
      this.game.play(row, col);
      this.revision++;
      this.phase = this.game.winner || this.game.draw ? 'finished' : 'playing';
      this._snapshot();
    } else {
      this.pendingInput = { id: ++this.inputSequence, row, col, revision: this.revision };
      this._sendInput();
    }
    this._changed();
    return true;
  }

  _sendInput() {
    const input = this.pendingInput;
    if (input) this._send({ t: 'move', r: this.runId, i: input.id, v: input.revision, x: input.row, y: input.col });
  }

  _receiveMove(message) {
    if (!integer(message.i) || message.i === 0 || !integer(message.v)) return;
    if (message.i <= this.lastInput) { this._snapshot(); return; }
    this.lastInput = message.i;
    this.peerRevision = Math.max(this.peerRevision, Math.min(message.v, this.revision));
    if (this.phase === 'playing' && !this.proposal && !this.decision && !this.rematchApproved &&
      message.v === this.revision && this.game.currentPlayer === 2 && this.game.play(message.x, message.y).ok) {
      this.revision++;
      this.phase = this.game.winner || this.game.draw ? 'finished' : 'playing';
    }
    this._snapshot();
    this._changed();
  }

  requestUndo() { return this._request('u'); }
  requestRematch() { return this._request('m'); }
  respondUndo(accepted) { return this._respond('u', accepted); }
  respondRematch(accepted) { return this._respond('m', accepted); }

  _request(kind) {
    if (!['playing', 'finished'].includes(this.phase) || !this._bothOnline() || this.pendingInput || this.proposal || this.decision || this.rematchApproved ||
      (kind === 'u' && this.game.moves.length === 0)) return false;
    const player = this.room.isHost ? 1 : 2;
    this.proposal = { kind, player, id: `${player}-${++this.requestSequence}`, revision: this.revision, since: this.now() };
    this._sendProposal();
    this._changed();
    return true;
  }

  _sendProposal() {
    const proposal = this.proposal;
    if (!proposal) return;
    if (this.room.isHost) this._send({ t: 'offer', r: this.runId, k: proposal.kind, i: proposal.id, v: proposal.revision, p: proposal.player });
    else if (proposal.player === 2) this._send({ t: 'ask', r: this.runId, k: proposal.kind, i: proposal.id, v: proposal.revision });
  }

  _respond(kind, accepted) {
    const proposal = this.proposal;
    if (!proposal || proposal.kind !== kind || proposal.player === (this.room.isHost ? 1 : 2) || proposal.revision !== this.revision) return false;
    if (this.room.isHost) this._decide(Boolean(accepted));
    else {
      proposal.vote = Boolean(accepted);
      this._sendVote();
    }
    this._changed();
    return true;
  }

  _sendVote() {
    const proposal = this.proposal;
    if (proposal && typeof proposal.vote === 'boolean') this._send({ t: 'vote', r: this.runId, k: proposal.kind, i: proposal.id, v: proposal.revision, y: proposal.vote });
  }

  _decide(accepted) {
    const proposal = this.proposal;
    if (!proposal) return;
    if (proposal.revision !== this.revision) accepted = false;
    if (accepted && proposal.kind === 'u') {
      accepted = this.game.undo();
      if (accepted) { this.revision++; this.phase = 'playing'; }
    }
    if (accepted && proposal.kind === 'm') this.rematchApproved = true;
    this.decision = { t: 'decision', r: this.runId, k: proposal.kind, i: proposal.id, v: this.revision, y: accepted };
    this._rememberDecision(this.decision);
    this.proposal = null;
    this._send(this.decision);
    this._snapshot();
    this._changed();
  }

  receive(message, senderId) {
    if (this.destroyed || !this.room?.inRoom || senderId !== this._peer()?.id || !message || typeof message !== 'object' || message.g !== VERSION) return;
    let serialized;
    try { serialized = JSON.stringify(message); } catch { return; }
    if (serialized.length > 512 || encoder.encode(serialized).length > 512) return;
    const host = this.room.isHost;
    if (message.t === 'ready' && this.phase === 'waiting' && typeof message.y === 'boolean' && integer(message.n)) {
      if (message.n >= this.peerReadySequence) {
        this.peerReadySequence = message.n;
        this.peerReady = message.y;
        this._changed();
      }
      return;
    }
    if (message.t === 'prepare' && !host && validRun(message.r) && this._bothOnline() && this.room.locked && this.room.phase === 'playing' && this.room.runId === message.r) {
      if (message.r === this.runId && this.phase === 'starting') {
        this._send({ t: 'prepared', r: this.runId });
      } else if ((this.phase === 'waiting' && this.ready) || this.rematchApproved) {
        this._beginPreparation(message.r);
        this.stage = 'prepared';
        this._send({ t: 'prepared', r: this.runId });
        this._changed();
      }
      return;
    }
    if (!validRun(message.r) || message.r !== this.runId || !activePhases.has(this.phase) ||
      this.room.ownerId !== this.runOwnerId || senderId !== this.runPeerId) return;
    const acceptedTypes = new Set(['prepared', 'begin', 'begun', 'state', 'ack', 'ping', 'move', 'ask', 'offer', 'vote', 'decision', 'decision-ack', 'stop']);
    if (!acceptedTypes.has(message.t)) return;
    this.lastPeerAt = this.now();
    if (message.t === 'stop') { this.abort('对手已结束本次联机对局。', false); return; }
    if (message.t === 'prepared' && host && this.phase === 'starting') {
      this.stage = 'begin';
      this._send({ t: 'begin', r: this.runId });
    } else if (message.t === 'begin' && !host) {
      if (this.phase === 'starting') { this.phase = 'playing'; this.stage = 'begun'; this._changed(); }
      this._send({ t: 'begun', r: this.runId });
    } else if (message.t === 'begun' && host && this.phase === 'starting') {
      this.phase = 'playing';
      this.stage = '';
      this._snapshot();
      this._changed();
    } else if (message.t === 'state' && !host && this.phase !== 'starting') this._applySnapshot(message);
    else if (['ack', 'ping'].includes(message.t) && host && integer(message.v) && message.v <= this.revision) {
      this.peerRevision = Math.max(this.peerRevision, message.v);
      if (message.v < this.revision) this._snapshot();
      this._changed();
    } else if (message.t === 'move' && host) this._receiveMove(message);
    else if (message.t === 'ask' && host) this._receiveAsk(message);
    else if (message.t === 'offer' && !host) this._receiveOffer(message);
    else if (message.t === 'vote' && host && this.proposal?.player === 1 && this.proposal.id === message.i &&
      this.proposal.kind === message.k && this.proposal.revision === message.v && typeof message.y === 'boolean') this._decide(message.y);
    else if (message.t === 'decision' && !host) this._receiveDecision(message);
    else if (message.t === 'decision-ack' && host && this.decision?.i === message.i) {
      const rematch = this.decision.k === 'm' && this.decision.y;
      this.decision = null;
      this._changed();
      if (rematch) this._notice('rematch-approved', '双方已同意，正在准备新的一局。');
    }
  }

  _receiveAsk(message) {
    if (!['u', 'm'].includes(message.k) || typeof message.i !== 'string' || !/^2-\d{1,10}$/.test(message.i) || !integer(message.v)) return;
    if (this.completedDecisions.has(message.i)) { this._send(this.completedDecisions.get(message.i)); return; }
    if (this.proposal?.id === message.i) { this._sendProposal(); return; }
    if (message.v !== this.revision || this.proposal || this.decision || this.rematchApproved || !['playing', 'finished'].includes(this.phase) ||
      (message.k === 'u' && !this.game.moves.length)) {
      const rejected = { t: 'decision', r: this.runId, k: message.k, i: message.i, v: this.revision, y: false };
      this._rememberDecision(rejected);
      this._send(rejected);
      this._snapshot();
      return;
    }
    this.proposal = { kind: message.k, id: message.i, player: 2, revision: message.v, since: this.now() };
    this._sendProposal();
    this._changed();
  }

  _receiveOffer(message) {
    if (!['u', 'm'].includes(message.k) || ![1, 2].includes(message.p) || typeof message.i !== 'string' ||
      !new RegExp(`^${message.p}-\\d{1,10}$`).test(message.i) || message.v !== this.revision) return;
    if (this.completedDecisions.has(message.i)) {
      this._send({ t: 'decision-ack', r: this.runId, i: message.i });
      return;
    }
    if (this.proposal?.id !== message.i) this.proposal = {
      kind: message.k, id: message.i, player: message.p, revision: message.v, since: this.now(),
    };
    this._sendVote();
    this._changed();
  }

  _receiveDecision(message) {
    if (!['u', 'm'].includes(message.k) || typeof message.i !== 'string' || !/^[12]-\d{1,10}$/.test(message.i) || !integer(message.v) || typeof message.y !== 'boolean') return;
    this._rememberDecision(message);
    if (this.proposal?.id === message.i) {
      this.proposal = null;
      if (message.k === 'm' && message.y) {
        this.rematchApproved = true;
        this._notice('rematch-waiting', '双方已同意，等待房主开启新的一局。');
      } else this._notice(message.y ? 'request-accepted' : 'request-declined', message.y ? '对方已同意悔棋。' : '本次请求未通过，继续这盘吧。');
    }
    this._send({ t: 'decision-ack', r: this.runId, i: message.i });
    this._changed();
  }

  _rememberDecision(message) {
    this.completedDecisions.set(message.i, message);
    while (this.completedDecisions.size > 32) this.completedDecisions.delete(this.completedDecisions.keys().next().value);
  }

  _tick() {
    if (this.destroyed) return;
    if (this.phase === 'waiting') { this._sendReady(); return; }
    if (!activePhases.has(this.phase)) return;
    if (this.now() - this.lastPeerAt >= this.timeoutMs || (this.phase === 'starting' && this.now() - this.startedAt >= this.startTimeoutMs)) {
      this.abort('持续未收到对手同步，请返回大厅重新连接。');
      return;
    }
    if (this.phase === 'starting') {
      this._send({ t: this.stage, r: this.runId });
      return;
    }
    if (this.proposal && this.now() - this.proposal.since >= this.timeoutMs) {
      if (this.room.isHost) this._decide(false);
      else { this.proposal = null; this._notice('request-timeout', '请求等待超时，请稍后再试。'); this._changed(); }
    }
    if (this.room.isHost) {
      this._snapshot();
      if (this.decision) this._send(this.decision);
    } else {
      this._send({ t: 'ping', r: this.runId, v: this.revision });
      this._sendInput();
      this._sendVote();
    }
    this._sendProposal();
  }

  returnToLobby() {
    if (this.room?.inRoom && (this.room.locked || this.room.phase !== 'waiting')) return false;
    this._resetRound();
    this.ready = Boolean(this.room?.inRoom && this.room.isHost);
    this.peerReady = false;
    this.readySequence++;
    if (this.room?.inRoom) { this._ensureTimer(); this._sendReady(); }
    else this._stopTimer();
    this._changed();
    return true;
  }

  abort(reason = '联机对局已中断。', notifyPeer = true) {
    if (this.destroyed || this.phase === 'interrupted') return;
    if (notifyPeer && this.runId) this._send({ t: 'stop', r: this.runId });
    this.phase = 'interrupted';
    this.reason = reason;
    this.pendingInput = null;
    this.proposal = null;
    this.decision = null;
    this.rematchApproved = false;
    this._stopTimer();
    this._changed();
    this._notice('interrupted', reason);
  }

  destroy() {
    this._stopTimer();
    this.destroyed = true;
    this.pendingInput = null;
    this.proposal = null;
    this.decision = null;
  }
}
