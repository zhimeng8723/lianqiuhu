import { HuaweiRoomService } from './huawei-service.js';
import { OnlineMatch } from './online-match.js';

export function setupMultiplayer({ Game, renderGame, setMode, showToast, unlockAudio }, { Service = HuaweiRoomService, Match = OnlineMatch } = {}) {
  const $ = selector => document.querySelector(selector);
  let roomState;
  let match;
  let busy = false;
  let requestDialog = null;
  let answeredConsentKey = '';
  let startTask = null;
  let startGeneration = 0;
  const consent = $('#online-dialog');

  function status(message, error = false) {
    $('#online-status').textContent = message;
    $('#online-status').classList.toggle('is-error', error);
  }

  function report(error) {
    // Transport supplies redacted player-facing messages; never log SDK payloads.
    const code = Number(error?.code ?? error?.status);
    const message = error?.message || '连接暂时遇到问题，请稍后重试。';
    status(`${message}${Number.isFinite(code) ? `（${code}）` : ''}`, true);
    if (['playing', 'finished'].includes(match?.getState().phase)) showToast(message);
    if (error?.recoverable === false) match?.abort('房间连接已失效，请返回大厅重新加入。');
  }

  const service = new Service({
    onState(state) {
      if (roomState && (roomState.roomId !== state.roomId || roomState.ownerId !== state.ownerId || (roomState.roomConnected && !state.roomConnected))) {
        startGeneration++;
        startTask = null;
      }
      roomState = state;
      match?.setRoom(state);
      render();
    },
    onMessage(message, senderId) { match?.receive(message, senderId); },
    onError: report,
  });

  match = new Match({
    Game,
    send: message => service.send(message),
    onChange(state) { renderGame(state); render(); syncConsent(state); },
    onNotice(notice) {
      if (notice.type === 'rematch-approved' && service.getState().isHost) {
        void start(true);
      } else if (notice.message) {
        showToast(notice.message);
        status(notice.message, notice.type === 'error');
      }
    },
  });
  roomState = service.getState();
  match.setRoom(roomState);

  async function action(task) {
    if (busy) return;
    busy = true;
    render();
    try { await task(); }
    catch (error) { report(error); }
    finally { busy = false; render(); }
  }

  async function refreshRooms() {
    const rooms = await service.listRooms();
    const list = $('#room-list');
    list.replaceChildren();
    if (!rooms.length) {
      const empty = document.createElement('p');
      empty.className = 'room-empty';
      empty.textContent = '还没有房间，创建一个等朋友来吧';
      list.append(empty);
    }
    for (const room of rooms) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'room-list-item';
      const picture = document.createElement('img');
      picture.src = 'assets/cat.webp';
      picture.alt = '';
      const info = document.createElement('span');
      const name = document.createElement('strong');
      name.textContent = room.name || `${room.ownerName}的房间`;
      const detail = document.createElement('small');
      detail.textContent = `房主 ${room.ownerName} · 房间 ${room.code}`;
      info.append(name, detail);
      const count = document.createElement('b');
      count.textContent = `${room.count}/2 →`;
      item.append(picture, info, count);
      item.addEventListener('click', () => action(async () => {
        await service.joinRoom(room.code);
        status('已加入房间，准备好后就能开局啦');
      }));
      list.append(item);
    }
    status('大厅已更新，选一个房间加入吧');
  }

  function memberCard(player, animal, ready) {
    const card = document.createElement('article');
    card.className = `room-member${ready ? ' is-ready' : ''}`;
    const image = document.createElement('img');
    image.src = `assets/${animal}.png`;
    image.alt = animal === 'cat' ? '小黑猫，先手' : '小白鼠，后手';
    const name = document.createElement('strong');
    name.textContent = player ? `${player.name}${player.id === roomState.playerId ? '（你）' : ''}` : '等一位小伙伴';
    const label = document.createElement('span');
    label.textContent = animal === 'cat' ? '房主 · 小黑猫先手' : '朋友 · 小白鼠后手';
    const state = document.createElement('p');
    state.textContent = !player ? '空位' : !player.online ? '连接中断' : ready ? '✓ 已准备' : '还没准备';
    card.append(image, name, label, state);
    return card;
  }

  function render() {
    if (!match || !roomState) return;
    const state = match.getState();
    $('#connect-view').hidden = roomState.connected;
    $('#lobby-view').hidden = !roomState.connected || roomState.inRoom;
    $('#room-view').hidden = !roomState.inRoom;
    for (const id of ['create-room', 'join-room', 'refresh-rooms']) $( `#${id}`).disabled = busy || !roomState.connected;
    $('#connect-online').disabled = busy;
    $('#player-name').disabled = busy || roomState.connected;
    $('#room-code').disabled = busy;
    if (roomState.inRoom) {
      $('#current-room-code').textContent = roomState.roomCode;
      $('#match-room-info').textContent = `房间 ${roomState.roomCode} · 你是${state.localPlayer === 1 ? '小黑猫' : '小白鼠'}`;
      const host = roomState.players.find(player => player.id === roomState.ownerId);
      const guest = roomState.players.find(player => player.id !== roomState.ownerId);
      $('#room-members').replaceChildren(
        memberCard(host, 'cat', roomState.isHost ? state.ready : state.peerReady),
        memberCard(guest, 'mouse', roomState.isHost ? state.peerReady : state.ready),
      );
      $('#ready-online').textContent = state.ready ? '取消准备' : '准备好了';
      $('#ready-online').disabled = busy || !roomState.roomConnected || state.phase !== 'waiting';
      $('#ready-online').setAttribute('aria-pressed', String(state.ready));
      $('#start-online').hidden = !roomState.isHost;
      $('#start-online').disabled = busy || !state.canStart;
      $('#start-online').textContent = state.phase === 'starting' || startTask ? '正在邀请对方…' : '开始对战';
      $('#room-guidance').textContent = state.phase === 'starting' ? '正在确认双方连接，请稍等片刻' : state.phase === 'interrupted' ? state.reason : !guest ? '把上面的房间号告诉朋友，等 TA 加入吧' : state.canStart ? '双方都准备好啦，房主可以开始对战' : state.ready && state.peerReady ? '准备完成，等待房主开始对战' : '两位小伙伴都点击准备后，房主就能开局';
    }
    renderGame(state);
  }

  async function start(rematch = false) {
    if (startTask || !roomState.isHost) return;
    if (!rematch && !match.getState().canStart) return;
    const roomId = roomState.roomId;
    const generation = ++startGeneration;
    const task = (async () => {
      const runId = [...crypto.getRandomValues(new Uint8Array(12))].map(byte => byte.toString(16).padStart(2, '0')).join('');
      await service.setRoomPhase('playing', runId);
      if (generation !== startGeneration || !roomState.inRoom || roomState.roomId !== roomId || !roomState.isHost) return;
      if (!match.start(runId, { rematch })) throw new Error('双方准备状态已变化，请返回大厅重新准备。');
    })();
    startTask = task;
    render();
    try { await task; }
    catch (error) {
      if (generation === startGeneration && roomState.inRoom && roomState.roomId === roomId) {
        report(error);
        match.abort('开局未能确认，请返回大厅重新加入。');
      }
    } finally { if (startTask === task) startTask = null; render(); }
  }

  function closeConsent() {
    requestDialog = null;
    if (consent.open) consent.close();
  }

  function showConsent(request) {
    if (requestDialog?.key === request.key || answeredConsentKey === request.key) return;
    requestDialog = request;
    const resultDialog = $('#game-dialog');
    if (resultDialog.open) resultDialog.close();
    $('#online-dialog-title').textContent = request.title;
    $('#online-dialog-description').textContent = request.description;
    $('#online-dialog-no').textContent = request.kind === 'leave' ? '继续对战' : '暂时不了';
    $('#online-dialog-yes').textContent = request.kind === 'leave' ? '离开房间' : '同意';
    if (!consent.open) consent.showModal();
    $('#online-dialog-no').focus();
  }

  function syncConsent(state) {
    if (requestDialog?.kind === 'leave') return;
    const undo = state.undoRequest?.from === 'peer' ? state.undoRequest : null;
    const rematch = state.rematchRequest?.from === 'peer' ? state.rematchRequest : null;
    if (undo) showConsent({ kind: 'undo', key: `undo:${undo.id}`, title: '对方想悔一步', description: '同意后，双方棋盘会一起退回最近的一手。' });
    else if (rematch) showConsent({ kind: 'rematch', key: `rematch:${rematch.id}`, title: '对方邀请再来一局', description: '同意后会开启一盘新棋，小黑猫重新先手。' });
    else {
      answeredConsentKey = '';
      if (requestDialog && requestDialog.kind !== 'leave') closeConsent();
    }
  }

  async function leave(toLocal = false) {
    startGeneration++;
    startTask = null;
    closeConsent();
    match.abort('你已离开对局。');
    try {
      await service.leaveRoom();
    } catch (error) {
      report(error);
      // A disconnected room can reject leaveRoom(). Close the SDK before
      // offering a new connection, rather than trapping the player on a board.
      try { await service.disconnect(); }
      catch (_) { status('连接已断开，请重新进入对战大厅。', true); }
    }
    match.returnToLobby();
    if (toLocal) setMode('local');
    else {
      render();
      if (roomState.connected) {
        try { await refreshRooms(); }
        catch (error) { report(error); }
      }
    }
  }

  function requestLeave(toLocal = false) {
    if (!roomState.inRoom) {
      match.returnToLobby();
      if (toLocal) setMode('local');
      else render();
      return;
    }
    const active = ['starting', 'playing', 'finished'].includes(match.getState().phase);
    if (!active) { void leave(toLocal); return; }
    showConsent({ kind: 'leave', key: 'leave', toLocal, title: '要离开房间吗？', description: '当前联机对局将结束，对方会收到离开提示。' });
  }

  function answerConsent(accepted) {
    const request = requestDialog;
    if (request) answeredConsentKey = request.key;
    closeConsent();
    if (!request) return;
    if (request.kind === 'leave') { if (accepted) void leave(request.toLocal); }
    else if (request.kind === 'undo') match.respondUndo(accepted);
    else match.respondRematch(accepted);
  }

  $('#online-dialog-no').addEventListener('click', () => answerConsent(false));
  $('#online-dialog-yes').addEventListener('click', () => { unlockAudio(); answerConsent(true); });
  consent.addEventListener('cancel', event => { event.preventDefault(); answerConsent(false); });
  $('#create-room').addEventListener('click', () => action(async () => { await service.createRoom(); status('房间已创建，邀请朋友加入吧'); }));
  $('#join-room').addEventListener('click', () => action(async () => {
    const code = $('#room-code').value.trim();
    if (!code) { status('先填写朋友的房间号吧', true); $('#room-code').focus(); return; }
    await service.joinRoom(code);
    status('已加入房间，准备好后就能开局啦');
  }));
  $('#room-code').addEventListener('keydown', event => { if (event.key === 'Enter' && !busy) $('#join-room').click(); });
  $('#refresh-rooms').addEventListener('click', () => action(refreshRooms));
  $('#ready-online').addEventListener('click', () => { unlockAudio(); match.setReady(!match.getState().ready); });
  $('#start-online').addEventListener('click', () => { unlockAudio(); void start(); });
  $('#leave-room').addEventListener('click', () => requestLeave());
  $('#leave-match').addEventListener('click', () => requestLeave());
  window.addEventListener('pagehide', () => { match.destroy(); void service.disconnect().catch(() => {}); }, { once: true });

  return {
    async connect() {
      return action(async () => {
        const name = $('#player-name').value.trim();
        if (!name) { status('给自己取个昵称吧', true); $('#player-name').focus(); return; }
        status('正在连接华为对战服务…');
        await service.connect(name);
        await refreshRooms();
      });
    },
    render,
    move: (row, col) => match.move(row, col),
    requestUndo: () => { if (match.requestUndo()) showToast('已请求悔棋，等待对方同意'); else showToast('请等当前同步或请求完成'); },
    requestRematch: () => { if (match.requestRematch()) showToast('已邀请再来一局，等待对方同意'); else showToast('请等当前同步或请求完成'); },
    switchToLocal: () => requestLeave(true),
  };
}
