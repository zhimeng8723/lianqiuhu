const assert = require('node:assert/strict');

function signal() {
  const listeners = new Set();
  const on = callback => listeners.add(callback);
  on.off = callback => listeners.delete(callback);
  on.emit = data => [...listeners].forEach(callback => callback(data));
  return on;
}

function createGobeFixture() {
  const rooms = [], messages = [], frames = [], destroyed = [];
  let serial = 0;

  function emit(room, event, data) {
    for (const view of room.clients.values()) view[event].emit(data);
  }

  class Client {
    constructor({ openId }) {
      this.playerId = openId;
      this.onInitResult = signal();
      this.onJoinRoomFailed = signal();
      this.onKickOff = signal();
    }

    async init() {
      setImmediate(() => this.onInitResult.emit(0));
    }

    async getAvailableRooms({ roomType }) {
      return { rooms: rooms.filter(room => room.roomType === roomType), hasNext: false };
    }

    async matchRoom(config, player) {
      const room = rooms.find(r => r.roomType === config.roomType && !r.isPrivate && !r.isLock &&
        r.customRoomProperties === config.customRoomProperties && r.players.length < r.maxPlayers);
      return room ? this.joinRoom(room.id, player) : this.createRoom(config, player);
    }

    async createRoom(config, player) {
      const id = 'room-' + ++serial;
      rooms.push({ isLock: 0, isPrivate: 0, ...config, id, roomId: id, roomCode: String(serial),
        ownerId: this.playerId, players: [], clients: new Map(), isSyncing: false });
      return this.joinRoom(id, player);
    }

    async joinRoom(code, player) {
      const room = rooms.find(r => r.id === code || r.roomCode === code);
      if (!room || room.isLock || room.players.length >= room.maxPlayers) throw Error('Room unavailable');
      const playerId = this.playerId;
      const member = { ...player, playerId, status: 1 };
      // 房间信息共享，每个客户端各自订阅事件。
      const view = Object.create(room);
      for (const event of ['onJoin', 'onLeave', 'onJoinFailed', 'onConnect', 'onDisconnect', 'onDismiss',
        'onUpdateCustomProperties', 'onUpdateCustomStatus', 'onRoomPropertiesChange', 'onRoomPropertiesChangeFailed',
        'onRecvFromClient', 'onSendToClientFailed', 'onStartFrameSync', 'onStopFrameSync', 'onRecvFrame']) {
        view[event] = signal();
      }
      view.player = {
        updateCustomProperties(customProperties) {
          member.customPlayerProperties = customProperties;
          emit(room, 'onUpdateCustomProperties', { playerId, customProperties });
        },
        updateCustomStatus(customStatus) {
          member.customPlayerStatus = customStatus;
          emit(room, 'onUpdateCustomStatus', { playerId, customStatus });
        },
      };
      view.updateRoomProperties = changes => {
        assert.equal(playerId, room.ownerId);
        Object.assign(room, changes);
        emit(room, 'onRoomPropertiesChange', room);
      };
      view.startFrameSync = async () => {
        assert.equal(playerId, room.ownerId);
        assert.equal(room.isLock, 1);
        setImmediate(() => {
          if (room.clients.get(playerId) !== view) return;
          room.isSyncing = true;
          emit(room, 'onStartFrameSync');
        });
      };
      view.stopFrameSync = async () => {
        assert.equal(playerId, room.ownerId);
        room.isSyncing = false;
        emit(room, 'onStopFrameSync');
      };
      view.sendToClient = ({ type, msg, recvPlayerIdList }) => {
        assert.ok(msg.length <= 512 && Buffer.byteLength(msg) <= 512);
        messages.push({ from: playerId, msg, roomId: room.id });
        for (const [id, target] of room.clients) {
          if (id !== playerId && (type === 1 || recvPlayerIdList.includes(id))) {
            target.onRecvFromClient.emit({ sendPlayerId: playerId, msg, roomId: room.id });
          }
        }
      };
      view.sendFrame = payload => {
        assert.equal(room.isSyncing, true);
        const data = Array.isArray(payload) ? payload : [payload];
        assert.ok(data.length <= 48);
        for (const msg of data) {
          assert.ok(Buffer.byteLength(msg) <= 4095);
          frames.push({ from: playerId, msg, roomId: room.id });
        }
        emit(room, 'onRecvFrame', [{ frameInfo: [{ playerId, data }] }]);
      };
      this.room = room;
      room.players.push(member);
      room.clients.set(playerId, view);
      emit(room, 'onJoin', { playerId });
      setImmediate(() => {
        if (room.clients.get(playerId) === view) emit(room, 'onConnect', { playerId });
      });
      return view;
    }

    async leaveRoom() {
      const { room, playerId } = this;
      this.room = null;
      if (!room?.clients.delete(playerId)) return;
      room.players = room.players.filter(p => p.playerId !== playerId);
      if (!room.players.length) {
        rooms.splice(rooms.indexOf(room), 1);
        return;
      }
      if (room.ownerId === playerId) room.ownerId = room.players[0].playerId;
      emit(room, 'onLeave', { playerId });
    }

    async dismissRoom() {
      const room = this.room;
      assert.equal(this.playerId, room.ownerId);
      rooms.splice(rooms.indexOf(room), 1);
      const views = [...room.clients.values()];
      room.clients.clear();
      for (const view of views) view.onDismiss.emit();
    }

    async destroy() {
      await this.leaveRoom();
      destroyed.push(this.playerId);
    }
  }

  const service = openId => async () => ({ sdk: { Client }, config: { openId } });
  return { service, rooms, messages, frames, destroyed };
}

module.exports = { createGobeFixture };
