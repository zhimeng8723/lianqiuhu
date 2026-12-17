import { GobeSession } from '../../multiplayer/gobe-client.js';
import { openService } from '../../multiplayer/service.js';

export const MAX_KART_PLAYERS = 5;
const properties = { game: 'lianqiu-kart-race', version: 1 };
const config = {
  roomType: 'lianqiu-kart-race-v1',
  maxPlayers: MAX_KART_PLAYERS,
  customRoomProperties: JSON.stringify(properties),
};
const utf8 = new TextEncoder();

export function parsePacket(raw, limit = 512) {
  if (typeof raw !== 'string' || raw.length > limit || utf8.encode(raw).length > limit) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

function attempt(operation, failed) {
  try {
    Promise.resolve(operation()).catch(failed);
    return true;
  } catch {
    failed();
    return false;
  }
}

// 主动交接或停帧时，SDK 调用返回并不表示房间状态已经改变。
function waitForChange(event, operation, confirmed) {
  return new Promise(resolve => {
    const finish = () => {
      clearTimeout(timer);
      event.off(check);
      resolve();
    };
    const check = () => { if (confirmed()) finish(); };
    const timer = setTimeout(finish, 1500);
    event(check);
    attempt(operation, finish);
  });
}

// 每次匹配只使用一个独立会话，所有回调和定时器均随本次连接失效。
export class KartRoom {
  constructor({ changed, receive, failed, disconnected }, service = openService) {
    this.service = service;
    this.changed = changed;
    this.receive = receive;
    this.failed = failed;
    this.disconnected = disconnected;
    this.abort = new AbortController();
    this.syncing = false;
  }

  async enter(profile, create) {
    const { sdk, config: credentials } = await this.service({ signal: this.abort.signal });
    if (this.closed) return;
    const session = this.session = new GobeSession(sdk, {
      onState: () => this.update(),
      onProperties: () => this.update(),
      onError: error => this.fail(error.message),
      onMessage: ({ roomId, sendPlayerId, msg }) => {
        if (this.room && (!roomId || roomId === this.id)) this.read(sendPlayerId, msg, false);
      },
      onSendFailed: () => this.failed(),
    });
    await session.connect({ ...credentials, playerName: profile.name });
    if (this.closed) return;
    const player = { customPlayerStatus: 1, customPlayerProperties: JSON.stringify(profile) };
    if (create) {
      await session.enterRoom(() => session.client.createRoom({
        ...config, roomName: '练秋湖卡丁车', isLock: 0, isPrivate: 0,
      }, player));
    } else {
      await session.matchRoom({ ...config }, player);
    }
    if (this.closed) return;
    const room = session.room;
    const props = parsePacket(room?.customRoomProperties);
    if (!session.roomConnected || room?.roomType !== config.roomType || Number(room.maxPlayers) !== MAX_KART_PLAYERS ||
        props?.game !== properties.game || props.version !== properties.version || Number(room.isLock) || Number(room.isPrivate)) {
      throw new Error('匹配到的房间已开赛或版本不兼容，请重新匹配。');
    }
    this.selfId = session.client.playerId;
    this.id = room.id || room.roomId;
    this.room = room;
    session.listen(room, 'onStartFrameSync', () => {
      this.syncing = true;
      this.update();
    });
    session.listen(room, 'onStopFrameSync', () => {
      this.syncing = false;
      this.fail('比赛同步已停止，请重新匹配。');
    });
    if (room.onRoomPropertiesChangeFailed) {
      session.listen(room, 'onRoomPropertiesChangeFailed', () => this.fail('锁定房间失败，请重新匹配。'));
    }
    session.listen(room, 'onRecvFrame', frames => {
      if (this.closed || !this.syncing) return;
      for (const frame of (Array.isArray(frames) ? frames : [frames]).slice(-120)) {
        if (!Array.isArray(frame?.frameInfo)) continue;
        for (const entry of frame.frameInfo.slice(0, MAX_KART_PLAYERS)) {
          if (!Array.isArray(entry?.data)) continue;
          for (const raw of entry.data.slice(0, 48)) this.read(entry.playerId, raw, true);
        }
      }
    });
  }

  fail(message) {
    if (!this.closed) this.disconnected(message);
  }

  update() {
    if (this.closed || !this.room) return;
    const { room, roomConnected, connectedPlayers, disconnectedPlayers } = this.session;
    if (room !== this.room || !roomConnected) return this.fail('已离开卡丁车房间，请重新匹配。');
    const players = room.players.filter(p => !disconnectedPlayers.has(p.playerId) &&
      (connectedPlayers.has(p.playerId) || (p.status !== 0 && p.status !== 3)));
    if (room.players.length > MAX_KART_PLAYERS || !players.some(p => p.playerId === this.selfId)) {
      return this.fail('卡丁车房间成员异常，请重新匹配。');
    }
    const lock = Number(room.isLock) ? parsePacket(room.customRoomProperties, 4095) : null;
    if (Number(room.isLock) && (lock?.game !== properties.game || lock.version !== properties.version)) {
      return this.fail('卡丁车房间版本不兼容，请重新匹配。');
    }
    this.changed(players, room.ownerId, players.length === room.players.length, lock);
  }

  select(profile) {
    attempt(() => this.room.player.updateCustomProperties(JSON.stringify(profile)), this.failed);
  }

  lock(grid) {
    const customRoomProperties = JSON.stringify({ ...properties, ...grid });
    attempt(() => this.room.updateRoomProperties({ isLock: 1, customRoomProperties }),
      () => this.fail('锁定房间失败，请重新匹配。'));
  }

  startFrames() {
    attempt(() => this.room.startFrameSync(), () => this.fail('比赛同步启动失败，请重新匹配。'));
  }

  read(senderId, raw, frame) {
    if (this.closed || senderId === this.selfId) return;
    const packet = parsePacket(raw, frame ? 4095 : 512);
    if (Array.isArray(packet) && (packet[2] === 'st') === frame) this.receive(senderId, packet);
  }

  send(packet) {
    const frame = packet[2] === 'st';
    if (this.closed || !this.room || (frame && !this.syncing)) return false;
    const msg = JSON.stringify(packet);
    const limit = frame ? 4095 : 512;
    if (msg.length > limit || utf8.encode(msg).length > limit) return false;
    return attempt(() => frame ? this.room.sendFrame(msg) : this.room.sendToClient({ type: 1, msg }), this.failed);
  }

  close(successor) {
    if (this.closed) return this.closing;
    this.closed = true;
    this.abort.abort();
    const { session, room } = this;
    this.closing = (async () => {
      if (!session) return;
      try {
        if (!session.roomConnected || !session.room) return;
        // 已收到自身 onConnect 但验证未通过时，也要主动释放匹配到的席位。
        if (!room) {
          await session.leaveRoom();
          return;
        }
        if (room !== session.room) return;
        if (room.ownerId === this.selfId && successor) {
          await waitForChange(room.onRoomPropertiesChange,
            () => room.updateRoomProperties({ ownerId: successor }), () => room.ownerId === successor);
        }
        if (!successor && room.ownerId === this.selfId && Number(room.isLock)) {
          if (this.syncing) await waitForChange(room.onStopFrameSync, () => room.stopFrameSync(), () => true);
          await session.client.dismissRoom();
        } else {
          await session.leaveRoom();
        }
      } finally {
        await session.disconnect();
      }
    })().catch(() => {});
    return this.closing;
  }
}
