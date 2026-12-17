const fatalSendCodes = new Set([90002, 100105, 101101, 101103, 101105, 102005, 102008, 103009]);

// SDK error messages may contain connection details. Expose only our label/code.
export function sdkError(error, message = '华为联机操作失败，请稍后重试。', operation = 'connection') {
  const code = error?.code ?? error?.errorCode;
  return Object.assign(new Error(message), {
    code: Number.isFinite(Number(code)) ? Number(code) : undefined,
    operation,
    recoverable: operation === 'send' && !fatalSendCodes.has(Number(code)),
  });
}

function roomDisconnectError(event) {
  // Never forward CloseEvent.reason or an SDK string; either can contain
  // connection details. Retain only a known failure category and numeric code.
  const detail = typeof event === 'string' ? event.toLowerCase() : '';
  const kind = detail.includes('heartbeat') ? 'heartbeat-timeout'
    : detail.includes('socket error') ? 'socket-error' : 'socket-close';
  const message = kind === 'heartbeat-timeout' ? '华为连接心跳超时，请返回大厅重新连接。'
    : kind === 'socket-error' ? '华为网络连接发生错误，请返回大厅重新连接。'
      : '华为网络连接已关闭，请返回大厅重新连接。';
  const code = Number.isInteger(event?.code) && event.code >= 1000 && event.code <= 4999 ? event.code : undefined;
  return Object.assign(sdkError({ code }, message, 'disconnect'), { kind });
}

export class GobeSession {
  constructor(sdk, { onState = () => {}, onMessage = () => {}, onError = () => {} } = {}, timeouts = {}) {
    this.sdk = sdk;
    this.handlers = { onState, onMessage, onError };
    this.timeouts = { init: 20000, join: 15000, ...timeouts };
    this.client = null;
    this.room = null;
    this.connected = false;
    this.roomConnected = false;
    this.closed = false;
    this.listeners = [];
    this.roomListeners = [];
    this.disconnectedPlayers = new Set();
    this.connectedPlayers = new Set();
    this.entryGeneration = 0;
  }

  listen(target, name, callback) {
    if (typeof target[name] !== 'function') return;
    const wrapped = (...args) => { if (!this.closed) callback(...args); };
    target[name](wrapped);
    (target === this.client ? this.listeners : this.roomListeners).push(() => target[name].off(wrapped));
  }

  notify() { this.handlers.onState(this); }

  async connect(config) {
    if (this.client || this.closed) throw new Error('联机客户端已使用，请等待断开后重试。');
    if (!config.accessToken || config.clientSecret || config.gameSecret) throw new Error('联机凭证格式无效。');
    const clientConfig = {
      appId: config.appId, clientId: config.clientId, openId: config.openId,
      accessToken: config.accessToken, appVersion: '1.0.0',
    };
    if (config.signatureUrl) {
      clientConfig.createSignature = async () => {
        const url = new URL(config.signatureUrl);
        url.searchParams.set('appId', config.appId);
        url.searchParams.set('openId', config.openId);
        const response = await fetch(url, { credentials: 'include', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000) });
        if (!response.ok) throw new Error(`联机签名失败：HTTP ${response.status}`);
        const json = await response.json();
        const data = json.data || json;
        if (typeof data.sign !== 'string' || !data.sign || data.nonce == null || !Number.isFinite(data.timeStamp)) {
          throw new Error('联机签名响应无效。');
        }
        return { sign: data.sign, nonce: data.nonce, timeStamp: data.timeStamp };
      };
    }
    this.playerName = config.playerName;
    let client;
    try { client = this.client = new this.sdk.Client(clientConfig); }
    catch (error) { throw sdkError(error, '无法初始化华为联机客户端，请重试。', 'init'); }
    // Fence the shipped SDK's delayed reconnect tasks after destroy(), without
    // modifying vendor code or allowing an old session to open a new channel.
    for (const name of ['autoReconnect', 'connect']) {
      const original = client[name];
      if (typeof original !== 'function') continue;
      client[name] = (...args) => {
        if (!this.closed) return original.apply(client, args);
        return name === 'autoReconnect' ? Promise.resolve() : Promise.reject(new Error('联机客户端已关闭。'));
      };
    }
    this.listen(client, 'onKickOff', () => {
      this.connected = false;
      this.cancelInit?.(new Error('联机账号已在另一处连接，请重新连接。'));
      this.cancelRoom?.(new Error('联机账号已在另一处连接，请重新连接。'));
      this.clearRoom();
      this.notify();
      this.handlers.onError(sdkError({}, '联机账号已在另一处连接，请重新连接。', 'kick'));
    });
    try {
      await new Promise((resolve, reject) => {
        let settled = false;
        const finish = error => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          client.onInitResult.off(onResult);
          this.cancelInit = null;
          error ? reject(error) : resolve();
        };
        const onResult = code => finish(code === 0 ? null : sdkError({ code }, '华为服务鉴权失败，请重试或联系平台。', 'init'));
        const timer = setTimeout(() => finish(new Error('华为服务鉴权超时，请检查网络后重试。')), this.timeouts.init);
        this.cancelInit = finish;
        client.onInitResult(onResult);
        this.initTask = Promise.resolve().then(() => client.init());
        this.initTask.catch(error => finish(sdkError(error, '华为服务初始化失败，请检查网络后重试。', 'init')));
      });
      if (this.closed) throw new Error('联机连接已取消。');
      this.connected = true;
      this.notify();
    } catch (error) {
      await this.disconnect().catch(() => {});
      throw error;
    }
  }

  playerConfig() {
    return { customPlayerStatus: 0, customPlayerProperties: JSON.stringify({ name: this.playerName }) };
  }

  createRoom(config) {
    return this.enterRoom(() => this.client.createRoom({ ...config, isPrivate: 0, isLock: 0 }, this.playerConfig()));
  }

  joinRoom(code) { return this.enterRoom(() => this.client.joinRoom(code, this.playerConfig())); }

  enterRoom(operation) {
    if (!this.connected || this.closed) return Promise.reject(new Error('请先连接联机服务。'));
    if (this.room || this.entryTask) return Promise.reject(new Error('正在房间中或加入房间中，请先退出。'));
    const generation = ++this.entryGeneration;
    const task = this.performEnter(operation, generation);
    this.entryTask = task;
    task.then(() => { if (this.entryTask === task) this.entryTask = null; }, () => { if (this.entryTask === task) this.entryTask = null; });
    return task;
  }

  async performEnter(operation, generation) {
    const client = this.client;
    let joinError;
    const onFailed = error => {
      joinError = sdkError(error, '加入房间失败，房间可能已满或已关闭。', 'join');
      this.cancelRoom?.(joinError);
    };
    client.onJoinRoomFailed(onFailed);
    try {
      this.roomTask = Promise.resolve().then(operation);
      const room = await this.roomTask;
      if (this.closed || generation !== this.entryGeneration) {
        if (!this.closed) await client.leaveRoom();
        throw new Error('加入房间已取消。');
      }
      this.attachRoom(room);
      await new Promise((resolve, reject) => {
        let settled = false;
        const finish = error => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          room.onConnect.off(connected);
          this.cancelRoom = null;
          error ? reject(error) : resolve();
        };
        const connected = player => { if (player?.playerId === client.playerId) finish(); };
        const timer = setTimeout(() => finish(new Error('加入房间超时，未收到房间连接确认。')), this.timeouts.join);
        this.cancelRoom = finish;
        room.onConnect(connected);
        if (joinError) finish(joinError);
      });
      if (this.closed || generation !== this.entryGeneration || this.room !== room) throw new Error('加入房间已取消。');
    } catch (error) {
      if (this.room && !this.closed) {
        try { await client.leaveRoom(); }
        catch { await this.disconnect().catch(() => {}); }
      }
      this.clearRoom();
      this.notify();
      if (error instanceof Error) throw error;
      throw sdkError(error, '加入房间失败，请刷新房间列表。', 'join');
    } finally {
      client.onJoinRoomFailed.off(onFailed);
    }
  }

  attachRoom(room) {
    this.clearRoom();
    this.room = room;
    this.roomConnected = false;
    for (const name of ['onJoin', 'onLeave', 'onConnect', 'onDisconnect', 'onRoomPropertiesChange', 'onUpdateCustomProperties']) {
      this.listen(room, name, (info, connectionEvent) => {
        if (this.room !== room) return;
        const playerId = info?.playerId;
        if (playerId && name === 'onDisconnect') {
          this.disconnectedPlayers.add(playerId);
          this.connectedPlayers.delete(playerId);
        }
        if (playerId && name === 'onConnect') {
          this.disconnectedPlayers.delete(playerId);
          this.connectedPlayers.add(playerId);
        }
        if (playerId && name === 'onLeave') {
          this.disconnectedPlayers.delete(playerId);
          this.connectedPlayers.delete(playerId);
        }
        if (playerId === this.client.playerId) {
          if (name === 'onConnect') this.roomConnected = true;
          if (name === 'onDisconnect') {
            this.roomConnected = false;
            this.cancelRoom?.(new Error('房间连接已中断，请退出后重新加入。'));
          }
          if (name === 'onLeave') {
            this.cancelRoom?.(new Error('已离开房间。'));
            this.clearRoom();
          }
        }
        this.notify();
        if (!this.closed && name === 'onDisconnect' && playerId === this.client.playerId) {
          this.handlers.onError(roomDisconnectError(connectionEvent));
        }
      });
    }
    this.listen(room, 'onJoinFailed', error => this.cancelRoom?.(sdkError(error, '加入房间失败，请重试。', 'join')));
    this.listen(room, 'onDismiss', () => {
      if (this.room !== room) return;
      this.cancelRoom?.(new Error('房间已解散。'));
      this.clearRoom();
      this.notify();
    });
    this.listen(room, 'onRecvFromClient', message => {
      if (this.room === room && this.roomConnected) this.handlers.onMessage(message);
    });
    this.listen(room, 'onSendToClientFailed', error => {
      if (this.room === room) this.handlers.onError(sdkError(error, '消息未送达，正在等待同步恢复。', 'send'));
    });
    this.notify();
  }

  clearRoom() {
    for (const remove of this.roomListeners.splice(0)) remove();
    this.room = null;
    this.roomConnected = false;
    this.disconnectedPlayers.clear();
    this.connectedPlayers.clear();
  }

  async leaveRoom() {
    ++this.entryGeneration;
    this.cancelRoom?.(new Error('已取消加入房间。'));
    await this.entryTask?.catch(() => {});
    if (this.room) {
      try { await this.client.leaveRoom(); }
      catch (error) { throw sdkError(error, '退出房间失败，请重试。', 'leave'); }
      this.clearRoom();
      this.notify();
    }
  }

  disconnect() {
    if (this.disconnectTask) return this.disconnectTask;
    this.closed = true;
    ++this.entryGeneration;
    this.cancelInit?.(new Error('联机连接已取消。'));
    this.cancelRoom?.(new Error('联机连接已取消。'));
    this.connected = false;
    this.clearRoom();
    for (const remove of this.listeners.splice(0)) remove();
    this.disconnectTask = Promise.resolve().then(async () => {
      await this.initTask?.catch(() => {});
      await this.roomTask?.catch(() => {});
      if (this.client) await this.client.destroy();
    });
    this.notify();
    return this.disconnectTask;
  }
}
