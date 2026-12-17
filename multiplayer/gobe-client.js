// Adapted from splocto's GOBE 14.0.1.300 session lifecycle.
export class GobeSession {
  constructor(sdk, { onState = () => {}, onError = () => {}, onProperties, onMessage, onSendFailed } = {}) {
    this.sdk = sdk;
    this.handlers = { onState, onError, onProperties, onMessage, onSendFailed };
    this.client = null;
    this.room = null;
    this.connected = false;
    this.roomConnected = false;
    this.closed = false;
    this.listeners = [];
    this.roomListeners = [];
    this.disconnectedPlayers = new Set();
    this.connectedPlayers = new Set();
  }

  listen(target, name, callback) {
    const wrapped = (...args) => {
      if (!this.closed) callback(...args);
    };
    target[name](wrapped);
    (target === this.client ? this.listeners : this.roomListeners).push(() => target[name].off(wrapped));
  }

  notify() {
    this.handlers.onState(this);
  }

  async connect(config, timeoutMs = 20000) {
    const clientConfig = {
      appId: config.appId,
      clientId: config.clientId,
      openId: config.openId,
      accessToken: config.accessToken,
      appVersion: config.appVersion || '1.0.0',
    };
    this.playerName = config.playerName;
    this.client = new this.sdk.Client(clientConfig);

    // Fence GOBE 14.0.1.300 post-destroy autoReconnect retries without modifying vendor SDK.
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
      this.cancelRoom?.(new Error('当前账号已在其他客户端登录。'));
      this.clearRoom();
      this.handlers.onError(new Error('当前账号已在其他客户端登录，请断开后重试。'));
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
          if (error) reject(error);
          else resolve();
        };
        const onResult = code => finish(
          code === 0 ? null : Object.assign(new Error('华为联机 SDK 鉴权失败，请检查对应错误码。'), { code }),
        );
        const timer = setTimeout(
          () => finish(new Error('联机初始化超时，未收到华为服务鉴权结果，请检查网络和 CSP 白名单。')),
          timeoutMs,
        );
        this.cancelInit = () => finish(new Error('连接已取消。'));
        this.client.onInitResult(onResult);
        // Wait for onInitResult(0), not just init() Promise resolution.
        this.initTask = Promise.resolve().then(() => this.client.init());
        this.initTask.catch(finish);
      });
      if (this.closed) throw new Error('连接已取消。');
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

  async matchRoom(config, player = this.playerConfig()) {
    try {
      await this.enterRoom(() => this.client.matchRoom(config, player));
    } catch (error) {
      // GOBE can match a recently emptied room which disappears before join confirmation.
      if (Number(error?.code) !== 101117 || this.closed) throw error;
      const page = await this.client.getAvailableRooms({ roomType: config.roomType, offset: 0, limit: 100, sync: true });
      const available = (page.rooms || []).find(room => room.roomType === config.roomType &&
        room.customRoomProperties === config.customRoomProperties && !room.isLock && !room.isPrivate &&
        room.players?.length < config.maxPlayers);
      if (available) {
        try {
          await this.enterRoom(() => this.client.joinRoom(available.roomCode || available.roomId, player));
          return;
        } catch (retryError) {
          if (Number(retryError?.code) !== 101117 || this.closed) throw retryError;
        }
      }
      await this.enterRoom(() => this.client.createRoom({ ...config, roomName: config.roomType }, player));
    }
  }

  async enterRoom(operation, timeoutMs = 15000) {
    this.requireLobby();
    let joinError = null;
    let failWait = () => {};
    const onFailed = error => {
      joinError = error;
      failWait(error);
    };
    this.client.onJoinRoomFailed(onFailed);
    try {
      this.roomTask = Promise.resolve().then(operation);
      const room = await this.roomTask;
      if (this.closed) throw new Error('连接已关闭。');
      this.attachRoom(room);
      this.listen(room, 'onJoinFailed', onFailed);
      await new Promise((resolve, reject) => {
        let settled = false;
        const finish = error => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          room.onConnect.off(onConnected);
          this.cancelRoom = null;
          failWait = () => {};
          if (error) reject(error);
          else resolve();
        };
        const onConnected = player => {
          if (player?.playerId === this.client.playerId) finish();
        };
        const timer = setTimeout(() => finish(new Error('加入房间超时，未收到房间长连接确认。')), timeoutMs);
        room.onConnect(onConnected);
        this.cancelRoom = finish;
        failWait = finish;
        if (this.roomConnected) finish();
        else if (joinError) finish(joinError);
      });
    } catch (error) {
      if (this.room && !this.closed) {
        try {
          await this.client.leaveRoom();
        } catch {
          await this.disconnect().catch(() => {});
        }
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
    this.disconnectedPlayers.clear();
    this.connectedPlayers.clear();
  }

  requireLobby() {
    if (!this.connected || this.closed) throw new Error('请先连接联机服务。');
    if (this.room) throw new Error('请先离开当前房间。');
  }

  attachRoom(room) {
    if (this.closed) return;
    this.room = room;
    this.roomConnected = false;
    this.disconnectedPlayers.clear();
    this.connectedPlayers.clear();

    for (const [name, handler] of [['onUpdateCustomProperties', this.handlers.onProperties],
      ['onRecvFromClient', this.handlers.onMessage], ['onSendToClientFailed', this.handlers.onSendFailed]]) {
      if (handler) this.listen(room, name, info => { if (this.room === room) handler(info); });
    }
    for (const name of ['onJoin', 'onLeave', 'onConnect', 'onDisconnect', 'onRoomPropertiesChange']) {
      if (typeof room[name] !== 'function') continue;
      this.listen(room, name, info => {
        if (this.room !== room) return;
        const playerId = info?.playerId;
        if (playerId && name === 'onConnect') this.connectedPlayers.add(playerId);
        if (playerId && (name === 'onDisconnect' || name === 'onLeave')) this.connectedPlayers.delete(playerId);
        if (playerId && name === 'onDisconnect') this.disconnectedPlayers.add(playerId);
        if (playerId && (name === 'onConnect' || name === 'onLeave')) this.disconnectedPlayers.delete(playerId);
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

    if (typeof room.onDismiss === 'function') {
      this.listen(room, 'onDismiss', () => {
        if (this.room !== room) return;
        this.cancelRoom?.(new Error('房间已解散。'));
        this.clearRoom();
        this.notify();
      });
    }

    this.notify();
  }

  async leaveRoom() {
    if (!this.room) return;
    await this.client.leaveRoom();
    this.clearRoom();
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
      await this.initTask?.catch(() => {});
      await this.roomTask?.catch(() => {});
      if (this.client) await this.client.destroy();
    })();
    return this.disconnectPromise;
  }
}
