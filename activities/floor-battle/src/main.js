import { createScene } from './scene.js';
import { audio, armAudio, closeAudio, play } from './audio.js';
import { createInput } from './input.js';
import { AREA, COLLAPSE_TIMES, FRAME, HEIGHTS, HZ, advanceRound, createRound, padAt, tileAt } from './simulation.js';
import { tileDisplay } from './tile-display.js';
import { connectParkFrame, embedded } from './park.js';

const paper = new URL('./art/paper-stock.webp', import.meta.url).href;
const corrugation = new URL('./art/corrugated-cut.webp', import.meta.url).href;
const night = new URL('./art/rooftop-night.webp', import.meta.url).href;

const app = document.querySelector('#game');
app.innerHTML = `
  <div id="scene"></div>
  <div class="screen-edge" aria-hidden="true"></div>
  <main id="menu" class="cover">
    <section class="home-card">
      <div class="arena-name"><i aria-hidden="true"></i>纸城屋顶赛</div>
      <div class="title-sticker"><h1>地板<br><strong>大逃杀</strong></h1></div>
      <p class="tagline">三层屋顶，最后一个站着的人获胜。</p>
      <div class="home-actions">
        <button id="solo" class="button primary">单人挑战 <b aria-hidden="true">↗</b></button>
        <button id="online" class="button secondary">联机大厅</button>
      </div>
      <p class="help">移动 <kbd>WASD</kbd> / <kbd>↑↓←→</kbd><span></span> 跳跃 <kbd>空格</kbd></p>
    </section>
  </main>
  <main id="lobby" class="center-panel" hidden>
    <section class="paper-card lobby-card">
      <div class="lobby-nav">
        <button id="leave-room" class="back" type="button">‹ 返回首页</button>
        <button id="refresh-rooms" class="quiet" type="button" disabled>刷新列表</button>
      </div>
      <h2 id="lobby-title">联机大厅</h2>
      <p id="network-status" role="status">正在连接华为联机服务…</p>
      <div id="entry" class="room-controls">
        <ul id="room-list" class="room-list" aria-label="可加入房间"></ul>
        <div id="create-form" class="create-form">
          <label for="room-name">创建公开房间</label>
          <div class="join-row"><input id="room-name" maxlength="24" autocomplete="off" placeholder="房间名称（可选）"><button id="create-room" class="button primary" type="button" disabled>创建房间</button></div>
        </div>
        <button id="connect-rooms" class="button secondary" type="button" hidden>重试连接</button>
      </div>
      <div id="room" hidden>
        <ul id="room-seats" class="seats"></ul>
        <button id="ready-room" class="button primary">准备</button>
        <button id="start-room" class="button primary">开始比赛</button>
      </div>
      <p id="network-error" class="error" role="alert" hidden></p>
    </section>
  </main>
  <div id="hud" hidden>
    <div class="hud-top">
      <section class="hud-pill floor"><small>楼层</small><strong id="layer">3F</strong></section>
      <section class="hud-pill live"><small>幸存</small><strong id="alive">4/4</strong></section>
      <section class="hud-pill shrink"><small>外圈坍塌</small><strong id="wave"></strong></section>
    </div>
    <div id="play-hint" class="play-hint" aria-live="polite"></div>
    <div id="opening" class="opening" hidden>
      <div id="countdown" class="countdown"></div>
      <section id="opening-brief" class="opening-brief" aria-live="polite" hidden>
        <div class="brief-head">
          <strong>起跳前，先选落点</strong>
        </div>
        <ul class="brief-rules">
          <li><span class="pad-icon spring">❯</span>青砖起跳，越过更宽的缺口</li>
          <li><span class="pad-icon blast">✷</span>红砖起跳，引爆十字范围</li>
          <li><span>↓</span>踩过的砖会碎，掉出底层即淘汰</li>
        </ul>
        <p id="brief-controls" class="brief-controls"></p>
      </section>
    </div>
    <div id="touch-controls" class="touch-controls" hidden>
      <div id="stick" class="stick" aria-label="移动摇杆"><div id="knob"></div></div>
      <button id="jump-button" class="jump" aria-label="跳跃"><span aria-hidden="true">↑</span>跳跃</button>
    </div>
  </div>
  <div class="utilities">
    <button id="sound" class="icon" aria-label="关闭声音" title="声音">♪</button>
    <button id="pause" class="icon" aria-label="暂停" title="暂停" hidden>Ⅱ</button>
    <button id="exit-match" class="icon" aria-label="退出房间" title="退出房间" hidden>↩</button>
  </div>
  <button id="return-d7" class="park-return" type="button" hidden>返回 D7 展厅</button>
  <section id="dialog" class="center-panel" hidden>
    <div class="paper-card result">
      <div class="result-star" aria-hidden="true">★</div>
      <h2 id="result-title"></h2>
      <p id="result-detail"></p>
      <div class="home-actions">
        <button id="retry" class="button primary"></button>
        <button id="exit" class="button secondary">返回首页</button>
      </div>
    </div>
  </section>
  <section id="orientation-lock" class="orientation-lock" role="alertdialog" aria-modal="true" aria-labelledby="orientation-title" aria-describedby="orientation-desc" hidden>
    <div class="paper-card orientation-card">
      <div class="rotate-phone" aria-hidden="true">
        <svg viewBox="0 0 88 88" width="76" height="76" fill="none">
          <g class="phone-group">
            <rect x="26" y="14" width="36" height="60" rx="8" fill="#fffdf6" stroke="#253957" stroke-width="4" />
            <rect x="31" y="22" width="26" height="40" rx="3" fill="#bee3ef" />
            <circle cx="44" cy="68" r="2.5" fill="#253957" />
          </g>
          <path d="M68 25c6 6 9 14 8 23" stroke="#cf604b" stroke-width="4" stroke-linecap="round" />
          <path d="M71 45l5 5 5-6" stroke="#cf604b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
      <h2 id="orientation-title">请横屏游玩</h2>
      <p id="orientation-desc">《地板大逃杀》在手机上仅支持横屏模式，请旋转手机至横屏继续。</p>
    </div>
  </section>`;

const get = (id) => document.getElementById(id);
const screens = ['menu', 'lobby', 'hud', 'dialog'];
const participants = [
  { id: 'you', name: '你' },
  { id: 'bot-1', name: '豆丁', cpu: true },
  { id: 'bot-2', name: '小邮差', cpu: true },
  { id: 'bot-3', name: '纸卷', cpu: true },
];
function createDemo() {
  const round = createRound(participants.map((seat) => ({ ...seat, cpu: true })), 41, 1);
  for (let i = 0; i < HZ * 3; i++) advanceRound(round);
  return round;
}
let demo = createDemo();
let demoCarry = 0;
let scene;
try {
  get('scene').style.setProperty('--arena-backdrop', 'url("' + night + '")');
  scene = createScene(get('scene'), { paper, corrugation });
} catch (error) {
  get('menu').querySelector('.tagline').textContent = '无法启用 3D 渲染，请检查浏览器的 WebGL 设置。';
  for (const id of ['solo', 'online']) get(id).disabled = true;
  console.error(error);
}

let mode = 'menu';
let solo;
let network;
let networkView;
let networkClosing = Promise.resolve();
let networkConfig;
let animation;
let shutdownTask;
let localId = 'you';
let paused = false;
let dialogType = '';
let lastTime = performance.now();
let accumulator = 0;
let lastPhase = '';
let lastCountdown = -1;
let lastDrop = '';
let lastContact = -1;
let lastAlert = -1;
let groundedLayer = -1;
let tileStage;
let lastResult = null;
let networkRequest = 0;
let drawnRun;
let listSignature = '';
let seatSignature = '';
let userSeed = 0;
let orientationBlocked = false;
const coarsePointer = matchMedia('(pointer:coarse)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function switchScreen(id) {
  for (const screen of screens) get(screen).hidden = screen !== id;
  get('pause').hidden = id !== 'hud' || mode === 'online';
  get('exit-match').hidden = id !== 'hud' || mode !== 'online';
  input.reset();
}

function state(time) {
  return mode === 'solo' ? solo : mode === 'online' ? network?.sample(time) : null;
}

function active() {
  const round = mode === 'online' ? network?.latest() : solo;
  return !paused && !orientationBlocked && get('dialog').hidden &&
    (mode !== 'online' || networkView?.roomReady && networkView.frameSyncing) &&
    round?.phase === 'playing' && round.players.some((actor) => actor.id === localId && actor.alive);
}

const input = createInput({
  stick: get('stick'), knob: get('knob'), jumpButton: get('jump-button'), active,
  onJump() {
    armAudio();
    if (mode === 'online') network?.submitInput(input.read());
  },
  onPause: togglePause,
});

function syncOrientation() {
  const blocked = coarsePointer.matches && innerWidth < innerHeight;
  orientationBlocked = blocked;
  get('orientation-lock').hidden = !blocked;
  if (blocked) {
    input.reset();
    get('touch-controls').hidden = true;
  }
}

window.addEventListener('resize', syncOrientation);
coarsePointer.addEventListener('change', syncOrientation);
syncOrientation();

function freshSolo() {
  armAudio();
  play('tap');
  localId = 'you';
  mode = 'solo';
  solo = createRound(participants, userSeed || Math.floor(Math.random() * 0xffffffff), HZ * 3);
  paused = false;
  dialogType = '';
  accumulator = 0;
  lastResult = null;
  lastPhase = '';
  lastCountdown = -1;
  lastDrop = '';
  lastContact = lastAlert = groundedLayer = -1;
  switchScreen('hud');
}

function togglePause() {
  if (orientationBlocked || mode !== 'solo' || !solo || solo.phase === 'ended') return;
  paused = !paused;
  if (!paused) {
    dialogType = '';
    switchScreen('hud');
    return;
  }
  dialogType = 'pause';
  showDialog('暂停', '现在的砖块和比赛进度已暂停。', '继续比赛');
}

function showDialog(title, detail, retry) {
  switchScreen('dialog');
  get('result-title').textContent = title;
  get('result-detail').textContent = detail;
  get('retry').hidden = !retry;
  get('retry').disabled = false;
  get('retry').textContent = retry || '';
  get('exit').textContent = mode === 'online' ? '退出房间' : '返回首页';
}

function setNetworkError(error) {
  const item = get('network-error');
  item.hidden = !error;
  item.textContent = error ? (typeof error === 'string' ? error : error.message + (error.code == null ? '' : '（错误码 ' + error.code + '）')) : '';
}

function renderRoomList(view) {
  const signature = JSON.stringify(view.rooms);
  if (signature !== listSignature) {
    listSignature = signature;
    const rows = view.rooms.map((room) => {
      const row = document.createElement('li');
      const details = document.createElement('div');
      const name = document.createElement('strong');
      const owner = document.createElement('small');
      name.textContent = room.name;
      owner.textContent = '房主 ' + room.ownerName + ' · ' + room.count + '/' + room.maxPlayers + ' 人';
      details.append(name, owner);
      const join = document.createElement('button');
      join.type = 'button';
      join.className = 'button secondary';
      join.textContent = '加入';
      join.setAttribute('aria-label', '加入 ' + room.name);
      join.onclick = () => {
        setNetworkError('');
        play('tap');
        void network?.join(room.id);
      };
      row.append(details, join);
      return row;
    });
    get('room-list').replaceChildren(...rows);
  }
  for (const button of get('room-list').querySelectorAll('button')) button.disabled = !view.connected || view.busy;
}

function renderMembers(view) {
  const signature = JSON.stringify([localId, view.ownerId, view.players]);
  if (signature === seatSignature) return;
  seatSignature = signature;
  get('room-seats').replaceChildren(...view.players.map((seat) => {
    const li = document.createElement('li');
    const dot = document.createElement('span');
    dot.className = seat.connected ? 'dot connected' : 'dot';
    const state = document.createElement('small');
    state.textContent = !seat.connected ? '连接中断' : seat.ready ? '已准备' : '未准备';
    li.append(dot, document.createTextNode(seat.name + (seat.id === localId ? '（你）' : '') +
      (seat.id === view.ownerId ? ' · 房主' : '')), state);
    return li;
  }));
}

function updateLobby(view) {
  networkView = view;
  if (view.playerId) localId = view.playerId;
  const inRoom = Boolean(view.roomId);
  const inMatch = Boolean(view.runId && (view.phase === 'playing' || view.phase === 'result'));
  if (inMatch && drawnRun !== view.runId) {
    drawnRun = view.runId;
    mode = 'online';
    dialogType = '';
    lastResult = null;
    lastPhase = '';
    lastCountdown = -1;
    lastDrop = '';
    lastContact = lastAlert = groundedLayer = -1;
    switchScreen('hud');
  } else if (!inMatch && mode === 'online') {
    drawnRun = undefined;
    mode = 'lobby';
    dialogType = '';
    switchScreen('lobby');
  }
  get('entry').hidden = inRoom;
  get('room').hidden = !inRoom;
  get('lobby-title').textContent = inRoom ? view.roomName || '地板大逃杀' : '联机大厅';
  get('leave-room').textContent = inRoom ? '‹ 房间列表' : '‹ 返回首页';
  get('leave-room').disabled = inRoom && view.busy;
  get('network-status').textContent = !view.roomReady && inRoom ? '房间连接正在恢复…' :
    view.phase === 'lobby' && inRoom ? view.isHost
      ? view.players.length < 2 ? '等待玩家加入' : view.canStart ? '玩家已就位，可以开始。' : '等待所有玩家准备。'
      : view.readyPending && view.localReady ? '正在确认准备状态…' : '准备后等待房主开局。'
    : view.status;
  get('refresh-rooms').hidden = inRoom;
  get('refresh-rooms').disabled = !view.connected || view.busy;
  get('create-room').disabled = !view.connected || view.busy;
  get('room-name').disabled = !view.connected || view.busy;
  get('connect-rooms').hidden = view.connected || view.busy;
  get('ready-room').hidden = view.isHost;
  get('ready-room').disabled = !view.roomReady || view.phase !== 'lobby' || view.busy;
  get('ready-room').textContent = view.localReady ? '取消准备' : '准备';
  get('start-room').hidden = !view.isHost;
  get('start-room').disabled = !view.canStart;
  if (mode === 'online' && dialogType === 'result' && view.returning) {
    get('retry').disabled = true;
    get('result-detail').textContent = view.status;
  }
  if (inRoom) renderMembers(view);
  else renderRoomList(view);
}

async function openOnline() {
  armAudio();
  play('tap');
  mode = 'lobby';
  networkView = undefined;
  drawnRun = undefined;
  listSignature = seatSignature = '';
  get('room-list').replaceChildren();
  get('room').hidden = true;
  get('entry').hidden = false;
  get('network-status').textContent = '正在连接华为联机服务…';
  get('connect-rooms').hidden = true;
  get('refresh-rooms').disabled = true;
  get('create-room').disabled = true;
  get('room-name').disabled = true;
  get('lobby-title').textContent = '联机大厅';
  get('leave-room').textContent = '‹ 返回首页';
  get('leave-room').disabled = false;
  switchScreen('lobby');
  setNetworkError('');
  const request = ++networkRequest;
  try {
    await networkClosing;
    const { createFloorMultiplayer } = await import('./online.js');
    if (request !== networkRequest) return;
    networkConfig = await park.openOnline();
    if (request !== networkRequest) return;
    network = createFloorMultiplayer({
      onChange(view) { if (request === networkRequest) updateLobby(view); },
      onError(error) { if (request === networkRequest) setNetworkError(error); },
    });
    await network.connect(networkConfig);
  } catch {
    if (request === networkRequest) {
      get('network-status').textContent = '华为联机暂不可用';
      setNetworkError('联机初始化失败，请返回首页后重试。');
    }
  }
}

function menu() {
  closeNetwork();
  mode = 'menu';
  paused = false;
  networkView = undefined;
  localId = 'you';
  switchScreen('menu');
}

function closeNetwork() {
  networkRequest++;
  const current = network;
  network = undefined;
  if (current) networkClosing = current.dispose().catch(() => {});
  return networkClosing;
}

function shutdown() {
  if (shutdownTask) return shutdownTask;
  cancelAnimationFrame(animation);
  input.reset();
  if (document.pointerLockElement) document.exitPointerLock();
  shutdownTask = Promise.allSettled([closeNetwork(), Promise.resolve().then(() => closeAudio()),
    Promise.resolve().then(() => scene?.dispose())]);
  return shutdownTask;
}

function timeText(tick) {
  const elapsed = Math.floor(Math.max(0, tick) / HZ);
  return String(Math.floor(elapsed / 60)).padStart(2, '0') + ':' + String(elapsed % 60).padStart(2, '0');
}

function updateTileCue(round, local) {
  if (!local?.alive || round.phase !== 'playing') {
    tileStage = undefined;
    return;
  }
  const contact = local.grounded ? tileAt(local.layer, local.x, local.z) : -1;
  const deadline = round.tiles[contact];
  const cue = tileDisplay(deadline, round.tick);
  const danger = cue.stage === 'warning';
  const dropping = local.y < HEIGHTS[local.layer] - 0.09;
  const planted = Boolean(deadline && cue.left > 0);
  tileStage = dropping ? 'drop' : planted ? (danger ? 'warning' : 'stressed') : undefined;

  if (contact !== lastContact) {
    const previousDeadline = round.tiles[lastContact];
    if (contact < 0 && local.vy > 0 && lastContact >= 0) play(padAt(lastContact) || 'jump');
    else if (previousDeadline && previousDeadline <= round.tick && round.tick - previousDeadline < 8) play('break');
    else if (planted && groundedLayer === local.layer) play('step');
    lastContact = contact;
    lastAlert = -1;
  }
  if (local.grounded && local.layer !== groundedLayer) {
    if (groundedLayer >= 0) play('land');
    groundedLayer = local.layer;
  }
  if (planted && danger && contact !== lastAlert) {
    lastAlert = contact;
    play('alert');
  }
}

function updateHud(round) {
  if (!Array.isArray(round.players)) return;
  const local = round.players.find((actor) => actor.id === localId);
  const target = local?.alive ? local : round.players.find((actor) => actor.alive);
  const count = round.players.filter((actor) => actor.alive).length;
  get('layer').textContent = target ? target.layer + 1 + 'F' : '–';
  get('alive').textContent = count + '/' + round.players.length;
  const elapsed = Math.max(0, round.tick - round.start);
  const nextWave = COLLAPSE_TIMES.find((time) => time > elapsed);
  const wave = get('wave');
  wave.textContent = nextWave ? Math.ceil((nextWave - elapsed) / HZ) + 's' : '已结束';
  wave.parentElement.classList.toggle('urgent', Boolean(nextWave && nextWave - elapsed <= HZ * 3));
  get('touch-controls').hidden = !coarsePointer.matches || !active();
  const opening = get('opening');
  const countDown = get('countdown');
  const brief = get('opening-brief');
  const controls = get('brief-controls');
  const inCountdown = round.phase === 'countdown';
  opening.hidden = !inCountdown && (round.phase !== 'playing' || round.tick - round.start >= 21);
  brief.hidden = !inCountdown;
  const touch = coarsePointer.matches;
  if (controls.dataset.touch !== String(touch)) {
    controls.dataset.touch = String(touch);
    controls.innerHTML = touch
      ? '操作：左下摇杆移动 · 右下按钮跳跃'
      : '操作：<kbd>WASD</kbd> / <kbd>↑↓←→</kbd> 移动 · <kbd>空格</kbd> 跳跃';
  }
  if (inCountdown) {
    const remaining = Math.ceil((round.start - round.tick) / HZ);
    countDown.textContent = Math.max(1, remaining);
    if (remaining !== lastCountdown) {
      play('ready');
      lastCountdown = remaining;
    }
  } else {
    countDown.textContent = '开跑！';
    if (round.phase === 'playing' && lastPhase === 'countdown') play('go');
  }
  lastPhase = round.phase;

  const drop = round.helpers.find((actor) => actor.drop);
  const pad = local?.grounded ? padAt(tileAt(local.layer, local.x, local.z)) : null;
  const collapsing = COLLAPSE_TIMES.some((time) => elapsed >= time && elapsed - time < HZ * 2);
  const hint = mode === 'online' && !networkView?.roomReady ? '房间连接正在恢复…'
    : !local?.alive ? '观战中' : collapsing ? '外圈坍塌，向内移动！'
    : pad === 'spring' ? '弹簧砖 · 起跳飞得更远' : pad === 'blast' ? '爆裂砖 · 起跳引爆十字'
    : drop ? '避开空降标记' : '';
  const tip = get('play-hint');
  if (tip.textContent !== hint) tip.textContent = hint;
  tip.hidden = !hint || !opening.hidden;
  if (drop && drop.id !== lastDrop) {
    lastDrop = drop.id;
    play('drop');
  }
  updateTileCue(round, local);
  if ((round.phase === 'ended' || (mode === 'solo' && local?.rank)) && lastResult === null) {
    lastResult = round.tick;
    dialogType = 'result';
    const win = round.winner === localId;
    play(win ? 'win' : 'lose');
    const label = win ? '最后一人！' : round.tie ? '这局平手' : local?.rank ? '第 ' + local.rank + ' 名' : '比赛结束';
    const retry = mode === 'solo' ? '再来一局' : networkView?.isHost ? '返回房间' : '';
    showDialog(label, '本局时长 ' + timeText(round.tick - round.start) + (retry ? '' : ' · 等待房主返回房间'), retry);
  }
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  const round = state(now);
  if (round?.players) {
    const controls = input.read();
    if (mode === 'solo' && !paused && !orientationBlocked && dialogType !== 'result' && round.phase !== 'ended') {
      accumulator += dt * 1000;
      while (accumulator >= FRAME) {
        advanceRound(round, { [localId]: controls });
        accumulator -= FRAME;
      }
    } else if (mode === 'online' && round.phase !== 'ended') {
      network?.submitInput(controls);
    }
    if (!paused && !orientationBlocked && get('dialog').hidden && get('lobby').hidden) updateHud(round);
    scene.draw(round, localId, now, dt, false, !paused && !orientationBlocked && dialogType !== 'result');
  } else {
    if (mode === 'menu' && !orientationBlocked && !reducedMotion.matches) {
      demoCarry += dt * 1000;
      while (demoCarry >= FRAME) {
        if (demo.phase === 'ended' || demo.tick >= HZ * 12) demo = createDemo();
        advanceRound(demo);
        demoCarry -= FRAME;
      }
    }
    scene.draw(demo, 'you', now, dt, true);
  }
  animation = requestAnimationFrame(frame);
}

get('solo').onclick = freshSolo;
get('online').onclick = openOnline;
get('pause').onclick = togglePause;
get('leave-room').onclick = () => networkView?.roomId ? network?.leave() : menu();
get('exit').onclick = () => mode === 'online' ? network?.leave() : menu();
get('exit-match').onclick = () => {
  dialogType = 'leave';
  showDialog('退出房间？', '退出即放弃当前比赛。', '继续比赛');
};
function createRoom() {
  if (get('create-room').disabled) return;
  armAudio();
  play('tap');
  setNetworkError('');
  void network?.create(get('room-name').value);
}
get('create-room').onclick = createRoom;
get('room-name').addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    if (!event.repeat) createRoom();
  }
});
get('refresh-rooms').onclick = () => { setNetworkError(''); void network?.refresh(); };
get('connect-rooms').onclick = () => { setNetworkError(''); void network?.connect(networkConfig); };
get('ready-room').onclick = () => { armAudio(); play('tap'); network?.toggleReady(); };
get('start-room').onclick = () => {
  armAudio();
  play('tap');
  setNetworkError('');
  void network?.start();
};
get('retry').onclick = () => {
  armAudio();
  if (dialogType === 'pause') togglePause();
  else if (dialogType === 'leave') {
    dialogType = '';
    switchScreen('hud');
  }
  else if (mode === 'solo') freshSolo();
  else void network?.returnToRoom();
};
get('sound').onclick = () => {
  audio.setEnabled(!audio.getEnabled());
  armAudio();
  play('tap');
};
function reflectSound() {
  get('sound').setAttribute('aria-label', audio.getEnabled() ? '关闭声音' : '开启声音');
  get('sound').classList.toggle('muted', !audio.getEnabled());
}
window.addEventListener('floor-battle-audio', reflectSound);
window.addEventListener('pagehide', () => void shutdown(), { once: true });
reflectSound();
const park = connectParkFrame({ audio, getReady: () => Boolean(scene), shutdown });
get('return-d7').hidden = !embedded;
get('return-d7').onclick = park.leave;

if (scene) animation = requestAnimationFrame(frame);

if (new URLSearchParams(location.search).has('ohmygamePlaytest')) {
  globalThis.__OHMYGAME_PLAYTEST__ = {
    snapshot() {
      const game = state();
      const actor = game?.players.find((seat) => seat.id === localId);
      return {
        mode, phase: game?.phase ?? mode, tick: game?.tick, start: game?.start,
        alive: game?.players.filter((seat) => seat.alive).length,
        winner: game?.winner, rank: actor?.rank, y: actor?.y, x: actor?.x, z: actor?.z, layer: actor?.layer,
        grounded: actor?.grounded,
        broken: game?.tiles.reduce((counts, tick, index) => {
          if (tick && tick <= game.tick) counts[Math.floor(index / AREA)]++;
          return counts;
        }, HEIGHTS.map(() => 0)),
        drops: game?.helpers.filter((helper) => helper.drop).length,
        tileCue: tileStage,
        presentation: scene?.presentation(),
        roomPhase: networkView?.phase, listedRooms: networkView?.rooms.length,
        seats: networkView?.players.map((seat) => ({ id: seat.id, connected: seat.connected, ready: seat.ready })),
      };
    },
    worldState() {
      const game = state();
      if (!game) return null;
      return {
        phase: game.phase,
        tick: game.tick,
        start: game.start,
        winner: game.winner,
        tiles: game.tiles,
        players: game.players.map((p) => ({
          id: p.id, x: p.x, y: p.y, z: p.z, vx: p.vx, vy: p.vy, vz: p.vz,
          layer: p.layer, grounded: p.grounded, alive: p.alive, rank: p.rank,
        })),
        helpers: game.helpers.map((h) => ({
          id: h.id, x: h.x, y: h.y, z: h.z, layer: h.layer, heavy: h.heavy,
          alive: h.alive, drop: h.drop ? { id: h.drop.id, until: h.drop.until, layer: h.drop.layer } : null,
        })),
      };
    },
    reset: freshSolo,
    setSeed(seed) { userSeed = Number(seed) >>> 0; },
    step(milliseconds) {
      if (mode !== 'solo' || paused || !solo) return;
      for (let elapsed = 0; elapsed < Math.min(120000, milliseconds) && solo.phase !== 'ended'; elapsed += FRAME) {
        advanceRound(solo, { [localId]: input.read() });
      }
    },
  };
}
