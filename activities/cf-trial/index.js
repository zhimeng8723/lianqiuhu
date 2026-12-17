// G 区 5V5 爆破战入口，支持单人和华为 GOBE 联机。

import { createCfAudio } from './audio.js';
import { cropDistrict } from './district.js';
import { BotDirector } from './bots.js';
import { createHud, escapeText, WEAPON_SILHOUETTES } from './hud.js';
import { bindInput } from './input.js?v=landscape-1';
import { landmarkGuide, mountGameAssistant } from '../../game-assistant/index.js?v=virtual-trials-1';
import { createSiteCover, readMarkers } from './layout.js';
import {
  BOMB_CARRIED,
  BOMB_DETONATED,
  BOMB_PLANTED,
  FLAG_CAN_CHANGE_BACKPACK,
  MAX_PLAYERS,
  PHASE_LIVE,
  PHASE_MATCH_END,
  STEP_MS,
  TEAM_SIZE,
  createMatch,
  snapshotMatch,
  stepMatch,
} from './rules.js';
import { createDistrictScene } from './scene.js';
import { BACKPACKS, DEFAULT_BACKPACK, GRENADE, SMOKE, getWeapon, isThrowable } from './weapons.js';

const WEAPON_ROLES = {
  'dual-smg': '冲锋枪',
  ak47: '步枪',
  m4a1: '步枪',
  awm: '狙击枪',
};

function computeWeaponStats(weaponId) {
  const w = getWeapon(weaponId);
  return {
    damage: Math.min(98, Math.max(18, Math.round(Math.pow(w.damage / 120, 0.58) * 98))),
    fireRate: Math.min(94, Math.max(18, Math.round((2 / Math.max(2, w.fireTicks)) * 88))),
    stability: Math.min(95, Math.max(22, Math.round((1 - Math.min(1, (w.recoilPitch - 0.01) / 0.065)) * 82 + 16))),
    ammo: Math.min(96, Math.max(22, Math.round(Math.pow(w.magSize / 60, 0.55) * 96))),
  };
}

function decodePlayers(rawPlayers, prevPlayers, now) {
  return rawPlayers.map((p, i) => {
    const prev = prevPlayers?.[i];
    const shotTick = p[11];
    const firedAt = prev && shotTick > prev.shotTick ? now : prev?.firedAt || -9999;
    return {
      id: i,
      team: i < TEAM_SIZE ? 0 : 1,
      x: p[0],
      y: p[1],
      z: p[2],
      yaw: p[3],
      pitch: p[4],
      hp: p[5],
      ac: p[6],
      weapon: p[7],
      ammo: p[8],
      reserve: p[9],
      flags: p[10],
      shotTick,
      kills: p[12],
      deaths: p[13],
      dmgYaw: p[14],
      hitFeedback: p[15],
      backpack: p[16],
      throwableMask: p[17],
      flashTicks: p[18],
      utilityTick: p[19],
      canChangeBackpack: Boolean(p[10] & FLAG_CAN_CHANGE_BACKPACK),
      firedAt,
    };
  });
}

export function start({ host, level, signal, finish }) {
  const modal = host.surface;
  const loading = modal.querySelector('p');
  const {boundary, center, layoutAnchors} = level;
  let markers = [];

  const stage = document.createElement('section');
  stage.className = 'cf-stage';
  stage.innerHTML = `
    <canvas class="cf-view" tabindex="0" aria-label="练秋湖 G 区 5V5 爆破战场"></canvas>

    <section class="cf-lobby">
      <div class="cf-lobby-hero">
        <span class="cf-hero-pill">5V5 火力特训</span>
        <h2>练秋湖 5V5 竞技</h2>
        <p class="cf-hero-sub"><span>1~5人组队 · 战术配合 · 秒速开局</span><i aria-hidden="true">////</i></p>
      </div>

      <button type="button" class="cf-lobby-exit">返回园区</button>

      <aside class="cf-lobby-card" aria-label="出战准备面板">
        <div class="cf-card-banner">
          <span>当前模式：<strong>5V5 爆破模式</strong></span>
          <svg class="cf-banner-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        </div>

        <div class="cf-online-head" hidden>
          <div class="cf-badge">G 区 · 六角厅广场集合点</div>
          <h2>5V5 爆破战</h2>
          <p>潜伏者在 A 或 B 安包，保卫者须在倒计时结束前拆除。先赢五回合的队伍获胜。</p>
        </div>

        <div class="cf-loadout-view">
          <div class="cf-section-title">
            <i aria-hidden="true">////</i>
            <span>选择出战枪械</span>
            <i aria-hidden="true">////</i>
          </div>

          <div class="cf-weapon-grid" role="radiogroup" aria-label="选择出战枪械">
            ${BACKPACKS.map(({ primary, secondary }, i) => {
              const w = getWeapon(primary);
              const role = WEAPON_ROLES[w.code] || '主武器';
              const equipped = i === DEFAULT_BACKPACK;
              return `<button type="button" class="cf-weapon-card${equipped ? ' is-equipped' : ''}" data-lobby-backpack="${i}" role="radio" aria-checked="${equipped}">
                <span class="cf-wep-title">${w.shortName} ${role}</span>
                <span class="cf-wep-art">${WEAPON_SILHOUETTES[w.code] || ''}</span>
                <span class="cf-wep-meta">${equipped ? '✓ 已装备' : `未装备 · 副 ${getWeapon(secondary).shortName}`}</span>
              </button>`;
            }).join('')}
          </div>

          <div class="cf-weapon-stats">
            <div class="cf-stats-head">
              <span>当前武器属性</span>
              <i aria-hidden="true">////</i>
            </div>
            <div class="cf-stats-grid">
              <div class="cf-stat-row"><span>威力</span><div class="cf-stat-bar"><i data-stat="damage"></i></div></div>
              <div class="cf-stat-row"><span>射速</span><div class="cf-stat-bar"><i data-stat="fireRate"></i></div></div>
              <div class="cf-stat-row"><span>稳定</span><div class="cf-stat-bar"><i data-stat="stability"></i></div></div>
              <div class="cf-stat-row"><span>载弹</span><div class="cf-stat-bar"><i data-stat="ammo"></i></div></div>
            </div>
          </div>

          <div class="cf-team-picker" role="radiogroup" aria-label="选择出战阵营">
            <button type="button" class="cf-team-opt ct is-selected" data-solo-team="0" role="radio" aria-checked="true">
              <strong>保卫者</strong>
              <small>防守 · 拆包</small>
            </button>
            <button type="button" class="cf-team-opt t" data-solo-team="1" role="radio" aria-checked="false">
              <strong>潜伏者</strong>
              <small>进攻 · 安包</small>
            </button>
          </div>

          <div class="cf-modes cf-mode-picker">
            <button type="button" class="cf-btn-primary" data-mode="solo" disabled>
              <strong>立即开战 ⚡</strong>
              <small>START BATTLE</small>
            </button>
            <button type="button" class="cf-btn-online" data-mode="online" disabled>
              <strong>组队大厅 👥</strong>
              <small>TEAM LOBBY</small>
            </button>
          </div>
        </div>

        <section class="cf-online-menu" hidden aria-label="联机房间">
          <div class="cf-room-list-head">
            <span>当前房间列表</span>
            <button type="button" class="cf-refresh-rooms">刷新列表</button>
          </div>
          <ul class="cf-room-list" aria-live="polite"></ul>
          <div class="cf-modes"><button type="button" class="cf-btn-primary cf-create-room">创建房间</button></div>
        </section>

        <div class="cf-room-panel" hidden>
          <p class="cf-room-code">房间号 <strong></strong></p>
          <div class="cf-room-roster">
            <div class="cf-roster-col ct"><button type="button" class="ct" data-team="0">保卫者</button><ul class="cf-list-ct"></ul></div>
            <div class="cf-roster-col t"><button type="button" class="t" data-team="1">潜伏者</button><ul class="cf-list-t"></ul></div>
          </div>
          <div class="cf-room-actions">
            <label><input type="checkbox" class="cf-fill-bots"> AI 补齐空位</label>
            <button type="button" class="cf-btn-start" disabled>开始对战</button>
          </div>
        </div>

        <button type="button" class="cf-secondary cf-lobby-back" hidden>返回出战准备</button>
        <p class="cf-status" role="status">正在载入试炼…</p>
      </aside>
    </section>

    <!-- 经典 CF 实战 HUD 与全屏打击感反馈层 -->
    <div class="cf-hud" hidden>
      <!-- 全屏边缘打击反馈：受击血幕 + 枪焰暖边闪光 -->
      <div class="cf-blood-vignette" aria-hidden="true"></div>
      <div class="cf-muzzle-glow" aria-hidden="true"></div>
      <div class="cf-flash" aria-hidden="true"></div>

      <!-- 左上角圆形雷达 -->
      <div class="cf-radar">
        <canvas width="176" height="176"></canvas>
      </div>

      <!-- 顶部中央计分板 -->
      <header class="cf-topbar">
        <div class="cf-mode-pill">爆破模式 · <span class="cf-mode-mission">防守 A / B</span></div>
        <div class="cf-topbar-main">
          <div class="cf-side ct">
            <span class="cf-team-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M12 2L4 5.5v6.2c0 5.1 3.4 9.7 8 10.8 4.6-1.1 8-5.7 8-10.8V5.5L12 2zm0 4.2l4.5 2v3.6c0 3.2-1.9 6.1-4.5 7-2.6-.9-4.5-3.8-4.5-7V8.2l4.5-2z" fill="currentColor"/></svg>
            </span>
            <div class="cf-side-meta">
              <span class="cf-side-label">保卫者</span>
              <small class="cf-side-sub">DEFENDERS</small>
            </div>
            <strong class="cf-ct-score">0</strong>
          </div>
          <div class="cf-clock">
            <div class="cf-clock-row">
              <svg class="cf-clock-icon" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 7.5v3.8l2.5 1.5M7.5 2.5h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
              <time class="cf-timer">02:30</time>
            </div>
            <span class="cf-round-label">ROUND 1</span>
          </div>
          <div class="cf-side t">
            <strong class="cf-t-score">0</strong>
            <div class="cf-side-meta">
              <span class="cf-side-label">潜伏者</span>
              <small class="cf-side-sub">ATTACKERS</small>
            </div>
            <span class="cf-team-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M12 2l3.2 5.4L21 9l-4.2 4.4.8 6.1L12 16.8 6.4 19.5l.8-6.1L3 9l5.8-1.6L12 2zm0 5.2l-1.5 2.7-2.9.8 2.1 2.2-.4 3L12 14.5l2.7 1.4-.4-3 2.1-2.2-2.9-.8L12 7.2z" fill="currentColor"/></svg>
            </span>
          </div>
        </div>
        <div class="cf-pips-row">
          <div class="cf-pips cf-ct-pips"><i></i><i></i><i></i><i></i><i></i></div>
          <div class="cf-pips cf-t-pips"><i></i><i></i><i></i><i></i><i></i></div>
        </div>
      </header>

      <!-- 右上角击杀播报 -->
      <div class="cf-killfeed" aria-live="polite"></div>

      <!-- 屏幕中央：弹簧准星、四线命中标记、CF 击杀连杀勋章、红色受击弧、狙击镜、闪光白屏与回合横幅 -->
      <div class="cf-crosshair" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></div>
      <div class="cf-hitmarker" hidden aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="cf-dmg-layer" aria-hidden="true"></div>
      <div class="cf-kill-confirm" hidden aria-hidden="true"></div>
      <div class="cf-dmg-arc" hidden aria-hidden="true"></div>
      <div class="cf-c4-carrier-tag" hidden aria-hidden="true"></div>
      <div class="cf-scope" hidden aria-hidden="true"></div>
      <div class="cf-banner" hidden></div>
      <div class="cf-spec" hidden></div>
      <div class="cf-prompt" hidden></div>
      <div class="cf-c4-progress" hidden><span></span><div><i></i></div></div>

      <!-- 左下角 AC / HP 状态栏 -->
      <div class="cf-vitals">
        <div class="cf-vital-row hp">
          <div class="cf-vital-head">
            <span class="cf-vital-icon" aria-hidden="true"></span>
            <span class="lbl">生命 <em>HP</em></span>
          </div>
          <b class="cf-hp-val">100</b>
          <div class="cf-bar cf-hp-bar"><i class="high"></i></div>
        </div>
        <div class="cf-vital-row ac">
          <div class="cf-vital-head">
            <span class="cf-vital-icon" aria-hidden="true"></span>
            <span class="lbl">护甲 <em>AP</em></span>
          </div>
          <b class="cf-ac-val">100</b>
          <div class="cf-bar cf-ac-bar"><i></i></div>
        </div>
      </div>

      <!-- 右下角武器与弹药栏 -->
      <div class="cf-ammo-box">
        <div class="cf-ammo-head">
          <span class="cf-ammo-icon" aria-hidden="true"></span>
          <span class="cf-wep-name">M4A1</span>
        </div>
        <div class="cf-ammo-line">
          <div class="cf-ammo-pips" aria-hidden="true"></div>
          <strong class="cf-ammo-cur">30</strong>
          <span class="cf-ammo-res">/ 150</span>
        </div>
      </div>

      <!-- 底部键位提示 -->
      <div class="cf-help"></div>

      <!-- Tab 5V5 战绩板 -->
      <div class="cf-tab-board" hidden></div>

      <!-- 移动端触控组件 -->
      <div class="cf-stick" aria-label="移动摇杆"><i></i></div>
      <div class="cf-touch-btns">
        <button type="button" class="cf-touch-mini cf-btn-ads">开镜</button>
        <button type="button" class="cf-touch-mini cf-btn-reload">换弹</button>
        <button type="button" class="cf-touch-mini cf-btn-crouch">蹲</button>
        <button type="button" class="cf-touch-mini cf-btn-jump">跳</button>
        <button type="button" class="cf-touch-mini cf-btn-use">安包 / 拆包</button>
      </div>
      <div class="cf-equipment" aria-label="装备">
        <button type="button" data-equip="0">
          <span class="cf-eq-head"><kbd>1</kbd><span class="cf-eq-name">主武器</span></span>
          <span class="cf-eq-icon" aria-hidden="true">${WEAPON_SILHOUETTES.m4a1}</span>
          <span class="cf-eq-tag">已装备</span>
        </button>
        <button type="button" data-equip="1">
          <span class="cf-eq-head"><kbd>2</kbd><span class="cf-eq-name">副武器</span></span>
          <span class="cf-eq-icon" aria-hidden="true">${WEAPON_SILHOUETTES.pistol}</span>
          <span class="cf-eq-tag">已装备</span>
        </button>
        <button type="button" data-equip="2">
          <span class="cf-eq-head"><kbd>3</kbd><span class="cf-eq-name">小刀</span></span>
          <span class="cf-eq-icon" aria-hidden="true">${WEAPON_SILHOUETTES.knife}</span>
          <span class="cf-eq-tag">已装备</span>
        </button>
        <button type="button" data-equip="3">
          <span class="cf-eq-head"><kbd>4</kbd><span class="cf-eq-name">投掷</span></span>
          <span class="cf-eq-icon" aria-hidden="true">${WEAPON_SILHOUETTES.grenade}</span>
          <span class="cf-eq-tag">已装备</span>
        </button>
        <button type="button" data-equip="4" class="cf-eq-c4" hidden>
          <span class="cf-eq-head"><kbd>5</kbd><span class="cf-eq-name">C4</span></span>
          <span class="cf-eq-icon" aria-hidden="true">${WEAPON_SILHOUETTES.c4}</span>
          <span class="cf-eq-tag">携带中</span>
        </button>
        <button type="button" class="cf-backpack-open" hidden>
          <span class="cf-eq-head"><kbd>B</kbd><span class="cf-eq-name">背包</span></span>
          <span class="cf-eq-icon" aria-hidden="true">${WEAPON_SILHOUETTES.backpack}</span>
          <span class="cf-eq-tag">更换</span>
        </button>
      </div>
      <button type="button" class="cf-fire">开火</button>
    </div>
    <div class="cf-backpack-layer" hidden>
      <section class="cf-backpack-panel" role="dialog" aria-modal="true" aria-labelledby="cf-backpack-title">
        <h2 id="cf-backpack-title">更换背包</h2>
        <div class="cf-backpack-options">
          ${BACKPACKS.map(({ primary, secondary }, i) => `<button type="button" data-backpack="${i}">
            <strong>${i + 1} · ${getWeapon(primary).shortName}</strong>
            <span>${getWeapon(secondary).name}</span>
          </button>`).join('')}
        </div>
        <button type="button" class="cf-secondary cf-backpack-close">返回对战</button>
      </section>
    </div>

    <!-- 终局结算面板 -->
    <section class="cf-result" hidden>
      <h2></h2>
      <p class="cf-result-score"></p>
      <p class="cf-result-stats"></p>
      <button type="button" class="cf-btn-primary">返回六角厅广场</button>
    </section>
  `;

  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('./style.css?v=landscape-1', import.meta.url).href;
  modal.append(style, stage);
  if (loading) loading.hidden = true;

  const $ = sel => stage.querySelector(sel);
  const canvas = $('.cf-view');
  const lobbyEl = $('.cf-lobby');
  const hudEl = $('.cf-hud');
  const resultEl = $('.cf-result');
  const statusEl = $('.cf-status');
  const roomPanelEl = $('.cf-room-panel');
  const startRoomBtn = $('.cf-btn-start');
  const modeButtons = [...stage.querySelectorAll('[data-mode]')];
  const loadoutViewEl = $('.cf-loadout-view');
  const lobbyWeaponButtons = [...stage.querySelectorAll('[data-lobby-backpack]')];
  const soloTeamButtons = [...stage.querySelectorAll('[data-solo-team]')];
  const statBars = {
    damage: $('[data-stat="damage"]'),
    fireRate: $('[data-stat="fireRate"]'),
    stability: $('[data-stat="stability"]'),
    ammo: $('[data-stat="ammo"]'),
  };
  const onlineHeadEl = $('.cf-online-head');
  const onlineMenuEl = $('.cf-online-menu');
  const roomListEl = $('.cf-room-list');
  const refreshRoomsBtn = $('.cf-refresh-rooms');
  const lobbyBack = $('.cf-lobby-back');
  const fillBotsEl = $('.cf-fill-bots');
  const teamButtons = [...stage.querySelectorAll('[data-team]')];
  const backpackLayer = $('.cf-backpack-layer');
  const backpackOpenBtn = $('.cf-backpack-open');
  const backpackButtons = [...stage.querySelectorAll('[data-backpack]')];

  let selectedBackpack = DEFAULT_BACKPACK;
  function selectLobbyBackpack(index) {
    if (index < 0 || index >= BACKPACKS.length) return;
    selectedBackpack = index;
    const { primary } = BACKPACKS[index];
    lobbyWeaponButtons.forEach((btn, i) => {
      const equipped = i === index;
      btn.classList.toggle('is-equipped', equipped);
      btn.setAttribute('aria-checked', String(equipped));
      const meta = btn.querySelector('.cf-wep-meta');
      if (meta) {
        const secondaryName = getWeapon(BACKPACKS[i].secondary).shortName;
        meta.textContent = equipped ? '✓ 已装备' : `未装备 · 副 ${secondaryName}`;
      }
    });
    const stats = computeWeaponStats(primary);
    for (const key of Object.keys(statBars)) {
      if (statBars[key]) statBars[key].style.width = `${stats[key]}%`;
    }
  }
  selectLobbyBackpack(DEFAULT_BACKPACK);
  lobbyWeaponButtons.forEach((btn, i) => {
    btn.addEventListener('click', () => selectLobbyBackpack(i), { signal });
  });

  let selectedSoloTeam = 0;
  function selectSoloTeam(team) {
    selectedSoloTeam = team === 1 ? 1 : 0;
    soloTeamButtons.forEach(btn => {
      const active = Number(btn.dataset.soloTeam) === selectedSoloTeam;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }
  soloTeamButtons.forEach(btn => {
    btn.addEventListener('click', () => selectSoloTeam(Number(btn.dataset.soloTeam)), { signal });
  });

  let mode = null;
  let room = null;
  let roomAttempt = 0;
  let lobby = null;
  let lobbyAttempt = 0;
  let parkHandoff;
  let roomClosing;
  let lobbyClosing;
  let soloWorld = null;
  let soloBots = null;
  let soloAccum = 0;
  let lastFrameNow = performance.now();
  let inputCtrl = null;
  let inputAbort = null;
  let result = null;
  let playing = false;
  let mine = 0;
  let playerNames = [];
  let prevSnap = null;
  let currSnap = null;
  let prevDecoded = null;
  let currDecoded = null;
  let snapArrivedAt = 0;
  let lastBombBeepTick = -1;
  let rafId = 0;
  let stepDistAccum = 0;
  let lastStepX = null;
  let lastStepZ = null;

  const aim = { yaw: Math.PI, pitch: 0 };
  const audio = createCfAudio(host.sound, host.audioContext, signal);
  const hud = createHud(stage, boundary);
  let view = null;
  canvas.addEventListener(
    "webglcontextlost",
    event => {
      event.preventDefault();
      fail("画面上下文中断，请返回广场重新进入。");
    },
    { signal },
  );

  try {
    const campusView = host.mountCampusView(stage, cropDistrict, signal);
    view = createDistrictScene(canvas, campusView, signal, {
      terrain: host.terrain,
      surface: host.terrain.surface,
      onSurfaceImpact: (kind, dist) => audio.playSurfaceImpact(kind, dist),
    });
    hud.setFootprints(view.footprints);
    stage.dataset.quality = campusView.quality.level;
    statusEl.textContent = '';
    modeButtons.forEach(button => (button.disabled = false));
    modeButtons[0].focus();
  } catch (error) {
    fail(error?.message || "试炼载入失败。");
  }

  const close = () => finish(result || { status: 'exit' });
  $('.cf-lobby-exit').addEventListener('click', close, { signal });
  const guide = landmarkGuide('cf-trial', '5V5 爆破战', '返回六角厅广场',
    '在六角厅广场打开试炼，选择人机或联机。每回合 2 分 30 秒。潜伏者在 A 或 B 按住 E 或安包键安包，保卫者要在安包后的 30 秒内靠近 C4 并按住同一个键拆包。1 至 4 分别切换主武器、副武器、小刀和投掷物。选中投掷物后，按住左键或投掷键预览轨迹，松手投出。触屏可以按住投掷键拖动瞄准。投出后自动切到下一种可用投掷物，也可以按 4 或点投掷栏手动切换。每回合未开枪、且距本队出生点不超过 10 米时，可以按 B 或点背包按钮更换装备。');
  mountGameAssistant({ playArea: stage, game: guide, sound: host.sound, signal, onExit: close,
    onOpenChange(open) { if (open) inputCtrl?.reset(); },
  }).catch(error => console.warn(error));
  $('.cf-result button').addEventListener('click', close, { signal });

  function stopControls() {
    backpackLayer.hidden = true;
    inputAbort?.abort();
    inputAbort = null;
    inputCtrl = null;
    soloWorld = null;
    soloBots = null;
    playing = false;
  }

  signal.addEventListener(
    'abort',
    () => {
      stopControls();
      lobbyAttempt++;
      lobbyClosing = lobby?.close() ?? lobbyClosing;
      lobby = null;
      roomClosing = room?.close() ?? roomClosing;
      cancelAnimationFrame(rafId);
      stage.remove();
      style.remove();
      if (loading) loading.hidden = false;
    },
    { once: true },
  );

  function fail(reason) {
    if (signal.aborted || result) return;
    stopControls();
    room?.close();
    lobbyEl.hidden = true;
    hudEl.hidden = true;
    resultEl.hidden = false;
    result = { status: 'error', reason };
    $('.cf-result h2').textContent = '对战已中止';
    $('.cf-result-score').textContent = reason;
    $('.cf-result-stats').textContent = '';
    $('.cf-result button').focus();
  }

  const coarse = matchMedia('(pointer:coarse)');
  function updateHelp() {
    $('.cf-help').textContent = coarse.matches
      ? '左摇杆移动 · 右屏滑动瞄准 · 按住投掷键拖动瞄准，松手投出'
      : 'WASD 移动 · 左键开火 · 右键开镜 · R 换弹 · 长按 E 安包/拆包 · 4 投掷 · Tab 战绩';
  }
  updateHelp();
  coarse.addEventListener('change', updateHelp, { signal });

  function setBackpackOpen(open, focus = true) {
    const me = currDecoded?.[mine];
    if (open && (!playing || !me?.canChangeBackpack)) return;
    backpackLayer.hidden = !open;
    hudEl.inert = open;
    inputCtrl?.setMenu(open);
    if (!focus) return;
    if (open) backpackButtons[me.backpack].focus();
    else canvas.focus();
  }

  backpackOpenBtn.addEventListener('click', () => setBackpackOpen(true), { signal });
  $('.cf-backpack-close').addEventListener('click', () => setBackpackOpen(false), { signal });
  const chooseBackpack = id => {
    if (!currDecoded?.[mine]?.canChangeBackpack) return;
    inputCtrl?.requestBackpack(id);
    setBackpackOpen(false);
  };
  for (const button of backpackButtons) {
    button.addEventListener('click', () => chooseBackpack(Number(button.dataset.backpack)), { signal });
  }
  backpackLayer.addEventListener('keydown', event => {
    if (!event.repeat && /^Digit[1-4]$/.test(event.code)) {
      event.preventDefault();
      event.stopPropagation();
      chooseBackpack(Number(event.code.slice(-1)) - 1);
    }
    if (event.key === 'Tab') {
      const first = backpackButtons[0];
      const last = $('.cf-backpack-close');
      const next = event.shiftKey && event.target === first ? last
        : !event.shiftKey && event.target === last ? first : null;
      if (next) {
        event.preventDefault();
        next.focus();
      }
    }
  }, { signal });

  function beginPlay({ slotIndex, names, yaw = 0 }) {
    mine = slotIndex;
    playerNames = names;
    aim.yaw = yaw;
    aim.pitch = 0;
    stepDistAccum = 0;
    lastStepX = null;
    lastStepZ = null;
    inputAbort?.abort();
    inputAbort = new AbortController();
    inputCtrl = bindInput(stage, aim, {
      onScoreboard: show => hud.setScoreboardVisible(show),
      onBackpack: () => setBackpackOpen(backpackLayer.hidden),
      onUnlockAudio: () => audio.unlock(),
      signal: inputAbort.signal,
    });
    lobbyEl.hidden = true;
    hudEl.hidden = false;
    playing = true;
    canvas.focus();
  }

  function applySnapshot(snap) {
    if (signal.aborted || result) return;
    const now = performance.now();
    prevSnap = currSnap;
    const newRound = !prevSnap || prevSnap[0][2] !== snap[0][2];
    prevDecoded = newRound ? null : currDecoded;
    currSnap = snap;
    currDecoded = decodePlayers(snap[1], prevDecoded, now);
    snapArrivedAt = now;

    if (newRound) {
      markers = readMarkers(snap[3]);
      const cover = createSiteCover(snap[3], host.terrain, boundary);
      view.setLayout(snap[3], cover);
      hud.setCover(cover);
      lastStepX = null;
      stepDistAccum = 0;
      aim.yaw = currDecoded[mine].yaw;
      aim.pitch = currDecoded[mine].pitch;
    }

    const events = snap[2];
    const me = currDecoded[mine];
    const lastMe = prevDecoded?.[mine];
    if (lastMe && me.utilityTick > lastMe.utilityTick && (lastMe.throwableMask & ~me.throwableMask)) audio.playThrow();
    const carryingBomb = snap[0][6] === BOMB_CARRIED && snap[0][17] === mine;
    inputCtrl?.syncEquipment(me, snap[0][2], snap[0][1] === PHASE_LIVE && Boolean(me.flags & 1), carryingBomb);
    backpackOpenBtn.hidden = !me.canChangeBackpack;
    if (!me.canChangeBackpack && !backpackLayer.hidden) setBackpackOpen(false);
    for (const button of backpackButtons) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.backpack) === me.backpack));
    }
    let myViewIdx = mine;
    if (!(me.flags & 1)) {
      const myTeam = mine < TEAM_SIZE ? 0 : 1;
      const aliveAlly = currDecoded.find(p => p.team === myTeam && (p.flags & 1));
      if (aliveAlly) myViewIdx = aliveAlly.id;
    }

    view?.handleEvents(events, currDecoded, myViewIdx);

    // 己方本 tick 受击：触发红血边缘、受击顿挫与镜头颤动
    if (me.dmgYaw < 50 && (me.flags & 1)) {
      hud.onDamaged(me.dmgYaw, me.yaw);
      view?.triggerDamageFlinch();
      audio.playHurt();
    }

    let myKillStreakThisTick = 0;
    for (const ev of events) {
      if (ev[0] === 2) {
        const kId = ev[1];
        const vId = ev[2];
        const kName = kId >= 0 ? playerNames[kId] || '战士' : '炸弹';
        const kTeam = kId >= 0 ? (kId < TEAM_SIZE ? 0 : 1) : 1;
        const vName = playerNames[vId] || '战士';
        const vTeam = vId < TEAM_SIZE ? 0 : 1;
        const hs = Boolean(ev[4]);
        hud.addKillFeed(kName, kTeam, vName, vTeam, ev[3], hs, kId === mine, vId === mine);
        if (kId === mine) {
          myKillStreakThisTick = hud.onKill(hs);
        }
      }
    }

    for (const ev of events) {
      if (ev[0] === 1) {
        const shooter = currDecoded[ev[1]];
        if (shooter) {
          const dist = Math.hypot(shooter.x - me.x, shooter.z - me.z);
          audio.playShot(shooter.weapon, ev[1] === mine ? 0 : dist);
        }
        if (ev[1] === mine) {
          hud.onShot(shooter ? shooter.weapon : 0);
          if (ev[6] > 0) {
            hud.onHit(ev[6], ev[7] || 0);
            view?.triggerHitPunch(ev[6]);
            audio.playHit(ev[6], myKillStreakThisTick || 1);
          }
        }
      } else if (ev[0] === 4) {
        hud.pushBanner(`${markers[ev[1]].name}已安包`, '保卫者须在倒计时结束前拆除', 't', 3200);
        audio.playBeep(1600, 0.16, 0.18);
      } else if (ev[0] === 5) {
        hud.pushBanner('炸弹已拆除', '保卫者赢得本回合', 'ct', 3000);
        audio.playBeep(880, 0.14, 0.16);
      } else if (ev[0] === 6) {
        const myTeam = mine < TEAM_SIZE ? 0 : 1;
        audio.playRoundBanner(ev[1] === myTeam);
      } else if (ev[0] === 7 && ev[1] === mine) {
        audio.playReload(getWeapon(me.weapon).reloadTicks * STEP_MS / 1000);
      } else if (ev[0] === 8) {
        const [, id, x, y, z] = ev;
        const distance = Math.hypot(x - me.x, y - me.y, z - me.z);
        if (id === GRENADE) audio.playDetonation(distance);
        else if (id !== SMOKE && distance < 20) audio.playBeep(1220, 0.08, 0.08 * (1 - distance / 20));
      }
    }

    // 射击事件被快照限额截断时，仍保留本人反馈。
    if (me.hitFeedback > 0 && !events.some(ev => ev[0] === 1 && ev[1] === mine && ev[6] > 0)) {
      hud.onHit(me.hitFeedback);
      view?.triggerHitPunch(me.hitFeedback);
      audio.playHit(me.hitFeedback, myKillStreakThisTick || 1);
    }

    const bombState = snap[0][6];
    const fuseTicks = snap[0][11];
    if (bombState === BOMB_DETONATED && prevSnap?.[0][6] !== BOMB_DETONATED) {
      const [, , , , , , , x, y, z] = snap[0];
      view?.detonateBomb(x, y, z);
      const observer = currDecoded[myViewIdx];
      audio.playDetonation(Math.hypot(observer.x - x, observer.z - z));
    }
    if (snap[0][1] === PHASE_LIVE && bombState === BOMB_PLANTED) {
      const interval = fuseTicks < 100 ? 4 : fuseTicks < 240 ? 10 : 20;
      if (snap[0][0] - lastBombBeepTick >= interval) {
        lastBombBeepTick = snap[0][0];
        audio.playBeep(fuseTicks < 100 ? 1950 : 1480, 0.05, 0.1);
      }
    }

    if (snap[0][1] === PHASE_MATCH_END) {
      finishMatch({ ctScore: snap[0][3], tScore: snap[0][4], winner: snap[0][12] });
    }
  }

  function finishMatch({ ctScore, tScore, winner }) {
    if (result) return;
    const myTeam = mine < TEAM_SIZE ? 0 : 1;
    const won = winner === myTeam;
    const me = currDecoded?.[mine];
    const score = (me?.kills || 0) * 150 + (won ? 500 : 100);
    result = { status: 'completed', score };
    stopControls();
    hudEl.hidden = true;
    resultEl.hidden = false;
    $('.cf-result h2').textContent = won ? '爆破战胜利！' : '对战结束';
    $('.cf-result-score').textContent = `保卫者 ${ctScore} ∶ ${tScore} 潜伏者`;
    $('.cf-result-stats').textContent = `本局战绩：击杀 ${me?.kills || 0} · 阵亡 ${me?.deaths || 0} · 综合得分 ${score}`;
    $('.cf-result button').focus();
  }

  function stepSoloTick() {
    if (!soloWorld || !inputCtrl || !view || document.hidden || signal.aborted || result) return;
    const inputs = Array(MAX_PLAYERS);
    for (let i = 0; i < MAX_PLAYERS; i++) {
      inputs[i] = i === mine ? inputCtrl.sample(STEP_MS / 1000) : soloBots.computeInput(soloWorld, i, view.raycastTerrain);
    }
    stepMatch(soloWorld, inputs, view.raycastTerrain);
    applySnapshot(snapshotMatch(soloWorld));
  }

  async function startSolo() {
    if (!view) return;
    mode = 'solo';
    modeButtons.forEach(b => (b.disabled = true));
    audio.unlock();
    const slot = selectedSoloTeam === 1 ? TEAM_SIZE : 0;
    const names = Array(MAX_PLAYERS).fill(null);
    names[slot] = host.playerName || '你';
    const isBotMask = Array(MAX_PLAYERS).fill(true);
    isBotMask[slot] = false;
    const weapons = Array.from({ length: MAX_PLAYERS }, (_, i) => (i === slot ? selectedBackpack : i % BACKPACKS.length));
    soloWorld = createMatch({
      names,
      isBotMask,
      weapons,
      seed: (Date.now() & 0xffffff) || 42,
      winRounds: level?.winRounds,
      terrain: host.terrain,
      boundary, center, layoutAnchors,
    });
    soloBots = new BotDirector();
    soloAccum = 0;
    beginPlay({ slotIndex: slot, names: soloWorld.players.map(p => p.name) });
    applySnapshot(snapshotMatch(soloWorld));
  }

  function closeLobby() {
    lobbyAttempt++;
    lobbyClosing = lobby?.close() ?? lobbyClosing;
    lobby = null;
    return lobbyClosing;
  }

  function renderRoomList(rooms, emptyMessage = '暂无等待中的房间，点击「刷新列表」重试或「创建房间」。') {
    if (!rooms.length) {
      roomListEl.innerHTML = `<li class="cf-room-empty">${escapeText(emptyMessage)}</li>`;
      return;
    }
    roomListEl.innerHTML = rooms.map(entry => {
      const code = escapeText(entry.roomCode);
      const tag = entry.fillBots ? ' · AI 补位' : '';
      return `<li class="cf-room-item">
        <div class="cf-room-meta">
          <strong>${escapeText(entry.roomName)}</strong>
          <span>房主 ${escapeText(entry.ownerName)} · 房间号 ${code}${tag}</span>
        </div>
        <div class="cf-room-right">
          <span class="cf-room-count">${entry.playerCount}/${entry.maxPlayers}</span>
          <button type="button" class="cf-btn-online cf-room-join" data-join-room="${code}" ${entry.isFull ? 'disabled' : ''}>${entry.isFull ? '已满' : '加入'}</button>
        </div>
      </li>`;
    }).join('');
  }

  async function refreshRooms() {
    if (!view || onlineMenuEl.hidden) return;
    const attempt = ++lobbyAttempt;
    const active = () => !signal.aborted && !onlineMenuEl.hidden && attempt === lobbyAttempt;
    refreshRoomsBtn.disabled = true;
    refreshRoomsBtn.textContent = '刷新中…';
    statusEl.textContent = '正在刷新房间列表…';
    if (!roomListEl.children.length) {
      renderRoomList([], '正在获取当前房间列表…');
    }
    try {
      parkHandoff ??= Promise.resolve(host.enterDuelRoom?.());
      await parkHandoff;
      await roomClosing;
      if (!active()) return;
      if (!lobby || lobby.closed) {
        const { DemolitionLobby } = await import('./room.js');
        if (!active()) return;
        lobby = new DemolitionLobby({
          name: host.playerName || '战士',
          onError: err => {
            if (!onlineMenuEl.hidden) {
              statusEl.textContent = err?.message || '联机连接已断开，请点击刷新列表重试。';
            }
          },
        });
      }
      const rooms = await lobby.listRooms();
      if (!active()) return;
      renderRoomList(rooms);
      statusEl.textContent = rooms.length
        ? `当前有 ${rooms.length} 个可加入的房间，点击「加入」或「刷新列表」。`
        : '当前暂无等待中的房间，可点击「创建房间」或稍后刷新。';
    } catch (err) {
      if (!active()) return;
      renderRoomList([], '无法获取房间列表，请点击「刷新列表」重试。');
      statusEl.textContent = err?.message || '无法连接联机服务。';
    } finally {
      if (!signal.aborted && attempt === lobbyAttempt) {
        refreshRoomsBtn.disabled = false;
        refreshRoomsBtn.textContent = '刷新列表';
      }
    }
  }

  function showOnlineMenu({ status = '', refresh = true } = {}) {
    onlineMenuEl.hidden = false;
    roomPanelEl.hidden = true;
    lobbyBack.textContent = '返回模式选择';
    statusEl.textContent = status;
    if (refresh) {
      refreshRooms();
    } else {
      refreshRoomsBtn.disabled = false;
      refreshRoomsBtn.textContent = '刷新列表';
      if (!roomListEl.children.length) renderRoomList([]);
    }
    refreshRoomsBtn.focus();
  }

  function leaveOnlineRoom(reason = '') {
    roomAttempt++;
    roomClosing = room?.close() ?? roomClosing;
    room = null;
    showOnlineMenu({ status: reason, refresh: !reason });
  }

  async function startOnline(roomCode) {
    if (!view || onlineMenuEl.hidden) return;
    const attempt = ++roomAttempt;
    const active = () => !signal.aborted && attempt === roomAttempt;
    onlineMenuEl.hidden = true;
    lobbyBack.textContent = '取消连接';
    audio.unlock();
    statusEl.textContent = roomCode ? '正在加入房间…' : '正在创建房间…';
    try {
      parkHandoff ??= Promise.resolve(host.enterDuelRoom?.());
      await parkHandoff;
      await closeLobby();
      await roomClosing;
      const { DemolitionRoom } = await import('./room.js');
      if (!active()) return;
      room = new DemolitionRoom({
        name: host.playerName || '战士',
        weapon: selectedBackpack,
        fillBots: false,
        terrain: host.terrain,
        boundary, center, layoutAnchors,
        terrainRaycast: view.raycastTerrain,
        input: () => inputCtrl?.sample(STEP_MS / 1000),
        onStatus: msg => {
          if (!active()) return;
          statusEl.textContent = msg;
          for (const button of teamButtons) button.disabled = true;
          fillBotsEl.disabled = true;
          startRoomBtn.disabled = true;
        },
        onLobby: info => {
          if (!active()) return;
          const { membersCount, isOwner, allReady, slots, names, selfId, roomCode, fillBots, botsPending, myTeam, teamPending, teamRejected } = info;
          roomPanelEl.hidden = false;
          lobbyBack.textContent = '离开房间';
          teamButtons.forEach((button, team) => {
            const count = slots.slice(team * TEAM_SIZE, (team + 1) * TEAM_SIZE).filter(Boolean).length;
            button.textContent = `${team === 0 ? '保卫者' : '潜伏者'} ${count}/${TEAM_SIZE}`;
            button.setAttribute('aria-pressed', String(team === myTeam));
            button.disabled = teamPending || team === myTeam || count >= TEAM_SIZE;
          });
          $('.cf-room-code strong').textContent = roomCode ?? '';
          fillBotsEl.checked = botsPending ? !fillBots : fillBots;
          fillBotsEl.disabled = !isOwner || botsPending;
          const roomStatus = teamPending ? '正在确认阵营…'
            : teamRejected ? '目标阵营已满，仍在当前阵营。'
            : botsPending ? '正在更新 AI 补位…'
            : !isOwner ? '等待房主开赛。'
            : !fillBots && !room.canStart(slots, false) ? '双方至少各有一名玩家才能开赛，也可以开启 AI 补位。'
            : '';
          statusEl.textContent = `${membersCount}/${MAX_PLAYERS} 名玩家${roomStatus ? ' · ' + roomStatus : ''}`;
          const renderList = offset =>
            Array.from({ length: TEAM_SIZE }, (_, i) => {
              const id = slots[offset + i];
              if (!id) return `<li class="bot">${fillBots ? 'AI 补位' : '空位'}</li>`;
              return `<li class="${id === selfId ? 'self' : ''}">${escapeText(names[offset + i] || '玩家')}${id === selfId ? '（你）' : ''}</li>`;
            }).join('');
          $('.cf-list-ct').innerHTML = renderList(0);
          $('.cf-list-t').innerHTML = renderList(TEAM_SIZE);
          startRoomBtn.hidden = !isOwner;
          startRoomBtn.disabled = !isOwner || !allReady;
        },
        onMatchStart: ({ mine: slotIndex, names, yaw }) => {
          if (active()) beginPlay({ slotIndex, names, yaw });
        },
        onSnapshot: snap => { if (active()) applySnapshot(snap); },
        onEnd: summary => { if (active()) finishMatch(summary); },
        onFail: reason => {
          if (!active()) return;
          if (playing) fail(reason);
          else leaveOnlineRoom(reason);
        },
      });
      await room.join(roomCode);
    } catch (err) {
      if (!active()) return;
      leaveOnlineRoom(err?.message || '无法连接联机服务。');
    }
  }

  modeButtons.forEach(btn => {
    btn.addEventListener(
      'click',
      () => {
        if (mode) return;
        if (btn.dataset.mode === 'solo') startSolo().catch(err => fail(err.message));
        else {
          mode = 'online';
          lobbyEl.classList.add('is-online');
          onlineHeadEl.hidden = false;
          loadoutViewEl.hidden = true;
          lobbyBack.hidden = false;
          showOnlineMenu();
        }
      },
      { signal },
    );
  });

  startRoomBtn.addEventListener(
    'click',
    () => {
      audio.unlock();
      room?.startMatch();
    },
    { signal },
  );

  refreshRoomsBtn.addEventListener('click', () => refreshRooms(), { signal });
  roomListEl.addEventListener('click', event => {
    const btn = event.target.closest('[data-join-room]');
    if (btn && !btn.disabled) startOnline(btn.dataset.joinRoom);
  }, { signal });
  $('.cf-create-room').addEventListener('click', () => startOnline(''), { signal });
  lobbyBack.addEventListener('click', () => {
    if (!onlineMenuEl.hidden) {
      closeLobby();
      mode = null;
      lobbyEl.classList.remove('is-online');
      onlineHeadEl.hidden = true;
      onlineMenuEl.hidden = true;
      loadoutViewEl.hidden = false;
      lobbyBack.hidden = true;
      statusEl.textContent = '';
      modeButtons[1].focus();
    } else {
      leaveOnlineRoom();
    }
  }, { signal });
  $('.cf-room-roster').addEventListener('click', event => {
    const button = event.target.closest('.cf-roster-col')?.querySelector('[data-team]');
    if (button && !button.disabled) room?.selectTeam(Number(button.dataset.team));
  }, { signal });
  fillBotsEl.addEventListener('change', () => room?.setFillBots(fillBotsEl.checked), { signal });

  const interpPool = Array.from({ length: MAX_PLAYERS }, (_, i) => ({
    id: i, team: i < TEAM_SIZE ? 0 : 1,
    x: 0, y: 0, z: 0, yaw: 0, pitch: 0,
    hp: 100, ac: 100, weapon: 0, ammo: 0, reserve: 0,
    flags: 0, shotTick: -100, kills: 0, deaths: 0,
    dmgYaw: 99, hitFeedback: 0, firedAt: -9999,
  }));

  function renderLoop(now) {
    rafId = requestAnimationFrame(renderLoop);
    const frameDtMs = Math.min(100, Math.max(0, now - lastFrameNow));
    lastFrameNow = now;
    if (!view) return;

    if (!currDecoded || (!playing && result?.status !== 'completed')) {
      view.render({ preview: true, now, previewWeapon: BACKPACKS[selectedBackpack].primary, previewTeam: selectedSoloTeam });
      return;
    }

    // 单人 5V5 改用与渲染帧同步的固定步长累加器（消除 setInterval 抖动，点击开火低延迟响应）
    if (mode === 'solo' && soloWorld && !document.hidden && !result) {
      soloAccum += frameDtMs;
      if (inputCtrl?.hasPendingTap() && soloAccum >= STEP_MS * 0.35) {
        soloAccum = Math.max(soloAccum, STEP_MS);
      }
      let stepped = 0;
      while (soloAccum >= STEP_MS && stepped < 4) {
        soloAccum -= STEP_MS;
        stepSoloTick();
        stepped++;
      }
      if (soloAccum > STEP_MS * 4) soloAccum = 0;
    }

    const alpha = mode === 'solo'
      ? Math.min(1, Math.max(0, soloAccum / STEP_MS))
      : Math.min(1, Math.max(0, (now - snapArrivedAt) / STEP_MS));
    for (let i = 0; i < MAX_PLAYERS; i++) {
      const cur = currDecoded[i];
      const prev = prevDecoded?.[i] || cur;
      const dst = interpPool[i];
      const dyaw = Math.atan2(Math.sin(cur.yaw - prev.yaw), Math.cos(cur.yaw - prev.yaw));
      dst.x = prev.x + (cur.x - prev.x) * alpha;
      dst.y = prev.y + (cur.y - prev.y) * alpha;
      dst.z = prev.z + (cur.z - prev.z) * alpha;
      dst.yaw = prev.yaw + dyaw * alpha;
      dst.pitch = prev.pitch + (cur.pitch - prev.pitch) * alpha;
      dst.hp = cur.hp;
      dst.ac = cur.ac;
      dst.weapon = cur.weapon;
      dst.ammo = cur.ammo;
      dst.reserve = cur.reserve;
      dst.flags = cur.flags;
      dst.shotTick = cur.shotTick;
      dst.kills = cur.kills;
      dst.deaths = cur.deaths;
      dst.dmgYaw = cur.dmgYaw;
      dst.hitFeedback = cur.hitFeedback;
      dst.backpack = cur.backpack;
      dst.throwableMask = cur.throwableMask;
      dst.flashTicks = cur.flashTicks;
      dst.utilityTick = cur.utilityTick;
      dst.firedAt = cur.firedAt;
    }
    const interp = interpPool;

    let viewIdx = mine;
    const meAlive = Boolean(interp[mine].flags & 1);
    if (!meAlive) {
      const myTeam = mine < TEAM_SIZE ? 0 : 1;
      const aliveAlly = interp.find(p => p.team === myTeam && (p.flags & 1));
      if (aliveAlly) viewIdx = aliveAlly.id;
    }

    // 自身步行石板脚步声
    if (meAlive) {
      const meP = interp[mine];
      if (lastStepX !== null) {
        const d = Math.hypot(meP.x - lastStepX, meP.z - lastStepZ);
        if (d < 3 && Math.abs(meP.y - (host.terrain.surface(meP.x, meP.z, meP.y) ?? meP.y)) < 0.8) {
          stepDistAccum += d;
          const stride = (meP.flags & 2) ? 1.75 : 2.15;
          if (stepDistAccum >= stride) {
            stepDistAccum = 0;
            audio.playStep(Boolean(meP.flags & 2));
          }
        }
      }
      lastStepX = meP.x;
      lastStepZ = meP.z;
    }

    const h = currSnap[0];
    const bomb = { state: h[6], x: h[7], y: h[8], z: h[9], carrierId: h[17] };

    view.render({
      players: interp,
      viewIndex: viewIdx,
      aimOverride: viewIdx === mine && meAlive ? aim : null,
      throwAiming: meAlive && inputCtrl?.throwAiming && isThrowable(interp[mine].weapon),
      bomb,
      effects: currSnap[4],
      now,
      currentTick: h[0],
      onSwap: () => audio.playSwap(),
    });

    hud.update({
      header: h, markers,
      players: interp,
      names: playerNames,
      mine,
      viewIdx,
      bomb,
      now,
      projectPoint: view?.projectPoint,
    });
  }

  rafId = requestAnimationFrame(renderLoop);

  return {
    leave: close,
    get closed() {
      const pending = [roomClosing ?? room?.closing, lobbyClosing ?? lobby?.closing, parkHandoff].filter(Boolean);
      return pending.length ? Promise.all(pending) : undefined;
    },
    getStats: () => view?.getStats?.() || null,
  };
}
