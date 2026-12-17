import { LAMPS } from './game/config.js';
import { getExplorationStep, EXPLORATION_JOURNAL } from './game/exploration.js';
import { getPuzzleProgress, getCandleProgress, getRequiredPuzzleObjective } from './game/puzzles.js';
import { puzzleSymbolSVG } from './puzzle-symbols.js';

const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const icons = {
  lantern: '<path d="M9 3h6M9 21h6M12 1v2m0 18v2M6 7c0-3 12-3 12 0v10c0 3-12 3-12 0Zm0 0h12M6 17h12M9 6v12m6-12v12"/>',
  settings: '<path d="m9 3-.5 2.1-1.7 1L4.7 5.5l-2 3.5 1.6 1.5v2L2.7 14l2 3.5 2.1-.6 1.7 1L9 20h4l.5-2.1 1.7-1 2.1.6 2-3.5-1.6-1.5v-2L19.3 9l-2-3.5-2.1.6-1.7-1L13 3Z"/><circle cx="11" cy="11.5" r="3"/>',
  candle: '<path d="M8 11h8v9H8Z" fill="currentColor" stroke="none"/><path d="M9 11v3c1 1 2 1 3 0v-3" stroke="#fff5e5"/><path d="M12 9c-5-1-1-5 0-7 0 3 4 5 0 7Z" fill="currentColor" stroke="none"/><path d="M5 22h14M8 20h8" stroke-width="1.8"/>',
  journal: '<path d="M4 4h5a3 3 0 0 1 3 3v14a4 4 0 0 0-4-2H4Zm16 0h-5a3 3 0 0 0-3 3v14a4 4 0 0 1 4-2h4Z"/><path d="M7 8h2m-2 4h2m6-4h2m-2 4h2"/>',
  hint: '<path d="M9 18h6m-5 3h4M8 13a6 6 0 1 1 8 0c-1 1-1 2-1 3H9c0-1 0-2-1-3Z"/>',
};
export const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.lantern}</svg>`;

const blossom = `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor">${[0, 72, 144, 216, 288].map(angle => `<path d="M32 32C20 26 19 14 26 9l6 5 6-5c7 5 6 17-6 23Z" transform="rotate(${angle} 32 32)"/>`).join('')}</g><circle cx="32" cy="32" r="3" fill="#fff5e8"/></svg>`;

function puzzleDiagram(id) {
  if (id === 'chimes') return `<svg viewBox="0 0 360 155" role="img" aria-label="面向风铃的敲响顺序：中间叶纹、右边月纹、左边花纹">
    <path d="M15 20q165 20 330 0" fill="none" stroke="#8c8870" stroke-width="2"/>
    <g fill="none" stroke="#9b8669" stroke-width="2"><path d="M67 23v14M180 31v6M293 23v14M67 80v23M180 80v23M293 80v23"/></g>
    <g fill="#e7d2ae" stroke="#9b8669" stroke-width="2"><path d="M40 80q2-43 27-43t27 43Z"/><path d="M153 80q2-43 27-43t27 43Z"/><path d="M266 80q2-43 27-43t27 43Z"/><rect x="57" y="103" width="20" height="27"/><rect x="170" y="103" width="20" height="27"/><rect x="283" y="103" width="20" height="27"/></g>
    <path d="M57 69q-3-16 19-17 0 20-19 17Zm2-2 13-11" fill="#91a18b" stroke="#657c65"/>
    <path d="M186 50a13 13 0 1 0 5 20 14 14 0 0 1-5-20Z" fill="#d7b478" stroke="#a68c63"/>
    <g fill="#c59691" transform="translate(293 61)"><circle cx="0" cy="-7" r="6"/><circle cx="7" cy="-2" r="6"/><circle cx="4" cy="6" r="6"/><circle cx="-4" cy="6" r="6"/><circle cx="-7" cy="-2" r="6"/><circle r="3" fill="#f0d9a8"/></g>
    <path d="M108 65h25m-6-5 6 5-6 5m94-5h25m-6-5 6 5-6 5" fill="none" stroke="#a58d69" stroke-width="2"/>
    <g fill="#736b56" text-anchor="middle" font-family="serif" font-size="13"><text x="67" y="148">一 · 叶纹 · 中</text><text x="180" y="148">二 · 月纹 · 右</text><text x="293" y="148">三 · 花纹 · 左</text></g>
  </svg>`;
  if (id === 'water') return `<svg viewBox="0 0 360 165" role="img" aria-label="石刻水路图：从竹筒来水，经过上游、转角、池边三段弯渠，折向山茶池">
    <path d="M31 30h67v67h109v40" fill="none" stroke="#c8b79a" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M31 30h67v67h109v40" fill="none" stroke="#8dadaf" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#f2e7ce" stroke="#9a8c73" stroke-width="2"><circle cx="98" cy="30" r="14"/><circle cx="98" cy="97" r="14"/><circle cx="207" cy="97" r="14"/></g>
    <path d="M85 30h13v13m0 40v14h14m81 0h14v14" fill="none" stroke="#6e969e" stroke-width="7" stroke-linejoin="round"/>
    <ellipse cx="207" cy="142" rx="31" ry="12" fill="#96b6b1" stroke="#758d80"/>
    <g fill="#776e59" font-family="serif" font-size="12"><text x="12" y="13">竹筒来水</text><text x="122" y="32">上游</text><text x="39" y="103">转角</text><text x="230" y="101">池边</text><text x="250" y="146">山茶池</text></g>
    <path d="m49 24 8 6-8 6m43 20 6 8 6-8m43 35 8 6-8 6m54 17 6 8 6-8" fill="none" stroke="#f9f3df" stroke-width="2"/>
  </svg>`;
  return `<svg viewBox="0 0 360 165" role="img" aria-label="星图记录：外环星纹、中环日纹、内环花纹转到固定箭头下">
    <circle cx="86" cy="85" r="70" fill="#f5e8c9" stroke="#a77b3c" stroke-width="1.5"/>
    <g transform="translate(86 85)" fill="none" stroke="#b58a47" stroke-width="13"><circle r="60"/><circle r="38"/><circle r="16"/></g>
    <g transform="translate(86 85)" fill="none" stroke="#355967" stroke-width="10"><circle r="60"/><circle r="38"/><circle r="16"/></g>
    <g fill="#d4b06b"><circle cx="26" cy="85" r="2"/><circle cx="146" cy="85" r="2"/><circle cx="86" cy="145" r="2"/></g>
    <rect x="73" y="12" width="26" height="71" rx="12" fill="#fff5df" stroke="#a77b3c" stroke-width="1.2"/>
    <path d="m86 5-5 8h10Z" fill="#654525"/>
    ${puzzleSymbolSVG('star', 86, 26, 9.5)}
    ${puzzleSymbolSVG('sun', 86, 48, 9.5)}
    ${puzzleSymbolSVG('flower', 86, 70, 9.5)}
    <g fill="#fff5df" stroke="#d4b681"><rect x="172" y="20" width="174" height="34" rx="9"/><rect x="172" y="64" width="174" height="34" rx="9"/><rect x="172" y="108" width="174" height="34" rx="9"/></g>
    ${puzzleSymbolSVG('star', 192, 37, 12)}
    ${puzzleSymbolSVG('sun', 192, 81, 12)}
    ${puzzleSymbolSVG('flower', 192, 125, 12)}
    <g fill="#514431" font-family="serif" font-size="15" font-weight="bold"><text x="215" y="43">外环 · 星</text><text x="215" y="87">中环 · 日</text><text x="215" y="131">内环 · 花</text></g>
    <text x="10" y="163" fill="#695334" font-family="serif" font-size="11">对准各环固定的箭头</text>
    <path d="M151 37h14m-13 44h13m-33 44h33" fill="none" stroke="#b58a47" stroke-width="1.2"/>
  </svg>`;
}

function puzzleNotes(state) {
  return getPuzzleProgress(state).filter(row => row.read || row.solved).map(row => `<article class="journal-clue">
    <small>${esc(row.name)} · ${row.solved ? '春火已寻回' : '途中发现'}</small>
    ${row.read ? `<figure class="puzzle-diagram">${puzzleDiagram(row.id)}<figcaption>${esc(row.clue)}</figcaption></figure>` : '<p>机关已解开，春烛从庭院里飞出，续上了旅途中的灯火。</p>'}
  </article>`).join('');
}

function oldPhoto() {
  const fox = `<path d="M-13 18q-6-9-1-18l-5-14 13 7q6-3 12 0l13-7-5 14q5 9-1 18l-9 9Zm1-13 6 2m12-2-6 2M-4 16l4 3 4-3M-10 27l-5 19h30l-5-19"/>`;
  return `<figure class="old-photo"><svg viewBox="0 0 520 260" role="img" aria-label="旧照片：双生樱旁的石阶通向小祠；左石狐望古樱，右石狐望溪流">
    <rect x="1" y="1" width="518" height="258" rx="4" fill="#e7dcc3" stroke="#b5a081"/>
    <path d="M0 205q90-25 170 0t180-4 170-6v65H0" fill="#c9c5a1"/>
    <path d="m76 211 12-95m-5 57-25-39m30 29 29-44m-4 92-10-96m7 47 24-32" stroke="#806c59" stroke-width="9" fill="none"/>
    <g fill="#c7a6a0" stroke="#ab8b86"><ellipse cx="60" cy="114" rx="34" ry="25"/><ellipse cx="94" cy="94" rx="39" ry="30"/><ellipse cx="131" cy="116" rx="35" ry="27"/></g>
    <path d="M100 240q65-28 77-61t41-39" stroke="#afa083" stroke-width="26" fill="none"/>
    <path d="m162 208 25 5m-18-20 25 7m-17-20 22 8m-13-21 18 8" stroke="#f2e8cf" stroke-width="4"/>
    <path d="m129 185 27-13-6 14m6-14-17-1" stroke="#9f745b" stroke-width="3" fill="none"/>
    <g stroke="#8d6857" fill="#ad8a72"><path d="M220 151V74h8v77m108 0V74h8v77M207 74h149v10H207m4-21q72 9 140 0v9H211Z"/></g>
    <path d="M264 121h35v39h-35Zm-8 0 26-18 26 18Z" fill="#a18c75" stroke="#776b5b"/>
    <path d="m394 170 4-98m-2 48-33-38m35 28 27-33" stroke="#806c59" stroke-width="12" fill="none"/>
    <g fill="#c5a19c"><ellipse cx="365" cy="75" rx="36" ry="22"/><ellipse cx="400" cy="58" rx="42" ry="30"/><ellipse cx="430" cy="80" rx="35" ry="25"/></g>
    <path d="M454 156q-45 26 1 48t-7 56" fill="none" stroke="#92aeb0" stroke-width="25"/>
    <g stroke="#726f61" stroke-width="2.3" fill="#aaa68e"><g transform="translate(238 179) scale(.7)">${fox}</g><g transform="translate(326 179) scale(.7)">${fox}</g></g>
    <g fill="#726d5d" font-family="serif" font-size="12"><text x="58" y="61">双生樱</text><text x="380" y="26">古樱</text><text x="456" y="147">溪流</text><text x="215" y="234">左狐</text><text x="310" y="234">右狐</text></g>
  </svg><figcaption>照片背面 · ${esc(EXPLORATION_JOURNAL.photo.text)}</figcaption></figure>`;
}

export function createUI(onAction, onModalOpen = () => {}) {
  document.querySelector('#app').innerHTML = `
    <div class="vignette"></div>
    <header id="hud" hidden>
      <section class="status-panel" aria-label="灯会进度与工具">
        <div class="top-actions"><div class="progress-card paper" aria-label="灯笼进度"><div>${icon('lantern')}<div class="progress-copy"><small>灯火已点亮</small><strong><span id="count">0</span><i>/</i>8</strong></div></div><div id="lamp-progress" role="progressbar" aria-label="点灯进度" aria-valuemin="0" aria-valuemax="8" aria-valuenow="0"></div></div><div id="candle-badge" class="candle-badge paper" aria-label="春烛余额">${icon('candle')}<div class="candle-copy"><small>春烛</small><strong><span id="candle-count">0</span><i>支</i></strong></div></div></div>
        <nav id="exploration-tools" class="paper" aria-label="探索手记、提示与设置" hidden><button data-action="journal" aria-keyshortcuts="J">${icon('journal')}<span>探索手记</span><kbd>J</kbd></button><button data-action="hint" aria-keyshortcuts="H">${icon('hint')}<span>提示</span><kbd>H</kbd></button><button data-action="pause" aria-label="暂停与设置" aria-keyshortcuts="P">${icon('settings')}<span>设置</span><kbd>P</kbd></button></nav>
      </section>
    </header>
    <div id="guidance-stack">
      <div id="toast" role="status" hidden></div>
      <button id="context" data-action="interact" disabled hidden><span class="key" aria-hidden="true">E</span><span id="context-text">点亮灯笼</span></button>
    </div>
    <button id="pointer-lock-prompt" class="paper" data-action="lockPointer" hidden>点击画面锁定鼠标 · 移动鼠标转镜头</button>
    <div id="desktop-help" hidden><span><kbd>WASD</kbd> 移动</span><span>鼠标转镜头</span><span><kbd>H</kbd> 提示</span><span><kbd>J</kbd> 手记</span><span><kbd>P / Esc</kbd> 设置</span></div>
    <div id="touch" hidden>
      <div id="joystick" aria-label="移动摇杆，轻推走路，拉远跑步"><div id="stick-knob"></div></div>
      <div id="camera-zoom" role="group" aria-label="镜头距离">
        <button data-action="zoomIn" aria-label="拉近镜头"><span aria-hidden="true">＋</span><small>拉近</small></button>
        <button data-action="zoomOut" aria-label="拉远镜头"><span aria-hidden="true">−</span><small>拉远</small></button>
      </div>
    </div>
    <section id="title-screen">
      <button id="title-sound" data-action="sound" type="button" aria-label="关闭声音" aria-pressed="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Z" fill="currentColor" stroke="none"/><g class="sound-waves" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></g><path class="sound-muted" d="m16 9 5 6m0-6-5 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button>
      <div class="title-side"><div class="title-blossom">${blossom}<span></span></div><h1>樱花灯会</h1><p class="title-poem">点一盏灯，染回一片春色。</p>
      <div class="choose-label" id="choose-label">选择同行的主角</div><div class="characters" role="group" aria-labelledby="choose-label">
        <button class="character selected" data-action="avatar" data-avatar="005" aria-pressed="true"><span class="portrait pink" aria-hidden="true"></span><strong>林清禾</strong><span class="selection-blossom">${blossom}</span></button>
        <button class="character" data-action="avatar" data-avatar="003" aria-pressed="false"><span class="portrait blue" aria-hidden="true"></span><strong>苏小满</strong><span class="selection-blossom">${blossom}</span></button>
        <button class="character" data-action="avatar" data-avatar="009" aria-pressed="false"><span class="portrait male" aria-hidden="true"></span><strong>周远</strong><span class="selection-blossom">${blossom}</span></button>
      </div><button class="primary start" data-action="new">开启灯会 <span aria-hidden="true">→</span></button><button id="continue" class="continue" data-action="continue" hidden>继续旅程 →</button><div id="load-status" role="status"></div></div>
    </section>
    <div id="modal-backdrop" hidden><section class="dialog paper" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><header><h2 id="dialog-title"></h2><button class="close" data-action="close" aria-label="关闭">×</button></header><div id="dialog-content"></div></section></div>
    <div id="finale" hidden><div><h2>春色回来了，灯会开始了。</h2></div><button data-action="skipFinale">继续散步 <span>↗</span></button></div>
    <div id="orientation" hidden><span>↻</span><h2>把春夜横过来</h2><p>请横向握持手机，继续樱花小镇的散步。</p></div>
    <div id="fatal" class="paper" hidden></div>`;
  const $ = id => document.getElementById(id);
  let modal = null, selectedAvatar = '005', titleVisible = true, toastTimer, previousFocus, inFinale = false;
  $('lamp-progress').innerHTML = LAMPS.map(lamp => `<span data-lamp="${lamp.id}" title="${esc(lamp.label)}"></span>`).join('');
  let lastTouchZoomAt = -Infinity;
  $('camera-zoom').addEventListener('pointerup', event => {
    if (event.pointerType !== 'touch') return;
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    lastTouchZoomAt = performance.now(); event.preventDefault();
    const bounds = button.getBoundingClientRect();
    if (event.clientX >= bounds.left && event.clientX <= bounds.right && event.clientY >= bounds.top && event.clientY <= bounds.bottom) {
      // Non-primary touch fingers do not always generate click while the joystick is held.
      onAction(button.dataset.action, { ...button.dataset, avatar: selectedAvatar });
    }
  });
  $('camera-zoom').addEventListener('click', event => {
    // Consume the compatibility click after pointerup without blocking keyboard activation.
    if (event.pointerType === 'touch' || (event.detail > 0 && performance.now() - lastTouchZoomAt < 700)) {
      event.preventDefault(); event.stopPropagation();
    }
  });
  document.querySelector('#app').addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    if (button.dataset.action === 'avatar') {
      selectedAvatar = button.dataset.avatar;
      document.querySelectorAll('.character').forEach(el => { el.classList.toggle('selected', el === button); el.setAttribute('aria-pressed', String(el === button)); });
    } else onAction(button.dataset.action, { ...button.dataset, avatar: selectedAvatar });
  });
  $('modal-backdrop').addEventListener('click', event => { if (event.target === $('modal-backdrop')) onAction('close', {}); });
  $('modal-backdrop').addEventListener('keydown', event => {
    if (event.code !== 'Tab') return;
    const items = [...$('modal-backdrop').querySelectorAll('button:not(:disabled),input,select,a[href]')].filter(el => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  function showDialog(id, title, html) {
    previousFocus = document.activeElement;
    modal = id; $('dialog-title').textContent = title; $('dialog-content').innerHTML = html;
    onModalOpen(); $('pointer-lock-prompt').hidden = true;
    $('modal-backdrop').hidden = false; document.querySelector('.dialog').scrollTop = 0;
    $('context').hidden = true; document.querySelector('.close').focus({ preventScroll: true });
  }
  const ui = {
    get modal() { return modal; }, get titleVisible() { return titleVisible; }, get selectedAvatar() { return selectedAvatar; },
    sound(enabled) {
      $('title-sound').setAttribute('aria-pressed', String(enabled));
      $('title-sound').setAttribute('aria-label', enabled ? '关闭声音' : '开启声音');
    },
    title(hasSave = false) {
      ui.close(); titleVisible = true; inFinale = false;
      clearTimeout(toastTimer); $('toast').hidden = true;
      $('title-screen').hidden = false; $('continue').hidden = !hasSave;
      for (const id of ['hud','desktop-help','touch','context','finale','exploration-tools','pointer-lock-prompt']) $(id).hidden = true;
      $('load-status').textContent = '';
    },
    playing(coarse = false) {
      titleVisible = false; $('title-screen').hidden = true; $('hud').hidden = false;
      $('exploration-tools').hidden = false;
      $('desktop-help').hidden = coarse; $('touch').hidden = !coarse;
    },
    close() { modal = null; $('modal-backdrop').hidden = true; if (previousFocus?.isConnected && previousFocus.offsetParent !== null) previousFocus.focus({ preventScroll: true }); },
    pointerLock(locked, available) { $('pointer-lock-prompt').hidden = locked || !available || titleVisible || inFinale || Boolean(modal); },
    showDialog,
    showPuzzleClue(state, district) {
      const row = getPuzzleProgress(state).find(item => item.id === district);
      if (!row?.read) return;
      showDialog('clue', row.name, `<p>你停下脚步，看见机关旁留下的一段旧日线索。</p><figure class="puzzle-diagram">${puzzleDiagram(row.id)}<figcaption>${esc(row.clue)}</figcaption></figure><div class="journal-actions"><button class="primary" data-action="close">收好线索，继续探索</button></div>`);
    },
    showPhoto() {
      $('toast').hidden = true;
      showDialog('clue', EXPLORATION_JOURNAL.photo.title, oldPhoto() + '<div class="journal-actions"><button class="primary" data-action="close">收好照片，继续探索</button></div>');
    },
    showJournal(state) {
      $('toast').hidden = true;
      const exploration = state.exploration || {}, step = getRequiredPuzzleObjective(state) || getExplorationStep(state);
      const milestones = [
        ['旧照片', exploration.photo], ['双生樱', exploration.trail], ['石狐机关', exploration.solved],
        ['林间灯', state.lit.includes('garden-2')], ['复色墙绘', exploration.mural], ['竹篱捷径', exploration.gate],
      ];
      const photo = exploration.photo ? oldPhoto() : '<p class="journal-empty">手记里还没有照片。点亮春灯后，去住宅巷门口看看那张泛黄的纸片。</p>';
      const trail = exploration.trail ? `<div class="journal-clue"><small>双生樱下的发现</small><p>${esc(EXPLORATION_JOURNAL.trail.text)}</p></div>` : '';
      const mural = exploration.mural ? `<div class="journal-clue"><small>墙绘显露的线索</small><p>${esc(EXPLORATION_JOURNAL.mural.text)}</p></div>` : '';
      showDialog('journal', '探索手记', `<div class="journal-progress">${milestones.map(([label, done]) => `<span class="${done ? 'found' : ''}">${done ? '✓' : '○'} ${label}</span>`).join('')}</div>${photo}${trail}${mural}${puzzleNotes(state)}<p class="journal-objective">${esc(step?.objective || '林间旧路已经相通，继续探索小镇吧。')}</p><div class="journal-actions"><button class="primary" data-action="close">继续散步</button><button data-action="hint">提示</button></div>`);
    },
    showMenu(sound = true, quality = 'auto') {
      const qualityName = { auto:'自动', low:'流畅', standard:'标准' }[quality] || '自动';
      showDialog('pause','稍歇片刻', `<div class="pause-grid"><button class="primary" data-action="close" style="grid-column:1/-1">继续散步</button><button data-action="sound">声音 · ${sound ? '开启' : '关闭'}</button><button data-action="quality">画质 · ${qualityName}</button><button data-action="help">散步手册</button><button data-action="restart">重新点灯</button></div><button class="text-button" data-action="toTitle">回到标题画面 →</button>`);
    },
    loading(text, visible = true) { $('load-status').textContent = text; document.querySelectorAll('#title-screen button').forEach(button => { button.disabled = visible && Boolean(text); }); },
    toast(text, duration = 3200) { $('toast').textContent = text; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, duration); },
    context(text, enabled = true, verb = '互动') {
      $('context').hidden = !text || titleVisible || Boolean(modal) || inFinale; $('context-text').textContent = text || '';
      $('context').disabled = !text || !enabled || titleVisible || Boolean(modal) || inFinale;
      $('context').setAttribute('aria-label', text || verb);
      $('context').classList.toggle('muted', !enabled);
    },
    orientation(value) { $('orientation').hidden = !value; },
    update(state) {
      const count = state.lit.length;
      const candles = getCandleProgress(state);
      $('candle-count').textContent = candles.available;
      $('candle-badge').setAttribute('aria-label', `春烛剩余 ${candles.available} 支，每盏灯消耗 1 支`);
      $('candle-badge').classList.toggle('empty', count > 0 && count < 8 && candles.available === 0);
      $('count').textContent = count; $('lamp-progress').setAttribute('aria-valuenow', String(count));
      document.querySelectorAll('[data-lamp]').forEach(el => { el.classList.toggle('lit', state.lit.includes(el.dataset.lamp)); });
    },
    finale(value) {
      inFinale = Boolean(value); $('finale').hidden = !value; $('hud').hidden = value;
      $('exploration-tools').hidden = value || titleVisible;
      const coarse = document.body.classList.contains('coarse');
      $('touch').hidden = value || !coarse; $('desktop-help').hidden = value || coarse;
      if (value) { $('context').hidden = true; clearTimeout(toastTimer); $('toast').hidden = true; }
    },
    fatal(message) { $('fatal').hidden = false; $('fatal').innerHTML = `<h2>灯火暂时停了一下</h2><p>${esc(message)}</p><p>请重新加载，继续保存的旅程。</p><button id="reload-game">重新加载</button>`; $('reload-game').onclick = () => location.reload(); },
  };
  return ui;
}
