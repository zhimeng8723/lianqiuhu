const fatalSendCodes = new Set([90002,100105,101101,101103,101105,102005,102008,103009]);
export function transportError(error) {
  return Object.assign(new Error(error?.message || '联机数据发送失败，请检查连接。'), {
    code:error?.code ?? error?.errorCode, operation:'send', recoverable:!fatalSendCodes.has(Number(error?.code ?? error?.errorCode)),
  });
}

export class GobeSession {
  constructor(sdk, { onState = () => {}, onEvent = () => {}, onMessage = () => {}, onFrame = () => {}, onError = () => {} } = {}) {
    this.sdk = sdk;
    this.handlers = { onState, onEvent, onMessage, onFrame, onError };
    this.client = null;
    this.room = null;
    this.connected = false;
    this.roomConnected = false;
    this.frameSyncing = false;
    this.closed = false;
    this.listeners = [];
    this.roomListeners = [];
    this.disconnectedPlayers = new Set();
  }

  listen(target, name, callback) {
    const wrapped = (...args) => { if (!this.closed) callback(...args); };
    target[name](wrapped);
    (target === this.client ? this.listeners : this.roomListeners).push(() => target[name].off(wrapped));
  }

  notify() { this.handlers.onState(this); }

  async connect(config, timeoutMs = 20000) {
    const clientConfig = { appId: config.appId, clientId: config.clientId, openId: config.openId, appVersion: config.appVersion };
    if (config.authMode === 'token') clientConfig.accessToken = config.accessToken;
    else clientConfig.clientSecret = config.clientSecret;
    if (config.signatureUrl) {
      clientConfig.createSignature = async () => {
        const url = new URL(config.signatureUrl, location.href);
        url.searchParams.set('appId', config.appId);
        url.searchParams.set('openId', config.openId);
        const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
        if (!response.ok) throw new Error(`签名接口请求失败：HTTP ${response.status}`);
        const json = await response.json();
        const data = json.data || json;
        if (!data.sign || data.nonce == null || data.timeStamp == null) throw new Error('签名接口缺少 sign、nonce 或 timeStamp。');
        return { sign: data.sign, nonce: data.nonce, timeStamp: data.timeStamp };
      };
    }
    this.playerName = config.playerName;
    this.client = new this.sdk.Client(clientConfig);
    // GOBE 14.0.1.300 can recurse into autoReconnect after destroy() has
    // cleared its shared session. Fence old retries without editing the SDK.
    const client = this.client;
    for (const name of ['autoReconnect', 'connect']) {
      const original = client[name];
      if (typeof original !== 'function') continue;
      client[name] = (...args) => {
        if (!this.closed) return original.apply(client, args);
        return name === 'autoReconnect' ? Promise.resolve() : Promise.reject(new Error('联机客户端已关闭。'));
      };
    }
    this.listen(this.client, 'onKickOff', () => {
      this.connected = false;
      this.cancelRoom?.(new Error('当前玩家已在其他客户端登录。'));
      this.clearRoom();
      this.handlers.onError(new Error('当前玩家已在其他客户端登录，请断开后使用不同 openId 重试。'));
      this.notify();
    });
    try {
      await new Promise((resolve, reject) => {
        let settled = false;
        const finish = error => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          this.cancelInit = null;
          this.client.onInitResult.off(onResult);
          error ? reject(error) : resolve();
        };
        const onResult = code => finish(code === 0 ? null : Object.assign(new Error('华为 SDK 初始化失败，请检查对应错误码。'), { code }));
        const timer = setTimeout(() => finish(new Error('初始化超时，未收到华为服务的鉴权结果。请检查网络和 AGC 配置。')), timeoutMs);
        this.cancelInit = () => finish(new Error('连接已取消。'));
        this.client.onInitResult(onResult);
        // init() 仅表示初始化请求已完成；onInitResult(0) 才表示登录成功。
        this.initTask = Promise.resolve().then(() => this.client.init());
        this.initTask.then(() => {
          if (!this.closed && !this.connected) this.handlers.onEvent('SDK 初始化请求已完成，等待长连接鉴权结果');
        }, () => {});
        this.initTask.catch(finish);
      });
      if (this.closed) throw new Error('连接已取消。');
      this.connected = true;
      this.handlers.onEvent('SDK 鉴权成功');
      this.notify();
    } catch (error) {
      await this.disconnect().catch(() => {});
      throw error;
    }
  }

  playerConfig() {
    return { customPlayerStatus: 0, customPlayerProperties: JSON.stringify({ name: this.playerName }) };
  }

  async createRoom({ roomName, roomType, maxPlayers, customRoomProperties = '' }) {
    await this.enterRoom(() => this.client.createRoom({
      roomName, roomType, maxPlayers, isPrivate: 0, isLock: 0, customRoomProperties,
    }, this.playerConfig()));
  }

  async joinRoom(roomCode) {
    await this.enterRoom(() => this.client.joinRoom(roomCode, this.playerConfig()));
  }

  async enterRoom(operation, timeoutMs = 15000) {
    this.requireLobby();
    let joinError = null;
    let failWait = () => {};
    const onFailed = error => { joinError = error; failWait(error); };
    this.client.onJoinRoomFailed(onFailed);
    try {
      this.roomTask = Promise.resolve().then(operation);
      const room = await this.roomTask;
      if (this.closed) throw new Error('连接已关闭。');
      this.attachRoom(room);
      await new Promise((resolve, reject) => {
        let settled = false;
        const finish = error => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          room.onConnect.off(onConnected);
          this.cancelRoom = null;
          failWait = () => {};
          error ? reject(error) : resolve();
        };
        const onConnected = player => { if (player.playerId === this.client.playerId) finish(); };
        const timer = setTimeout(() => finish(new Error('加入房间超时，未收到房间长连接确认。')), timeoutMs);
        room.onConnect(onConnected);
        this.cancelRoom = finish;
        failWait = finish;
        if (joinError) finish(joinError);
      });
      this.handlers.onEvent(`已确认加入房间 · ${room.roomCode || room.id}`);
    } catch (error) {
      if (this.room && !this.closed) {
        try { await this.client.leaveRoom(); }
        catch { await this.disconnect().catch(() => {}); }
      }
      this.clearRoom();
      this.notify();
      throw error;
    } finally {
      this.client.onJoinRoomFailed.off(onFailed);
    }
  }

  clearRoom() {
    for (const remove of this.roomListeners.splice(0)) remove();
    this.room = null;
    this.roomConnected = false;
    this.frameSyncing = false;
    this.disconnectedPlayers.clear();
  }

  requireLobby() {
    if (!this.connected || this.closed) throw new Error('请先连接服务。');
    if (this.room) throw new Error('请先离开当前房间。');
  }

  attachRoom(room) {
    if (this.closed) return;
    this.room = room;
    this.roomConnected = false;
    this.frameSyncing = Boolean(room.isSyncing);
    this.disconnectedPlayers.clear();
    for (const name of ['onJoin', 'onLeave', 'onConnect', 'onDisconnect', 'onRoomPropertiesChange', 'onUpdateCustomProperties']) {
      this.listen(room, name, info => {
        if (this.room !== room) return;
        const playerId = info?.playerId;
        // The shipped SDK writes status=0 on disconnect despite the type
        // declaration documenting status=3 as offline. Track the actual event.
        if (playerId && name === 'onDisconnect') this.disconnectedPlayers.add(playerId);
        if (playerId && (name === 'onConnect' || name === 'onLeave')) this.disconnectedPlayers.delete(playerId);
        this.handlers.onEvent(`${name}${playerId ? ` · ${playerId}` : ''}`);
        if (playerId === this.client.playerId) {
          if (name === 'onDisconnect') {
            this.roomConnected = false;
            this.cancelRoom?.(new Error('房间长连接已断开。'));
          }
          if (name === 'onConnect') this.roomConnected = true;
          if (name === 'onLeave') {
            this.cancelRoom?.(new Error('已离开房间。'));
            this.clearRoom();
          }
        }
        this.notify();
      });
    }
    this.listen(room, 'onDismiss', () => {
      if (this.room !== room) return;
      this.cancelRoom?.(new Error('房间已解散。'));
      this.clearRoom();
      this.handlers.onEvent('房间已解散');
      this.notify();
    });
    this.listen(room, 'onRecvFromClient', data => {
      if (this.room === room) this.handlers.onMessage(data);
    });
    for (const [event, syncing] of [['onStartFrameSync',true],['onStopFrameSync',false]]) {
      if (typeof room[event] === 'function') this.listen(room,event,() => {
        if (this.room !== room) return;
        this.frameSyncing=syncing;this.notify();
      });
    }
    if (typeof room.onRecvFrame === 'function') this.listen(room,'onRecvFrame',data => {
      if (this.room === room && this.frameSyncing) this.handlers.onFrame(data,room);
    });
    if (typeof room.onRequestFrameError === 'function') this.listen(room,'onRequestFrameError',error => {
      if (this.room === room) this.handlers.onError(transportError(error));
    });
    this.listen(room, 'onSendToClientFailed', error => {
      if (this.room === room) this.handlers.onError(transportError(error));
    });
    this.handlers.onEvent(`等待房间长连接确认 · ${room.roomCode || room.id}`);
    this.notify();
  }

  async refreshRoom() {
    if (!this.room) throw new Error('请先进入房间。');
    await this.room.update();
    if (!this.closed) this.notify();
  }

  sendMessage(text) {
    if (!this.room || !this.roomConnected) throw new Error('请先进入已连接的房间。');
    // type=0 广播给所有成员，包含自己；仅在 SDK 回执事件中显示消息。
    this.room.sendToClient({ type: 0, msg: JSON.stringify({ type: 'demo-message', text, name: this.playerName, sentAt: Date.now() }) });
  }

  async leaveRoom() {
    if (!this.room) return;
    await this.client.leaveRoom();
    this.clearRoom();
    this.handlers.onEvent('已离开房间');
    this.notify();
  }

  disconnect() {
    if (this.disconnectPromise) return this.disconnectPromise;
    this.closed = true;
    this.cancelInit?.();
    this.cancelRoom?.(new Error('连接已关闭。'));
    this.connected = false;
    this.clearRoom();
    for (const remove of this.listeners.splice(0)) remove();
    this.notify();
    this.disconnectPromise = (async () => {
      // SDK 使用共享状态，先等在途初始化结束，再销毁，避免旧请求污染下一次连接。
      await this.initTask?.catch(() => {});
      await this.roomTask?.catch(() => {});
      if (this.client) await this.client.destroy();
    })();
    return this.disconnectPromise;
  }
}
