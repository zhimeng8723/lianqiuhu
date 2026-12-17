// 中央大桥北桥头攻守桥试炼入口：复用 cf-trial 武器与角色系统，支持单人 AI 补位与华为 GOBE 联机。
import { landmarkGuide, mountGameAssistant } from '../../game-assistant/index.js?v=virtual-trials-1';
import { createCfAudio } from '../cf-trial/audio.js';
import { cropDistrict } from '../cf-trial/district.js';
import { bindInput } from '../cf-trial/input.js?v=landscape-1';
import { WEAPON_SILHOUETTES } from '../cf-trial/hud.js';
import { BACKPACKS, DEFAULT_BACKPACK, GRENADE, SMOKE, getWeapon, isThrowable } from '../cf-trial/weapons.js';
import { BridgeBotDirector } from './bots.js';
import { createBridgeHud, escapeText } from './hud.js';
import { createBridgeLayout } from './layout.js';
import {
  ARMOR_SPECS,
  ATTACKER_MAX,
  DEFENDER_MAX,
  FLAG_CAN_CHANGE_BACKPACK,
  MAX_PLAYERS,
  PHASE_LIVE,
  PHASE_MATCH_END,
  STEP_MS,
  createMatch,
  setPlayerBackpack,
  snapshotMatch,
  stepMatch,
  teamOfSlot,
} from './rules.js';
import { createBridgeScene } from './scene.js';

const WEAPON_ROLES = {
  'dual-smg': '冲锋枪',
  ak47: '步枪',
  m4a1: '步枪',
  awm: '狙击枪',
};

const ICON_CROSSHAIR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>`;
const ICON_ATK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 6.5L21 18v3h-3L6.5 9.5M11 5L5 11M8 8L4 4M5 3L3 5"/></svg>`;
const ICON_DEF = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
const ICON_SQUAD = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;

// 触控键沿用共享输入绑定的类名，图形随按钮缩放，读屏名称独立于图形。
function touchButton(className, label, drawing) {
  return `<button type="button" class="${className}" aria-label="${label}" title="${label}">
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawing}</svg>
  </button>`;
}

const FIRE_ICON = '<g transform="rotate(-38 16 16)" fill="currentColor" stroke="none"><path d="M12 12c0-4 1.6-7 4-10 2.4 3 4 6 4 10zm0 2h8v11h-8zm-1 13h10v3H11z"/><path d="m6 12 2 7-3-1 3 6m17-12-2 7 3-1-3 6" fill="none" stroke="currentColor" opacity=".75"/></g>';

const WEAPON_SVGS = {
  'dual-smg': `<svg viewBox="0 0 140 52" fill="none" aria-hidden="true">
    <g transform="translate(8,2) rotate(-7 60 24)">
      <path d="M24 14h54l5 4h20v4H83l-4 5H64l-5 14h-8l4-14H36l-6 9h-8l4-11-12-2v-6l10-3z" fill="#3b434e" stroke="#8592a2" stroke-width="1.2"/>
      <rect x="44" y="10" width="22" height="4" rx="1" fill="#5e6978"/>
      <path d="M56 26l-3 15h6l3-15z" fill="#232830" stroke="#6f7b8a" stroke-width="1"/>
      <rect x="86" y="17" width="17" height="3" fill="#2b313a"/>
    </g>
    <g transform="translate(18,12) rotate(5 60 24)">
      <path d="M24 14h54l5 4h20v4H83l-4 5H64l-5 14h-8l4-14H36l-6 9h-8l4-11-12-2v-6l10-3z" fill="#46505e" stroke="#9aa7b8" stroke-width="1.2"/>
      <rect x="44" y="10" width="22" height="4" rx="1" fill="#6b7788"/>
      <path d="M56 26l-3 15h6l3-15z" fill="#282e37" stroke="#7c899a" stroke-width="1"/>
      <rect x="86" y="17" width="17" height="3" fill="#323944"/>
    </g>
  </svg>`,
  ak47: `<svg viewBox="0 0 140 52" fill="none" aria-hidden="true">
    <path d="M8 24l24-3v9L10 35l-2-11z" fill="#8b4d24" stroke="#b9723d" stroke-width="1.1"/>
    <path d="M52 21h30v6H52z" fill="#98572b" stroke="#c17a45" stroke-width="1"/>
    <path d="M32 20h42l4 3h20v3H78l-3 4H47l-5 12h-7l4-12h-7V20z" fill="#2d333c" stroke="#7d8998" stroke-width="1.2"/>
    <path d="M58 29c-2 8-5 14-9 18l7 2c4-5 7-11 9-19l-7-1z" fill="#693b1d" stroke="#9e6034" stroke-width="1.1"/>
    <rect x="98" y="21" width="28" height="2.6" fill="#444d59"/>
    <path d="M115 16v5h3v-5zM43 17h12v3H43z" fill="#5b6573"/>
  </svg>`,
  m4a1: `<svg viewBox="0 0 140 52" fill="none" aria-hidden="true">
    <path d="M10 19h22v10l-14 4-8-2V19z" fill="#262c35" stroke="#6c7888" stroke-width="1.1"/>
    <rect x="30" y="21" width="14" height="5" fill="#38414d"/>
    <path d="M42 18h34l3 3h24v5H79l-3 4H54l-4 11h-6l3-11h-5V18z" fill="#323a46" stroke="#8b98a8" stroke-width="1.2"/>
    <rect x="49" y="13" width="20" height="5" rx="1" fill="#212730" stroke="#7a8797" stroke-width="1"/>
    <rect x="78" y="19" width="22" height="7" rx="1" fill="#434d5c" stroke="#7e8b9c" stroke-width="1"/>
    <path d="M62 29l-3 14h7l3-14z" fill="#252b34" stroke="#768292" stroke-width="1"/>
    <rect x="100" y="21.5" width="26" height="2.6" fill="#4e5868"/>
    <path d="M112 16l2 5.5h3l-1-5.5z" fill="#636f80"/>
  </svg>`,
  awm: `<svg viewBox="0 0 140 52" fill="none" aria-hidden="true">
    <path d="M6 23l24-3h26l8 3h24v5H58l-4 4H35l-4 7h-7l2-8-14 4-6-3v-9z" fill="#4f6045" stroke="#859b78" stroke-width="1.2"/>
    <rect x="42" y="13" width="32" height="5" rx="2" fill="#212730" stroke="#7e8b9b" stroke-width="1.1"/>
    <path d="M48 18v3M66 18v3" stroke="#9aa7b8" stroke-width="1.6"/>
    <rect x="86" y="21" width="44" height="3" fill="#2d343e" stroke="#6f7b8a" stroke-width="0.9"/>
    <rect x="125" y="19.5" width="7" height="6" rx="1" fill="#3a4350"/>
    <rect x="52" y="29" width="10" height="8" rx="1" fill="#262c34" stroke="#6f7b8a" stroke-width="1"/>
    <path d="M84 28l-6 12M88 28l6 12" stroke="#6d7989" stroke-width="1.4" stroke-linecap="round"/>
  </svg>`,
};

function decodePlayers(rawPlayers, prevPlayers, now) {
  return rawPlayers.map((p, i) => {
    const prev = prevPlayers?.[i];
    const shotTick = p[11];
    const firedAt = prev && shotTick > prev.shotTick ? now : prev?.firedAt || -9999;
    return {
      id: i,
      team: teamOfSlot(i),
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

// 助手默认从屏幕顶部中央展开。只在悬浮球挡住计时器时为它留位，收起后比分回到顶部。
function fitScoreboardBelowAssistant(stage, modal, signal) {
  const root = [...modal.children].find(child => child.shadowRoot)?.shadowRoot;
  if (!root || signal.aborted) return;
  function fit() {
    const anchor = root.querySelector('.game-assistant-anchor:not([hidden])');
    const rect = anchor?.getBoundingClientRect();
    const area = stage.getBoundingClientRect();
    let offset = 0;
    if (rect) {
      // getBoundingClientRect 返回旋转后的屏幕坐标，计分板的上边距沿舞台局部 Y 轴。
      const rotated = document.documentElement.dataset.forceLandscape === 'true';
      const left = rotated ? rect.top - area.top : rect.left - area.left;
      const top = rotated ? area.right - rect.right : rect.top - area.top;
      const width = rotated ? rect.height : rect.width;
      const center = stage.clientWidth / 2;
      if (top < 48 && left < center + 30 && left + width > center - 30) {
        offset = top + (rotated ? rect.width : rect.height) + 3;
      }
    }
    stage.style.setProperty('--launcher-bottom', `${offset}px`);
  }
  const observer = new MutationObserver(fit);
  observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'style', 'data-motion'] });
  root.addEventListener('animationend', fit, { signal });
  root.addEventListener('transitionend', fit, { signal });
  window.addEventListener('resize', fit, { signal });
  window.addEventListener('lakeorientationchange', fit, { signal });
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  fit();
}

export function start({ host, level, signal, finish }) {
  const modal = host.surface;
  const loading = modal.querySelector('p');

  const stage = document.createElement('section');
  stage.className = 'bs-stage';
  stage.innerHTML = `
    <canvas class="cf-view" tabindex="0" aria-label="练秋湖中央大桥攻守桥战场"></canvas>

    <section class="bs-lobby">
      <button type="button" class="bs-lobby-exit"><span aria-hidden="true">‹</span> 返回北桥头</button>

      <div class="bs-lobby-hero">
        <p class="bs-location">中央大桥 <span>/</span> 北桥头</p>
        <h2>攻守桥试炼</h2>
        <p class="bs-match-format"><b>5 攻 <i>/</i> 3 守</b><span>五局三胜</span></p>
        <details class="bs-intel-panel">
          <summary>战场情报</summary>
          <div class="bs-intel-rules">
            <p><b class="tag-atk">攻桥方</b> 从南桥头出发，占领北桥头或淘汰全部守军。</p>
            <p><b class="tag-def">守桥方</b> 守至倒计时结束，或淘汰全部进攻队员。</p>
            <p>进攻方${ARMOR_SPECS[1].shortLabel}，${ARMOR_SPECS[1].maxAc} 耐久、减伤 ${Math.round(ARMOR_SPECS[1].absorption * 100)}%。防守方${ARMOR_SPECS[0].shortLabel}，${ARMOR_SPECS[0].maxAc} 耐久、减伤 ${Math.round(ARMOR_SPECS[0].absorption * 100)}%。</p>
          </div>
        </details>
      </div>

      <aside class="bs-lobby-card" aria-label="出战配置">
        <div class="bs-card-header">
          <span class="bs-head-icon">${ICON_CROSSHAIR}</span>
          <span>出战配置</span>
        </div>

        <div class="bs-card-scroll">
          <div class="bs-loadout-view" data-lobby-view="loadout">
            <div class="bs-section-title">主武器</div>
            <div class="bs-weapon-grid" role="radiogroup" aria-label="选择出战枪械">
              ${BACKPACKS.map(({ primary, secondary }, i) => {
                const w = getWeapon(primary);
                const role = WEAPON_ROLES[w.code] || '主武器';
                const equipped = i === DEFAULT_BACKPACK;
                return `<button type="button" class="bs-weapon-card${equipped ? ' is-equipped' : ''}" data-lobby-backpack="${i}" role="radio" aria-checked="${equipped}">
                  <div class="bs-weapon-top">
                    <strong>${w.shortName}</strong>
                    <span class="bs-weapon-badge" aria-hidden="true">✓</span>
                  </div>
                  <div class="bs-weapon-art">${WEAPON_SVGS[w.code] || ''}</div>
                  <div class="bs-weapon-foot">
                    <small><span>${role} · </span>副 ${getWeapon(secondary).shortName}</small>
                  </div>
                </button>`;
              }).join('')}
            </div>

            <div class="bs-section-title">出战阵营</div>
            <div class="bs-team-picker" role="radiogroup" aria-label="选择出战阵营">
              <button type="button" class="bs-team-opt atk is-selected" data-solo-team="1" role="radio" aria-checked="true">
                <div class="bs-team-main">
                  <span class="bs-team-icon">${ICON_ATK}</span>
                  <div class="bs-team-info">
                    <strong>攻桥方</strong>
                    <small>${ATTACKER_MAX} 人 · ${ARMOR_SPECS[1].shortLabel}</small>
                  </div>
                </div>
              </button>
              <button type="button" class="bs-team-opt def" data-solo-team="0" role="radio" aria-checked="false">
                <div class="bs-team-main">
                  <span class="bs-team-icon">${ICON_DEF}</span>
                  <div class="bs-team-info">
                    <strong>守桥方</strong>
                    <small>${DEFENDER_MAX} 人 · ${ARMOR_SPECS[0].shortLabel}</small>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <section class="bs-online-menu" data-lobby-view="online" hidden aria-label="联机房间">
            <div class="bs-room-list-head">
              <span>当前攻守桥房间</span>
              <button type="button" class="bs-secondary bs-refresh-rooms">刷新列表</button>
            </div>
            <ul class="bs-room-list" aria-live="polite"></ul>
          </section>

          <div class="bs-room-panel" data-lobby-view="room" hidden>
            <p class="bs-room-code">房间号 <strong></strong></p>
            <div class="bs-room-roster">
              <div class="bs-roster-col def"><button type="button" data-team="0">防守方 0/${DEFENDER_MAX}</button><ul class="bs-list-def"></ul></div>
              <div class="bs-roster-col atk"><button type="button" data-team="1">进攻方 0/${ATTACKER_MAX}</button><ul class="bs-list-atk"></ul></div>
            </div>
            <div class="bs-room-actions">
              <label><input type="checkbox" class="bs-fill-bots" checked> AI 补齐空位</label>
            </div>
          </div>

        </div>
        <footer class="bs-lobby-footer">
          <p class="bs-status" role="status">正在载入中央大桥战场…</p>
          <div class="bs-modes">
            <button type="button" class="bs-btn-online" data-lobby-view="loadout" data-mode="online" disabled>${ICON_SQUAD}联机大厅</button>
            <button type="button" class="bs-btn-primary" data-lobby-view="loadout" data-mode="solo" disabled><span>开始游戏 <small>单人 AI</small></span><b aria-hidden="true">›</b></button>
            <button type="button" class="bs-secondary bs-lobby-back" hidden>返回出战准备</button>
            <button type="button" class="bs-btn-primary bs-create-room" data-lobby-view="online" hidden>创建房间</button>
            <button type="button" class="bs-btn-primary bs-btn-start" data-lobby-view="room" hidden disabled>开始对战</button>
          </div>
        </footer>
      </aside>
    </section>

    <div class="bs-hud" hidden>
      <div class="bs-blood-vignette" aria-hidden="true"></div>
      <div class="bs-muzzle-glow cf-muzzle-glow" aria-hidden="true"></div>
      <div class="bs-flash" aria-hidden="true"></div>

      <ul class="bs-squad" aria-label="队友生命">
        ${Array.from({ length: ATTACKER_MAX - 1 }, () => '<li hidden><b></b><span></span><i><em></em></i></li>').join('')}
      </ul>
      <div class="bs-radar" role="img" aria-label="北向桥区地图，显示队友、朝向和突破区">
        <canvas width="256" height="256"></canvas>
        <span class="north">N</span><span class="east">E</span><span class="south">S</span><span class="west">W</span>
      </div>

      <header class="bs-topbar">
        <div class="bs-topbar-main">
          <div class="bs-side def">
            <span>守桥方</span>
            <strong class="bs-def-score">0</strong>
          </div>
          <div class="bs-clock">
            <time class="bs-timer">02:00</time>
            <span class="bs-round-label">ROUND 1</span>
          </div>
          <div class="bs-side atk">
            <strong class="bs-atk-score">0</strong>
            <span>攻桥方</span>
          </div>
        </div>
        <div class="bs-pips-row">
          <div class="bs-pips bs-def-pips">${'<i></i>'.repeat(DEFENDER_MAX)}</div>
          <div class="bs-pips bs-atk-pips">${'<i></i>'.repeat(ATTACKER_MAX)}</div>
        </div>
        <div class="bs-breach-bar" hidden>
          <span class="bs-breach-label">北桥头突破进度</span>
          <div class="bs-breach-track"><div class="bs-breach-fill"></div></div>
        </div>
        <div class="bs-banner" hidden></div>
        <div class="bs-spec" hidden></div>
      </header>

      <div class="bs-killfeed" aria-live="polite"></div>

      <div class="bs-crosshair cf-crosshair" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></div>
      <div class="bs-hitmarker cf-hitmarker" hidden aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="bs-dmg-layer cf-dmg-layer" aria-hidden="true"></div>
      <div class="bs-kill-confirm" hidden aria-hidden="true"></div>
      <div class="bs-dmg-arc" hidden aria-hidden="true"></div>
      <div class="bs-scope cf-scope" hidden aria-hidden="true"></div>

      <div class="bs-kit">
        <div class="bs-prompt" hidden></div>
        <button type="button" class="bs-backpack-open" hidden>${WEAPON_SILHOUETTES.backpack}换背包</button>
        <div class="bs-equipment" role="group" aria-label="装备">
          ${['主武器', '副武器', '小刀', '投掷物'].map((name, slot) => `<button type="button" data-equip="${slot}" aria-label="${name}">
            <kbd>${slot + 1}</kbd><span class="bs-eq-icon"></span><span class="bs-eq-name"></span>
          </button>`).join('')}
        </div>
        <div class="bs-vitals">
          <div class="bs-vital-row"><span>HP</span><div class="bs-bar bs-hp-bar"><i></i></div><b class="bs-hp-val">100</b></div>
          <div class="bs-vital-row armor"><span class="bs-armor-badge">护甲</span><div class="bs-bar bs-ac-bar"><i></i></div><b class="bs-ac-val"></b></div>
        </div>
      </div>

      <div class="bs-help"></div>
      <div class="bs-tab-board" hidden></div>

      <div class="cf-stick" aria-label="移动摇杆"><i></i><span aria-hidden="true"></span></div>
      <div class="bs-touch-actions">
        ${touchButton('cf-btn-ads', '开镜', '<circle cx="16" cy="16" r="9"/><path d="M16 3v6m0 14v6M3 16h6m14 0h6"/><circle cx="16" cy="16" r="1" fill="currentColor"/>')}
        ${touchButton('cf-btn-reload', '换弹', '<path d="M5 14a11 11 0 0 1 18-7l3 3M26 4v6h-6M27 18a11 11 0 0 1-18 7l-3-3m0 6v-6h6"/>')}
        ${touchButton('cf-btn-jump', '跳跃', '<circle cx="20" cy="6" r="2.8" fill="currentColor" stroke="none"/><path d="m7 14 6-4 5 4 7-4m-8 3-4 6 6 3-3 6m-3-9-4 3-4-2" stroke-width="3.4"/>')}
        ${touchButton('cf-btn-crouch', '下蹲', '<circle cx="20" cy="8" r="2.8" fill="currentColor" stroke="none"/><path d="m15 12-5 7 8 2-5 5H7m8-14 4 4 6-1m-15 4-4 4" stroke-width="3.4"/>')}
        <div class="cf-fire">
          ${touchButton('bs-fire-main', '开火', FIRE_ICON)}
          ${touchButton('bs-fire-alt', '左侧开火', FIRE_ICON)}
        </div>
      </div>
    </div>

    <div class="bs-backpack-layer" hidden>
      <section class="bs-backpack-panel" role="dialog" aria-modal="true" aria-labelledby="bs-backpack-title">
        <h3 id="bs-backpack-title" style="margin:0">更换主武器背包</h3>
        <div class="bs-backpack-options">
          ${BACKPACKS.map(({ primary, secondary }, i) => `<button type="button" data-backpack="${i}">
            <strong>${i + 1} · ${getWeapon(primary).shortName}</strong>
            <div style="font-size:11px;opacity:.75">${getWeapon(secondary).name}</div>
          </button>`).join('')}
        </div>
        <button type="button" class="bs-secondary bs-backpack-close">返回对战</button>
      </section>
    </div>

    <section class="bs-result" hidden>
      <h2></h2>
      <p class="bs-result-score"></p>
      <p class="bs-result-stats"></p>
      <button type="button" class="bs-btn-primary">返回中央大桥北桥头</button>
    </section>
  `;

  const styleLink = document.createElement('link');
  styleLink.rel = 'stylesheet';
  styleLink.href = new URL('./style.css?v=bridge-hud-3', import.meta.url).href;
  stage.prepend(styleLink);

  const $ = s => stage.querySelector(s);
  const canvas = $('.cf-view');
  const lobbyEl = $('.bs-lobby');
  const lobbyViews = [...stage.querySelectorAll('[data-lobby-view]')];
  const roomListEl = $('.bs-room-list');
  const lobbyBackBtn = $('.bs-lobby-back');
  const statusEl = $('.bs-status');
  const hudEl = $('.bs-hud');
  const resultEl = $('.bs-result');
  const backpackLayer = $('.bs-backpack-layer');

  const touchPointer = matchMedia('(pointer:coarse)');

  const audio = createCfAudio(host.sound);
  const layout = createBridgeLayout(level, host.terrain);
  const hud = createBridgeHud(stage, layout, level);

  const aim = { yaw: Math.atan2(layout.axis[0], -layout.axis[1]), pitch: 0 };
  let scene = null;
  let campusView = null;
  let mode = 'lobby'; // lobby | solo | online
  let soloWorld = null;
  let soloBots = null;
  let soloAccum = 0;
  let onlineLobby = null;
  let onlineRoom = null;
  let rafId = 0;
  let lastFrameNow = performance.now();
  let tabOpen = false;
  let backpackOpen = false;
  let assistantOpen = false;
  let selectedBackpack = DEFAULT_BACKPACK;
  let selectedSoloTeam = 1; // 默认进攻方
  let mySlot = DEFENDER_MAX;
  let viewIndex = DEFENDER_MAX;
  let names = Array(MAX_PLAYERS).fill('');
  let lastSnap = null;
  let prevDecoded = null;
  let currDecoded = null;
  let snapArrivedAt = 0;
  let lastRoundSeen = 0;
  let finished = false;
  let closePromise = null;
  const interpPool = Array.from({ length: MAX_PLAYERS }, (_, i) => ({
    id: i, team: teamOfSlot(i), x: 0, y: 0, z: 0, yaw: 0, pitch: 0,
    hp: 100, ac: 0, weapon: 0, ammo: 0, reserve: 0, flags: 0,
    shotTick: -100, kills: 0, deaths: 0, dmgYaw: 99, hitFeedback: 0,
    backpack: 0, throwableMask: 0, flashTicks: 0, utilityTick: -100,
    canChangeBackpack: false, firedAt: -9999,
  }));

  let input;
  const battleControls = new AbortController();
  function enterBattle() {
    lobbyEl.hidden = true;
    hudEl.hidden = false;
    resultEl.hidden = true;
    input = bindInput(stage, aim, {
      onScoreboard: open => { tabOpen = open; },
      onBackpack: () => {
        if (backpackOpen || currDecoded?.[mySlot]?.canChangeBackpack) setBackpackOpen(!backpackOpen);
      },
      onUnlockAudio: () => audio.unlock(),
      signal: battleControls.signal,
    });
    input.setMenu(assistantOpen);
    if (!assistantOpen) canvas.focus({ preventScroll: true });
  }

  function showLobbyView(view) {
    for (const el of lobbyViews) el.hidden = el.dataset.lobbyView !== view;
    lobbyBackBtn.hidden = view === 'loadout';
    $('.bs-card-scroll').scrollTop = 0;
  }

  function setBackpackOpen(open) {
    backpackOpen = open;
    backpackLayer.hidden = !open;
    input.setMenu(open || assistantOpen);
    if (open && document.pointerLockElement === canvas) {
      try { document.exitPointerLock(); } catch {}
    }
  }

  function closeAll() {
    if (closePromise) return closePromise;
    battleControls.abort();
    cancelAnimationFrame(rafId);
    rafId = 0;
    if (document.pointerLockElement === canvas) {
      try { document.exitPointerLock(); } catch {}
    }
    audio.dispose?.();
    const tasks = [];
    if (onlineRoom) tasks.push(onlineRoom.close().catch(() => {}));
    if (onlineLobby) tasks.push(onlineLobby.close().catch(() => {}));
    onlineRoom = null;
    onlineLobby = null;
    closePromise = Promise.all(tasks).then(() => {});
    return closePromise;
  }

  function exitTrial(result) {
    if (finished) return;
    finished = true;
    closeAll();
    stage.remove();
    finish(result);
  }

  signal.addEventListener('abort', () => {
    closeAll();
    stage.remove();
  }, { once: true });

  // 先将舞台挂载到弹窗容器，确保游戏助手能定位到 parentElement
  modal.append(stage);
  if (loading) loading.hidden = true;

  // 挂载游戏助手
  mountGameAssistant({
    playArea: stage,
    backButton: modal.querySelector('.landmark-back'),
    game: landmarkGuide(
      'bridge-siege',
      '中央大桥攻守桥试炼',
      '返回北桥头',
      `和平精英经典攻守桥玩法：进攻方最多 ${ATTACKER_MAX} 人（二级防弹衣，${Math.round(ARMOR_SPECS[1].absorption * 100)}% 减伤）从南桥头突击过桥，全歼守军或占领北桥头突破区获胜；防守方最多 ${DEFENDER_MAX} 人（一级防弹衣，${Math.round(ARMOR_SPECS[0].absorption * 100)}% 减伤）依托桥面路障堵桥死守。复用 CF 武器库，WASD 移动，左键开火，右键开镜，1~4 切枪，B 键换背包。`,
    ),
    sound: host.sound,
    signal,
    onExit: () => exitTrial({ status: 'exited' }),
    onOpenChange: open => {
      assistantOpen = open;
      input?.setMenu(open || backpackOpen || mode === 'ended');
      if (open && document.pointerLockElement === canvas) {
        try { document.exitPointerLock(); } catch {}
      }
    },
  }).then(() => fitScoreboardBelowAssistant(stage, modal, signal)).catch(error => console.warn(error));

  try {
    campusView = host.mountCampusView(stage, cropDistrict, signal);
    scene = createBridgeScene(canvas, campusView, signal, { terrain: host.terrain });
    scene.setLayout(layout);
    statusEl.textContent = '';
    for (const btn of stage.querySelectorAll('[data-mode]')) btn.disabled = false;
  } catch (err) {
    statusEl.textContent = '战场画面初始化失败，请返回重试。';
    exitTrial({ status: 'error', reason: err?.message || '攻守桥试炼载入失败。' });
    return { closed: closeAll() };
  }

  // 大厅交互绑定
  $('.bs-lobby-exit').addEventListener('click', () => exitTrial({ status: 'exited' }), { signal });
  $('.bs-backpack-close').addEventListener('click', () => setBackpackOpen(false), { signal });
  $('.bs-backpack-open').addEventListener('click', () => setBackpackOpen(true), { signal });

  stage.querySelectorAll('[data-lobby-backpack]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedBackpack = Number(btn.dataset.lobbyBackpack);
      stage.querySelectorAll('[data-lobby-backpack]').forEach(b => {
        const eq = Number(b.dataset.lobbyBackpack) === selectedBackpack;
        b.classList.toggle('is-equipped', eq);
        b.setAttribute('aria-checked', String(eq));
      });
      onlineRoom?.setBackpack(selectedBackpack);
    }, { signal });
  });

  stage.querySelectorAll('[data-solo-team]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedSoloTeam = Number(btn.dataset.soloTeam);
      stage.querySelectorAll('[data-solo-team]').forEach(b => {
        const sel = Number(b.dataset.soloTeam) === selectedSoloTeam;
        b.classList.toggle('is-selected', sel);
        b.setAttribute('aria-checked', String(sel));
      });
    }, { signal });
  });

  stage.querySelectorAll('[data-backpack]').forEach(btn => {
    btn.addEventListener('click', () => {
      const bp = Number(btn.dataset.backpack);
      selectedBackpack = bp;
      if (mode === 'solo' && soloWorld) {
        setPlayerBackpack(soloWorld, mySlot, bp);
      } else if (mode === 'online' && onlineRoom) {
        onlineRoom.setBackpack(bp);
      }
      input.requestBackpack(bp);
      setBackpackOpen(false);
    }, { signal });
  });

  $('[data-mode="solo"]').addEventListener('click', () => startSolo(), { signal });
  $('[data-mode="online"]').addEventListener('click', () => openOnlineMenu(), { signal });
  $('.bs-refresh-rooms').addEventListener('click', () => refreshRoomList(), { signal });
  $('.bs-create-room').addEventListener('click', () => joinOrCreateRoom('create'), { signal });
  lobbyBackBtn.addEventListener('click', async () => {
    if (onlineRoom) {
      await onlineRoom.close().catch(() => {});
      onlineRoom = null;
    }
    showLobbyView('loadout');
    statusEl.textContent = '';
  }, { signal });

  stage.querySelectorAll('.bs-roster-col [data-team]').forEach(btn => {
    btn.addEventListener('click', () => {
      onlineRoom?.setTeam(Number(btn.dataset.team));
    }, { signal });
  });

  $('.bs-fill-bots').addEventListener('change', e => {
    onlineRoom?.setFillBots(e.target.checked);
  }, { signal });

  $('.bs-btn-start').addEventListener('click', () => {
    onlineRoom?.startMatch();
  }, { signal });

  resultEl.querySelector('button').addEventListener('click', () => {
    const score = currDecoded?.[mySlot]?.kills ?? 0;
    exitTrial({ status: 'completed', score });
  }, { signal });

  function applySnapshot(snap) {
    const now = performance.now();
    const round = snap[3];
    const newRound = round !== lastRoundSeen;
    lastSnap = snap;
    prevDecoded = newRound ? null : currDecoded;
    currDecoded = decodePlayers(snap[11], prevDecoded, now);
    snapArrivedAt = now;
    const phase = snap[2];
    const me = currDecoded[mySlot];
    if (backpackOpen && !me?.canChangeBackpack) setBackpackOpen(false);
    const canThrow = phase === PHASE_LIVE && Boolean(me && (me.flags & 1));
    if (newRound && me) {
      lastRoundSeen = round;
      aim.yaw = me.yaw;
      aim.pitch = me.pitch;
      input.syncEquipment(me, round, canThrow, false);
    } else if (me) {
      input.syncEquipment(me, round, canThrow, false);
    }

    // 存活时看自己，阵亡后自动观战同队存活队友
    if (me && (me.flags & 1)) {
      viewIndex = mySlot;
    } else {
      const myTeam = teamOfSlot(mySlot);
      const mate = currDecoded.find(p => p.team === myTeam && (p.flags & 1));
      viewIndex = mate ? mate.id : mySlot;
    }
  }

  function handleWorldEvents(events) {
    scene?.handleEvents(events, viewIndex);
    const viewer = currDecoded?.[viewIndex];
    for (const ev of events || []) {
      if (ev.type === 'shot') {
        const isLocal = ev.actorId === viewIndex;
        const dist = isLocal || !viewer ? 0 : Math.hypot(ev.ox - viewer.x, ev.oz - viewer.z);
        audio.playShot(ev.weaponId, dist);
      } else if (ev.type === 'reload' && ev.actorId === viewIndex) {
        const reloadSec = (getWeapon(ev.weaponId).reloadTicks * STEP_MS) / 1000;
        audio.playReload(reloadSec);
      } else if (ev.type === 'throw' && ev.actorId === viewIndex) {
        audio.playThrow?.();
      } else if (ev.type === 'hit') {
        if (ev.attackerId === viewIndex) {
          const hitCode = ev.hitCode ?? (ev.head ? 2 : 1);
          scene?.triggerHitPunch(hitCode);
          audio.playHit(hitCode);
        } else if (ev.victimId === viewIndex) {
          scene?.triggerDamageFlinch();
        }
      } else if (ev.type === 'utility' && ev.weaponId === GRENADE) {
        const dist = viewer ? Math.hypot((ev.x ?? 0) - viewer.x, (ev.z ?? 0) - viewer.z) : 0;
        audio.playDetonation?.(dist);
      }
    }
  }

  function showMatchResult(winnerTeam, defScore, atkScore, stats) {
    mode = 'ended';
    hudEl.hidden = true;
    backpackLayer.hidden = true;
    backpackOpen = false;
    battleControls.abort();
    if (document.pointerLockElement === canvas) {
      try { document.exitPointerLock(); } catch {}
    }
    const myTeam = teamOfSlot(mySlot);
    const won = winnerTeam === myTeam;
    resultEl.querySelector('h2').textContent = won
      ? (myTeam === 0 ? '守桥胜利！稳固防线' : '攻桥胜利！突破北桥头')
      : (myTeam === 0 ? '防线失守 · 攻桥方获胜' : '攻桥受挫 · 守桥方获胜');
    $('.bs-result-score').textContent = `守桥方 ${defScore} : ${atkScore} 攻桥方`;
    const [k, d] = stats?.[mySlot] || [currDecoded?.[mySlot]?.kills ?? 0, currDecoded?.[mySlot]?.deaths ?? 0];
    $('.bs-result-stats').textContent = `个人战绩：${k} 击杀 / ${d} 死亡`;
    resultEl.hidden = false;
  }

  function startSolo() {
    audio.unlock();
    mode = 'solo';
    mySlot = selectedSoloTeam === 0 ? 0 : DEFENDER_MAX;
    viewIndex = mySlot;
    const isBotMask = Array(MAX_PLAYERS).fill(true);
    isBotMask[mySlot] = false;
    const playerNames = Array(MAX_PLAYERS).fill(null);
    playerNames[mySlot] = host.playerName || '战士';
    const weapons = Array.from({ length: MAX_PLAYERS }, (_, i) => (i === mySlot ? selectedBackpack : i % BACKPACKS.length));

    soloWorld = createMatch({
      names: playerNames,
      isBotMask,
      weapons,
      seed: Date.now() >>> 0,
      winRounds: level.winRounds ?? 3,
      terrain: host.terrain,
      course: level,
      boundary: level.boundary,
    });
    names = soloWorld.players.map(p => p.name);
    soloBots = new BridgeBotDirector();
    enterBattle();
    input.requestBackpack(selectedBackpack);

    soloAccum = 0;
    lastFrameNow = performance.now();
    applySnapshot(snapshotMatch(soloWorld, 1));
  }

  function stepSoloTick() {
    if (signal.aborted || mode !== 'solo' || !soloWorld) return;
    const inputs = Array(MAX_PLAYERS);
    for (let i = 0; i < MAX_PLAYERS; i++) {
      inputs[i] = i === mySlot ? input.sample(STEP_MS / 1000) : soloBots.computeInput(soloWorld, i);
    }
    const events = stepMatch(soloWorld, inputs, scene.raycastTerrain);
    applySnapshot(snapshotMatch(soloWorld, 1));
    if (events.length) handleWorldEvents(events);
    if (soloWorld.phase === PHASE_MATCH_END) {
      showMatchResult(
        soloWorld.matchWinner,
        soloWorld.defScore,
        soloWorld.atkScore,
        soloWorld.players.map(p => [p.kills, p.deaths]),
      );
    }
  }

  async function openOnlineMenu() {
    audio.unlock();
    showLobbyView('online');
    statusEl.textContent = '正在连接联机大厅…';
    try {
      await host.enterDuelRoom?.();
      const { BridgeSiegeLobby } = await import('./room.js');
      if (signal.aborted) return;
      onlineLobby ??= new BridgeSiegeLobby({
        name: host.playerName || '战士',
        onError: msg => { statusEl.textContent = msg; },
      });
      await refreshRoomList();
    } catch (err) {
      statusEl.textContent = err?.message || '连接联机服务失败，可改用单人 AI 开战。';
    }
  }

  async function refreshRoomList() {
    if (!onlineLobby) return;
    statusEl.textContent = '正在刷新攻守桥房间…';
    try {
      const rooms = await onlineLobby.listRooms();
      if (signal.aborted) return;
      if (!rooms.length) {
        roomListEl.innerHTML = '<li class="bs-room-item"><span>暂无公开房间，点击下方创建</span></li>';
      } else {
        roomListEl.innerHTML = rooms.map(r => `<li class="bs-room-item">
          <span><strong>${escapeText(r.roomName)}</strong> · ${r.playerCount}/${r.maxPlayers}人${r.fillBots ? ' · AI补位' : ''}</span>
          <button type="button" class="bs-secondary" data-join="${escapeText(r.roomCode)}" ${r.isFull ? 'disabled' : ''}>${r.isFull ? '已满' : '加入'}</button>
        </li>`).join('');
        roomListEl.querySelectorAll('[data-join]').forEach(btn => {
          btn.addEventListener('click', () => joinOrCreateRoom('join', btn.dataset.join), { signal });
        });
      }
      statusEl.textContent = `找到 ${rooms.length} 个攻守桥房间`;
    } catch (err) {
      statusEl.textContent = err?.message || '刷新房间失败';
    }
  }

  async function joinOrCreateRoom(action, roomCode = '') {
    statusEl.textContent = action === 'create' ? '正在创建房间…' : '正在加入房间…';
    try {
      const { BridgeSiegeRoom } = await import('./room.js');
      if (signal.aborted) return;
      const session = await onlineLobby?.takeSession();
      if (signal.aborted) {
        await session?.disconnect();
        return;
      }
      onlineRoom = new BridgeSiegeRoom({
        name: host.playerName || '战士',
        backpack: selectedBackpack,
        winRounds: level.winRounds ?? 3,
        terrain: host.terrain,
        course: level,
        boundary: level.boundary,
        onLobby: state => {
          if ($('.bs-room-panel').hidden) showLobbyView('room');
          $('.bs-room-code strong').textContent = state.roomCode;
          const defCount = state.slots.slice(0, DEFENDER_MAX).filter(Boolean).length;
          const atkCount = state.slots.slice(DEFENDER_MAX).filter(Boolean).length;
          const defBtn = $('.bs-roster-col.def button');
          const atkBtn = $('.bs-roster-col.atk button');
          defBtn.textContent = `防守方（一级甲） ${defCount}/${DEFENDER_MAX}`;
          atkBtn.textContent = `进攻方（二级甲） ${atkCount}/${ATTACKER_MAX}`;
          defBtn.disabled = state.teamPending || state.myTeam === 0 || defCount >= DEFENDER_MAX;
          atkBtn.disabled = state.teamPending || state.myTeam === 1 || atkCount >= ATTACKER_MAX;

          const renderList = (start, count) => Array.from({ length: count }, (_, idx) => {
            const id = state.slots[start + idx];
            const label = id ? escapeText(state.names[start + idx] || '战士') : (state.fillBots ? 'AI 补位' : '空位');
            return `<li>${label}</li>`;
          }).join('');
          $('.bs-list-def').innerHTML = renderList(0, DEFENDER_MAX);
          $('.bs-list-atk').innerHTML = renderList(DEFENDER_MAX, ATTACKER_MAX);

          const fillBox = $('.bs-fill-bots');
          fillBox.checked = state.fillBots;
          fillBox.disabled = !state.isHost;
          $('.bs-btn-start').disabled = !state.canStart;
          names = state.names.map((n, i) => n || (i < DEFENDER_MAX ? `守桥AI-${i + 1}` : `攻桥AI-${i - DEFENDER_MAX + 1}`));
          mySlot = Math.max(0, state.mySlot);
          statusEl.textContent = `${state.membersCount}/${MAX_PLAYERS} 名玩家 · ${state.isHost ? '你是房主' : '等待房主开战'}`;
        },
        onSnapshot: snap => {
          if (mode === 'lobby') {
            mode = 'online';
            enterBattle();
          }
          applySnapshot(snap);
        },
        onEvents: events => handleWorldEvents(events),
        onFinal: summary => showMatchResult(summary[1], summary[2], summary[3], summary[4]),
        onError: msg => { statusEl.textContent = msg; },
        onClosed: reason => {
          if (!finished) exitTrial({ status: 'exited', reason });
        },
      });
      onlineRoom.setTerrainRaycast(scene.raycastTerrain);
      await onlineRoom.open(action, roomCode, session);
    } catch (err) {
      statusEl.textContent = err?.message || '进入房间失败';
    }
  }

  // 主渲染循环
  function frame(now) {
    if (signal.aborted) return;
    rafId = requestAnimationFrame(frame);
    const frameDtMs = Math.min(100, Math.max(0, now - lastFrameNow));
    lastFrameNow = now;

    if (mode === 'lobby') {
      // 大厅背景实时渲染中央大桥实景
      const p = layout.spawns[1][2];
      const yaw = Math.atan2(layout.axis[0], -layout.axis[1]) + Math.sin(now * 0.00025) * 0.12;
      campusView.draw({ eye: [p.x, p.y + 3.2, p.z], yaw, pitch: -0.06, fov: 62, width: canvas.clientWidth || 1280, height: canvas.clientHeight || 720 }, now);
      return;
    }

    if (!lastSnap || !currDecoded) return;

    // 单人模式使用与渲染帧同步的固定步长累加器，消除 setInterval 抖动
    if (mode === 'solo' && soloWorld && !document.hidden) {
      soloAccum += frameDtMs;
      if (input.hasPendingTap() && soloAccum >= STEP_MS * 0.35) {
        soloAccum = Math.max(soloAccum, STEP_MS);
      }
      let stepped = 0;
      while (soloAccum >= STEP_MS && stepped < 4 && mode === 'solo') {
        soloAccum -= STEP_MS;
        stepSoloTick();
        stepped++;
      }
      if (soloAccum > STEP_MS * 4) soloAccum = 0;
    }

    if (mode === 'online' && onlineRoom && currDecoded[mySlot]) {
      onlineRoom.setLocalInput(input.sample(STEP_MS / 1000));
    }

    const alpha = mode === 'solo'
      ? Math.min(1, Math.max(0, soloAccum / STEP_MS))
      : Math.min(1, Math.max(0, (now - snapArrivedAt) / STEP_MS));
    for (let i = 0; i < MAX_PLAYERS; i++) {
      const cur = currDecoded[i];
      const prev = prevDecoded?.[i] || cur;
      const dst = interpPool[i];
      const teleported = Math.hypot(cur.x - prev.x, cur.z - prev.z) > 6;
      const t = teleported ? 1 : alpha;
      const dyaw = Math.atan2(Math.sin(cur.yaw - prev.yaw), Math.cos(cur.yaw - prev.yaw));
      dst.x = prev.x + (cur.x - prev.x) * t;
      dst.y = prev.y + (cur.y - prev.y) * t;
      dst.z = prev.z + (cur.z - prev.z) * t;
      dst.yaw = prev.yaw + dyaw * t;
      dst.pitch = prev.pitch + (cur.pitch - prev.pitch) * t;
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
      dst.canChangeBackpack = cur.canChangeBackpack;
      dst.firedAt = cur.firedAt;
    }

    const me = interpPool[mySlot];
    const viewingSelf = viewIndex === mySlot;
    const breachArr = lastSnap[10];
    scene.render({
      players: interpPool,
      viewIndex,
      aimOverride: viewingSelf ? aim : null,
      now,
      currentTick: lastSnap[1],
      effects: lastSnap[14],
      breach: { progress: breachArr[0], contested: Boolean(breachArr[1]) },
      onSwap: () => audio.playSwap?.(),
      throwAiming: viewingSelf && me && isThrowable(me.weapon) && input.throwAiming,
    });

    hud.update({
      snap: lastSnap,
      players: interpPool,
      names,
      mySlot,
      viewIndex,
      isTouch: touchPointer.matches,
      viewYaw: viewingSelf ? aim.yaw : undefined,
      tabOpen,
      pointerLocked: document.pointerLockElement === canvas,
      now,
    });
  }
  rafId = requestAnimationFrame(frame);

  return {
    leave: () => exitTrial({ status: 'exited' }),
    get closed() {
      return closePromise;
    },
  };
}
