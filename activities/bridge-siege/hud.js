// 中央大桥攻守桥 HUD：存活指示、护甲标识、北桥头突破进度条、桥面雷达与战绩板。
import { createShotHud } from '../cf-trial/shot-hud.js';
import { WEAPON_SILHOUETTES } from '../cf-trial/hud.js';
import { BACKPACKS, GRENADE, KNIFE, getWeapon, isFirearm, isThrowable, nextThrowable } from '../cf-trial/weapons.js';
import { createBridgeRadar } from './radar.js';
import {
  ARMOR_SPECS,
  ATTACKER_MAX,
  DEFENDER_MAX,
  FLAG_VACANT,
  PHASE_FREEZE,
  PHASE_LIVE,
  PHASE_ROUND_END,
  REASON_ATTACKERS_ELIM,
  REASON_BRIDGE_BREACHED,
  REASON_DEFENDERS_ELIM,
  REASON_TIME_UP,
  STEP_MS,
  armorForTeam,
  teamOfSlot,
} from './rules.js';

export function escapeText(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function setText(el, value) {
  const text = String(value);
  if (el.textContent !== text) el.textContent = text;
}

function setPressed(button, pressed) {
  const value = String(pressed);
  if (button.getAttribute('aria-pressed') !== value) button.setAttribute('aria-pressed', value);
}

export function createBridgeHud(stage, layout, course) {
  const $ = s => stage.querySelector(s);
  const el = {
    defScore: $('.bs-def-score'),
    atkScore: $('.bs-atk-score'),
    defPips: [...stage.querySelectorAll('.bs-def-pips i')],
    atkPips: [...stage.querySelectorAll('.bs-atk-pips i')],
    timer: $('.bs-timer'),
    roundLabel: $('.bs-round-label'),
    breachBar: $('.bs-breach-bar'),
    breachLabel: $('.bs-breach-label'),
    breachFill: $('.bs-breach-fill'),
    hpVal: $('.bs-hp-val'),
    hpBar: $('.bs-hp-bar i'),
    acVal: $('.bs-ac-val'),
    acBar: $('.bs-ac-bar i'),
    armorBadge: $('.bs-armor-badge'),
    killfeed: $('.bs-killfeed'),
    bloodVignette: $('.bs-blood-vignette'),
    flash: $('.bs-flash'),
    banner: $('.bs-banner'),
    spec: $('.bs-spec'),
    prompt: $('.bs-prompt'),
    tabBoard: $('.bs-tab-board'),
    help: $('.bs-help'),
    backpackBtn: $('.bs-backpack-open'),
    adsBtn: $('.cf-btn-ads'),
    crouchBtn: $('.cf-btn-crouch'),
  };

  const drawRadar = createBridgeRadar($('.bs-radar canvas'), course, layout, typeof Campus === 'undefined' ? null : Campus);
  const shotHud = createShotHud(stage);
  const squadRows = [...stage.querySelectorAll('.bs-squad li')].map(row => ({
    row, number: row.querySelector('b'), name: row.querySelector('span'), health: row.querySelector('em'),
  }));
  const slots = [...stage.querySelectorAll('[data-equip]')].map(button => ({
    button, icon: button.querySelector('.bs-eq-icon'), name: button.querySelector('.bs-eq-name'), weaponId: null,
  }));
  const ammo = document.createElement('span');
  ammo.className = 'bs-ammo';
  const magazine = document.createElement('b'), reserve = document.createElement('small');
  ammo.append(magazine, reserve);

  let bannerUntil = 0;
  let lastRound = 0;
  let lastPhase = -1;
  let lastShotTick = -100;
  let lastHitTick = -100;
  let lastHp = 100;
  let lastKillFeedKey = '';
  let lastRenderNow = performance.now();

  function showBanner(text, cls = '', ms = 2400) {
    el.banner.textContent = text;
    el.banner.className = `bs-banner ${cls}`.trim();
    el.banner.hidden = false;
    bannerUntil = performance.now() + ms;
  }

  function update({
    snap,
    players,
    names,
    mySlot,
    viewIndex,
    viewYaw,
    isTouch,
    tabOpen,
    pointerLocked,
    now,
  }) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastRenderNow) / 1000));
    lastRenderNow = now;

    const [, tick, phase, round, defScore, atkScore, phaseTicksLeft, roundWinner, roundReason, , breach, , feed] = snap;
    const myTeam = teamOfSlot(mySlot);
    const vp = players[viewIndex] || players[mySlot];
    const me = players[mySlot];
    const vpTeam = vp ? vp.team : myTeam;
    const armor = armorForTeam(vpTeam);

    setText(el.defScore, defScore);
    setText(el.atkScore, atkScore);
    setText(el.roundLabel, `ROUND ${round}`);

    const sec = Math.max(0, Math.ceil((phaseTicksLeft * STEP_MS) / 1000));
    setText(el.timer, `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`);
    el.timer.classList.toggle('urgent', phase === PHASE_LIVE && sec <= 15);

    for (let i = 0; i < DEFENDER_MAX; i++) {
      const p = players[i];
      const dead = !p || !(p.flags & 1) || Boolean(p.flags & FLAG_VACANT);
      el.defPips[i]?.classList.toggle('dead', dead);
    }
    for (let i = 0; i < ATTACKER_MAX; i++) {
      const p = players[DEFENDER_MAX + i];
      const dead = !p || !(p.flags & 1) || Boolean(p.flags & FLAG_VACANT);
      el.atkPips[i]?.classList.toggle('dead', dead);
    }

    let rowIndex = 0;
    for (const p of players) {
      if (p.id === mySlot || p.team !== myTeam || (p.flags & FLAG_VACANT)) continue;
      const { row, number, name, health } = squadRows[rowIndex++];
      row.hidden = false;
      row.classList.toggle('dead', !(p.flags & 1));
      setText(number, p.id - (myTeam === 0 ? 0 : DEFENDER_MAX) + 1);
      setText(name, names[p.id] || '队友');
      health.style.width = `${p.hp}%`;
    }
    for (; rowIndex < squadRows.length; rowIndex++) squadRows[rowIndex].row.hidden = true;

    // 北桥头突破进度条
    const [progress, contested, atkIn, defIn] = breach;
    const showBreach = phase === PHASE_LIVE && (progress > 0.005 || contested || atkIn > 0);
    el.breachBar.hidden = !showBreach;
    if (showBreach) {
      el.breachBar.classList.toggle('contested', Boolean(contested));
      el.breachFill.style.width = `${Math.round(progress * 100)}%`;
      if (contested) {
        el.breachLabel.textContent = `北桥头争夺中（攻 ${atkIn} vs 守 ${defIn}）`;
      } else if (atkIn > 0) {
        el.breachLabel.textContent = `进攻方突破北桥头 ${Math.round(progress * 100)}%`;
      } else {
        el.breachLabel.textContent = `北桥头突破进度 ${Math.round(progress * 100)}%`;
      }
    }

    // 回合横幅播报
    if (round !== lastRound) {
      lastRound = round;
      showBanner(`第 ${round} 回合 · ${myTeam === 0 ? '防守中央大桥（一级甲）' : '攻克北桥头（二级甲）'}`, '', 2400);
    } else if (phase !== lastPhase) {
      if (phase === PHASE_LIVE && lastPhase === PHASE_FREEZE) {
        showBanner('战斗开始！', 'live', 1400);
      } else if (phase === PHASE_ROUND_END) {
        const reasonText = {
          [REASON_DEFENDERS_ELIM]: '守桥方全灭',
          [REASON_ATTACKERS_ELIM]: '攻桥方全灭',
          [REASON_BRIDGE_BREACHED]: '进攻方成功突破北桥头',
          [REASON_TIME_UP]: '时间耗尽 · 守桥成功',
        }[roundReason] || '';
        const winText = roundWinner === 0 ? '守桥方回合获胜' : '攻桥方回合获胜';
        showBanner(`${winText} · ${reasonText}`, roundWinner === 0 ? 'def' : 'atk', 3200);
      }
    }
    lastPhase = phase;
    if (now > bannerUntil) el.banner.hidden = true;

    // 生命值与防弹衣（一级甲 100 / 二级甲 150）
    const hp = Math.max(0, Math.round(vp.hp));
    const ac = Math.max(0, Math.round(vp.ac));
    setText(el.hpVal, hp);
    el.hpBar.style.width = `${Math.min(100, hp)}%`;
    el.hpBar.className = hp > 60 ? 'high' : hp > 28 ? 'mid' : 'low';
    setText(el.acVal, `${ac}/${armor.maxAc}`);
    el.acBar.style.width = `${Math.min(100, Math.round((ac / armor.maxAc) * 100))}%`;
    setText(el.armorBadge, armor.shortLabel);
    el.armorBadge.title = `${armor.label} · ${Math.round(armor.absorption * 100)}% 减伤`;

    // 武器与弹药
    const bp = BACKPACKS[vp.backpack] || BACKPACKS[0];
    const throwable = isThrowable(vp.weapon) ? vp.weapon : nextThrowable(vp.weapon, vp.throwableMask) ?? GRENADE;
    [bp.primary, bp.secondary, KNIFE, throwable].forEach((id, i) => {
      const slot = slots[i];
      if (id !== slot.weaponId) {
        slot.weaponId = id;
        const weapon = getWeapon(id);
        slot.icon.innerHTML = WEAPON_SILHOUETTES[weapon.code] || WEAPON_SILHOUETTES.pistol;
        setText(slot.name, weapon.shortName);
        slot.button.title = weapon.name;
        slot.button.setAttribute('aria-label', weapon.name);
      }
      const active = id === vp.weapon;
      setPressed(slot.button, active);
      slot.button.disabled = viewIndex !== mySlot || (i === 3 && !vp.throwableMask);
      if (active && ammo.parentElement !== slot.button) slot.button.append(ammo);
    });
    setText(magazine, vp.weapon === KNIFE ? '∞' : vp.ammo);
    setText(reserve, vp.flags & 4 ? '换弹中' : isFirearm(vp.weapon) ? `/ ${vp.reserve}` : '');
    el.backpackBtn.hidden = !(me && me.canChangeBackpack);

    // 准星、狙击镜、闪光白屏与打击感反馈
    const scoped = Boolean(vp.flags & 32);
    setPressed(el.adsBtn, scoped);
    setPressed(el.crouchBtn, Boolean(vp.flags & 2));
    const alive = Boolean(vp.flags & 1);
    el.flash.style.opacity = vp.flashTicks > 0 ? Math.min(0.95, vp.flashTicks / 24) : 0;

    if (vp.shotTick > lastShotTick && isFirearm(vp.weapon)) {
      lastShotTick = vp.shotTick;
      shotHud.onShot(vp.weapon);
    }
    if (vp.hitFeedback > 0 && tick > lastHitTick) {
      lastHitTick = tick;
      shotHud.onHit(vp.hitFeedback);
    }
    if (hp < lastHp && viewIndex === mySlot && el.bloodVignette) {
      el.bloodVignette.style.opacity = String(Math.min(0.85, 0.25 + (100 - hp) * 0.006));
    } else if (el.bloodVignette) {
      el.bloodVignette.style.opacity = alive && hp < 35 ? String((35 - hp) / 55) : '0';
    }
    lastHp = hp;
    shotHud.update({
      now,
      dt,
      weaponId: vp.weapon,
      scoped,
      crouch: Boolean(vp.flags & 2),
      enabled: alive,
    });

    // 观战与按键提示
    const spectating = viewIndex !== mySlot;
    el.spec.hidden = !spectating;
    if (spectating) {
      el.spec.textContent = `观战：${names[viewIndex] || '队友'}（${vp.team === 0 ? '守桥方 · 一级甲' : '攻桥方 · 二级甲'}）`;
    }

    if (phase === PHASE_FREEZE && !isTouch) {
      el.prompt.hidden = false;
      el.prompt.textContent = `准备阶段 ${sec}s · 按 B 可更换主武器背包`;
    } else if (!isTouch && !pointerLocked && !spectating) {
      el.prompt.hidden = false;
      el.prompt.textContent = '点击画面锁定鼠标瞄准 · Esc 释放鼠标';
    } else {
      el.prompt.hidden = true;
    }

    el.help.hidden = isTouch;
    if (!isTouch) setText(el.help, 'WASD 移动 · 左键开火 · 右键开镜 · R 换弹 · 1–4 切换装备 · Tab 战绩');

    // 击杀播报
    const recentFeed = feed.slice(-2).filter(([at]) => (tick - at) * STEP_MS < 7000);
    const feedKey = JSON.stringify(recentFeed);
    if (feedKey !== lastKillFeedKey) {
      lastKillFeedKey = feedKey;
      el.killfeed.innerHTML = recentFeed.map(([, kId, vId, wId, head]) => {
        const kTeam = kId >= 0 ? teamOfSlot(kId) : 1;
        const vTeam = teamOfSlot(vId);
        const kName = escapeText(names[kId] || (kTeam === 0 ? '守桥队员' : '攻桥队员'));
        const vName = escapeText(names[vId] || (vTeam === 0 ? '守桥队员' : '攻桥队员'));
        const weapon = getWeapon(wId);
        const icon = WEAPON_SILHOUETTES[weapon.code] || WEAPON_SILHOUETTES.pistol;
        return `<div class="bs-kf-item"><span class="team-${kTeam}">${kName}</span><em role="img" aria-label="${escapeText(weapon.shortName)}">${icon}${head ? '✦' : ''}</em><span class="team-${vTeam}">${vName}</span></div>`;
      }).join('');
    }

    // Tab 战绩板
    el.tabBoard.hidden = !tabOpen;
    if (tabOpen) {
      const renderTeamRows = (start, count) => Array.from({ length: count }, (_, idx) => {
        const id = start + idx;
        const p = players[id];
        const alive = p && (p.flags & 1);
        const vacant = p && (p.flags & FLAG_VACANT);
        const cls = id === mySlot ? 'is-me' : !alive ? 'is-dead' : '';
        return `<tr class="${cls}"><td>${escapeText(names[id] || '队员')}${vacant ? ' (空)' : ''}</td><td>${p?.kills ?? 0}</td><td>${p?.deaths ?? 0}</td><td>${alive ? `${p.hp} / ${p.ac}` : '阵亡'}</td></tr>`;
      }).join('');
      el.tabBoard.innerHTML = `
        <div class="bs-tab-grid">
          <div class="bs-tab-col def">
            <h3>守桥方 (${defScore}) · 一级甲 (${ARMOR_SPECS[0].maxAc}AP)</h3>
            <table><thead><tr><th>队员</th><th>击杀</th><th>死亡</th><th>血/甲</th></tr></thead><tbody>${renderTeamRows(0, DEFENDER_MAX)}</tbody></table>
          </div>
          <div class="bs-tab-col atk">
            <h3>攻桥方 (${atkScore}) · 二级甲 (${ARMOR_SPECS[1].maxAc}AP)</h3>
            <table><thead><tr><th>队员</th><th>击杀</th><th>死亡</th><th>血/甲</th></tr></thead><tbody>${renderTeamRows(DEFENDER_MAX, ATTACKER_MAX)}</tbody></table>
          </div>
        </div>
      `;
    }

    drawRadar(players, vp, viewYaw ?? vp.yaw);
  }

  return { update, showBanner };
}
