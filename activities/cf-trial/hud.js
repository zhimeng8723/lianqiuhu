import { createShotHud } from './shot-hud.js';
// G 区 5V5 爆破战 HUD。

import { nearObjective, siteAt } from './map.js';
import {
  BOMB_CARRIED,
  BOMB_DEFUSE_RADIUS,
  BOMB_DROPPED,
  BOMB_PLANTED,
  FLAG_VACANT,
  PHASE_FREEZE,
  PHASE_LIVE,
  PHASE_ROUND_END,
  REASON_DEFUSED,
  REASON_DETONATED,
  REASON_CT_ELIM,
  REASON_TIME_UP,
  REASON_T_ELIM,
  STEP_MS,
  WIN_ROUNDS,
} from './rules.js';
import { FLASH_TICKS } from './throwables.js';
import { BACKPACKS, C4, KNIFE, THROWABLES, getWeapon, isFirearm, isThrowable } from './weapons.js';

export const WEAPON_SILHOUETTES = {
  'dual-smg': `<svg viewBox="0 0 120 44" aria-hidden="true"><path d="M18 16h44l5-4h16v6h15v4H83v5H71l-3 10h-9l2-10H52l-3 12h-8l2-12H29l-5 8h-8l4-10H12v-5h6z" fill="currentColor"/><rect x="44" y="25" width="7" height="14" rx="1.5" transform="rotate(8 44 25)" fill="currentColor" opacity=".88"/></svg>`,
  ak47: `<svg viewBox="0 0 120 44" aria-hidden="true"><path d="M8 21l18-3h20l4-4h20l3 3h33v3H76v3h-9l-3 6h-7l1-6H48l-3 11h-8l2-11H24l-14 6-2-6z" fill="currentColor"/><path d="M55 24c2 7 5 13 10 16l6-3c-4-3-6-8-7-13z" fill="currentColor" opacity=".9"/></svg>`,
  m4a1: `<svg viewBox="0 0 120 44" aria-hidden="true"><path d="M10 17h18l3 2h14v-5h22v5h39v3H74v3H62l-2 10h-8l2-10H42l-2 11h-7l1-11H22l-10 4-2-4V17z" fill="currentColor"/><rect x="47" y="10" width="16" height="4" rx="1" fill="currentColor" opacity=".85"/><rect x="52" y="24" width="8" height="14" rx="1" transform="rotate(6 52 24)" fill="currentColor" opacity=".9"/></svg>`,
  awm: `<svg viewBox="0 0 120 44" aria-hidden="true"><path d="M6 21l20-3h18l4-3h26l2 2h40v3H78v3H63l-3 6h-9l2-6H36l-4 7H14l-8 3V21z" fill="currentColor"/><rect x="44" y="9" width="28" height="5" rx="2" fill="currentColor" opacity=".92"/><rect x="52" y="14" width="3" height="3" fill="currentColor"/><rect x="63" y="14" width="3" height="3" fill="currentColor"/></svg>`,
  pistol: `<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M10 11h38v7H28l-2 4h-4l-4 12H9l4-13H8z" fill="currentColor"/><rect x="16" y="18" width="6" height="3" rx="1" fill="currentColor" opacity=".75"/></svg>`,
  knife: `<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M8 28l11-7 25-13c5-2 9-2 11 0-4 6-11 11-22 15l-9 3-4 4-6-2-6 4z" fill="currentColor"/></svg>`,
  grenade: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M16 5h8v4h3v3h-2c3 2 5 6 5 11 0 6-4 11-10 11s-10-5-10-11c0-5 2-9 5-11h-2V9h3V5zm10 2c2 0 4 2 4 4s-2 4-4 4" fill="currentColor"/></svg>`,
  smoke: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M16 4h8v4h3v3h-1v23a2 2 0 0 1-2 2H16a2 2 0 0 1-2-2V11h-1V8h3V4zm-2 12h12v4H14v-4zm14-9a3 3 0 0 1 0 6" fill="currentColor"/></svg>`,
  flash: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M16 5h8v3h3v3H13V8h3V5zm-4 7h16v4H12v-4zm2 5h12v10H14V17zm-2 11h16v5a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2v-5zm16-20a3 3 0 0 1 0 6" fill="currentColor"/></svg>`,
  backpack: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 8a5 5 0 0 1 10 0v2h3a4 4 0 0 1 4 4v17a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3V14a4 4 0 0 1 4-4h3V8zm2 2h6V8a3 3 0 0 0-6 0v2zm-4 9v8h14v-8H13z" fill="currentColor"/></svg>`,
  c4: `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="10" width="26" height="20" rx="3" fill="currentColor" opacity=".92"/><rect x="11" y="10" width="3" height="20" fill="#161d26"/><rect x="26" y="10" width="3" height="20" fill="#161d26"/><rect x="15" y="13" width="10" height="7" rx="1" fill="#161d26"/><rect x="16" y="22" width="8" height="5" rx="1" fill="#161d26"/><circle cx="28" cy="14" r="2.2" fill="#ff4733"/></svg>`,
};

function getWeaponSilhouette(code) {
  if (WEAPON_SILHOUETTES[code]) return WEAPON_SILHOUETTES[code];
  if (code === 'spark' || code === 'echo') return WEAPON_SILHOUETTES.pistol;
  return WEAPON_SILHOUETTES.m4a1;
}

const STREAK_LABELS = [
  { cn: '击杀', en: 'KILL', tone: 'kill' },
  { cn: '双杀', en: 'DOUBLE KILL', tone: 'multi' },
  { cn: '三杀', en: 'TRIPLE KILL', tone: 'multi' },
  { cn: '四杀', en: 'QUADRA KILL', tone: 'ace' },
  { cn: '五杀灭队', en: 'ACE · UNSTOPPABLE', tone: 'ace' },
];

const REASON_TEXT = {
  [REASON_CT_ELIM]: '潜伏者已全灭',
  [REASON_T_ELIM]: '保卫者已全灭',
  [REASON_DETONATED]: '炸弹已引爆',
  [REASON_DEFUSED]: '炸弹已拆除',
  [REASON_TIME_UP]: '回合时间耗尽，防守成功',
};
const RADAR_RANGE_M = 42;

function fmtTime(ticks) {
  const sec = Math.max(0, Math.ceil((ticks * STEP_MS) / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function escapeText(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function createHud(stage, boundary) {
  const $ = sel => stage.querySelector(sel);
  const radarCanvas = $('.cf-radar canvas');
  const radarCtx = radarCanvas.getContext('2d');
  const modeMissionEl = $('.cf-mode-mission');
  const roundLabelEl = $('.cf-round-label');
  const ctScoreEl = $('.cf-ct-score');
  const tScoreEl = $('.cf-t-score');
  const timerEl = $('.cf-timer');
  const ctPips = [...stage.querySelectorAll('.cf-ct-pips i')];
  const tPips = [...stage.querySelectorAll('.cf-t-pips i')];
  const killFeedEl = $('.cf-killfeed');
  const acValEl = $('.cf-ac-val');
  const acBarEl = $('.cf-ac-bar i');
  const hpValEl = $('.cf-hp-val');
  const hpBarEl = $('.cf-hp-bar i');
  const wepNameEl = $('.cf-wep-name');
  const ammoIconEl = $('.cf-ammo-icon');
  const ammoLineEl = $('.cf-ammo-line');
  const ammoCurEl = $('.cf-ammo-cur');
  const ammoResEl = $('.cf-ammo-res');
  const ammoPipsEl = $('.cf-ammo-pips');
  const killBadgeEl = $('.cf-kill-confirm');
  const dmgArcEl = $('.cf-dmg-arc');
  const bloodVigEl = $('.cf-blood-vignette');
  const promptEl = $('.cf-prompt');
  const progressWrapEl = $('.cf-c4-progress');
  const progressBarEl = $('.cf-c4-progress i');
  const progressTxtEl = $('.cf-c4-progress span');
  const bannerEl = $('.cf-banner');
  const specEl = $('.cf-spec');
  const tabBoardEl = $('.cf-tab-board');
  const equipmentButtons = [...stage.querySelectorAll('[data-equip]')];
  const primarySlotIcon = equipmentButtons[0].querySelector('.cf-eq-icon');
  const throwableLabel = equipmentButtons[3].querySelector('.cf-eq-name');
  const c4SlotBtn = $('.cf-eq-c4');
  const c4SlotTag = c4SlotBtn?.querySelector('.cf-eq-tag');
  const c4CarrierTagEl = $('.cf-c4-carrier-tag');
  const fireBtn = $('.cf-fire');
  const flashEl = $('.cf-flash');
  const touchAdsBtn = $('.cf-btn-ads');
  const touchCrouchBtn = $('.cf-btn-crouch');

  const feedItems = [];
  let feedDirty = false;
  let lastRadarAt = 0;
  let lastBoardAt = 0;
  let killBadgeUntil = 0;
  let dmgUntil = 0;
  let dmgAngleRad = 0;
  let bloodPulse = 0;
  let bannerUntil = 0;
  let lastBannerKey = '';
  let lastHudNow = performance.now();
  let lastRoundNum = 0;
  let roundKillStreak = 0;
  let lastPrimaryCode = '';
  let lastAmmoCode = '';
  let lastMissionText = '';

  function pushBanner(title, sub = '', tone = 'neutral', durationMs = 2600) {
    bannerEl.innerHTML = `<strong>${escapeText(title)}</strong>${sub ? `<span>${escapeText(sub)}</span>` : ''}`;
    bannerEl.dataset.tone = tone;
    bannerEl.hidden = false;
    bannerUntil = performance.now() + durationMs;
  }

  const shotHud = createShotHud(stage);
  const { onShot, onHit } = shotHud;

  // 事件驱动：CF 经典居中击杀/强命中/连杀勋章（双杀/三杀/四杀/五杀灭队）
  function onKill(strongHit) {
    const now = performance.now();
    roundKillStreak = Math.min(5, roundKillStreak + 1);
    const meta = STREAK_LABELS[roundKillStreak - 1] || STREAK_LABELS[0];
    killBadgeUntil = now + 1500;
    killBadgeEl.innerHTML = `
      <span class="cf-kb-icon" aria-hidden="true">${strongHit ? '⌖' : '★'}</span>
      <div class="cf-kb-text">
        <strong>${strongHit ? '护盾命中 · ' + meta.cn : meta.cn}</strong>
        <small>${strongHit ? 'SHIELD HIT · ' : ''}${meta.en} +${strongHit ? 200 : 150}</small>
      </div>
    `;
    killBadgeEl.hidden = false;
    killBadgeEl.className = 'cf-kill-confirm';
    void killBadgeEl.offsetWidth;
    killBadgeEl.className = `cf-kill-confirm pop ${meta.tone}${strongHit ? ' head' : ''}`;
    return roundKillStreak;
  }

  // 事件驱动：己方中弹触发红色血幕闪击与受击方向弧
  function onDamaged(attackerYaw, selfYaw) {
    const now = performance.now();
    dmgUntil = now + 560;
    dmgAngleRad = attackerYaw - selfYaw;
    bloodPulse = 1;
  }

  function addKillFeed(killerName, killerTeam, victimName, victimTeam, weaponId, strongHit, isMeKiller, isMeVictim) {
    feedItems.push({
      killerName: isMeKiller ? '你' : killerName,
      killerTeam,
      victimName: isMeVictim ? '你' : victimName,
      victimTeam,
      weapon: getWeapon(weaponId).shortName,
      strongHit,
      isMe: isMeKiller || isMeVictim,
      until: performance.now() + 6500,
    });
    if (feedItems.length > 5) feedItems.shift();
    feedDirty = true;
    renderFeed(performance.now());
  }

  function renderFeed(now = performance.now()) {
    let changed = feedDirty;
    while (feedItems.length && feedItems[0].until < now) {
      feedItems.shift();
      changed = true;
    }
    if (!changed) return;
    feedDirty = false;
    killFeedEl.innerHTML = feedItems
      .map(
        it => `<div class="cf-kf-row${it.isMe ? ' mine' : ''}">
          <span class="t${it.killerTeam}">${escapeText(it.killerName)}</span>
          <em class="kf-wep">${it.weapon}${it.strongHit ? ' ⌖' : ''}</em>
          <span class="t${it.victimTeam}">${escapeText(it.victimName)}</span>
        </div>`,
      )
      .join('');
  }

  // Cache the existing campus footprints in world space, then move the radar under the player.
  let footprints = new Path2D();
  let coverPath = new Path2D();
  function setFootprints(outlines) {
    footprints = new Path2D();
    for (const outline of outlines) {
      outline.forEach(([x, z], i) => i === 0 ? footprints.moveTo(x, z) : footprints.lineTo(x, z));
      footprints.closePath();
    }
  }

  function setCover(cover) {
    coverPath = new Path2D();
    for (const { min, max } of cover) coverPath.rect(min[0], min[2], max[0] - min[0], max[2] - min[2]);
  }

  function drawRadar(players, viewIdx, bomb, now, markers) {
    const w = radarCanvas.width;
    const h = radarCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = w / 2 - 4;
    const vp = players[viewIdx];
    const scale = r / RADAR_RANGE_M;

    radarCtx.clearRect(0, 0, w, h);
    radarCtx.save();
    radarCtx.beginPath();
    radarCtx.arc(cx, cy, r, 0, Math.PI * 2);
    radarCtx.clip();

    radarCtx.fillStyle = 'rgba(10, 18, 28, 0.88)';
    radarCtx.fillRect(0, 0, w, h);

    // 战术同心圆与十字参考线
    radarCtx.strokeStyle = 'rgba(120, 192, 240, 0.16)';
    radarCtx.lineWidth = 1;
    for (const frac of [0.34, 0.67, 0.92]) {
      radarCtx.beginPath();
      radarCtx.arc(cx, cy, r * frac, 0, Math.PI * 2);
      radarCtx.stroke();
    }
    radarCtx.beginPath();
    radarCtx.moveTo(cx - r * 0.92, cy);
    radarCtx.lineTo(cx + r * 0.92, cy);
    radarCtx.moveTo(cx, cy - r * 0.92);
    radarCtx.lineTo(cx, cy + r * 0.92);
    radarCtx.stroke();

    radarCtx.translate(cx, cy);
    radarCtx.rotate(-vp.yaw);

    // 旋转罗盘方位刻度与 N/E/S/W
    const compassR = r - 9;
    radarCtx.strokeStyle = 'rgba(165, 212, 245, 0.34)';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const inner = i % 6 === 0 ? r - 5 : r - 3;
      radarCtx.beginPath();
      radarCtx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      radarCtx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      radarCtx.stroke();
    }
    radarCtx.font = '700 10px "Segoe UI", sans-serif';
    radarCtx.textAlign = 'center';
    radarCtx.textBaseline = 'middle';
    const cardinals = [
      ['N', 0, -compassR],
      ['E', compassR, 0],
      ['S', 0, compassR],
      ['W', -compassR, 0],
    ];
    for (const [label, lx, ly] of cardinals) {
      radarCtx.save();
      radarCtx.translate(lx, ly);
      radarCtx.rotate(vp.yaw);
      radarCtx.fillStyle = label === 'N' ? '#ffcf70' : 'rgba(204, 226, 246, 0.78)';
      radarCtx.fillText(label, 0, 0);
      radarCtx.restore();
    }

    radarCtx.save();
    radarCtx.scale(scale, scale);
    radarCtx.translate(-vp.x, -vp.z);
    radarCtx.fillStyle = 'rgba(128, 174, 198, 0.44)';
    radarCtx.fill(footprints);
    radarCtx.fillStyle = '#89a7a8';
    radarCtx.fill(coverPath);
    radarCtx.restore();

    const toRadar = (wx, wz) => [(wx - vp.x) * scale, (wz - vp.z) * scale];
    const atEdge = (x, z) => {
      const dist = Math.hypot(x, z) || 1;
      const factor = Math.min(1, (r - 16) / dist);
      return [x * factor, z * factor];
    };

    radarCtx.beginPath();
    boundary.forEach(([x, z], i) => {
      const [px, pz] = toRadar(x, z);
      if (i === 0) radarCtx.moveTo(px, pz); else radarCtx.lineTo(px, pz);
    });
    radarCtx.closePath();
    radarCtx.strokeStyle = 'rgba(141,179,199,0.5)';
    radarCtx.stroke();

    radarCtx.textAlign = 'center';
    radarCtx.textBaseline = 'middle';
    for (const [i, site] of markers.entries()) {
      const [ax, az] = toRadar(site.x, site.z);
      const offscreen = Math.hypot(ax, az) > r - 14;
      if (i >= 2 && offscreen) continue;
      const isObjective = site.id === 'A' || site.id === 'B';
      if (isObjective) {
        radarCtx.strokeStyle = 'rgba(255, 186, 66, 0.58)';
        radarCtx.lineWidth = 1.5;
        radarCtx.beginPath();
        radarCtx.arc(ax, az, site.radius * scale, 0, Math.PI * 2);
        radarCtx.stroke();
      }
      radarCtx.save();
      radarCtx.translate(...atEdge(ax, az));
      radarCtx.rotate(vp.yaw);
      if (isObjective) {
        radarCtx.fillStyle = site.id === 'A' ? '#e56835' : '#dba028';
        radarCtx.strokeStyle = 'rgba(16, 22, 30, 0.92)';
        radarCtx.lineWidth = 2;
        radarCtx.beginPath();
        radarCtx.arc(0, 0, 9, 0, Math.PI * 2);
        radarCtx.fill();
        radarCtx.stroke();
        radarCtx.font = '800 11px "Segoe UI", sans-serif';
        radarCtx.fillStyle = '#fff';
        radarCtx.fillText(site.id, 0, 0.5);
      } else {
        radarCtx.font = '800 13px sans-serif';
        radarCtx.fillStyle = site.id === '警' ? '#79d5ff' : '#ffa49b';
        radarCtx.strokeStyle = '#141d26';
        radarCtx.lineWidth = 3;
        radarCtx.strokeText(site.id, 0, 0);
        radarCtx.fillText(site.id, 0, 0);
      }
      radarCtx.restore();
    }

    const bombPosition = bomb.state === BOMB_PLANTED ? bomb : vp.team === 1
      ? (bomb.state === BOMB_DROPPED ? bomb : players[bomb.carrierId]) : null;
    if (bombPosition) {
      const planted = bomb.state === BOMB_PLANTED;
      const pulse = bomb.state === BOMB_CARRIED ? 0 : (1 + Math.cos(now * (planted ? 0.010 : 0.007))) / 2;
      const [cxB, czB] = atEdge(...toRadar(bombPosition.x, bombPosition.z));
      radarCtx.save();
      radarCtx.strokeStyle = planted ? '#ff614d' : '#ffcb57';
      radarCtx.fillStyle = radarCtx.strokeStyle;
      radarCtx.globalAlpha = 0.48 + pulse * 0.52;
      radarCtx.lineWidth = 2;
      radarCtx.beginPath();
      radarCtx.arc(cxB, czB, 5 + pulse * 3, 0, Math.PI * 2);
      radarCtx.stroke();
      radarCtx.fillRect(cxB - 2, czB - 2, 4, 4);
      radarCtx.restore();
    }

    for (let i = 0; i < players.length; i++) {
      if (i === viewIdx) continue;
      const p = players[i];
      if (!(p.flags & 1)) continue;
      const isAlly = p.team === vp.team;
      const dist = Math.hypot(p.x - vp.x, p.z - vp.z);
      const recentlyFired = now - p.firedAt < 1800;
      if (!isAlly && dist > 16 && !recentlyFired) continue;
      const [px, pz] = toRadar(p.x, p.z);
      radarCtx.fillStyle = isAlly ? '#48b0ff' : '#ff473d';
      radarCtx.beginPath();
      radarCtx.arc(px, pz, isAlly ? 3.5 : 3.4, 0, Math.PI * 2);
      radarCtx.fill();
    }
    radarCtx.restore();

    radarCtx.save();
    radarCtx.translate(cx, cy);
    radarCtx.fillStyle = 'rgba(72, 184, 255, 0.22)';
    radarCtx.beginPath();
    radarCtx.moveTo(0, 0);
    radarCtx.arc(0, 0, 32, -Math.PI * 0.72, -Math.PI * 0.28);
    radarCtx.closePath();
    radarCtx.fill();

    radarCtx.fillStyle = '#58d5ff';
    radarCtx.strokeStyle = '#0d1a26';
    radarCtx.lineWidth = 1.5;
    radarCtx.beginPath();
    radarCtx.moveTo(0, -7);
    radarCtx.lineTo(5.2, 5.5);
    radarCtx.lineTo(0, 2.6);
    radarCtx.lineTo(-5.2, 5.5);
    radarCtx.closePath();
    radarCtx.fill();
    radarCtx.stroke();
    radarCtx.restore();
  }

  function updateScoreboardTable(players, names, mine, bomb) {
    if (tabBoardEl.hidden) return;
    const showC4 = players[mine]?.team === 1 && bomb?.state === BOMB_CARRIED;
    const renderTeam = (team, title) => {
      const rows = players
        .filter(p => p.team === team && !(p.flags & FLAG_VACANT))
        .map(p => {
          const alive = Boolean(p.flags & 1);
          const bot = Boolean(p.flags & 64);
          const hasC4 = showC4 && p.id === bomb.carrierId;
          return `<tr class="${p.id === mine ? 'me' : ''}${alive ? '' : ' dead'}">
            <td>${p.id === mine ? '★ ' : ''}${escapeText(names[p.id])}${bot ? ' <small>AI</small>' : ''}${hasC4 ? ' <span class="cf-tb-c4">C4</span>' : ''}</td>
            <td>${alive ? '存活' : '阵亡'}</td>
            <td>${p.kills}</td>
            <td>${p.deaths}</td>
          </tr>`;
        })
        .join('');
      return `<div class="cf-tb-col t${team}"><h4>${title}</h4><table><thead><tr><th>战士</th><th>状态</th><th>击杀</th><th>阵亡</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    };
    tabBoardEl.innerHTML = `<div class="cf-tb-grid">${renderTeam(0, '保卫者 (CT)')}${renderTeam(1, '潜伏者 (T)')}</div>`;
  }

  function update({ header, markers, players, names, mine, viewIdx, bomb, now, projectPoint }) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastHudNow) / 1000));
    lastHudNow = now;

    const [, phase, round, ctScore, tScore, phaseTicks, , , , , , fuseTicks, , roundWinner, roundReason, bombProgress, bombActor] =
      header;
    if (round !== lastRoundNum) {
      lastRoundNum = round;
      roundKillStreak = 0;
      if (roundLabelEl) roundLabelEl.textContent = `ROUND ${round} · 抢${WIN_ROUNDS}`;
    }

    const me = players[mine];
    const vp = players[viewIdx];
    const meAlive = Boolean(me.flags & 1);

    ctScoreEl.textContent = ctScore;
    tScoreEl.textContent = tScore;
    if (bomb.state === BOMB_PLANTED) {
      timerEl.textContent = fmtTime(fuseTicks);
      timerEl.classList.add('c4-live');
    } else {
      timerEl.textContent = fmtTime(phaseTicks);
      timerEl.classList.remove('c4-live');
    }

    let ctAlive = 0;
    let tAlive = 0;
    for (const p of players) {
      if (p.flags & 1) {
        if (p.team === 0) ctAlive++;
        else tAlive++;
      }
    }
    ctPips.forEach((el, i) => el.classList.toggle('alive', i < ctAlive));
    tPips.forEach((el, i) => el.classList.toggle('alive', i < tAlive));

    let missionText = '';
    if (bomb.state === BOMB_PLANTED) missionText = me.team ? '守住炸弹' : '拆除炸弹';
    else if (!me.team) missionText = '防守 A / B';
    else if (bomb.state === BOMB_DROPPED) missionText = '拾取掉落的炸弹';
    else if (bomb.carrierId === mine) missionText = '你携带 C4 · 前往 A / B';
    else missionText = `C4 携带：${names[bomb.carrierId] || '队友'} · 掩护前往 A / B`;
    if (missionText !== lastMissionText) {
      lastMissionText = missionText;
      if (modeMissionEl) modeMissionEl.textContent = missionText;
    }
    if (now - lastRadarAt >= 75) {
      lastRadarAt = now;
      drawRadar(players, viewIdx, bomb, now, markers);
    }

    acValEl.textContent = vp.ac;
    acBarEl.style.width = `${vp.ac}%`;
    hpValEl.textContent = vp.hp;
    hpBarEl.style.width = `${vp.hp}%`;
    hpBarEl.className = vp.hp <= 25 ? 'low' : vp.hp <= 55 ? 'mid' : 'high';

    const wep = getWeapon(vp.weapon);
    const firearm = isFirearm(vp.weapon);
    wepNameEl.textContent = wep.name;
    if (wep.code !== lastAmmoCode) {
      lastAmmoCode = wep.code;
      if (ammoIconEl) ammoIconEl.innerHTML = getWeaponSilhouette(wep.code);
    }
    if (ammoLineEl) ammoLineEl.hidden = !firearm;
    if (firearm) {
      ammoCurEl.textContent = vp.ammo;
      ammoCurEl.classList.toggle('low', vp.ammo <= Math.max(3, Math.ceil(wep.magSize * 0.2)));
      ammoResEl.textContent = `/ ${vp.reserve}`;
      const pips = Math.min(12, Math.ceil((vp.ammo / Math.max(1, wep.magSize)) * 12));
      ammoPipsEl.style.setProperty('--pips', String(pips));
    }

    const { primary, secondary } = BACKPACKS[me.backpack];
    const primaryWep = getWeapon(primary);
    if (primarySlotIcon && primaryWep.code !== lastPrimaryCode) {
      lastPrimaryCode = primaryWep.code;
      primarySlotIcon.innerHTML = getWeaponSilhouette(primaryWep.code);
    }
    const meHasC4 = meAlive && me.team === 1 && bomb.state === BOMB_CARRIED && bomb.carrierId === mine;
    const onPlantSite = meHasC4 && phase === PHASE_LIVE && Boolean(siteAt(me.x, me.y, me.z, markers.slice(0, 2)));
    if (c4SlotBtn) {
      c4SlotBtn.hidden = !meHasC4;
      c4SlotBtn.classList.toggle('can-plant', onPlantSite);
      if (c4SlotTag) c4SlotTag.textContent = me.weapon === C4 ? '已装备' : (onPlantSite ? '可安包' : '携带中');
    }
    const selectedSlot = me.weapon === primary ? 0 : me.weapon === secondary ? 1 : me.weapon === KNIFE ? 2 : me.weapon === C4 ? 4 : 3;
    const throwableCount = THROWABLES.filter((_, i) => me.throwableMask & (1 << i)).length;
    equipmentButtons.forEach((button, i) => {
      button.disabled = !meAlive || (i === 3 && !throwableCount) || (i === 4 && !meHasC4);
      button.setAttribute('aria-pressed', String(selectedSlot === i));
    });
    const throwableText = selectedSlot === 3 ? `${getWeapon(me.weapon).shortName} ${me.ammo}` : `投掷 ${throwableCount}`;
    if (throwableLabel.textContent !== throwableText) throwableLabel.textContent = throwableText;
    const fireText = me.weapon === C4 ? '安包' : isThrowable(me.weapon) ? '投掷' : me.weapon === KNIFE ? '挥刀' : '开火';
    if (fireBtn.textContent !== fireText) fireBtn.textContent = fireText;
    flashEl.style.opacity = Math.min(1, (vp.flashTicks / FLASH_TICKS) * 1.7).toFixed(2);
    const scoped = Boolean(vp.flags & 32) && Boolean(vp.flags & 1);
    const crouch = Boolean(vp.flags & 2);
    if (touchAdsBtn) touchAdsBtn.classList.toggle('active', scoped);
    if (touchCrouchBtn) touchCrouchBtn.classList.toggle('active', crouch);

    shotHud.update({ now, dt, weaponId: vp.weapon, scoped, crouch, enabled: true, showCrosshair: meAlive });
    if (!killBadgeEl.hidden && now > killBadgeUntil) killBadgeEl.hidden = true;

    // 血幕受击/残血脉冲
    bloodPulse = Math.max(0, bloodPulse - dt * 2.4);
    const lowHpPulse = meAlive && me.hp <= 30 ? (0.28 + Math.sin(now * 0.011) * 0.14) * (1 - me.hp / 36) : 0;
    const bloodOp = Math.min(0.88, Math.max(bloodPulse * 0.8, lowHpPulse));
    if (bloodVigEl) {
      bloodVigEl.style.opacity = bloodOp > 0.01 ? bloodOp.toFixed(3) : '0';
    }

    if (now < dmgUntil) {
      dmgArcEl.hidden = false;
      dmgArcEl.style.transform = `translate(-50%,-50%) rotate(${dmgAngleRad}rad)`;
      dmgArcEl.style.opacity = String(Math.min(1, (dmgUntil - now) / 380));
    } else {
      dmgArcEl.hidden = true;
    }


    if (c4CarrierTagEl) {
      const carrier = bomb.state === BOMB_CARRIED ? players[bomb.carrierId] : null;
      const showCarrierTag = Boolean(
        vp.team === 1 && carrier && carrier.id !== viewIdx && (carrier.flags & 1) && projectPoint,
      );
      const proj = showCarrierTag
        ? projectPoint(carrier.x, carrier.y + ((carrier.flags & 2) ? 1.56 : 2.02), carrier.z)
        : null;
      if (proj?.visible) {
        c4CarrierTagEl.hidden = false;
        c4CarrierTagEl.style.left = `${(proj.x * 100).toFixed(2)}%`;
        c4CarrierTagEl.style.top = `${(proj.y * 100).toFixed(2)}%`;
        const label = `C4 · ${names[carrier.id] || '队友'}`;
        if (c4CarrierTagEl.dataset.label !== label) {
          c4CarrierTagEl.dataset.label = label;
          c4CarrierTagEl.innerHTML = `<span class="cf-c4-tag-badge">C4</span><span class="cf-c4-tag-name">${escapeText(names[carrier.id] || '队友')}</span>`;
        }
      } else {
        c4CarrierTagEl.hidden = true;
      }
    }

    specEl.hidden = meAlive;
    if (!meAlive) {
      specEl.textContent = `已阵亡 · 正在观战 ${names[viewIdx] || '队友'}（下回合自动复活）`;
    }

    let prompt = '';
    if (meAlive && phase === PHASE_LIVE) {
      if (bomb.state === BOMB_CARRIED && bomb.carrierId === mine) {
        const site = siteAt(me.x, me.y, me.z, markers.slice(0, 2));
        if (site) prompt = me.weapon === C4 ? `${site.name} · 按住左键或 E 安包` : `${site.name} · 按住 E 或切 5 安包`;
      } else if (me.team === 0 && bomb.state === BOMB_PLANTED && nearObjective(me, bomb, BOMB_DEFUSE_RADIUS)) {
        prompt = '按住交互键拆包';
      }
    }
    promptEl.textContent = prompt;

    const usingBomb = phase === PHASE_LIVE && meAlive && bombProgress > 0 && bombActor === mine;
    promptEl.hidden = !prompt || usingBomb;
    if (usingBomb) {
      progressWrapEl.hidden = false;
      progressBarEl.style.width = `${Math.round(bombProgress * 100)}%`;
      progressTxtEl.textContent = me.team === 1 ? '正在安包…' : '正在拆包…';
    } else {
      progressWrapEl.hidden = true;
    }

    if (phase === PHASE_FREEZE) {
      const key = `freeze-${round}`;
      if (lastBannerKey !== key) {
        lastBannerKey = key;
        pushBanner(`第 ${round} 回合`, '', 'neutral', 2400);
      }
    } else if (phase === PHASE_ROUND_END) {
      const key = `end-${round}`;
      if (lastBannerKey !== key) {
        lastBannerKey = key;
        const winText = roundWinner === 0 ? '保卫者 胜利' : '潜伏者 胜利';
        pushBanner(winText, REASON_TEXT[roundReason] || '', roundWinner === 0 ? 'ct' : 't', 3400);
      }
    }
    if (!bannerEl.hidden && now > bannerUntil) bannerEl.hidden = true;

    renderFeed(now);
    if (!tabBoardEl.hidden && now - lastBoardAt >= 200) {
      lastBoardAt = now;
      updateScoreboardTable(players, names, mine, bomb);
    }
  }

  return { setFootprints, setCover,
    update,
    onShot,
    onHit,
    onKill,
    onDamaged,
    addKillFeed,
    pushBanner,
    setScoreboardVisible(show) {
      tabBoardEl.hidden = !show;
    },
  };
}
