// 练秋湖跑跑卡丁车活动入口：
// 直接接管主园区实时 WebGPU/WebGL 2 三维画面渲染，支持：
// - ASTRA 63、美团电瓶车、红色接驳车、迈巴赫
// - 2 条真实练秋湖赛道（简单外环赛道 / 较难内环赛道）
// - 内外环单人赛均为 1 人对 3 名电脑车手。
// - 联机只匹配卡丁车专属房间，最多 5 名真人。

import { landmarkGuide, mountGameAssistant } from '../../game-assistant/index.js?v=virtual-trials-1';
import { createKartAudio } from './audio.js';
import { bindSteeringWheel } from './steering.js';
import { bindTouchActions, updateBoostButton } from './touch-actions.js';
import { createRaceLights } from './lighting.js';
import { createItemFeedback } from './item-feedback.js';
import { CAMERA_PRESETS, blocksChaseView, createCameraState, stepChaseCamera, stepVictoryCamera } from './camera.js';
import { recordFrame, sampleFrame, highlightCamera } from './highlight.js';
import { LAUNCH_WINDOW_MS, updateDraft, launchKart } from './dynamics.js';
import { buildCircuit } from './circuit.js';
import { VEHICLE_IDS, buildCourseEdges, buildKartModels, shadowModelForVehicle } from './models.js';
import { KartRoomSession, MAX_KART_PLAYERS } from './network.js';
import { createHazard, isTrap, resolveAttack } from './items.js';
import {
  DISPLAY_KMH_SCALE,
  DRIFT_PURPLE_SEC,
  driftTier,
  FINISH_GRACE_MS,
  ITEM_TYPES,
  MIN_BOOST_GAUGE,
  VEHICLE_SPECS,
  computeRankings,
  createKartState,
  formatRaceTime,
  advanceFinishRoll,
  FINISH_ROLL_MS,
  stopKart,
} from './physics.js';
import { createSoloRace, soloResults, stepRaceFrame } from './solo-race.js';
import { TRACK_DEFS, buildTrack, detectUpcomingTurn, drivingHalfWidthMeters, sampleTrackAt } from './tracks.js';

function escapeHtml(text) {
  return String(text || '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function vehicleThumbSvg(id) {
  if (id === 'astra') return `<svg viewBox="0 0 112 64" class="kr-thumb-svg" aria-hidden="true">
    <path fill="#121926" d="M5 29h18l16 10 25-1 23 5 17 3 5 7H8z"/>
    <circle cx="47" cy="27" r="11" fill="#ffede0"/><path fill="#10b7d1" d="M43 24h16v6H46z"/>
    <path fill="#ff5426" d="M3 15h20v8H3zM23 37l7-12 8 10 19 3 9-7 40 14-2 5H19z"/>
    <path fill="white" d="M38 37l31-2-9 14H34z"/><text x="42" y="47" font-size="12" font-style="italic" font-weight="900">63</text>
    <g fill="#50545b" stroke="#13141f" stroke-width="8"><circle cx="20" cy="45" r="10"/><circle cx="84" cy="46" r="9"/></g></svg>`;
  if (id === 'scooter') {
    return `<svg viewBox="0 0 112 64" class="kr-thumb-svg" aria-hidden="true">
      <defs>
        <radialGradient id="kr-sh-sc" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#000" stop-opacity="0.52"/>
          <stop offset="100%" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="kr-sc-body" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffe45e"/>
          <stop offset="55%" stop-color="#ffca18"/>
          <stop offset="100%" stop-color="#d49308"/>
        </linearGradient>
      </defs>
      <ellipse cx="56" cy="54" rx="38" ry="6.5" fill="url(#kr-sh-sc)"/>
      <!-- 后轮 -->
      <circle cx="77" cy="44" r="9.5" fill="#171b22" stroke="#363d47" stroke-width="1.5"/>
      <circle cx="77" cy="44" r="4.6" fill="#bfc8d4"/>
      <!-- 前轮 -->
      <circle cx="31" cy="45" r="9.5" fill="#171b22" stroke="#363d47" stroke-width="1.5"/>
      <circle cx="31" cy="45" r="4.6" fill="#bfc8d4"/>
      <!-- 踏板与底盘 -->
      <path d="M35 43 L44 37 L68 37 L74 43 L35 43 Z" fill="#1f252e"/>
      <!-- 后外卖箱与支架 -->
      <rect x="68" y="16" width="21" height="17" rx="3.5" fill="url(#kr-sc-body)" stroke="#b37b06" stroke-width="1"/>
      <path d="M68 21 L89 21" stroke="#1f252e" stroke-width="2.2"/>
      <path d="M74 25 L83 25" stroke="#fff6cc" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
      <!-- 车身主壳与坐垫 -->
      <path d="M48 39 L53 29 L74 30 L84 37 L80 43 L48 43 Z" fill="url(#kr-sc-body)"/>
      <path d="M51 29 Q61 26 70 29 L68 33 L49 33 Z" fill="#232932"/>
      <!-- 前护板与车把 -->
      <path d="M29 41 L35 20 L45 20 L43 41 Z" fill="url(#kr-sc-body)"/>
      <path d="M31 20 L38 13 L45 14" fill="none" stroke="#cfd8e3" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="30" cy="14" r="2.2" fill="#232932" stroke="#cfd8e3" stroke-width="1"/>
      <circle cx="46" cy="14" r="2.2" fill="#232932" stroke="#cfd8e3" stroke-width="1"/>
      <!-- 前大灯 -->
      <ellipse cx="32.5" cy="26" rx="3.4" ry="2.8" fill="#fff8d6"/>
    </svg>`;
  }
  if (id === 'maybach') {
    return `<svg viewBox="0 0 112 64" class="kr-thumb-svg" aria-hidden="true">
      <defs>
        <radialGradient id="kr-sh-mb" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#000" stop-opacity="0.58"/>
          <stop offset="100%" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="kr-mb-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f7dc88"/>
          <stop offset="55%" stop-color="#d8b24c"/>
          <stop offset="100%" stop-color="#9e7a22"/>
        </linearGradient>
        <linearGradient id="kr-mb-black" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2b313c"/>
          <stop offset="100%" stop-color="#111419"/>
        </linearGradient>
      </defs>
      <ellipse cx="56" cy="53" rx="44" ry="7" fill="url(#kr-sh-mb)"/>
      <!-- 车身下部黑曜石黑 -->
      <path d="M14 38 L18 29 L38 25 L88 26 L98 33 L98 42 L14 42 Z" fill="url(#kr-mb-black)"/>
      <!-- 上半部香槟金（引擎盖 + 车顶） -->
      <path d="M18 29 L37 25 L49 16 L77 16 L89 26 L38 28 Z" fill="url(#kr-mb-gold)"/>
      <!-- 车窗（深色玻璃） -->
      <path d="M40 24 L50 17.5 L62 17.5 L62 24.5 Z" fill="#131c24"/>
      <path d="M64 17.5 L75 17.5 L83 24.5 L64 24.5 Z" fill="#131c24"/>
      <path d="M22 28 L38 24.5 L47 18 L34 25 Z" fill="#18242e" opacity="0.85"/>
      <!-- 车身金腰线与前格栅 -->
      <path d="M16 33 L96 33" stroke="#e4c15a" stroke-width="1.6" opacity="0.9"/>
      <rect x="14" y="31" width="9" height="7" rx="1.8" fill="#c9a23f" stroke="#181c22" stroke-width="0.8"/>
      <!-- 发光LED大灯 -->
      <path d="M23 30 L32 29.5 L31 33 L23 33 Z" fill="#fff9e2"/>
      <!-- 金色大饼轮毂 -->
      <circle cx="35" cy="43" r="8.2" fill="#14161b" stroke="#e0bc56" stroke-width="2.2"/>
      <circle cx="35" cy="43" r="4.2" fill="#d3ab45"/>
      <circle cx="80" cy="43" r="8.2" fill="#14161b" stroke="#e0bc56" stroke-width="2.2"/>
      <circle cx="80" cy="43" r="4.2" fill="#d3ab45"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 112 64" class="kr-thumb-svg" aria-hidden="true">
    <defs>
      <radialGradient id="kr-sh-st" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#000" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#000" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="kr-st-red" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ff5247"/>
        <stop offset="55%" stop-color="#d92b27"/>
        <stop offset="100%" stop-color="#961614"/>
      </linearGradient>
    </defs>
    <ellipse cx="56" cy="54" rx="41" ry="6.5" fill="url(#kr-sh-st)"/>
    <!-- 车顶空调 -->
    <rect x="42" y="13" width="28" height="4.5" rx="2" fill="#dde4ec"/>
    <!-- 红色流线巴士车身 -->
    <path d="M18 42 L20 22 Q21 16 28 16 L84 16 Q91 16 92 22 L94 42 Z" fill="url(#kr-st-red)"/>
    <!-- 车窗带 -->
    <path d="M22 22 Q23 19 28 19 L39 19 L39 30 L21 30 Z" fill="#15222e"/>
    <rect x="42" y="19" width="16" height="11" rx="1.5" fill="#15222e"/>
    <rect x="61" y="19" width="16" height="11" rx="1.5" fill="#15222e"/>
    <rect x="80" y="19" width="10" height="11" rx="1.5" fill="#15222e"/>
    <!-- 底部深色护杠与白色饰条 -->
    <rect x="18" y="37" width="76" height="5" rx="2" fill="#1e242c"/>
    <path d="M20 34 L92 34" stroke="#ffd2c8" stroke-width="1.2" opacity="0.65"/>
    <!-- 前圆大灯 -->
    <circle cx="23" cy="34" r="2.4" fill="#fff7d6"/>
    <circle cx="34" cy="34" r="2.4" fill="#fff7d6"/>
    <!-- 车轮 -->
    <circle cx="35" cy="44" r="8" fill="#14171c" stroke="#3b434f" stroke-width="1.5"/>
    <circle cx="35" cy="44" r="4" fill="#cfd6de"/>
    <circle cx="77" cy="44" r="8" fill="#14171c" stroke="#3b434f" stroke-width="1.5"/>
    <circle cx="77" cy="44" r="4" fill="#cfd6de"/>
  </svg>`;
}

function trackMiniSvg(track, id) {
  const isInner = id === 'inner';
  const stroke = isInner ? '#54e3bf' : '#5ef0ff';
  const glow = isInner ? 'rgba(84, 227, 191, 0.34)' : 'rgba(94, 240, 255, 0.34)';
  const { minX, maxX, minZ, maxZ } = track.minimapBounds;
  const scale = Math.min(54 / (maxX - minX), 28 / (maxZ - minZ));
  const ox = (64 - (maxX - minX) * scale) / 2;
  const oy = (38 - (maxZ - minZ) * scale) / 2;
  const mapped = track.samples.filter((_, i) => i % 2 === 0).map(p => [
    (ox + (p.x - minX) * scale).toFixed(1),
    (oy + (p.z - minZ) * scale).toFixed(1),
  ]);
  const d = `M${mapped.join(' L')} Z`;
  const [sx, sy] = mapped[0];
  return `<svg viewBox="0 0 64 38" class="kr-track-svg" aria-hidden="true">
    <path d="${d}" fill="none" stroke="${glow}" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${sx}" cy="${sy}" r="2.8" fill="#ffe184" stroke="#102028" stroke-width="1"/>
  </svg>`;
}

export function start({ host, signal, finish }) {
  const campus = host.campus;
  const Mesh = host.Mesh;
  const models = buildKartModels(Mesh);

  const trackCache = new Map();
  function getTrack(id) {
    if (!trackCache.has(id)) trackCache.set(id, buildTrack(campus, id));
    return trackCache.get(id);
  }

  const courseModels = {};
  for (const id of Object.keys(TRACK_DEFS)) {
    courseModels[`surface-${id}`] = buildCircuit(Mesh, getTrack(id), campus);
    courseModels[`course-edges-${id}`] = buildCourseEdges(Mesh, getTrack(id), campus);
  }
  host.registerModels?.({ ...models, ...courseModels });

  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('./style.css', import.meta.url).href;
  document.head.append(style);

  const overlay = document.createElement('section');
  overlay.className = 'kr-overlay';
  overlay.setAttribute('aria-label', '练秋湖跑跑卡丁车');
  overlay.innerHTML = `
    <canvas class="kr-fx-canvas" aria-hidden="true"></canvas>

    <!-- 实时 3D 展示厅 + 悬浮选车与联机面板 -->
    <div class="kr-lobby-backdrop" role="dialog" aria-modal="true" aria-labelledby="kr-title">
      <header class="kr-lobby-hero">
        <span class="kr-badge">H 区 &nbsp; / &nbsp; ASTRA 6.3 &nbsp; LAKE CUP</span>
        <div class="kr-title-row">
          <h2 id="kr-title">练秋湖卡丁车</h2>
          <span class="kr-speed-streaks" aria-hidden="true"></span>
        </div>
        <div class="kr-sub-row">
          <p class="kr-lobby-sub">单人竞速 &nbsp; / &nbsp; 最多 5 人联机</p>
          <span class="kr-slashes" aria-hidden="true">////</span>
        </div>
      </header>

      <div class="kr-lobby-top-right">
        <button type="button" class="kr-close-btn" data-action="exit">返回 H 区</button>
      </div>

      <div class="kr-lobby-keys" aria-label="键鼠操作说明">
        <span><kbd>WASD</kbd> 驾驶</span>
        <span><kbd>Shift</kbd> 漂移</span>
        <span><kbd>Space</kbd> 氮气</span>
        <span><kbd>Q</kbd> 道具</span>
        <span><kbd>C</kbd> 视角</span>
        <span><kbd>R</kbd> 复位</span>
      </div>

      <aside class="kr-lobby-panel">
        <div class="kr-section-head">
          <span class="kr-section-label">选择载具</span>
          <span class="kr-slashes" aria-hidden="true">////</span>
        </div>
        <div class="kr-vehicles">
          ${['astra', ...VEHICLE_IDS.filter(id => id !== 'astra')].map(id => {
            const v = VEHICLE_SPECS[id];
            return `
              <button type="button" class="kr-vehicle-card ${id === 'astra' ? 'active' : ''}" data-vehicle="${id}">
                <i class="kr-vehicle-dot" style="--dot-color:${v.color}"></i>
                <div class="kr-vehicle-thumb">${vehicleThumbSvg(id)}</div>
                <span class="kr-vehicle-name">${v.name}</span>
              </button>`;
          }).join('')}
        </div>

        <div class="kr-vehicle-detail">
          <div class="kr-detail-info">
            <strong class="kr-detail-name"></strong>
            <span class="kr-detail-sub"></span>
          </div>
          <div class="kr-bars">
            <div class="kr-bar-row"><span>极速</span><div class="kr-bar-track"><i data-stat="speed"></i></div></div>
            <div class="kr-bar-row"><span>加速</span><div class="kr-bar-track"><i data-stat="accel"></i></div></div>
            <div class="kr-bar-row"><span>漂移</span><div class="kr-bar-track"><i data-stat="drift"></i></div></div>
          </div>
        </div>

        <div class="kr-section-head">
          <span class="kr-section-label">选择赛道</span>
          <span class="kr-slashes" aria-hidden="true">////</span>
        </div>
        <div class="kr-tracks">
          ${Object.values(TRACK_DEFS).map(t => `
            <button type="button" class="kr-track-card ${t.id === 'outer' ? 'active' : ''}" data-track="${t.id}" title="${escapeHtml(t.summary)}">
              <div class="kr-track-left">
                ${trackMiniSvg(getTrack(t.id), t.id)}
                <strong>${t.name}</strong>
              </div>
              <span class="kr-diff ${t.id === 'outer' ? 'easy' : 'hard'}">${t.difficulty} · ${t.laps} 圈</span>
            </button>`).join('')}
        </div>

        <div class="kr-course-info"><strong></strong><span></span></div>
        <div class="kr-room-box" hidden>
          <div class="kr-room-top">
            <strong class="kr-room-title">联机房间</strong>
            <span class="kr-sync-pill">仅限真人</span>
          </div>
          <ul class="kr-slots"></ul>
        </div>

        <p class="kr-status" role="status"></p>

        <div class="kr-actions">
          <div class="kr-btn-group">
            <button type="button" class="kr-btn-primary" data-action="solo">
              <span>单人发车</span>
            </button>
            <button type="button" class="kr-btn-online" data-action="online">
              <strong>多人匹配</strong>
              <small>(最多 5 人)</small>
            </button>
            <button type="button" class="kr-btn-primary" data-action="start-online" hidden>开始比赛（1~5 人发车）</button>
            <button type="button" class="kr-btn-ghost" data-action="new-room" hidden>新建房间</button>
            <button type="button" class="kr-btn-ghost" data-action="leave-room" hidden>退出房间</button>
          </div>
        </div>
      </aside>
    </div>

    <!-- 竞速 HUD -->
    <div class="kr-hud" hidden>
      <div class="kr-top-left">
        <div class="kr-rank-card">
          <strong class="kr-rank-num">1</strong>
          <span class="kr-rank-total">/1</span>
        </div>
        <div class="kr-meta-card">
          <span class="kr-lap-text">第1/1圈</span>
          <strong class="kr-timer">00:00.0</strong>
          <span class="kr-hz-tag">单人竞速</span>
        </div>
      </div>

      <div class="kr-top-right">
        <div class="kr-hud-tools">
          <button type="button" class="kr-cam-btn" data-action="camera">视角 [C]</button>
          <button type="button" data-action="reset">复位 [R]</button>
          <button type="button" data-action="back-lobby">退出到大厅</button>
        </div>
        <div class="kr-minimap-wrap">
          <canvas class="kr-minimap" width="180" height="180" aria-label="赛道小地图"></canvas>
        </div>
      </div>

      <div class="kr-race-info">
        <div class="kr-nav-banner">
          <div class="kr-sprint-deadline" hidden></div>
          <div class="kr-turn-callout" hidden><b class="kr-turn-icon"></b><span class="kr-turn-label"></span><small class="kr-next-turn" hidden></small></div>
        </div>
        <div class="kr-center-banner">
          <div class="kr-countdown" hidden></div>
          <div class="kr-launch" hidden></div>
          <div class="kr-wrong-way" hidden>⚠ 逆行！请掉头或按 R 复位</div>
          <div class="kr-ice-alert" hidden></div>
          <div class="kr-skill" role="status" hidden><b></b><span></span><i></i></div>
          <div class="kr-toast" hidden></div>
        </div>
      </div>

      <div class="kr-drift" hidden><strong></strong><i></i></div>
      <div class="kr-controls-hint">
        <span><kbd>WASD</kbd> 驾驶</span>
        <span><kbd>Shift</kbd> 漂移小喷</span>
        <span><kbd>Space</kbd> 氮气</span>
        <span><kbd>Q</kbd> 道具</span>
        <span><kbd>Esc</kbd> 返回</span>
      </div>

      <button type="button" class="kr-touch-steer" aria-label="方向盘，按住左侧左转、右侧右转，左右拖动调节转向">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <g class="kr-wheel-rotor">
            <circle cx="50" cy="50" r="43" fill="none" stroke="#101e29" stroke-width="12"/>
            <path d="M9 40 L42 44 H58 L91 40 V50 L61 57 L55 92 H45 L39 57 L9 50Z" fill="#577482"/>
            <circle cx="50" cy="50" r="14" fill="#142938" stroke="#94b6be" stroke-width="2"/>
            <path d="M43 53 L50 46 L57 53" fill="none" stroke="#ffcb47" stroke-width="4"/>
            <path d="M46 1 H54 V13 H46Z" fill="#ffcb47"/>
          </g>
          <path d="M21 43 L14 50 L21 57 M79 43 L86 50 L79 57" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <div class="kr-touch-actions">
        <button type="button" data-touch="drift">漂移</button>
        <button type="button" data-touch="boost">氮气<small>0%</small></button>
        <button type="button" data-touch="brake">刹车</button>
      </div>

      <div class="kr-gauges">
        <div class="kr-dash-wing">
          <div class="kr-item-wrap">
            <button type="button" class="kr-item-slot" data-touch="item" data-action="use-item" aria-label="使用道具">
              <span class="kr-item-icon">—</span>
              <span class="kr-item-name"></span>
            </button>
            <span class="kr-item-key"><kbd>Q</kbd></span>
          </div>
          <div class="kr-boost-meter">
            <div class="kr-boost-bar" aria-label="氮气槽">
              <i class="kr-boost-seg"></i>
              <i class="kr-boost-seg"></i>
              <i class="kr-boost-seg"></i>
              <i class="kr-boost-seg"></i>
              <i class="kr-boost-seg"></i>
              <i class="kr-boost-seg"></i>
              <i class="kr-boost-seg"></i>
              <i class="kr-boost-seg"></i>
            </div>
            <span class="kr-boost-label">⚡ <kbd>Space</kbd> 加速</span>
          </div>
        </div>
        <div class="kr-speedo">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <mask id="kr-speed-ticks-mask">
                <circle cx="60" cy="60" r="49" fill="none" stroke="#ffffff" stroke-width="11" stroke-dasharray="3.6 2.5" />
              </mask>
            </defs>
            <circle cx="60" cy="60" r="49" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="10" stroke-dasharray="224 314" mask="url(#kr-speed-ticks-mask)" />
            <circle class="kr-speed-arc" cx="60" cy="60" r="49" fill="none" stroke="#ffcb47" stroke-width="10" stroke-dasharray="0 314" mask="url(#kr-speed-ticks-mask)" />
            <circle cx="60" cy="60" r="39" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.2" stroke-dasharray="178 314" />
          </svg>
          <strong class="kr-speed-val">0</strong>
          <span class="kr-speed-unit">km/h</span>
          <div class="kr-tach"><b>1</b><i></i></div>
        </div>
      </div>
    </div>

    <!-- 冲线胜利镜头 & 等待其他玩家冲刺浮层 -->
    <div class="kr-finish-overlay" hidden>
      <div class="kr-finish-hero">
        <span class="kr-finish-kicker">FINISH!</span>
        <h2 class="kr-finish-headline">🏆 冠军冲线！</h2>
        <p class="kr-finish-meta"></p>
        <span class="kr-finish-speed"></span>
      </div>
      <div class="kr-wait-dock">
        <div class="kr-wait-head">
          <span class="kr-wait-status">正在播放冲线时刻…</span>
          <div class="kr-wait-btns">
            <button type="button" class="kr-wait-btn" data-action="cycle-watch" hidden>切换观战 Tab</button>
            <button type="button" class="kr-wait-btn primary" data-action="skip-showcase" hidden>立即查看结算</button>
          </div>
        </div>
        <ul class="kr-wait-list"></ul>
      </div>
    </div>

    <button type="button" class="kr-end-highlight" data-action="end-highlight" hidden>冲线回放　× 退出</button>
    <!-- 最终结算面板，背景保留终点镜头 -->
    <div class="kr-result-backdrop" hidden>
      <section class="kr-result-card">
        <span class="kr-result-kicker">VICTORY SETTLEMENT · 比赛结算</span>
        <h2 class="kr-result-title">🏆 冠军胜利！</h2>
        <p class="kr-result-sub"></p>
        <div class="kr-result-stats"></div>
        <ol class="kr-result-list"></ol>
        <div class="kr-result-actions">
          <button type="button" class="kr-btn-ghost" data-action="highlight">冲线回放</button>
          <button type="button" class="kr-btn-primary" data-action="replay">再来一局</button>
          <button type="button" class="kr-btn-ghost" data-action="exit">返回 H 区漫游</button>
        </div>
      </section>
    </div>
  `;
  document.body.append(overlay);

  const $ = sel => overlay.querySelector(sel);
  const fxCanvas = $('.kr-fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  const drawLights = createRaceLights(fxCtx, host.projectPoint);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const minimapCanvas = $('.kr-minimap');
  const minimapCtx = minimapCanvas.getContext('2d');
  const lobbyBackdrop = $('.kr-lobby-backdrop');
  const roomBox = $('.kr-room-box');
  const slotsList = $('.kr-slots');
  const statusEl = $('.kr-status');
  const hudEl = $('.kr-hud');
  const iceAlert = $('.kr-ice-alert');
  const finishOverlayEl = $('.kr-finish-overlay');
  const waitStatusEl = $('.kr-wait-status');
  const waitListEl = $('.kr-wait-list');
  const btnCycleWatch = $('[data-action="cycle-watch"]');
  const btnSkipShowcase = $('[data-action="skip-showcase"]');
  const resultBackdrop = $('.kr-result-backdrop');
  const speedArc = $('.kr-speed-arc');
  const sprintDeadlineEl = $('.kr-sprint-deadline');
  const turnCalloutEl = $('.kr-turn-callout');
  const turnIcon = $('.kr-turn-icon'), turnLabel = $('.kr-turn-label'), nextTurn = $('.kr-next-turn');

  const btnSolo = $('[data-action="solo"]');
  const btnOnline = $('[data-action="online"]');
  const btnStartOnline = $('[data-action="start-online"]');
  const btnNewRoom = $('[data-action="new-room"]');
  const btnLeaveRoom = $('[data-action="leave-room"]');

  const audio = createKartAudio(host.sound, signal);
  const itemFeedback = createItemFeedback({
    banner: $('.kr-skill'), audio, ctx: fxCtx, project: host.projectPoint, reducedMotion,
  });
  let assistantOpen = false;
  const guide = landmarkGuide(
    'kart-race',
    '练秋湖跑跑卡丁车',
    '返回 H 区',
    '内外环单人赛均可挑战 3 名电脑车手。追尾会推快前车，侧撞会把双方弹开。金色问号箱提供攻击道具。冰冻泡泡和脉冲追击前车，雷云打断追兵加速，旋风推开近车，香蕉皮和锥桶留在车后。落后领跑者超过 25 米可抽到氮气、冰冻泡泡或脉冲。被冰冻泡泡锁定时有 1 秒开盾。橙色路缘标出弯道外侧，路牌和顶部箭头指引入弯方向。两条赛道都可与最多 5 名真人联机。键鼠用 WASD 或方向键驾驶，Shift 漂移积攒小喷，Space 释放氮气，Q/E 使用道具，C 切换视角，R 复位，Esc 退回大厅或退出。触屏自动油门，按住方向盘左侧或右侧转弯，左右拖动调节转向幅度，松手回正。右侧按钮可刹车、漂移、释放氮气和道具。蓝色加速带提速集气，高速冲上橙色飞跃坡可腾空并获得落地小喷。冲线会锁定成绩，赛车自动沿赛道减速。'
  );
  mountGameAssistant({
    playArea: overlay,
    rotatesWithTour: true,
    game: guide,
    sound: host.sound,
    signal,
    onExit: leaveGame,
    onOpenChange(open) {
      assistantOpen = open;
      if (open) clearInputs();
    },
  }).catch(error => console.warn(error));

  const coarseMedia = matchMedia('(pointer:coarse)');
  const syncTouchClass = () => {
    const touch = coarseMedia.matches;
    overlay.classList.toggle('kr-touch', touch);
    $('.kr-cam-btn').textContent = touch ? '视角' : '视角 [C]';
    $('[data-action="reset"]').textContent = touch ? '复位' : '复位 [R]';
  };
  syncTouchClass();
  coarseMedia.addEventListener('change', () => {
    clearInputs();
    syncTouchClass();
  }, { signal });

  let selectedVehicle = 'astra';
  let selectedTrackId = 'outer';

  let state = 'lobby'; // lobby | countdown | racing | finishing | finished
  let mode = 'solo'; // solo | online
  let activeTrack = getTrack('outer');
  let localKart = null;
  let soloRace = null;
  let roomSession = null;
  let closingRoom = Promise.resolve();
  let lobbyRequestId = 0;
  let raceStartPerf = 0;
  let lastCountdownNum = -1;
  let itemBoxCooldowns = new Map();
  let hazards = [];
  let particles = [];
  let particleSeq = 0;
  let speedFxAlpha = 0;
  let toastTimer = 0;
  let countdownTimer = 0;
  let throttle = 0;
  let finishedResult = null;
  let finishEnteredPerf = 0;
  let finishShowcaseMinEndPerf = 0;
  let pendingSettlement = null;
  let watchTargetId = null;
  let finishAudioPlayed = false;
  let cameraState = null;
  let cameraPresetId = 'standard';
  function toggleCameraPreset() {
    cameraPresetId = cameraPresetId === 'standard' ? 'relaxed' : 'standard';
    const preset = CAMERA_PRESETS[cameraPresetId];
    const camBtn = $('.kr-cam-btn');
    if (camBtn) camBtn.textContent = coarseMedia.matches ? preset.label.split(' ')[0] : preset.label;
    showToast(cameraPresetId === 'relaxed' ? '📷 已切换至舒缓远景视角' : '📷 已切换至标准赛车视角', 1300);
  }
  function otherRacers(nowMs) {
    return soloRace?.rivals ?? roomSession?.getAllRemoteSnapshots(nowMs) ?? [];
  }

  function cycleWatchTarget(racersList) {
    const ids = racersList.map(r => r.id);
    if (ids.length <= 1) return;
    const idx = ids.indexOf(watchTargetId);
    watchTargetId = ids[(idx + 1) % ids.length];
  }

  // 输入状态（独立于主场景漫游按键）
  const keys = new Set();
  const brakeButton = $('[data-touch="brake"]');
  const driftButton = $('[data-touch="drift"]');
  const boostButton = $('[data-touch="boost"]');
  const itemSlot = $('.kr-item-slot');
  const canDriveByTouch = () => coarseMedia.matches && !assistantOpen && (state === 'racing' || state === 'countdown');
  const wheel = bindSteeringWheel($('.kr-touch-steer'), { signal, canSteer: canDriveByTouch, onPress: audio.unlock });
  const actions = bindTouchActions(overlay.querySelectorAll('[data-touch]'), {
    signal, canDrive: canDriveByTouch,
    onPress(key) {
      audio.unlock();
      if (key === 'boost' && (state === 'countdown' || localKart.boostGauge >= MIN_BOOST_GAUGE)) pressBoost();
      if (key === 'item' && localKart.item) pendingItemTap = true;
    },
  });
  let pendingBoostTap = false;
  let launchLeadMs = Infinity;
  let scrapeAtMs = -Infinity;
  const tireMarks = [];
  const finishHistory = [];
  const closeHighlight = $('[data-action="end-highlight"]');
  let highlightStartMs = null;
  function stopHighlight() {
    highlightStartMs = null;
    closeHighlight.hidden = true;
    resultBackdrop.hidden = false;
  }
  const launchHint = $('.kr-launch');
  const tach = $('.kr-tach');
  function pressBoost() {
    if (state === 'countdown') launchLeadMs = raceStartPerf - performance.now();
    else pendingBoostTap = true;
  }
  let pendingItemTap = false;
  let pendingResetTap = false;

  function showToast(text, durationMs = 2000) {
    const el = $('.kr-toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, durationMs);
  }

  function clearInputs() {
    launchLeadMs = Infinity;
    throttle = 0;
    keys.clear();
    wheel.reset();
    actions.reset();
    pendingBoostTap = pendingItemTap = pendingResetTap = false;
  }

  function sampleControls() {
    if (assistantOpen) {
      pendingBoostTap = pendingItemTap = pendingResetTap = false;
      return {
        throttle: 0,
        steer: 0,
        drift: false,
        boost: false,
        useItem: false,
        reset: false,
      };
    }
    const coarse = coarseMedia.matches;
    const up = keys.has('KeyW') || keys.has('ArrowUp');
    const down = keys.has('KeyS') || keys.has('ArrowDown') || actions.isHeld(brakeButton);
    const left = keys.has('KeyA') || keys.has('ArrowLeft');
    const right = keys.has('KeyD') || keys.has('ArrowRight');
    const drift = keys.has('ShiftLeft') || keys.has('ShiftRight') || actions.isHeld(driftButton);
    const boost = pendingBoostTap;
    const useItem = pendingItemTap;
    const reset = pendingResetTap;
    pendingBoostTap = pendingItemTap = pendingResetTap = false;

    // 触屏端自动油门（按住刹车则减速/倒车），桌面端手动 W/S
    throttle = down ? -1 : (coarse || up) ? 1 : 0;

    return {
      throttle,
      steer: left || right ? Number(right) - Number(left) : wheel.value,
      drift,
      boost,
      useItem,
      reset,
    };
  }

  window.addEventListener('keydown', e => {
    if (signal.aborted || assistantOpen) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (highlightStartMs !== null) stopHighlight();
      else if (state === 'racing' || state === 'countdown' || state === 'finishing') returnToLobby();
      else leaveGame();
      return;
    }
    if (state === 'finishing') {
      if (e.code === 'Tab' && !e.repeat) {
        e.preventDefault();
        e.stopPropagation();
        const remote = otherRacers(performance.now());
        cycleWatchTarget([localKart, ...remote].filter(Boolean));
      } else if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && pendingSettlement) {
        e.preventDefault();
        e.stopPropagation();
        showResults(pendingSettlement);
      }
      return;
    }
    if (state !== 'racing' && state !== 'countdown') return;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyQ', 'KeyE', 'KeyR', 'KeyC'].includes(e.code)) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!e.repeat) {
      if (e.code === 'Space') pressBoost();
      if (state === 'countdown' && (e.code === 'KeyW' || e.code === 'ArrowUp')) launchLeadMs = raceStartPerf - performance.now();
      if (e.code === 'KeyQ' || e.code === 'KeyE') pendingItemTap = true;
      if (e.code === 'KeyR') pendingResetTap = true;
      if (e.code === 'KeyC') toggleCameraPreset();
    }
    keys.add(e.code);
  }, { signal, capture: true });

  window.addEventListener('keyup', e => {
    keys.delete(e.code);
  }, { signal, capture: true });

  window.addEventListener('blur', clearInputs, { signal });
  window.addEventListener('resize', clearInputs, { signal });

  // 载具与赛道选择
  function updateSelectionUI() {
    const busy = Boolean(roomSession && roomSession.phase !== 'lobby');
    $('.kr-course-info strong').textContent = (activeTrack.length / 1000).toFixed(2) + ' km / 圈';
    $('.kr-course-info span').textContent = activeTrack.id === 'inner' ? '雨夜双桥 · 单人对战 3 名电脑车手' : '落日环湖 · 单人对战 3 名电脑车手';
    $('.kr-course-info').hidden = Boolean(roomSession);
    overlay.querySelectorAll('[data-vehicle]').forEach(b => {
      b.disabled = busy;
      b.classList.toggle('active', b.dataset.vehicle === selectedVehicle);
    });
    const spec = VEHICLE_SPECS[selectedVehicle] || VEHICLE_SPECS.shuttle;
    $('.kr-detail-name').textContent = spec.name;
    $('.kr-detail-sub').textContent = spec.subtitle;
    const stats = spec.stats || { speed: 4, accel: 4, drift: 4 };
    ['speed', 'accel', 'drift'].forEach(key => {
      const bar = $(`[data-stat="${key}"]`);
      if (bar) bar.style.width = `${(stats[key] || 3) * 20}%`;
    });
    const trackDisabled = busy || Boolean(roomSession && !roomSession.isHost);
    overlay.querySelectorAll('[data-track]').forEach(b => {
      b.classList.toggle('active', b.dataset.track === selectedTrackId);
      b.disabled = trackDisabled;
    });
  }
  updateSelectionUI();

  overlay.querySelectorAll('[data-vehicle]').forEach(btn => {
    btn.addEventListener('click', () => {
      audio.unlock();
      selectedVehicle = btn.dataset.vehicle;
      roomSession?.setVehicle(selectedVehicle);
      updateSelectionUI();
    }, { signal });
  });

  overlay.querySelectorAll('[data-track]').forEach(btn => {
    btn.addEventListener('click', () => {
      audio.unlock();
      selectedTrackId = btn.dataset.track;
      activeTrack = getTrack(selectedTrackId);
      roomSession?.setTrack(selectedTrackId);
      updateSelectionUI();
    }, { signal });
  });

  function renderLobbyRoster({ lobbyId, hostId, isHost, trackId, members, selfId, phase, canStart }) {
    selectedTrackId = trackId;
    activeTrack = getTrack(trackId);
    updateSelectionUI();
    roomBox.hidden = false;
    $('.kr-room-title').textContent = `卡丁车房间 ${lobbyId} · ${members.length} / ${MAX_KART_PLAYERS} 人`;
    const items = [];
    for (let i = 0; i < MAX_KART_PLAYERS; i++) {
      const m = members[i];
      if (m) {
        const vName = VEHICLE_SPECS[m.vehicle]?.name || '红色接驳车';
        const crown = m.id === hostId ? '👑 ' : '';
        items.push(`<li class="${m.id === selfId ? 'self' : ''}"><strong>${crown}${escapeHtml(m.name)}</strong><small>${vName}</small></li>`);
      } else {
        items.push('<li class="empty"><strong>空位</strong><small>等待加入</small></li>');
      }
    }
    slotsList.innerHTML = items.join('');
    btnSolo.hidden = true;
    btnOnline.hidden = true;
    btnStartOnline.hidden = !isHost;
    btnStartOnline.disabled = !canStart;
    btnNewRoom.hidden = isHost || phase !== 'lobby';
    btnLeaveRoom.textContent = '退出房间';
    btnLeaveRoom.hidden = false;
    statusEl.textContent = phase !== 'lobby' ? '正在确认发车名单…' :
      isHost ? (canStart ? '你是房主，可以直接发车或等待更多车手。' : '正在同步车手选择…') : '已加入比赛，等待房主发车。';
  }

  function resetLobbyButtons() {
    roomBox.hidden = true;
    btnSolo.hidden = false;
    btnOnline.hidden = false;
    btnStartOnline.hidden = true;
    btnNewRoom.hidden = true;
    btnLeaveRoom.hidden = true;
    updateSelectionUI();
  }

  function closeRoom() {
    lobbyRequestId++;
    if (roomSession) closingRoom = roomSession.close();
    roomSession = null;
  }

  function startSoloRace() {
    audio.unlock();
    closeRoom();
    mode = 'solo';
    activeTrack = getTrack(selectedTrackId);
    const myName = host.playerName || '车手';
    localKart = createKartState({
      id: 'local',
      name: myName,
      vehicle: selectedVehicle,
      slotIndex: 2,
      total: 4,
      track: activeTrack,
    });
    soloRace = createSoloRace(activeTrack, localKart);
    enterCountdownPhase(3000);
  }

  async function enterOnlineLobby(create = false) {
    closeRoom();
    const requestId = lobbyRequestId;
    audio.unlock();
    resetLobbyButtons();
    statusEl.textContent = create ? '正在新建卡丁车房间…' : '正在匹配卡丁车车手…';
    btnOnline.hidden = true;
    btnLeaveRoom.hidden = false;
    btnLeaveRoom.textContent = '取消匹配';
    function onError(message) {
      if (signal.aborted || requestId !== lobbyRequestId) return;
      returnToLobby();
      statusEl.textContent = message;
    }
    try {
      await Promise.all([host.enterDuelRoom?.(), closingRoom]);
      if (signal.aborted || requestId !== lobbyRequestId) return;
      mode = 'online';
      roomSession = new KartRoomSession({
        name: host.playerName || '车手',
        vehicle: selectedVehicle,
        trackId: selectedTrackId,
        onError,
        onLobbyChange: renderLobbyRoster,
        onRaceStart: ({ trackId, countdownMs, slots, selfId }) => {
          selectedTrackId = trackId;
          activeTrack = getTrack(trackId);
          const myIndex = Math.max(0, slots.findIndex(s => s.id === selfId));
          const me = slots[myIndex] || { id: selfId, name: host.playerName, vehicle: selectedVehicle };
          selectedVehicle = me.vehicle;
          localKart = createKartState({
            id: selfId,
            name: me.name,
            vehicle: me.vehicle,
            slotIndex: myIndex,
            total: slots.length,
            track: activeTrack,
          });
          roomSession.setCountdownProvider(() => localKart);
          enterCountdownPhase(countdownMs);
        },
        onRemoteItem: item => {
          if (state !== 'racing' || !localKart || localKart.finished) return;
          const elapsed = Math.max(0, performance.now() - raceStartPerf);
          if (item.type === 'box') {
            if (activeTrack.itemBoxes[item.boxId]) itemBoxCooldowns.set(item.boxId, elapsed + 9500);
            return;
          }
          const remote = roomSession?.sampleRemote(item.senderId);
          if (!remote || remote.finished || remote.ageMs > 500) return;
          if (isTrap(item.type)) {
            if (Math.hypot(remote.x-item.x, remote.z-item.z) <= 25 && Math.abs(remote.y-item.y) <= 12) {
              hazards.push(createHazard({ ...item, actorId: item.senderId }, elapsed));
            }
          } else {
            const hit = resolveAttack(item, { ...remote, id: item.senderId }, localKart);
            if (hit) itemFeedback.hit(hit, localKart);
          }
        },
        onFinishWait: ({ remainMs }) => {
          if (state === 'racing' && localKart && !localKart.finished) {
            showToast(`⏱ 首位车手已冲线！最后 ${Math.ceil(remainMs / 1000)} 秒冲刺`, 2600);
          }
        },
        onRaceEnd: ({ results }) => {
          handleRaceSettled(results);
        },
      });
      updateSelectionUI();
      await roomSession.autoMatch({ create });
    } catch (err) {
      onError(err?.message || '联机连接失败，可直接点击「单人发车」。');
    }
  }

  function enterCountdownPhase(countdownMs) {
    state = 'countdown';
    itemFeedback.reset();
    tireMarks.length = finishHistory.length = 0;
    launchHint.textContent = coarseMedia.matches ? '亮绿灯时点氮气 · 弹射起步' : '亮绿灯时按 W 或空格 · 弹射起步';
    launchHint.hidden = false;
    launchHint.classList.remove('ready');
    $('.kr-countdown').hidden = true;
    clearTimeout(countdownTimer);
    clearTimeout(toastTimer);
    $('.kr-toast').hidden = true;
    iceAlert.hidden = true;
    hudTickAcc = .045;
    speedFxAlpha = 0;
    $('.kr-drift').hidden = true;
    raceStartPerf = performance.now() + countdownMs;
    lastCountdownNum = -1;
    itemBoxCooldowns.clear();
    hazards = [];
    particles = [];
    finishedResult = null;
    finishEnteredPerf = 0;
    finishShowcaseMinEndPerf = 0;
    pendingSettlement = null;
    watchTargetId = null;
    finishAudioPlayed = false;
    clearInputs();
    lobbyBackdrop.hidden = true;
    finishOverlayEl.hidden = true;
    resultBackdrop.hidden = true;
    hudEl.hidden = false;
    $('.kr-wrong-way').hidden = true;
    sprintDeadlineEl.hidden = true;
    turnCalloutEl.hidden = true;
    cameraState = createCameraState(localKart, CAMERA_PRESETS[cameraPresetId]);
  }

  function enterFinishingPhase({ finishTimeMs, rank = 1, timedOut = false }) {
    if (state === 'finishing' || state === 'finished') return;
    state = 'finishing';
    itemFeedback.reset();
    finishEnteredPerf = performance.now();
    finishShowcaseMinEndPerf = finishEnteredPerf + (timedOut ? 1700 : FINISH_ROLL_MS + 500);
    watchTargetId = localKart?.id || null;
    clearInputs();
    if (!finishAudioPlayed) {
      finishAudioPlayed = true;
      audio.playFinish();
    }
    hudEl.hidden = true;
    sprintDeadlineEl.hidden = true;
    turnCalloutEl.hidden = true;
    btnSkipShowcase.hidden = true;
    finishOverlayEl.hidden = false;

    const heroKicker = $('.kr-finish-kicker');
    const heroHeadline = $('.kr-finish-headline');
    const heroMeta = $('.kr-finish-meta');
    if (timedOut) {
      heroKicker.textContent = 'TIME UP';
      heroHeadline.textContent = '⏱ 冲线倒计时结束';
      heroMeta.textContent = `${activeTrack.name} · 正在汇总最终排名`;
    } else {
      heroKicker.textContent = rank === 1 ? 'VICTORY · FINISH!' : 'FINISH!';
      heroHeadline.textContent = rank === 1 ? '🏆 冠军冲线！' : `🏁 第 ${rank} 名冲线！`;
      heroMeta.textContent = `完赛用时 ${formatRaceTime(finishTimeMs)} · ${VEHICLE_SPECS[localKart?.vehicle]?.name || '载具'}`;
    }
  }

  function handleRaceSettled(results) {
    if (state === 'finished') return;
    if (!localKart.finished) stopKart(localKart);
    if (state === 'racing') {
      const meRow = results.find(r => r.id === localKart.id);
      enterFinishingPhase({ finishTimeMs: meRow?.finishTimeMs, rank: meRow?.rank, timedOut: !meRow?.finished });
    }
    pendingSettlement = results;
  }

  function showResults(results) {
    if (state === 'finished') return;
    state = 'finished';
    pendingSettlement = results;
    clearInputs();
    if (finishAudioPlayed) audio.playLap();
    else {
      finishAudioPlayed = true;
      audio.playFinish();
    }
    audio.updateEngine({ active: false });
    hudEl.hidden = true;
    finishOverlayEl.hidden = true;
    resultBackdrop.hidden = false;

    const selfId = mode === 'online' ? roomSession?.selfId : 'local';
    const meRow = results.find(r => r.id === selfId) || results[0];
    const rank = meRow?.rank || 1;
    $('[data-action="highlight"]').hidden = !meRow?.finished || finishHistory.length < 2;
    const winnerTime = results[0]?.finished ? results[0].finishTimeMs : null;
    const rankMedals = ['🥇', '🥈', '🥉'];
    const titleText = !meRow?.finished ? `冲刺时间到 · 第 ${rank} 名` : rank === 1
      ? '🏆 冠军胜利！'
      : rank === 2
        ? '🥈 亚军完赛！'
        : rank === 3
          ? '🥉 季军完赛！'
          : `🏁 第 ${rank} 名完赛`;

    $('.kr-result-title').textContent = titleText;
    $('.kr-result-sub').textContent = `${activeTrack.name} · ${mode === 'online' ? `联机 ${results.length} 人赛` : '单人竞速 · 3 名电脑车手'}`;

    const thirdStatLabel = activeTrack.laps > 1 && localKart?.bestLapMs ? '最佳单圈' : '参赛载具';
    const thirdStatVal = activeTrack.laps > 1 && localKart?.bestLapMs
      ? formatRaceTime(localKart.bestLapMs)
      : (VEHICLE_SPECS[meRow?.vehicle || localKart?.vehicle]?.name || '载具');
    $('.kr-result-stats').innerHTML = `
      <div class="kr-stat-tile"><span>最终名次</span><strong>#${rank} / ${results.length}</strong></div>
      <div class="kr-stat-tile"><span>完赛用时</span><strong>${meRow?.finished ? formatRaceTime(meRow.finishTimeMs) : '未完赛'}</strong></div>
      <div class="kr-stat-tile"><span>${thirdStatLabel}</span><strong>${escapeHtml(thirdStatVal)}</strong></div>
    `;

    $('.kr-result-list').innerHTML = results.map(r => {
      const medal = rankMedals[r.rank - 1] || `#${r.rank}`;
      const gapText = !r.finished
        ? '未完赛 · 按进度排名'
        : r.rank === 1 || winnerTime === null
          ? '冠军'
          : `+${((r.finishTimeMs - winnerTime) / 1000).toFixed(1)}s`;
      return `
        <li class="${r.id === selfId ? 'self' : ''} ${r.rank === 1 ? 'winner' : ''}">
          <strong class="kr-rank-medal">${medal}</strong>
          <span class="kr-res-name">${escapeHtml(r.name)}${r.id === selfId ? '（你）' : ''}</span>
          <small>${VEHICLE_SPECS[r.vehicle]?.name || '载具'}</small>
          <span class="kr-res-gap">${gapText}</span>
          <strong class="kr-res-time">${r.finished ? formatRaceTime(r.finishTimeMs) : '--:--.-'}</strong>
        </li>
      `;
    }).join('');

    finishedResult = {
      status: 'completed',
      score: Math.max(100, 1200 - (rank - 1) * 200),
      reason: `跑跑卡丁车（${activeTrack.shortName}）· 第 ${rank} 名 · ${meRow?.finished ? formatRaceTime(meRow.finishTimeMs) : '未完赛'}`,
    };
  }

  function returnToLobby() {
    clearInputs();
    itemFeedback.reset();
    audio.updateEngine({ active: false });
    closeRoom();
    state = 'lobby';
    localKart = null;
    soloRace = null;
    pendingSettlement = null;
    watchTargetId = null;
    hudEl.hidden = true;
    finishOverlayEl.hidden = true;
    sprintDeadlineEl.hidden = true;
    turnCalloutEl.hidden = true;
    resultBackdrop.hidden = true;
    lobbyBackdrop.hidden = false;
    statusEl.textContent = '';
    resetLobbyButtons();
  }

  function leaveGame() {
    finish(finishedResult || { status: 'exit' });
  }

  // 按钮点击事件
  overlay.addEventListener('click', e => {
    const watchChip = e.target.closest('[data-watch-id]');
    if (watchChip && state === 'finishing') {
      watchTargetId = watchChip.dataset.watchId;
      return;
    }
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'exit') leaveGame();
    else if (action === 'solo') startSoloRace();
    else if (action === 'online') enterOnlineLobby();
    else if (action === 'start-online') {
      audio.unlock();
      roomSession?.startRace();
    } else if (action === 'new-room') {
      enterOnlineLobby(true);
    } else if (action === 'leave-room') {
      returnToLobby();
    } else if (action === 'highlight' && state === 'finished') {
      resultBackdrop.hidden = true;
      closeHighlight.hidden = false;
      highlightStartMs = performance.now();
      fxCtx.clearRect(0,0,fxCanvas.width,fxCanvas.height);
    } else if (action === 'end-highlight') {
      stopHighlight();
    } else if (action === 'replay' && mode === 'solo') {
      startSoloRace();
    } else if (action === 'back-lobby' || action === 'replay') {
      returnToLobby();
    } else if (action === 'camera') {
      toggleCameraPreset();
    } else if (action === 'cycle-watch') {
      const remote = otherRacers(performance.now());
      cycleWatchTarget([localKart, ...remote].filter(Boolean));
    } else if (action === 'skip-showcase') {
      if (pendingSettlement) showResults(pendingSettlement);
    } else if (action === 'reset') {
      pendingResetTap = true;
    } else if (action === 'use-item' && !assistantOpen && state === 'racing' &&
               (!coarseMedia.matches || e.detail === 0)) {
      // 触屏已在 pointerdown 消费，保留桌面点击和键盘/辅助技术激活。
      pendingItemTap = true;
    }
  }, { signal });

  // ======================== 漂移烟雾与火花粒子池 ========================
  function spawnVfx(kart, dt) {
    if (!kart || kart.speedMs < 6) return;
    const yaw = kart.yaw + (kart.visualSlipRad || 0);
    const sinY = Math.sin(yaw);
    const cosY = Math.cos(yaw);
    const rx = cosY;
    const rz = sinY;
    // 漂移轮胎白烟与蓝/橙火花（仅贴地时产生胎烟；腾空时喷射推进火花）
    if (kart.airborne && (kart.boostRemainingSec > 0 || kart.boostKickSec > 0) && Math.random() < Math.min(1, dt * 36)) {
      for (const side of [-0.62, 0.62]) {
        const wx = kart.x + sinY * -1.25 + rx * side;
        const wz = kart.z + cosY * 1.25 + rz * side;
        particles.push({
          id: `pt-${++particleSeq}`,
          model: Math.random() < 0.5 ? 'sparkBlue' : 'sparkOrange',
          x: wx,
          y: kart.y + 0.25,
          z: wz,
          vx: (Math.random() - 0.5) * 2.2,
          vy: -0.6 - Math.random() * 1.1,
          vz: (Math.random() - 0.5) * 2.2,
          yaw,
          life: 0.24,
        });
      }
    } else if (kart.driftDir && !kart.airborne && Math.random() < Math.min(1, dt * 34)) {
      const sparkTier = driftTier(kart.driftSeconds);
      for (const side of kart.vehicle === 'scooter' ? [0] : [-0.9, 0.9]) {
        const wx = kart.x + sinY * -1.15 + rx * side;
        const wz = kart.z + cosY * 1.15 + rz * side;
        if (Math.random() < 0.3) particles.push({
          id: `pt-${++particleSeq}`,
          model: 'smokeSmall',
          x: wx,
          y: kart.y + 0.14,
          z: wz,
          vx: (Math.random() - 0.5) * 1.2,
          vy: 0.75 + Math.random() * 0.55,
          vz: (Math.random() - 0.5) * 1.2,
          yaw: Math.random() * Math.PI * 2,
          life: 0.34,
        });
        if (Math.random() < 0.58) {
          particles.push({
            id: `pt-${++particleSeq}`,
            model: sparkTier === 3 ? 'sparkPurple' : sparkTier === 2 ? 'sparkOrange' : 'sparkBlue',
            x: wx,
            y: kart.y + 0.12,
            z: wz,
            vx: (Math.random() - 0.5) * 2.8,
            vy: 0.5 + Math.random() * 1.0,
            vz: (Math.random() - 0.5) * 2.8,
            yaw,
            life: 0.20,
          });
        }
      }
    }
    if (particles.length > 64) particles.splice(0, particles.length - 64);
  }

  // 冲线庆祝烟火火花粒子（在冲刺展示镜头前 3.5 秒沿车身两侧柔和喷洒）
  function spawnCelebrationVfx(kart, dt, elapsedFinishSec) {
    if (!kart || elapsedFinishSec < 0 || elapsedFinishSec > 3.6) return;
    if (Math.random() >= Math.min(1, dt * 22)) return;
    const yaw = kart.yaw;
    const rx = Math.cos(yaw);
    const rz = Math.sin(yaw);
    for (const side of [-1.25, 1.25]) {
      particles.push({
        id: `pt-${++particleSeq}`,
        model: Math.random() < 0.55 ? 'sparkOrange' : 'sparkBlue',
        x: kart.x + rx * side + (Math.random() - 0.5) * 0.4,
        y: kart.y + 0.55 + Math.random() * 0.4,
        z: kart.z + rz * side + (Math.random() - 0.5) * 0.4,
        vx: rx * side * (1.2 + Math.random() * 1.4),
        vy: 2.2 + Math.random() * 1.6,
        vz: rz * side * (1.2 + Math.random() * 1.4),
        yaw: Math.random() * Math.PI * 2,
        life: 0.48,
      });
    }
    if (particles.length > 72) particles.splice(0, particles.length - 72);
  }

  function spawnBurstVfx(x, y, z, kind = 'takeoff') {
    const count = kind === 'pickup' ? 8 : kind === 'land' ? 6 : 10;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = kind === 'pickup' ? 2.4 + Math.random() * 1.8 : 1.6 + Math.random() * 2.0;
      const model = kind === 'land' || (kind === 'takeoff' && i % 3 === 0)
        ? 'smokeSmall' : i % 2 === 0 ? 'sparkBlue' : 'sparkOrange';
      particles.push({
        id: `pt-${++particleSeq}`,
        model,
        x: x + Math.cos(ang) * 0.45,
        y: y + (kind === 'pickup' ? 0.1 : 0.16),
        z: z + Math.sin(ang) * 0.45,
        vx: Math.cos(ang) * spd,
        vy: kind === 'land' ? 0.7 + Math.random() * 0.9 : 1.5 + Math.random() * 1.8,
        vz: Math.sin(ang) * spd,
        yaw: ang,
        life: kind === 'land' ? 0.34 : 0.38,
      });
    }
    if (particles.length > 80) particles.splice(0, particles.length - 80);
  }

  function finishDeadlinePerf() {
    return soloRace?.finishDeadlineMs != null ? raceStartPerf + soloRace.finishDeadlineMs : roomSession?.finishDeadlineAt;
  }

  function updateFinishDock(allRacers, ranked, nowMs) {
    const totalTrackDist = Math.max(1, activeTrack.length * activeTrack.laps);
    $('.kr-finish-speed').textContent = localKart.finishRoll ? Math.round(localKart.speedMs * DISPLAY_KMH_SCALE) + ' km/h' : '';
    const racingLeft = allRacers.filter(r => !r.finished).length;
    const watched = allRacers.find(r => r.id === watchTargetId) || localKart;

    if (!pendingSettlement && racingLeft > 0) {
      const deadline = finishDeadlinePerf();
      const remSec = Math.ceil(Math.max(0, deadline == null ? FINISH_GRACE_MS : deadline - nowMs) / 1000);
      const watchHint = watched && watched.id !== localKart.id ? ` · 正在观战 ${watched.name}` : ' · 正在欣赏你的冲刺时刻';
      waitStatusEl.textContent = `等待其余 ${racingLeft} 位车手冲线（剩余 ${remSec}s）${watchHint}`;
    } else {
      const remSec = Math.max(1, Math.ceil((finishShowcaseMinEndPerf - nowMs) / 1000));
      waitStatusEl.textContent = !racingLeft && allRacers.length > 1
        ? `🏁 全员完赛！${remSec}s 后展示最终胜利结算`
        : `🏁 正在播放冲刺时刻 · ${remSec}s 后展示胜利结算`;
    }

    btnCycleWatch.hidden = allRacers.length <= 1;
    btnSkipShowcase.hidden = !pendingSettlement;

    const medals = ['🥇', '🥈', '🥉'];
    waitListEl.innerHTML = ranked.map((r, idx) => {
      const pct = r.finished ? 100 : Math.min(99, Math.max(0, Math.round((Math.max(0, r.totalProgress) / totalTrackDist) * 100)));
      const isWatch = watched && r.id === watched.id;
      const isSelf = r.id === localKart.id;
      const statusText = r.finished ? formatRaceTime(r.finishTimeMs) : pendingSettlement ? '未完赛' : `冲刺中 ${pct}%`;
      return `
        <li>
          <button type="button" class="kr-wait-chip ${r.finished ? 'done' : 'live'} ${isWatch ? 'watching' : ''}" data-watch-id="${escapeHtml(r.id)}">
            <span class="kr-wait-pos">${r.finished ? (medals[idx] || `#${idx + 1}`) : `#${idx + 1}`}</span>
            <span class="kr-wait-name">${escapeHtml(r.name)}${isSelf ? '（你）' : ''}</span>
            <span class="kr-wait-time">${statusText}</span>
            <span class="kr-wait-bar"><i style="width:${pct}%"></i></span>
          </button>
        </li>
      `;
    }).join('');
  }

  function stepParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
    }
  }

  // ======================== 小地图与 2D 速度线/名牌绘制 ========================
  function drawMinimap(racers) {
    const w = minimapCanvas.width;
    const h = minimapCanvas.height;
    const ctx = minimapCtx;
    ctx.clearRect(0, 0, w, h);

    const { minX, maxX, minZ, maxZ } = activeTrack.minimapBounds;
    const spanX = Math.max(1, maxX - minX);
    const spanZ = Math.max(1, maxZ - minZ);
    const scale = Math.min((w - 26) / spanX, (h - 26) / spanZ);
    const ox = (w - spanX * scale) * 0.5 - minX * scale;
    const oz = (h - spanZ * scale) * 0.5 - minZ * scale;
    const mapP = (x, z) => [x * scale + ox, z * scale + oz];

    // 赛道外描边 + 内公路带
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    const samples = activeTrack.samples;
    for (let i = 0; i < samples.length; i += 2) {
      const [px, py] = mapP(samples[i].x, samples[i].z);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(6, 14, 22, 0.55)';
    ctx.lineWidth = 7.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // 前方 200m 渐隐引导路径 + 方向小箭头，提示即将到来的弯道走向
    if (localKart) {
      const guideDist = 200;
      const segCount = 16;
      const stepDist = guideDist / segCount;
      let prevPt = null;
      for (let i = 0; i <= segCount; i++) {
        const ahead = sampleTrackAt(activeTrack, localKart.trackS + i * stepDist);
        const curPt = mapP(ahead.x, ahead.z);
        if (prevPt) {
          const t = (i - 0.5) / segCount;
          const alpha = 0.92 * Math.pow(1 - t, 1.45);
          ctx.beginPath();
          ctx.moveTo(prevPt[0], prevPt[1]);
          ctx.lineTo(curPt[0], curPt[1]);
          ctx.strokeStyle = `rgba(66, 245, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 3.2 - 1.6 * t;
          ctx.stroke();
        }
        prevPt = curPt;
      }

      for (const [d, alpha] of [[70, 0.85], [140, 0.45]]) {
        const ahead = sampleTrackAt(activeTrack, localKart.trackS + d);
        const [ax, ay] = mapP(ahead.x, ahead.z);
        const dirAng = Math.atan2(ahead.tz, ahead.tx);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(dirAng);
        ctx.beginPath();
        ctx.moveTo(-2.2, -2.6);
        ctx.lineTo(2.4, 0);
        ctx.lineTo(-2.2, 2.6);
        ctx.strokeStyle = `rgba(12, 34, 42, ${(alpha * 0.75).toFixed(2)})`;
        ctx.lineWidth = 2.8;
        ctx.stroke();
        ctx.strokeStyle = `rgba(180, 252, 255, ${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }
    }

    activeTrack.checkpoints?.forEach((gate, i) => {
      const [gx, gy] = mapP(gate.x, gate.z);
      const halfWidth = drivingHalfWidthMeters(activeTrack, gate) * scale;
      ctx.beginPath();
      ctx.moveTo(gx - gate.nx * halfWidth, gy - gate.nz * halfWidth);
      ctx.lineTo(gx + gate.nx * halfWidth, gy + gate.nz * halfWidth);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = (localKart?.checkpointMask & (1 << i)) ? '#607778' : '#76ffcb';
      ctx.stroke();
    });

    // 格子旗起跑线
    const [sx, sy] = mapP(samples[0].x, samples[0].z);
    const [nx, ny] = mapP(samples[1].x, samples[1].z);
    const startAng = Math.atan2(ny - sy, nx - sx);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(startAng);
    const cell = 3;
    for (let row = -2; row < 2; row++) {
      for (let col = -1; col < 1; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? '#ffffff' : '#111820';
        ctx.fillRect(col * cell, row * cell, cell, cell);
      }
    }
    ctx.restore();

    // 各车手位置点（本机带车头方向箭头）
    const selfId = localKart?.id;
    for (const r of racers) {
      const [rx, ry] = mapP(r.x, r.z);
      const isSelf = r.id === selfId;
      if (isSelf) {
        const fx = Math.sin(r.yaw);
        const fz = -Math.cos(r.yaw);
        const ang = Math.atan2(fz, fx);
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(-5.5, -5.2);
        ctx.lineTo(-2.6, 0);
        ctx.lineTo(-5.5, 5.2);
        ctx.closePath();
        ctx.fillStyle = '#42f5ff';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#091a20';
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(rx, ry, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = VEHICLE_SPECS[r.vehicle]?.color || '#ff7b54';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#0d1d22';
        ctx.stroke();
      }
    }
  }

  function drawFxOverlay(cam, remoteRacers, boosting, airborne, speedMs, dt, timeSec, landDip) {
    const w = fxCanvas.clientWidth;
    const h = fxCanvas.clientHeight;
    if (!w || !h) return;
    if (fxCanvas.width !== w || fxCanvas.height !== h) {
      fxCanvas.width = w;
      fxCanvas.height = h;
    }
    fxCtx.clearRect(0, 0, w, h);
    if (state === 'racing' || state === 'countdown') {
      if (activeTrack.id === 'inner' && !reducedMotion.matches) {
        fxCtx.save();
        fxCtx.lineWidth = .85;
        fxCtx.strokeStyle = 'rgba(177,212,255,.3)';
        fxCtx.beginPath();
        for (let i = 0; i < 140; i++) {
          const phase = (timeSec*(.9 + (i%7)*.18) + i*.389) % 1;
          const x = ((i*.618 + .05*phase) % 1) * w;
          const y = (phase*1.1-.05)*h;
          const drift = (x/w-.5)*speedMs*.85;
          fxCtx.moveTo(x,y);
          fxCtx.lineTo(x+drift+2,y+6+(i%5)*2);
        }
        fxCtx.stroke();
        fxCtx.restore();
      }
      if (state === 'racing') drawLights(cam, localKart, particles, throttle < 0, timeSec, landDip);
    }

    // 氮气加速 / 腾空起飞时的柔光晕 + 外围顺滑速度流线（平滑渐变透明度，强化速度感与起飞感）
    const targetAlpha = reducedMotion.matches ? 0 : boosting ? 1.0 : (airborne && speedMs > 16 ? 0.65 : 0);
    speedFxAlpha += (targetAlpha - speedFxAlpha) * Math.min(1, (dt || 0.016) * 7.5);
    if (speedFxAlpha > 0.02) {
      const grad = fxCtx.createRadialGradient(w * 0.5, h * 0.55, Math.min(w, h) * 0.34, w * 0.5, h * 0.55, Math.max(w, h) * 0.72);
      grad.addColorStop(0, 'rgba(66, 240, 255, 0)');
      grad.addColorStop(1, airborne
        ? `rgba(255, 214, 96, ${(0.18 * speedFxAlpha).toFixed(3)})`
        : `rgba(66, 232, 255, ${(0.18 * speedFxAlpha).toFixed(3)})`);
      fxCtx.fillStyle = grad;
      fxCtx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.48;
      const outerR = Math.hypot(cx, cy) * 1.05;
      const innerR = Math.min(w, h) * 0.42;
      fxCtx.save();
      fxCtx.lineCap = 'round';
      const streakCount = 18;
      for (let i = 0; i < streakCount; i++) {
        const angle = (i / streakCount) * Math.PI * 2 + Math.sin(i * 3.1) * 0.09;
        const phase = ((timeSec * 2.8 + i * 0.37) % 1);
        const r0 = innerR + (outerR - innerR) * (0.12 + phase * 0.52);
        const r1 = Math.min(outerR, r0 + (outerR - innerR) * (0.28 + phase * 0.25));
        const alpha = Math.sin(phase * Math.PI) * 0.34 * speedFxAlpha;
        fxCtx.strokeStyle = airborne && i % 3 === 0
          ? `rgba(255, 224, 128, ${alpha.toFixed(3)})`
          : `rgba(128, 245, 255, ${alpha.toFixed(3)})`;
        fxCtx.lineWidth = 1.6 + phase * 1.8;
        fxCtx.beginPath();
        fxCtx.moveTo(cx + Math.cos(angle) * r0, cy + Math.sin(angle) * r0);
        fxCtx.lineTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
        fxCtx.stroke();
      }
      fxCtx.restore();
    }

    if (state === 'racing') itemFeedback.draw(cam, localKart, remoteRacers, dt);

    // 仅绘制本局卡丁车对手的头顶名牌（不显示大场景游客）
    if (remoteRacers.length && host.projectPoint) {
      fxCtx.font = '700 13px system-ui, "Microsoft YaHei", sans-serif';
      fxCtx.textAlign = 'center';
      for (const r of remoteRacers) {
        const screen = host.projectPoint(cam, [r.x, r.y + 2.45, r.z], w, h);
        if (!screen || screen.depth > 140) continue;
        const label = r.name;
        if (soloRace && screen.depth > 45) continue;
        const tw = fxCtx.measureText(label).width + 14;
        fxCtx.fillStyle = 'rgba(13, 34, 40, 0.82)';
        fxCtx.fillRect(screen.x - tw / 2, screen.y - 18, tw, 22);
        fxCtx.strokeStyle = 'rgba(94, 240, 255, 0.55)';
        fxCtx.lineWidth = 1;
        fxCtx.strokeRect(screen.x - tw / 2, screen.y - 18, tw, 22);
        fxCtx.fillStyle = '#fff8e8';
        fxCtx.fillText(label, screen.x, screen.y - 3);
      }
    }
  }

  // ======================== 供主渲染循环每帧调用的接管钩子 ========================
  function appendScenery(objects, focus) {
    for (const prop of activeTrack.scenery || []) {
      const [x,,z] = prop.position;
      if ((x-focus.x)**2 + (z-focus.z)**2 < 185**2) objects.push(prop);
    }
  }

  let hudTickAcc = 0;
  function stepFrame(dtSec, nowMs) {
    const dt = Math.min(0.05, Math.max(0.001, dtSec));
    const timeSec = nowMs * 0.001;

    // 1. 大厅预览视角：前 3/4 展示厅构图（宽屏左移避开右侧面板，拱门置于后上方）
    if (state === 'lobby' || !localKart) {
      const sp = sampleTrackAt(activeTrack, 0);
      const orbitAngle = sp.yaw + Math.PI + 0.99 + (reducedMotion.matches ? 0 : Math.sin(timeSec * 0.24) * 0.15);
      const portrait = overlay.clientWidth < overlay.clientHeight;
      const scooter = selectedVehicle === 'scooter';
      const astra = selectedVehicle === 'astra';
      const dist = astra ? (portrait ? 6 : 4.25) : portrait ? (scooter ? 5.2 : 8.4) : (scooter ? 3.9 : 6.15);
      const panRight = portrait ? 0 : dist * Math.min(0.48, overlay.clientWidth / overlay.clientHeight * 0.205);
      const eyeY = sp.y + (astra ? 1.15 : selectedVehicle === 'maybach' ? 1.32 : 1.52);
      const cam = {
        eye: [
          sp.x - Math.sin(orbitAngle) * dist + Math.cos(orbitAngle) * panRight,
          eyeY,
          sp.z + Math.cos(orbitAngle) * dist + Math.sin(orbitAngle) * panRight,
        ],
        yaw: orbitAngle,
        pitch: portrait ? -0.38 : -0.115,
        zoom: portrait ? 0.88 : 1.04,
        dusk: activeTrack.id === 'inner' ? 1 : .38,
        raceCar: [sp.x,sp.z,sp.yaw,astra ? 1 : 0],
        race: [activeTrack.id === 'inner' ? 2 : 1, 0, dist, 0],
      };
      const dyn = [
        { model: shadowModelForVehicle(selectedVehicle), id: 'preview-shadow', position: [sp.x, sp.y + 0.02, sp.z], yaw: sp.yaw },
        { model: selectedVehicle, id: 'preview-kart', position: [sp.x, sp.y + 0.03, sp.z], yaw: sp.yaw },
      ];
      appendScenery(dyn, sp);
      // 顺便在预览里摆放起跑线前方的加速带与发光道路导引标线，氛围拉满！
      for (const pad of activeTrack.boostPads.slice(0, 2)) {
        dyn.push({ model: 'boostPad', id: pad.id, position: [pad.x, pad.y, pad.z], yaw: pad.yaw });
      }
      for (const ra of activeTrack.roadArrows) {
        const dx = ra.x - sp.x;
        const dz = ra.z - sp.z;
        if (dx * dx + dz * dz < 120 * 120) {
          dyn.push({ model: 'roadArrow', id: ra.id, position: [ra.x, ra.y, ra.z], yaw: ra.yaw });
        }
      }
      dyn.push({ model: `surface-${activeTrack.id}`, position: [0, 0, 0], yaw: 0 },
      { model: `course-edges-${activeTrack.id}`, position: [0, 0, 0], yaw: 0 });
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      return {
        camera: cam,
        dynamicObjects: dyn,
      };
    }

    if (highlightStartMs !== null) {
      const playMs = (nowMs-highlightStartMs)*.68;
      const frame = sampleFrame(finishHistory,playMs);
      if (frame) {
        const wet = activeTrack.id === 'inner';
        const camera = highlightCamera(frame, playMs/(finishHistory.at(-1).ms-finishHistory[0].ms), reducedMotion.matches, campus);
        const yaw = frame.yaw+frame.visualSlipRad, live = localKart.vehicle === 'astra';
        camera.dusk = wet ? 1 : .38;
        camera.race = [wet ? 2 : 1, reducedMotion.matches ? 0 : .32, 5, frame.lift];
        camera.kart = [frame.pitch,frame.roll,frame.spin,frame.steer*.36];
        camera.raceCar = [frame.x,frame.z,yaw,live ? 1 : 0];
        const dynamicObjects = [
          {model:live ? 'astraLive' : localKart.vehicle, id:'film-kart', position:[frame.x,frame.y+.035,frame.z],yaw},
          {model:shadowModelForVehicle(localKart.vehicle), id:'film-shadow', position:[frame.x,frame.groundY+.02,frame.z],yaw},
          {model:`surface-${activeTrack.id}`,position:[0,0,0],yaw:0},
          {model:`course-edges-${activeTrack.id}`,position:[0,0,0],yaw:0},
        ];
        appendScenery(dynamicObjects,frame);
        const line = activeTrack.samples[0];
        dynamicObjects.push({model:'startArch', id:'start-arch', position:[line.x,line.y,line.z],yaw:line.yaw});
        return {camera,dynamicObjects};
      }
      stopHighlight();
    }

    // 2. 倒计时 / 竞速 / 结算阶段
    const elapsedMs = nowMs - raceStartPerf;
    const countdownEl = $('.kr-countdown');
    if (state === 'countdown') {
      if (elapsedMs < 0) {
        launchHint.classList.toggle('ready', elapsedMs >= -LAUNCH_WINDOW_MS);
        const secLeft = Math.min(3, Math.ceil(-elapsedMs / 1000));
        if (secLeft !== lastCountdownNum) {
          lastCountdownNum = secLeft;
          countdownEl.classList.remove('is-go');
          countdownEl.textContent = String(secLeft);
          countdownEl.hidden = false;
          audio.playCountdown(false);
        }
      } else {
        state = 'racing';
        roomSession?.setRacingActive(() => localKart);
        countdownEl.classList.add('is-go');
        launchHint.hidden = true;
        const perfect = launchKart(localKart, launchLeadMs);
        countdownEl.textContent = perfect ? 'PERFECT!' : 'GO!';
        if (perfect) audio.playBoost(true);
        countdownEl.hidden = false;
        audio.playCountdown(true);
        countdownTimer = setTimeout(() => { countdownEl.hidden = true; countdownEl.classList.remove('is-go'); }, 750);
      }
    }

    // 清理过期路障
    for (let i = hazards.length - 1; i >= 0; i--) {
      if (elapsedMs >= hazards[i].expireAtMs) hazards.splice(i, 1);
    }

    // 联机由房主锁定成绩，其他客户端在截止时停止推进，等待成绩单。
    if (roomSession?.phase === 'racing') roomSession.expireFinishWindow(nowMs);
    const remoteRacers = otherRacers(nowMs);
    const onlineWindowClosed = roomSession?.finishDeadlineAt != null && nowMs >= roomSession.finishDeadlineAt;
    if ((state === 'racing' || state === 'finishing') && !pendingSettlement && !onlineWindowClosed) {
      const inp = state === 'racing' ? sampleControls() : {};
      const world = {
        campus,
        raceElapsedMs: Math.max(0, elapsedMs),
        itemBoxCooldowns,
        hazards,
        isMultiplayer: mode === 'online' && (roomSession?.members.size || 1) > 1,
        chasing: !soloRace && remoteRacers.some(r => r.totalProgress - localKart.totalProgress > 25),
        remoteRacers,
      };
      if (state === 'racing' && !soloRace) updateDraft(localKart, remoteRacers, dt);
      const previousTier = driftTier(localKart.driftSeconds);
      const events = stepRaceFrame(localKart, soloRace, inp, dt, activeTrack, world);
      if (state === 'racing') recordFrame(finishHistory, localKart, nowMs);
      const tier = driftTier(localKart.driftSeconds);
      if (tier > previousTier) audio.playCharge(tier);

      if (state === 'racing') {
        for (const ev of events) {
          if (ev.type === 'reset' && cameraState) {
            itemFeedback.reset();
            cameraState = createCameraState(localKart, CAMERA_PRESETS[cameraPresetId]);
            particles.length = tireMarks.length = finishHistory.length = 0;
          } else if (ev.type === 'wall-scrape' && nowMs > scrapeAtMs + 320 && localKart.speedMs > 6) {
            scrapeAtMs = nowMs;
            audio.playLand(.57);
          } else if (ev.type === 'kart-impact') {
            audio.playImpact(ev.strength);
            if (!reducedMotion.matches) spawnBurstVfx(ev.x, ev.y, ev.z, 'impact');
          } else if (ev.type === 'drift-start') {
            audio.playHop();
          } else if (ev.type === 'boost') {
            audio.playBoost(true);
            showToast('⚡ 氮气爆发！', 1100);
          } else if (ev.type === 'mini-turbo') {
            audio.playBoost(false);
            showToast(ev.tier === 3 ? '紫火极限喷射' : ev.superDrift ? '🔥 橙火超级小喷！' : '💨 蓝火漂移小喷！', 950);
          } else if (ev.type === 'boost-pad') {
            audio.playBoost(true);
          } else if (ev.type === 'takeoff') {
            audio.playTakeoff();
            spawnBurstVfx(localKart.x, localKart.groundY ?? localKart.y, localKart.z, 'takeoff');
          } else if (ev.type === 'land') {
            if (ev.airTime >= 0.22) {
              audio.playLand(ev.airTime);
              spawnBurstVfx(localKart.x, localKart.groundY ?? localKart.y, localKart.z, 'land');
            }
          } else if (ev.type === 'landing-boost') {
            audio.playBoost(false);
            showToast('✨ 完美落地小喷！', 1000);
          } else if (ev.type === 'item-pickup') {
            audio.playItemPickup();
            if (Number.isFinite(ev.x)) spawnBurstVfx(ev.x, ev.y, ev.z, 'pickup');
            const meta = ITEM_TYPES[ev.item];
            showToast(`${meta.icon} ${meta.label} · ${meta.hint}`, 2400);
            roomSession?.sendItemEvent({ type: 'box', boxId: ev.boxId });
          } else if (ev.type === 'item-charge') {
            audio.playItemPickup();
            if (Number.isFinite(ev.x)) spawnBurstVfx(ev.x, ev.y, ev.z, 'pickup');
            roomSession?.sendItemEvent({ type: 'box', boxId: ev.boxId });
          } else if (ev.type === 'item-used') {
            const p = ev.payload;
            $('.kr-toast').hidden = true;
            itemFeedback.cast(p, localKart, remoteRacers.find(r => r.id === p.targetId));
            if (p.type !== 'nitro' && p.type !== 'shield') {
              if (isTrap(p.type) && !soloRace) hazards.push(createHazard(p, elapsedMs));
              roomSession?.sendItemEvent(p);
            }
          } else if (ev.type === 'pulse-hit' || ev.type === 'attack-hit' || ev.type === 'ice-lock' ||
                     ev.type === 'hazard-hit' || ev.type === 'shield-block') {
            itemFeedback.hit(ev, localKart);
          } else if (ev.type === 'missed-checkpoint') {
            showToast('本圈漏过检查线，请沿赛道依次通过三处青色标记', 3200);
          } else if (ev.type === 'lap') {
            audio.playLap();
            showToast(`🏁 进入第 ${ev.lap} / ${activeTrack.laps} 圈！`, 2200);
          } else if (ev.type === 'finish') {
            const finishedBeforeMe = mode === 'online' && roomSession
              ? roomSession.getRosterList().filter(m => m.id !== localKart.id && m.finished).length
              : 0;
            const provisionalRank = soloRace ? soloResults(soloRace).find(r => r.id === localKart.id).rank : finishedBeforeMe + 1;
            enterFinishingPhase({ finishTimeMs: ev.finishTimeMs, rank: provisionalRank });
            if (mode === 'online' && roomSession) {
              roomSession.reportLocalFinish(ev.finishTimeMs);
            }
          }
        }
      }
      if (soloRace?.results) handleRaceSettled(soloRace.results);
    } else if (pendingSettlement || onlineWindowClosed) {
      // 结算可能在最后一辆车过线的同一帧到达，余速动画独立于比赛和联网计时。
      advanceFinishRoll(localKart, activeTrack, elapsedMs, campus);
      if (soloRace) for (const rival of soloRace.rivals) advanceFinishRoll(rival, activeTrack, elapsedMs, campus);
    }

    if (state === 'finishing' && localKart.finishRoll?.ageMs < 1500) {
      recordFrame(finishHistory, localKart, nowMs);
    }
    const allRacers = [localKart, ...remoteRacers];
    const ranked = computeRankings(allRacers);
    const myRank = Math.max(1, ranked.findIndex(r => r.id === localKart.id) + 1);

    // 冲线胜利展示阶段：全员结算就绪且达到最短冲刺展示时长后，自动弹出最终胜利结算面板
    if (state === 'finishing' && pendingSettlement && nowMs >= finishShowcaseMinEndPerf) {
      showResults(pendingSettlement);
    }

    // 引擎与漂移音效更新
    const boosting = localKart.boostRemainingSec > 0 || localKart.miniTurboSec > 0;
    audio.updateEngine({
      speedMs: localKart.speedMs,
      currentGear: localKart.gear,
      rev: localKart.rev,
      wet: activeTrack.id === 'inner',
      drafting: localKart.draft > .5,
      throttle,
      drifting: localKart.driftDir !== 0,
      boosting,
      airborne: Boolean(localKart.airborne),
      vehicle: localKart.vehicle,
      active: state === 'racing' || (state === 'finishing' && Boolean(localKart.finishRoll)),
    });

    // 漂移粒子 & 冲线庆祝烟火
    spawnVfx(localKart, dt);
    if (state === 'finishing') {
      spawnCelebrationVfx(localKart, dt, (nowMs - finishEnteredPerf) * 0.001);
    }
    for (const r of remoteRacers) {
      if (r.driftDir) spawnVfx({ ...r, visualSlipRad: r.driftDir * 0.32, driftSeconds: 0.6 }, dt);
    }
    stepParticles(dt);

    // 镜头选择：竞速中采用防眩晕追尾镜头；冲线等待与结算期采用胜利前侧英雄冲刺镜头（或观战冲刺对手镜头）
    const preset = CAMERA_PRESETS[cameraPresetId];
    if (!cameraState) cameraState = createCameraState(localKart, preset);

    const isVictoryCam = state === 'finishing' || state === 'finished';
    let focusKart = localKart;
    let spectatingRacing = false;
    if (state === 'finishing' && watchTargetId && watchTargetId !== localKart.id) {
      const target = remoteRacers.find(r => r.id === watchTargetId);
      if (target) {
        focusKart = target;
        spectatingRacing = !target.finished;
      } else {
        watchTargetId = localKart.id;
      }
    }

    const cam = isVictoryCam
      ? stepVictoryCamera(cameraState, focusKart, Math.max(0, (nowMs - finishEnteredPerf) * 0.001), dt, {
          spectatingRacing,
          campus,
        })
      : stepChaseCamera(cameraState, localKart, activeTrack, preset, boosting, dt);
    if (state === 'countdown' && !reducedMotion.matches && localKart.vehicle === 'astra') {
      const t = Math.min(1, Math.max(0, (-elapsedMs-500)/2350));
      const orbit = t*t*(3-2*t);
      const angle = localKart.yaw + orbit*2.28;
      const dist = 4.98;
      const eye = [localKart.x - Math.sin(angle)*dist, localKart.y + 1.16, localKart.z + Math.cos(angle)*dist];
      cam.eye = cam.eye.map((value,i) => value + (eye[i]-value)*orbit);
      cam.yaw = Math.atan2(localKart.x-cam.eye[0], cam.eye[2]-localKart.z);
      cam.pitch += (-.12-cam.pitch)*orbit;
    }
    const wet = activeTrack.id === 'inner';
    cam.dusk = wet ? 1 : .38;
    const motion = reducedMotion.matches || (isVictoryCam && !localKart.finishRoll) ? 0 : Math.min(1, Math.max(0, (localKart.speedMs - 8) / 26));
    cam.race = [wet ? 2 : 1, motion, 0, localKart.lift];
    cam.kart = [localKart.pitch, localKart.roll, localKart.spin, localKart.steer * .36];
    const visibleRacers = isVictoryCam ? remoteRacers
      : remoteRacers.filter(r => !blocksChaseView(cam, localKart, r));

    // 组装本帧 3D 动态渲染列表（本局赛车 + 车底投影 + 赛道起跑门 + 贴地加速带 + 3D 奖励道具 + 弯道标牌 + 漂移烟火）
    const exhaustOffset = v => (v === 'scooter' ? 0.96 : v === 'maybach' ? 1.90 : 1.68);
    const dyn = [];
    appendScenery(dyn, focusKart);
    const renderYaw = localKart.yaw + localKart.visualSlipRad;
    cam.raceCar = [localKart.x,localKart.z,renderYaw,localKart.vehicle === 'astra'
      ? Math.max(0, 1 - (localKart.y-localKart.groundY)*.82) : 0];
    const landDip = (localKart.landingBounceSec || 0) > 0
      ? Math.sin(Math.min(1, localKart.landingBounceSec / 0.24) * Math.PI) * 0.11
      : 0;
    while (tireMarks.length && nowMs - tireMarks[0].time > 1900) tireMarks.shift();
    if (state === 'racing' && !localKart.airborne && localKart.speedMs > 8 &&
        (localKart.driftDir || throttle < 0) && tireMarks.length < 100) {
      const last = tireMarks.at(-1);
      if (!last || Math.hypot(last.x-localKart.x,last.z-localKart.z) > .59) {
        const c = Math.cos(renderYaw), s = Math.sin(renderYaw);
        for (const side of localKart.vehicle === 'scooter' ? [0] : [-.93,.93]) {
          tireMarks.push({x:localKart.x, z:localKart.z, time:nowMs, mark:{
            model:'tireMark', id:'mark-'+(++particleSeq), yaw:localKart.travelYaw,
            position:[localKart.x+side*c-1.05*s,localKart.groundY+.043,localKart.z+side*s+1.05*c],
          }});
        }
      }
    }
    for (const {mark} of tireMarks) dyn.push(mark);
    const selfGroundY = Number.isFinite(localKart.groundY) ? localKart.groundY : localKart.y;
    dyn.push({
      model: shadowModelForVehicle(localKart.vehicle),
      id: 'self-shadow',
      position: [localKart.x, selfGroundY + 0.02, localKart.z],
      yaw: renderYaw,
    });
    dyn.push({
      model: localKart.vehicle === 'astra' ? 'astraLive' : localKart.vehicle,
      id: 'self-kart',
      position: [localKart.x, localKart.y + (localKart.vehicle === 'astra' ? .035 : .03 - landDip), localKart.z],
      yaw: renderYaw,
    });
    if (boosting && isVictoryCam) {
      const rear = exhaustOffset(localKart.vehicle);
      dyn.push({
        model: 'nitroFlame',
        id: 'self-flame',
        position: [localKart.x - Math.sin(renderYaw) * rear, localKart.y + 0.14 - landDip, localKart.z + Math.cos(renderYaw) * rear],
        yaw: renderYaw,
      });
    }
    if (localKart.shieldRemainingSec > 0) {
      dyn.push({
        model: 'shieldAura',
        id: 'self-shield',
        position: [localKart.x, localKart.y + 0.08 - landDip, localKart.z],
        yaw: timeSec * 2.5,
      });
    }

    for (const r of visibleRacers) {
      const rYaw = r.yaw + (r.driftDir ? r.driftDir * 0.28 : 0);
      dyn.push({
        model: shadowModelForVehicle(r.vehicle),
        id: `rk-shadow-${r.id}`,
        position: [r.x, (r.groundY ?? campus.surface(r.x, r.z, r.y) ?? r.y) + 0.02, r.z],
        yaw: rYaw,
      });
      dyn.push({
        model: r.vehicle,
        id: `rk-${r.id}`,
        position: [r.x, r.y + 0.03, r.z],
        yaw: rYaw,
      });
      if (r.boosting || r.boostRemainingSec > 0 || r.miniTurboSec > 0) {
        const rear = exhaustOffset(r.vehicle);
        dyn.push({
          model: 'nitroFlame',
          id: `rk-flame-${r.id}`,
          position: [r.x - Math.sin(rYaw) * rear, r.y + 0.14, r.z + Math.cos(rYaw) * rear],
          yaw: rYaw,
        });
      }
      if (r.shielded || r.shieldRemainingSec > 0) {
        dyn.push({
          model: 'shieldAura',
          id: `rk-shield-${r.id}`,
          position: [r.x, r.y + 0.08, r.z],
          yaw: timeSec * 2.5,
        });
      }
    }

    for (const kart of allRacers) {
      if (!kart.ice && !kart.iceLocked) continue;
      dyn.push({ model: 'iceBubble', id: `ice-${kart.id}`,
        position: [kart.x, kart.y + 1, kart.z], yaw: reducedMotion.matches ? 0 : timeSec * 3 });
    }

    // 赛道起终点拱门
    const startSample = activeTrack.samples[0];
    dyn.push({
      model: 'startArch',
      id: 'start-arch',
      position: [startSample.x, startSample.y, startSample.z],
      yaw: startSample.yaw,
    });

    // 仅渲染距离当前镜头聚焦赛车 195~240 米内的道路导引、加速带、道具箱与弯道标牌（观战对手同样完整可见）
    const cullX = focusKart.x;
    const cullZ = focusKart.z;
    const maxPropDistSq = 240 * 240;
    const maxArrowDistSq = 220 * 220;
    const maxEdgeDistSq = 195 * 195;
    for (const marker of activeTrack.gateMarkers) {
      if ((marker.x - cullX) ** 2 + (marker.z - cullZ) ** 2 > maxEdgeDistSq) continue;
      dyn.push({ model: 'checkpointMarker', id: marker.id,
        position: [marker.x, marker.y + 0.08, marker.z], yaw: marker.yaw });
    }
    for (const ra of activeTrack.roadArrows) {
      const dx = ra.x - cullX;
      const dz = ra.z - cullZ;
      if (dx * dx + dz * dz < maxArrowDistSq) {
        dyn.push({ model: 'roadArrow', id: ra.id, position: [ra.x, ra.y, ra.z], yaw: ra.yaw });
      }
    }
    dyn.push({ model: `surface-${activeTrack.id}`, position: [0, 0, 0], yaw: 0 },
      { model: `course-edges-${activeTrack.id}`, position: [0, 0, 0], yaw: 0 });
    for (const ramp of activeTrack.ramps) {
      if ((ramp.x-cullX)**2 + (ramp.z-cullZ)**2 < maxPropDistSq) {
        dyn.push({ model: 'jumpRamp', id: ramp.id, position: [ramp.x, ramp.y+.04, ramp.z], yaw: ramp.yaw });
      }
    }
    for (const pad of activeTrack.boostPads) {
      const dx = pad.x - cullX;
      const dz = pad.z - cullZ;
      if (dx * dx + dz * dz < maxPropDistSq) {
        dyn.push({ model: 'boostPad', id: pad.id, position: [pad.x, pad.y, pad.z], yaw: pad.yaw });
      }
    }
    for (const box of activeTrack.itemBoxes) {
      if (elapsedMs < (itemBoxCooldowns.get(box.id) || 0)) continue;
      const dx = box.x - cullX;
      const dz = box.z - cullZ;
      if (dx * dx + dz * dz < maxPropDistSq) {
        const bobY = box.y + Math.sin(timeSec * 3.1 + box.id) * 0.24;
        const itemModel = box.kind === 'nitro'
          ? 'itemNitro'
          : box.kind === 'shield'
            ? 'itemShield'
            : 'itemMystery';
        const haloModel = box.kind === 'nitro'
          ? 'itemHaloBlue'
          : box.kind === 'shield'
            ? 'itemHaloGreen'
            : 'itemHaloGold';
        dyn.push({
          model: haloModel,
          id: `ib-halo-${box.id}`,
          position: [box.x, (box.groundY ?? (box.y - 1.2)) + 0.03, box.z],
          yaw: -timeSec * 1.4 + box.id,
        });
        dyn.push({
          model: itemModel,
          id: `ib-${box.id}`,
          position: [box.x, bobY, box.z],
          yaw: timeSec * 1.95 + box.id,
        });
      }
    }
    for (const tm of activeTrack.turnMarkers) {
      const dx = tm.x - cullX;
      const dz = tm.z - cullZ;
      if (dx * dx + dz * dz < maxPropDistSq) {
        dyn.push({
          model: tm.dir < 0 ? 'turnSignLeft' : 'turnSignRight',
          id: tm.id,
          position: [tm.x, tm.y, tm.z],
          yaw: tm.yaw,
        });
      }
    }
    for (const h of hazards) {
      dyn.push({ model: h.type === 'banana' ? 'hazardBanana' : 'hazardCone',
        id: h.id, position: [h.x, h.y, h.z], yaw: h.yaw });
    }
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.model === 'smokeSmall') continue;
      dyn.push({ model: p.model, id: p.id, position: [p.x, p.y, p.z], yaw: p.yaw });
    }

    if (coarseMedia.matches && (state === 'racing' || state === 'countdown')) {
      updateBoostButton(boostButton, localKart.boostGauge, state === 'countdown', elapsedMs >= -LAUNCH_WINDOW_MS);
    }
    if (state === 'racing' && (localKart.ice || !iceAlert.hidden)) {
      iceAlert.hidden = !localKart.ice;
      if (localKart.ice) {
        const cue = localKart.shieldRemainingSec >= localKart.ice.remainingSec ? '护盾生效中'
          : localKart.item === 'shield' ? '立即开盾' : '冰冻即将命中';
        const text = `❄️ ${cue} · ${(Math.ceil(localKart.ice.remainingSec * 10) / 10).toFixed(1)} 秒`;
        if (iceAlert.textContent !== text) iceAlert.textContent = text;
      }
    }

    // 节流刷新 DOM HUD（~20fps 足够清晰，减少样式重排）
    const speedKmh = Math.round(Math.abs(localKart.speedMs) * DISPLAY_KMH_SCALE);
    hudTickAcc += dt;
    if (hudTickAcc >= 0.045) {
      hudTickAcc = 0;
      if (state === 'finishing') {
        updateFinishDock(allRacers, ranked, nowMs);
      } else if (state === 'countdown' || state === 'racing') {
        $('.kr-rank-num').textContent = String(myRank);
        $('.kr-rank-total').textContent = `/${allRacers.length}`;
        $('.kr-lap-text').textContent = `第${Math.min(localKart.lap, activeTrack.laps)}/${activeTrack.laps}圈`;
        $('.kr-timer').textContent = formatRaceTime(Math.max(0, elapsedMs));
        const hzLabel = mode === 'online'
          ? (allRacers.length > 1 ? `同局 ${allRacers.length} 人 · ${roomSession?.currentHz || 0} Hz` : '联机房间（1 人）')
          : (activeTrack.id === 'outer' ? '环湖竞速' : '双桥竞速') + ' · 3 名电脑车手';
        $('.kr-hz-tag').textContent = hzLabel;
        $('.kr-speed-val').textContent = String(speedKmh);
        const charge = $('.kr-drift');
        tach.firstElementChild.textContent = localKart.speedMs < -.2 ? 'R' : localKart.vehicle === 'scooter' ? 'D' : localKart.gear;
        tach.lastElementChild.style.transform = 'scaleX(' + localKart.rev + ')';
        tach.classList.toggle('redline', localKart.rev > .92);
        charge.hidden = !localKart.driftDir && localKart.draft < .5;
        if (!charge.hidden) {
          const sec = localKart.driftSeconds;
          const tier = driftTier(sec);
          charge.classList.toggle('gold', tier === 2);
          charge.classList.toggle('purple', tier === 3);
          charge.querySelector('strong').textContent = !localKart.driftDir ? '尾流加速' : tier === 3 ? '松开漂移 · 紫火喷射' : tier === 2 ? '松开漂移 · 超级小喷'
            : tier === 1 ? '松开漂移 · 蓝火小喷' : '漂移蓄力';
          charge.querySelector('i').style.transform = 'scaleX(' + (!localKart.driftDir ? localKart.draft : Math.min(1, sec / DRIFT_PURPLE_SEC)) + ')';
        }
        const arcFill = Math.min(224, (speedKmh / 205) * 224);
        speedArc.setAttribute('stroke-dasharray', `${arcFill.toFixed(1)} 314`);
        speedArc.setAttribute('stroke', boosting ? '#5ef0ff' : '#ffcb47');
        const boostSegs = overlay.querySelectorAll('.kr-boost-seg');
        const filledSegs = localKart.boostGauge * boostSegs.length;
        boostSegs.forEach((seg, idx) => {
          seg.classList.toggle('active', filledSegs >= idx + 0.55);
        });
        const boostLabelEl = $('.kr-boost-label');
        const boostReady = localKart.boostGauge >= MIN_BOOST_GAUGE;
        if (boostLabelEl.dataset.ready !== String(boostReady)) {
          boostLabelEl.dataset.ready = String(boostReady);
          boostLabelEl.classList.toggle('ready', boostReady);
          boostLabelEl.innerHTML = boostReady ? '⚡ <kbd>Space</kbd> 加速' : '⚡ 漂移集气';
        }
        const itemMeta = localKart.item ? ITEM_TYPES[localKart.item] : null;
        if (itemSlot.dataset.item !== (itemMeta?.id || '')) {
          itemSlot.dataset.item = itemMeta?.id || '';
          itemSlot.classList.toggle('ready', Boolean(itemMeta));
          $('.kr-item-icon').textContent = itemMeta ? itemMeta.icon : '—';
          $('.kr-item-name').textContent = itemMeta?.label || '';
          itemSlot.title = itemMeta?.hint || '';
          itemSlot.setAttribute('aria-label', itemMeta ? `使用${itemMeta.label}，${itemMeta.hint}` : '使用道具');
        }
        $('.kr-wrong-way').hidden = !localKart.wrongWay;

        const deadline = finishDeadlinePerf();
        if (state === 'racing' && !localKart.finished && deadline != null) {
          const sprintLeft = Math.max(0, Math.ceil((deadline - nowMs) / 1000));
          sprintDeadlineEl.textContent = `⏱ 首位车手已冲线 · 冲刺倒计时 ${sprintLeft}s`;
          sprintDeadlineEl.hidden = false;
        } else {
          sprintDeadlineEl.hidden = true;
        }

        const upcomingTurn = state === 'racing' && !localKart.wrongWay && !localKart.finished
          ? detectUpcomingTurn(activeTrack, localKart.trackS, localKart.speedMs)
          : null;
        if (upcomingTurn) {
          const side = upcomingTurn.dir < 0 ? '左' : '右';
          const icon = upcomingTurn.dir < 0 ? '↰' : '↱';
          const distance = upcomingTurn.inTurn ? '弯中' : `${Math.ceil(upcomingTurn.distanceMeters / 5) * 5} m`;
          turnIcon.textContent = icon;
          turnLabel.textContent = `${side}${upcomingTurn.sharp ? '急弯' : '弯'}  ${distance}`;
          nextTurn.hidden = !upcomingTurn.nextDir;
          if (upcomingTurn.nextDir) nextTurn.textContent = upcomingTurn.nextDir < 0 ? '接左弯 ↰' : '接右弯 ↱';
          turnCalloutEl.classList.toggle('sharp', upcomingTurn.sharp);
          turnCalloutEl.hidden = false;
        } else {
          turnCalloutEl.hidden = true;
        }

        drawMinimap(allRacers);
      }
    }

    drawFxOverlay(cam, visibleRacers, state === 'racing' && boosting, state === 'racing' && Boolean(localKart.airborne), localKart.speedMs, dt, timeSec, landDip);

    return {
      camera: cam,
      dynamicObjects: dyn,
    };
  }

  signal.addEventListener('abort', () => {
    clearTimeout(countdownTimer);
    clearTimeout(toastTimer);
    clearInputs();
    closeRoom();
    audio.dispose();
    overlay.remove();
    style.remove();
  }, { once: true });

  return {
    stepFrame,
    leave: leaveGame,
    get closed() { return closingRoom; },
  };
}
