import {createMultiplayerSession} from './session.js?v=coop-presentation-5';
import {createCoopLobby} from './lobby.js?v=coop-presentation-5';

export function createCoopLobbyUI({combat, getLoadout, audio}) {
  const root = document.createElement('section');
  root.id = 'coopLobby'; root.className = 'coop-overlay hidden'; root.setAttribute('aria-label', '双人协作大厅');
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
  root.innerHTML = `
    <div class="coop-panel">
      <header class="coop-heading"><div><small>THUNDER WING / CO-OP</small><h2>双人协作大厅</h2></div><button id="coopClose" class="coop-icon" aria-label="收起大厅">×</button></header>
      <p class="coop-intro">并肩突破星渊 · 双机独立驾驶 · 高强度敌军 · 各自选择强化</p>
      <div class="coop-status" id="coopStatus" role="status" aria-live="polite"></div>
      <div id="coopConnectArea" class="coop-connect">
        <label>飞行员名称<input id="coopName" maxlength="32" autocomplete="off" placeholder="输入你的呼号"></label>
        <button id="coopConnect" class="coop-primary">连接大厅</button>
      </div>
      <div id="coopHall" class="hidden">
        <div class="coop-toolbar"><h3>可加入的房间</h3><button id="coopRefresh" class="coop-text">刷新列表</button></div>
        <div id="coopRooms" class="coop-rooms" aria-label="房间列表"></div>
        <div class="coop-create"><input id="coopRoomName" maxlength="32" aria-label="新房间名称" placeholder="为小队取个名字"><button id="coopCreate" class="coop-primary">创建房间</button></div>
      </div>
      <div id="coopRoom" class="hidden">
        <div class="coop-toolbar"><div><small id="coopRoomCode"></small><h3 id="coopRoomTitle">协作小队</h3></div><button id="coopLeave" class="coop-text">离开房间</button></div>
        <ul id="coopPlayers" class="coop-players" aria-label="房间玩家"></ul>
        <p class="coop-room-hint" id="coopRoomHint"></p>
        <div class="coop-room-actions"><button id="coopEquip" class="coop-secondary">整备机体</button><button id="coopStart" class="coop-primary">开始游戏</button></div>
      </div>
      <footer class="coop-footer"><span id="coopConnection">尚未连接</span><button id="coopDisconnect" class="coop-text hidden">断开服务</button></footer>
    </div>`;
  document.querySelector('#app').append(root);
  const networkStatus = document.createElement('div');
  networkStatus.className = 'coop-network-status hidden';networkStatus.setAttribute('role','status');networkStatus.setAttribute('aria-live','polite');
  document.querySelector('#hud').append(networkStatus);
  const $ = id => root.querySelector('#' + id);
  const planes = {bullet:'游隼截击机', missile:'苍穹多用途', laser:'磐石强袭机'};
  const connectionConfig = window.THUNDER_WING_MULTIPLAYER_CONFIG || {};
  $('coopName').value = `飞行员 ${Math.random().toString(36).slice(2,6).toUpperCase()}`;
  let lastRoomKey = '', lastPlayerKey = '', shownAt = 0, previousFocus = null, lastChoice = '';
  const controller = createCoopLobby({sessionFactory:createMultiplayerSession, combat, getLoadout, onChange:render});
  function open() {
    audio.unlock(); previousFocus = document.activeElement; root.classList.remove('hidden'); shownAt = Date.now();
    controller.loadoutChanged(); render(controller.view()); $('coopClose').focus();
    if (controller.view().connected) controller.refresh();
  }
  function close() { root.classList.add('hidden'); previousFocus?.focus?.(); }
  function render(state) {
    const inRoom = Boolean(state.roomReady);
    const active = state.phase === 'playing' || state.phase === 'result';
    if (active) root.classList.add('hidden');
    networkStatus.textContent = state.networkWarning;
    networkStatus.classList.toggle('hidden',!active || !state.networkWarning);
    $('coopStatus').textContent = state.message;
    $('coopConnectArea').classList.toggle('hidden', state.connected);
    $('coopHall').classList.toggle('hidden', !state.connected || inRoom);
    $('coopRoom').classList.toggle('hidden', !inRoom);
    $('coopDisconnect').classList.toggle('hidden', !state.connected);
    $('coopConnection').textContent = state.connected ? (inRoom ? '房间已连接 · 华为联机服务' : '大厅已连接 · 华为联机服务') : '尚未连接';
    for (const button of root.querySelectorAll('button')) if (!['coopClose','coopEquip'].includes(button.id)) button.disabled = state.busy;
    for (const input of root.querySelectorAll('#coopConnectArea input')) input.disabled = state.busy;
    $('coopConnect').textContent = state.busy ? '连接中…' : '连接大厅';
    $('coopStart').disabled = !state.canStart;
    $('coopStart').textContent = state.phase === 'resetting' ? '正在重置房间…' : state.phase === 'starting' ? '准备出击…' : state.isHost ? '开始游戏' : '等待房主开始';
    $('coopRoomCode').textContent = `公开房间 · ${state.roomCode || ''}`;
    $('coopRoomTitle').textContent = state.roomName || '星渊协作小队';
    $('coopRoomHint').textContent = state.players.length < 2 ? '等待另一位飞行员加入。房主将在双方就绪后开始游戏。' : state.players.some(player => !player.ready) ? '队友正在同步战机装配…' : state.isHost ? '两名飞行员已就绪，点击开始共同出击。' : '战机已就绪，等待房主开始。';
    const playerKey = JSON.stringify([state.players,state.ownerId]);
    if (playerKey !== lastPlayerKey) {
      lastPlayerKey = playerKey;
      $('coopPlayers').replaceChildren(...state.players.map(player => {
        const row = document.createElement('li'), badge = document.createElement('b'), copy = document.createElement('div'), name = document.createElement('strong'), detail = document.createElement('span');
        badge.textContent = player.id === state.ownerId ? '01' : '02'; name.textContent = `${player.name}${player.id === state.playerId ? '（你）' : ''}`;
        detail.textContent = `${player.id === state.ownerId ? '房主' : '队友'} · ${planes[player.plane] || '同步装配中'}${player.ready ? ' · 已就绪' : ''}`;
        copy.append(name,detail);row.append(badge,copy);return row;
      }));
    }
    const roomKey = JSON.stringify(state.rooms);
    if (roomKey !== lastRoomKey || !$('coopRooms').children.length) {
      lastRoomKey = roomKey;
      const rows = state.rooms.map(room => {
        const row = document.createElement('div'), copy = document.createElement('div'), name = document.createElement('strong'), detail = document.createElement('span'), join = document.createElement('button');
        row.className = 'coop-room-row'; name.textContent = room.name; detail.textContent = `房主 ${room.ownerName} · ${room.count} / ${room.maxPlayers} 人`;
        copy.append(name,detail);join.textContent = '加入房间';join.className = 'coop-secondary';join.dataset.room = room.code || room.id;
        join.onclick = () => controller.join(join.dataset.room);row.append(copy,join);return row;
      });
      if (!rows.length) {const empty = document.createElement('p');empty.className = 'coop-empty';empty.textContent = '当前没有可加入的房间，创建小队等待队友加入。';rows.push(empty);}
      $('coopRooms').replaceChildren(...rows);
    }
    for (const button of $('coopRooms').querySelectorAll('button')) button.disabled = state.busy;
    document.querySelector('#launch').disabled = Boolean(state.roomCode) || state.busy;
    document.querySelector('#multiplayer').textContent = inRoom ? '返回协作房间' : '多人协作';
  }
  $('coopClose').onclick = close; $('coopEquip').onclick = close;
  $('coopConnect').onclick = () => {audio.unlock();controller.connect({...connectionConfig, playerName:$('coopName').value.trim() || '飞行员'});};
  $('coopRefresh').onclick = () => controller.refresh(); $('coopCreate').onclick = () => controller.create($('coopRoomName').value);
  $('coopStart').onclick = () => {audio.unlock();controller.start();}; $('coopLeave').onclick = () => controller.leave(); $('coopDisconnect').onclick = () => controller.disconnect();
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') {event.stopPropagation();close();}
    if (event.key === 'Tab') {
      const focusable = [...root.querySelectorAll('button,input')].filter(node => !node.disabled && node.getClientRects().length);
      const first = focusable[0], last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {event.preventDefault();last?.focus();}
      else if (!event.shiftKey && document.activeElement === last) {event.preventDefault();first?.focus();}
    }
  });
  document.querySelector('#multiplayer').onclick = open;
  const timer = setInterval(() => {
    controller.tick(); const state = controller.view(), choice = JSON.stringify(getLoadout());
    if (choice !== lastChoice && state.roomReady && state.phase === 'lobby') {lastChoice = choice;controller.loadoutChanged();}
    if (!root.classList.contains('hidden') && Date.now() - shownAt > 7000 && state.connected && !state.roomReady && !state.busy) {shownAt = Date.now();controller.refresh();}
  },1000);
  addEventListener('pagehide', () => {clearInterval(timer);controller.dispose().catch(() => {});}, {once:true});
  render(controller.view());
  return {controller, open, onCombatEnd:() => controller.ended(), onCombatExit:reason => {controller.returnToRoom(reason);open();}};
}
