import { MAP, LEVELS, RAID_LEVELS, ZOMBIE_CONFIG, GRAVES, PLANTS, ENEMIES, WEAPONS, WEAPON_ECONOMY, weaponStats, RAID_SHOP_ITEMS } from './config.js';
import { WeaponProgress } from './weapon-progress.js';
import { UpgradeSelectionGuard } from './input.js';
import { MOUNTAIN_MAP } from './mountain-map.js';
import { Vector3 } from '../../monster-rise/assets/three.module.js';
import { icon, mountIcons } from './icons.js';
const $ = id => document.getElementById(id);
export class UI {
  constructor(game, audio, handlers, progress, weapons = new WeaponProgress()) {
    mountIcons();
    this.game = game;
    this.audio = audio;
    this.handlers = handlers;
    this.progress = progress;
    this.weapons = weapons;
    this.touch = document.body.classList.contains('touch');
    this.shopTab = 'supplies';
    this.screen = 'home';
    this.loadoutStep = 'weapon';
    this.selectedLevel = LEVELS[0].id;
    this.newReward = null;
    this.selected = 'shooter';
    this.lastOffers = '';
    this.upgradeGuard = new UpgradeSelectionGuard();
    document.addEventListener('pointerdown', e => this.upgradeGuard.press(e.pointerId), true);
    document.addEventListener('pointerup', e => this.upgradeGuard.release(e.pointerId), true);
    document.addEventListener('pointercancel', e => this.upgradeGuard.release(e.pointerId, performance.now(), true), true);
    window.addEventListener('blur', () => this.upgradeGuard.resetPointers());
    this.lastResult = '';
    this.nextMap = 0;
    this.flash = 0;
    this.hitTime = 0;
    this.noticeTime = 0;
    this.notice = '';
    this.helpOpen = false;
    this.modeShown = null;
    this.graveManagementOpen = false;
    this.shopOpen = false;
    this.shopGraveId = null;
    this.shopGraveOptionsKey = '';
    this.shopFeedback = '';
    this.graveListKey = '';
    this.objectivesKey = '';
    this.targetWorld = new Vector3();
    this.targetProjected = new Vector3();
    this.targetCamera = new Vector3();
    this.graveWorld = new Vector3();
    this.graveProjected = new Vector3();
    this.graveCamera = new Vector3();
    this.graveLabels = new Map();
    this.nodes = Object.fromEntries(['hud', 'menu', 'help', 'pause', 'upgrade', 'result', 'rotate', 'player-hp', 'player-bar', 'wave', 'remaining', 'sun-count', 'announcement', 'toast', 'respawn', 'placement-controls', 'placement-label', 'plant-confirm', 'crosshair', 'sound-toggle', 'menu-sound', 'menu-fullscreen', 'pause-reason', 'debug'].map(id => [id, $(id)]));
    if (this.touch) $('shop-manage').append($('grave-management'));
    this.buildGraveBar();
    this.map = $('minimap').getContext('2d');
    this.headerObserver = new ResizeObserver(() => requestAnimationFrame(() => this.refreshDefenseHeader()));
    this.headerObserver.observe(document.querySelector('.hud-top'));
    window.addEventListener('resize', () => this.refreshDefenseHeader());
    $('start').addEventListener('click', () => { handlers.gesture(); this.showLevels(); });
    $('raid-button').addEventListener('click', () => { handlers.gesture(); this.showRaids(); });
    for (const [id, mode] of [['start', 'defense'], ['raid-button', 'zombie']]) {
      for (const event of ['pointerenter', 'focus']) $(id).addEventListener(event, () => this.previewMode(mode));
    }
    for (const id of ['restart-pause', 'restart-result']) $(id).addEventListener('click', () => handlers.start());
    for (const id of ['back-menu', 'result-menu']) $(id).addEventListener('click', () => handlers.menu());
    $('pause-button').addEventListener('click', () => handlers.pause('战斗已暂停'));
    $('resume').addEventListener('click', () => handlers.resume());
    $('pause-close')?.addEventListener('click', () => handlers.resume());
    for (const id of ['sound-toggle', 'menu-sound']) $(id)?.addEventListener('click', () => {
      handlers.gesture();
      audio.setEnabled(!audio.enabled);
      this.renderSound();
    });
    this.renderSound();
    this.setupFullscreen();
    for (const id of ['quality-home', 'quality-pause']) {
      const select = $(id);
      select?.addEventListener('change', e => {
        handlers.setQuality?.(e.target.value);
        this.renderQuality();
      });
      select?.addEventListener('keydown', e => e.stopPropagation());
    }
    this.renderQuality();
    $('help-button').addEventListener('click', () => {
      this.helpOpen = true;
    });
    $('help-close').addEventListener('click', () => {
      this.helpOpen = false;
    });
    window.addEventListener('keydown', e => {
      if (game.state !== 'menu' || this.screen !== 'home') return;
      if (e.key === 'F1') {
        e.preventDefault();
        this.helpOpen = true;
      } else if (e.key === 'Escape' && this.helpOpen) {
        e.preventDefault();
        this.helpOpen = false;
        $('help-button').focus({ preventScroll: true });
      }
    });
    document.querySelector('.plant-cards').addEventListener('click', e => {
      const button = e.target.closest('[data-plant]');
      if (!button) return;
      handlers.gesture();
      this.selected = button.dataset.plant;
      game.selectPlant(this.selected);
    });
    for (const id of ['grave-manage-button', 'grave-management-close']) $(id).addEventListener('click', () => {
      handlers.gesture();
      if (handlers.manageGraves) handlers.manageGraves(); else this.toggleGraveManagement();
    });
    for (const id of ['shop-button', 'shop-close']) $(id).addEventListener('click', () => {
      handlers.gesture();
      if (handlers.shop) handlers.shop();else this.toggleShop();
    });
    $('shop-tabs').addEventListener('click', e => {
      const button = e.target.closest('[data-shop-tab]');
      if (button) this.selectShopTab(button.dataset.shopTab);
    });
    $('shop-tabs').addEventListener('keydown', e => {
      const tabs = ['supplies', 'manage'];
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const index = tabs.indexOf(this.shopTab);
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (index + (e.key === 'ArrowRight' ? 1 : 2)) % tabs.length;
      this.selectShopTab(tabs[next]);
      $(`shop-tab-${tabs[next]}`).focus();
    });
    $('grave-bar-slots').addEventListener('click', e => {
      const slot = e.target.closest('[data-grave-option]');
      if (!slot || slot.disabled) return;
      handlers.gesture();
      this.chooseGrave(slot.dataset.graveOption);
    });
    $('shop-products').addEventListener('click', e => {
      const button = e.target.closest('[data-shop-item]');
      if (!button || button.disabled) return;
      this.purchaseShopItem(button.dataset.shopItem);
    });
    $('fertilizer-grave').addEventListener('change', e => {
      const grave = (game.graves || []).find(item => String(item.id) === e.target.value);
      this.shopGraveId = grave?.id ?? null;
      this.shopFeedback = '';
      this.renderShop();
    });
    $('shop-overlay').addEventListener('keydown', e => this.trapShopFocus(e));
    $('raid-continue').addEventListener('click', () => { handlers.gesture(); game.continueRaid(); });
    $('grave-list').addEventListener('click', e => {
      const button = e.target.closest('[data-grave-action]');
      if (!button || button.disabled) return;
      handlers.gesture();
      const id = this.game.graves.find(grave => String(grave.id) === button.dataset.graveId)?.id ??
        this.game.enemies.find(unit => unit.hp > 0 && String(unit.graveId) === button.dataset.graveId)?.graveId;
      if (id === undefined) return;
      const methods = { toggle: 'toggleGrave', demolish: 'demolishGrave', disband: 'disbandGraveUnits' };
      game[methods[button.dataset.graveAction]]?.(id);
    });
    $('shovel').addEventListener('click', () => {
      handlers.gesture();
      game.selectShovel();
    });
    $('plant-confirm').addEventListener('click', () => {
      handlers.gesture();
      game.confirmPlant();
    });
    $('plant-cancel').addEventListener('click', () => game.cancelPlant());
    $('levels-home').addEventListener('click', () => this.screen = 'home');
    $('raids-home').addEventListener('click', () => this.screen = 'home');
    $('loadout-back').addEventListener('click', () => this.showLevels());
    $('loadout-next').addEventListener('click', () => { handlers.gesture(); this.setLoadoutStep('plants'); });
    $('loadout-prev').addEventListener('click', () => { handlers.gesture(); this.setLoadoutStep('weapon'); });
    $('loadout-start').addEventListener('click', () => {
      if (!this.progress.isLevelUnlocked(this.selectedLevel) || !this.progress.setLoadout(this.draft)) return;
      handlers.start({ levelId: this.selectedLevel, loadout: this.draft, ...this.weapons.selection() });
    });
    $('armory').addEventListener('click', e => {
      const button = e.target.closest('[data-weapon-action]');
      if (!button || button.disabled) return;
      handlers.gesture();
      const { weaponId, weaponAction, weaponTrack } = button.dataset;
      let success = false;
      if (weaponAction === 'purchase') {
        success = this.weapons.purchase(weaponId);
        if (success) this.weapons.equip(weaponId);
      } else if (weaponAction === 'equip') success = this.weapons.equip(weaponId);
      else if (weaponAction === 'upgrade') success = this.weapons.upgrade(weaponId, weaponTrack);
      if (!success) return;
      this.renderArmory();
      const next = document.querySelector(`[data-weapon-action="${weaponAction === 'purchase' ? 'equip' : weaponAction}"][data-weapon-id="${weaponId}"]${weaponTrack ? `[data-weapon-track="${weaponTrack}"]` : ''}`);
      if (next && !next.disabled) next.focus({ preventScroll: true });
      else { $('weapon-upgrades-title').tabIndex = -1; $('weapon-upgrades-title').focus({ preventScroll: true }); }
    });
    $('next-level').addEventListener('click', () => {
      if (game.mode === 'zombie') {
        const next = RAID_LEVELS[RAID_LEVELS.findIndex(raid => raid.id === game.raid.id) + 1];
        if (game.state === 'won' && next) handlers.start({ mode: 'zombie', raidId: next.id });
        return;
      }
      const next = LEVELS[LEVELS.findIndex(l => l.id === game.level.id) + 1];
      if (next) { handlers.menu(); this.showLoadout(next.id); }
    });
  }
  plantArt(type) {
    return `<span class="plant-art art-${type}"><i></i><b></b></span>`;
  }
  renderSound() {
    const enabled = Boolean(this.audio.enabled);
    if (this.soundShown === enabled) return;
    this.soundShown = enabled;
    for (const id of ['sound-toggle', 'menu-sound']) {
      const button = this.nodes[id];
      if (!button) continue;
      button.classList.toggle('muted', !enabled);
      button.setAttribute('aria-label', enabled ? '关闭音效' : '开启音效');
      button.setAttribute('aria-pressed', String(enabled));
      button.title = enabled ? '关闭音效' : '开启音效';
      if (id === 'sound-toggle') {
        const label = button.querySelector('.settings-label');
        if (label) label.textContent = enabled ? '音效：开启' : '音效：关闭';
        else button.textContent = enabled ? '音效：开启' : '音效：关闭';
        const symbol = button.querySelector('.settings-row-icon');
        if (symbol) {
          symbol.dataset.icon = enabled ? 'sound-on' : 'sound-off';
          mountIcons(symbol);
        }
      }
      else {
        const symbol = button.querySelector('[data-icon]') || button;
        symbol.dataset.icon = enabled ? 'sound-on' : 'sound-off';
        mountIcons(symbol);
      }
    }
  }
  setupFullscreen() {
    const button = this.nodes['menu-fullscreen'];
    if (!button) return;
    const target = document.documentElement;
    this.requestFullscreen = target.requestFullscreen || target.webkitRequestFullscreen;
    this.exitFullscreen = document.exitFullscreen || document.webkitExitFullscreen;
    const enabled = document.fullscreenEnabled ?? document.webkitFullscreenEnabled;
    button.hidden = !this.requestFullscreen || !this.exitFullscreen || enabled === false;
    if (button.hidden) return;
    const sync = () => { this.fullscreenError = ''; this.renderFullscreen(); };
    const failed = () => {
      this.fullscreenError = '浏览器暂时无法切换全屏，请稍后重试';
      this.renderFullscreen();
    };
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    document.addEventListener('fullscreenerror', failed);
    document.addEventListener('webkitfullscreenerror', failed);
    button.addEventListener('click', async () => {
      this.handlers.gesture();
      button.disabled = true;
      try {
        if (document.fullscreenElement || document.webkitFullscreenElement) await this.exitFullscreen.call(document);
        else await this.requestFullscreen.call(target);
        this.fullscreenError = '';
      } catch {
        this.fullscreenError = '浏览器暂时无法切换全屏，请稍后重试';
      } finally {
        button.disabled = false;
        this.renderFullscreen();
      }
    });
    this.renderFullscreen();
  }
  renderFullscreen() {
    const button = this.nodes['menu-fullscreen'];
    if (!button || button.hidden) return;
    const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    const label = active ? '退出全屏' : '进入全屏';
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', label);
    button.title = this.fullscreenError || label;
    const symbol = button.querySelector('[data-icon]') || button;
    symbol.dataset.icon = active ? 'fullscreen-exit' : 'fullscreen';
    mountIcons(symbol);
  }
  weaponTrackName(track) {
    return { damage: '伤害', fireRate: '射速', range: '射程', blastRadius: '爆炸范围', control: '黄油控制' }[track];
  }
  weaponTrackValue(stats, track) {
    const number = n => Number(n.toFixed(2));
    if (track === 'control') return `${number(stats.butterChance * 100)}% · ${number(stats.stunDuration)} 秒`;
    return `${number(stats[track])}${track === 'fireRate' ? ' 发/秒' : ['range', 'blastRadius'].includes(track) ? ' 米' : ''}`;
  }
  renderArmory() {
    const wallet = this.weapons;
    $('weapon-balance').textContent = `${wallet.coins} 金币`;
    $('weapon-cards').innerHTML = Object.entries(WEAPONS).map(([id, spec]) => {
      const owned = wallet.owned.includes(id), equipped = wallet.equipped === id;
      const stats = weaponStats(id, wallet.upgrades[id]);
      const action = owned ? 'equip' : 'purchase';
      const affordable = owned || wallet.coins >= spec.cost;
      const label = equipped ? `已装备 ${icon('check')}` : owned ? '装备出战' : affordable ? `购买并装备 · ${spec.cost} 金币` : `售价 ${spec.cost} · 还差 ${spec.cost - wallet.coins} 金币`;
      const role = id === 'pea' ? '直线射击 · 单体伤害' : id === 'melon' ? '抛物线投射 · 范围伤害' : '抛物线投射 · 随机黄油眩晕';
      return `<article class="weapon-card ${equipped ? 'equipped' : ''}" data-weapon-card="${id}"><div class="weapon-card-heading"><span class="weapon-art weapon-art-${id}" aria-hidden="true"><i></i><b></b></span><h4>${spec.name}</h4></div><p>${role}</p><button data-weapon-action="${action}" data-weapon-id="${id}" ${equipped || !affordable ? 'disabled' : ''} ${owned ? `aria-pressed="${equipped}"` : ''}>${label}</button></article>`;
    }).join('');
    const id = wallet.equipped, spec = WEAPONS[id], stats = weaponStats(id, wallet.upgrades[id]);
    const weaponChip = $('loadout-weapon-chip');
    if (weaponChip) weaponChip.textContent = `武器：${spec.name}`;
    $('weapon-upgrades-title').textContent = `${spec.name} · 独立属性升级`;
    $('weapon-upgrades').innerHTML = spec.tracks.map(track => {
      const level = stats.upgrades[track], maxed = level >= WEAPON_ECONOMY.maxLevel;
      const cost = wallet.upgradeCost(id, track);
      const next = maxed ? null : weaponStats(id, { ...stats.upgrades, [track]: level + 1 });
      const change = maxed ? `${this.weaponTrackValue(stats, track)} · 已满级` : `${this.weaponTrackValue(stats, track)} → ${this.weaponTrackValue(next, track)}`;
      const label = maxed ? '已满级' : wallet.coins < cost ? `升级 ${cost} · 还差 ${cost - wallet.coins} 金币` : `升级 · ${cost} 金币`;
      return `<div class="weapon-upgrade"><div><strong>${this.weaponTrackName(track)} <small>Lv.${level} / ${WEAPON_ECONOMY.maxLevel}</small></strong><span>${change}</span></div><button data-weapon-action="upgrade" data-weapon-id="${id}" data-weapon-track="${track}" ${maxed || wallet.coins < cost ? 'disabled' : ''} aria-label="升级${spec.name}${this.weaponTrackName(track)}，${maxed ? '已满级' : `${cost} 金币`}">${label}</button></div>`;
    }).join('');
  }
  previewMode(mode) {
    this.handlers.previewMode?.(mode);
    $('menu').dataset.preview = mode;
  }
  showLevels() {
    this.previewMode('defense');
    this.screen = 'levels';
    const container = $('level-cards');
    container.replaceChildren();
    LEVELS.forEach((level, i) => {
      const button = document.createElement('button');
      const unlocked = this.progress.isLevelUnlocked(level.id), cleared = this.progress.cleared.includes(level.id);
      button.className = `level-card ${cleared ? 'cleared' : ''}`;
      button.dataset.level = level.id;
      button.disabled = !unlocked;
      const types = Object.keys(ENEMIES).filter(type => level.waves.some(w => w[type] > 0));
      const total = level.waves.reduce((sum, wave) => sum + Object.keys(ENEMIES).reduce((n, type) => n + (wave[type] || 0), 0), 0);
      const status = cleared ? '已通关' : unlocked ? '可挑战' : '未解锁';
      const reward = level.rewardPlant ? `解锁 ${PLANTS[level.rewardPlant].name}` : '最终关';
      button.setAttribute('aria-label', `第 ${i + 1} 关 ${level.name}，${status}，${level.waves.length} 波，${total} 个敌人：${types.map(t => ENEMIES[t].name).join('、')}，${reward}${unlocked ? '' : '，通关上一关后解锁'}`);
      button.innerHTML = `<span class="chapter-number">0${i + 1} <small>${status} ${cleared ? icon('check') : ''}</small></span><strong>${level.name}</strong>`;
      button.addEventListener('click', () => this.showLoadout(level.id));
      container.append(button);
    });
    $('campaign-progress').textContent = `已通关 ${this.progress.cleared.length} / ${LEVELS.length}`;
  }
  raidIllustration(raid) {
    if (raid.tutorial) {
      return `<svg class="raid-scene-svg" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="raid1-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#35254f"/><stop offset="100%" stop-color="#1f2d38"/></linearGradient>
          <linearGradient id="raid1-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5d8051"/><stop offset="100%" stop-color="#314738"/></linearGradient>
          <radialGradient id="raid1-glow" cx="50%" cy="62%" r="48%"><stop offset="0%" stop-color="#c997f5" stop-opacity=".42"/><stop offset="100%" stop-color="#c997f5" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="320" height="120" fill="url(#raid1-sky)"/>
        <circle cx="160" cy="72" r="76" fill="url(#raid1-glow)"/>
        <path d="M0 78L48 64L104 72L168 62L242 70L320 58V120H0Z" fill="#273242" opacity=".7"/>
        <path d="M18 92L160 66L302 92L160 116Z" fill="url(#raid1-ground)" stroke="#9ac97e" stroke-opacity=".35" stroke-width="1.2"/>
        <path d="M98 94Q152 80 218 82" stroke="#e4c6ff" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round" opacity=".78"/>
        <g transform="translate(86 68)">
          <ellipse cx="18" cy="24" rx="20" ry="6" fill="#231a34" opacity=".55"/>
          <path d="M7 22V9C7 3 29 3 29 9V22Z" fill="#7c6896" stroke="#dfc2ff" stroke-opacity=".55" stroke-width="1.2"/>
          <path d="M18 8v8M14 12h8" stroke="#f0dfff" stroke-width="2" stroke-linecap="round"/>
          <circle cx="8" cy="2" r="2" fill="#d9b7f2" opacity=".8"/>
          <circle cx="28" cy="-2" r="1.6" fill="#b9eb65" opacity=".85"/>
        </g>
        <g transform="translate(150 58)">
          <ellipse cx="10" cy="24" rx="12" ry="4" fill="#1b152a" opacity=".5"/>
          <path d="M10 22V2" stroke="#f5e6ff" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M11 3L29 8.5L11 14Z" fill="#c997f5"/>
          <circle cx="10" cy="2" r="2.2" fill="#ffe29a"/>
        </g>
        <g transform="translate(212 66)">
          <ellipse cx="12" cy="22" rx="11" ry="3.5" fill="#1e2b24" opacity=".55"/>
          <path d="M12 20V11" stroke="#7ab352" stroke-width="3" stroke-linecap="round"/>
          <circle cx="12" cy="8" r="6.5" fill="#9bd866"/>
          <circle cx="18" cy="7.5" r="2.8" fill="#63963c"/>
          <circle cx="10" cy="6.5" r="1.3" fill="#21351e"/>
        </g>
      </svg>`;
    }
    return `<svg class="raid-scene-svg" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="raid2-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3c2559"/><stop offset="55%" stop-color="#271c41"/><stop offset="100%" stop-color="#19253b"/></linearGradient>
        <linearGradient id="raid2-peak" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#76569e"/><stop offset="100%" stop-color="#33264c"/></linearGradient>
        <linearGradient id="raid2-frost" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#9fe0ff"/><stop offset="100%" stop-color="#c997f5"/></linearGradient>
        <radialGradient id="raid2-glow" cx="72%" cy="32%" r="42%"><stop offset="0%" stop-color="#9cd8ff" stop-opacity=".4"/><stop offset="55%" stop-color="#c997f5" stop-opacity=".18"/><stop offset="100%" stop-color="#c997f5" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="320" height="120" fill="url(#raid2-sky)"/>
      <circle cx="228" cy="38" r="78" fill="url(#raid2-glow)"/>
      <path d="M-8 120L52 54L104 94L154 42L218 88L276 28L328 96V120Z" fill="#2a1f44" opacity=".82"/>
      <path d="M136 120L226 24L316 120Z" fill="url(#raid2-peak)" stroke="#c7a6f2" stroke-opacity=".32" stroke-width="1"/>
      <path d="M226 24L250 50L236 47L226 57L215 47L202 50Z" fill="#d9ecff" opacity=".72"/>
      <path d="M24 114L88 86L156 90L212 64L276 68L310 114Z" fill="#3a2c57" opacity=".88"/>
      <path d="M46 106C88 104 108 86 152 84C190 82 198 62 226 42" stroke="url(#raid2-frost)" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 4"/>
      <g>
        <circle cx="66" cy="102" r="4.5" fill="#b9eb65" stroke="#1f1630" stroke-width="1.5"/>
        <circle cx="152" cy="84" r="5" fill="#8ad8ff" stroke="#1f1630" stroke-width="1.5"/>
        <circle cx="226" cy="40" r="6" fill="#ffe08a" stroke="#2c1d45" stroke-width="1.8"/>
      </g>
      <g transform="translate(216 12)">
        <path d="M3 16V7L7 10L10 4L13 10L17 7V16Z" fill="#ffe08a" opacity=".92"/>
      </g>
      <circle cx="62" cy="30" r="1.4" fill="#f3dfff" opacity=".75"/>
      <circle cx="116" cy="22" r="1.8" fill="#a8e2ff" opacity=".7"/>
      <circle cx="284" cy="24" r="1.5" fill="#ffe29a" opacity=".8"/>
    </svg>`;
  }
  showRaids() {
    this.previewMode('zombie');
    this.screen = 'raids';
    const container = $('raid-cards');
    container.replaceChildren();
    RAID_LEVELS.forEach((raid, i) => {
      const button = document.createElement('button');
      button.className = `level-card raid-card ${raid.tutorial ? 'raid-card-tutorial' : 'raid-card-challenge'}`;
      button.dataset.raid = raid.id;
      const tags = raid.tutorial
        ? ['林荫道演练', '3 名射手', '无时限']
        : ['三段街区', '寒冰与双发守军', '核心攻防'];
      button.innerHTML = `<div class="raid-card-top"><span class="chapter-number">0${i + 1}</span><span class="raid-badge">${raid.tutorial ? '教学' : '挑战'}</span></div><div class="raid-card-visual" aria-hidden="true">${this.raidIllustration(raid)}</div><div class="raid-card-body"><strong>${raid.name}</strong><div class="raid-tags">${tags.map(tag => `<span>${tag}</span>`).join('')}</div></div><div class="raid-card-cta"><span>${raid.tutorial ? '开始练习' : '开始进攻'}</span>${icon('arrow-up-right')}</div>`;
      button.addEventListener('click', () => this.handlers.start({ mode: 'zombie', raidId: raid.id }));
      container.append(button);
    });
  }
  setBattleMode(mode) {
    if (this.modeShown === mode) return;
    this.modeShown = mode;
    const zombie = mode === 'zombie';
    document.querySelector('.map-panel').hidden = true;
    document.querySelector('.health-panel').hidden = !zombie;
    this.nextMap = 0;
    $('plant-tray').hidden = zombie;
    $('raid-core').hidden = !zombie;
    $('shop-button').hidden = !zombie;
    document.querySelector('.hero-name').textContent = zombie ? '腐木队长' : '荚弹游侠';
    const heroIcon = document.querySelector('.hero-icon');
    heroIcon.classList.toggle('zombie-face', zombie);
    heroIcon.innerHTML = zombie ? '' : icon('sprout');
    document.querySelector('.sun-panel > span').innerHTML = zombie ? icon('grave-soil') : icon('sun');
    document.querySelector('.sun-panel').setAttribute('aria-label', zombie ? '建墓所需墓土' : '阳光');
    document.querySelector('.sun-panel').title = zombie ? '墓土' : '阳光';
    $('energy-limit').hidden = true;
    document.querySelector('.desktop-tip').innerHTML = zombie ? 'WASD 移动 · 左键爪击 · 空格 / Q 冲撞<br>1–4 建墓 · E 占领 / 确认 · X 管理 · B 商店 · R 进攻' : 'WASD 移动 · 鼠标瞄准<br>右键近战 · Q 重击 · 空格闪避 · Esc 暂停';
    $('fire').querySelector('span').innerHTML = zombie ? '' : icon('target');
    $('fire').querySelector('small').textContent = zombie ? '按住撕咬' : '按住开火';
    $('fire').setAttribute('aria-label', zombie ? '按住撕咬植物或核心' : '按住开火');
    $('dash').querySelector('small').innerHTML = zombie ? '冲撞 <kbd>SPACE / Q</kbd>' : '闪避 <kbd>SPACE</kbd>';
    $('heavy').hidden = zombie;
    $('melee').hidden = zombie;
    $('interact').hidden = !zombie;
    document.querySelector('#pause h2').textContent = '设置';
    $('respawn').querySelector('span').textContent = zombie ? '尸群重新集结' : '重新发芽中';
    $('respawn').querySelector('small').textContent = zombie ? '5 秒后复活 · 军队继续推进' : '你的植物仍在守护庭院';
    $('restart-pause').textContent = zombie ? '重启街区战役' : '重新开始';
    document.querySelector('.wave-panel').classList.remove('time-low');
    $('restart-result').innerHTML = `${zombie ? '重玩街区战役' : '重玩本关'} <span>${icon('arrow-up-right')}</span>`;
    $('back-menu').textContent = zombie ? '返回战役选择' : '返回选关';
    $('result-menu').textContent = zombie ? '返回战役选择' : '返回选关';
    if (!zombie) { this.graveManagementOpen = false; this.shopOpen = false; $('raid-rest').hidden = true; }
    $('hud').insertBefore($('raid-core'), $('raid-rest'));
  }
  toggleGraveManagement() {
    if (this.touch) {
      if (this.shopOpen && this.shopTab === 'manage') this.toggleShop();
      else this.openShop('manage');
      return;
    }
    if (this.game.mode !== 'zombie' || !['combat', 'rest'].includes(this.game.state)) return;
    this.game.closeShop();
    this.graveManagementOpen = !this.graveManagementOpen;
    this.shopOpen = false;
  }
  toggleShop(tab) {
    if (tab && this.shopOpen) { this.selectShopTab(tab); return; }
    if (this.shopOpen) { this.game.closeShop(); this.shopOpen = false; return; }
    this.openShop(tab);
  }
  openShop(tab) {
    if (!this.game.openShop()) return;
    this.graveManagementOpen = false;
    this.game.cancelPlant();
    this.shopOpen = true;
    this.shopGraveId = null;
    this.shopFeedback = '';
    $('shop-overlay').hidden = false;
    if (this.touch) this.selectShopTab(tab || (this.game.tutorial?.step === 'shop' ? 'supplies' : this.shopTab));
    this.renderShop();
    (this.game.tutorial?.step === 'shop' ? $('buy-shield') : $('shop-close')).focus();
  }
  selectShopTab(tab) {
    if (!this.touch || !this.shopOpen || !['supplies', 'manage'].includes(tab)) return;
    this.shopTab = tab;
    for (const name of ['supplies', 'manage']) {
      const selected = name === tab;
      $(`shop-${name}`).hidden = !selected;
      $(`shop-tab-${name}`).setAttribute('aria-selected', String(selected));
      $(`shop-tab-${name}`).tabIndex = selected ? 0 : -1;
    }
    $('grave-management').hidden = tab !== 'manage';
    if (tab === 'manage') this.renderGraveManagement();
  }
  chooseGrave(type) {
    if (this.graveManagementOpen || this.shopOpen) {
      if (this.handlers.closePanels) this.handlers.closePanels();
      else { this.graveManagementOpen = false; this.game.closeShop(); this.shopOpen = false; }
    }
    return this.game.selectGrave(type);
  }
  purchaseShopItem(id) {
    if (!this.shopOpen || !Object.hasOwn(RAID_SHOP_ITEMS, id)) return false;
    this.handlers?.gesture?.();
    const options = id === 'fertilizer' ? { graveId: this.shopGraveId } : {};
    if (!this.game.buyShopItem(id, options)) {
      this.shopFeedback = this.game.shopItemStatus(id, options).reason || '当前无法购买';
      this.renderShop();
      return false;
    }
    if (this.handlers?.closePanels) this.handlers.closePanels();
    else { this.game.closeShop(); this.shopOpen = false; }
    return true;
  }
  trapShopFocus(e) {
    if (e.key !== 'Tab') return;
    const controls = [...$('shop-overlay').querySelectorAll('button:not(:disabled), select:not(:disabled)')]
      .filter(node => !node.closest?.('[hidden]') && node.tabIndex !== -1 && (!node.getClientRects || node.getClientRects().length > 0));
    const first = controls[0], last = controls[controls.length - 1];
    if (!first) return;
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  setLoadoutStep(step) {
    this.loadoutStep = step === 'plants' ? 'plants' : 'weapon';
    const isPlants = this.loadoutStep === 'plants';
    $('loadout-panel-weapon').hidden = isPlants;
    $('loadout-panel-plants').hidden = !isPlants;
    $('loadout-back').hidden = isPlants;
    $('loadout-next').hidden = isPlants;
    $('loadout-prev').hidden = !isPlants;
    $('loadout-start').hidden = !isPlants;
    const modal = document.querySelector('#loadout .campaign-modal');
    if (modal) modal.scrollTop = 0;
  }
  showLoadout(id) {
    if (!this.progress.isLevelUnlocked(id)) return;
    this.screen = 'loadout';
    this.selectedLevel = id;
    this.draft = this.progress.normalizeLoadout(this.progress.loadout);
    this.renderArmory();
    const container = $('loadout-cards');
    container.replaceChildren();
    for (const [type, plant] of Object.entries(PLANTS)) {
      const button = document.createElement('button');
      button.className = 'loadout-card';
      button.dataset.loadoutPlant = type;
      button.disabled = !this.progress.unlockedPlants.includes(type);
      const reward = LEVELS.find(l => l.rewardPlant === type);
      button.innerHTML = `${this.plantArt(type)}<strong>${plant.name}</strong><p>${plant.role}</p><small>${button.disabled ? `通关第 ${LEVELS.indexOf(reward) + 1} 关解锁` : '点击加入阵容'}</small>`;
      button.addEventListener('click', () => {
        if (this.draft.includes(type)) this.draft = this.draft.filter(t => t !== type);
        else if (this.draft.length < 5) this.draft.push(type);
        else { $('loadout-hint').textContent = '阵容已满，请先取消一株植物'; return; }
        this.updateLoadout();
      });
      container.append(button);
    }
    this.updateLoadout();
    this.setLoadoutStep('weapon');
  }
  updateLoadout() {
    const required = Math.min(5, this.progress.unlockedPlants.length);
    const ready = this.draft.length === required;
    $('loadout-hint').textContent = '';
    const countBadge = $('loadout-count-badge');
    if (countBadge) {
      countBadge.textContent = `已选 ${this.draft.length} / ${required}`;
      countBadge.classList.toggle('is-complete', ready);
    }
    $('loadout-start').disabled = !ready;
    for (const card of document.querySelectorAll('[data-loadout-plant]')) {
      const selected = this.draft.includes(card.dataset.loadoutPlant);
      card.classList.toggle('selected', selected);
      card.setAttribute('aria-pressed', String(selected));
      if (!card.disabled) card.querySelector('small').textContent = selected ? '已选' : '点击加入阵容';
    }
  }
  buildTray() {
    const container = document.querySelector('.plant-cards'), shovel = $('shovel');
    container.replaceChildren();
    this.game.loadout.forEach((type, i) => {
      const button = document.createElement('button');
      button.className = 'plant-card';
      button.dataset.plant = type;
      button.setAttribute('aria-label', `种植${PLANTS[type].name}`);
      button.title = PLANTS[type].role;
      button.innerHTML = `<kbd>${i + 1}</kbd>${this.plantArt(type)}<strong>${PLANTS[type].name}</strong><small>${icon('sun')} <b class="cost">${PLANTS[type].cost}</b></small>`;
      container.append(button);
    });
    container.append(shovel);
    this.selected = this.game.loadout[0];
  }
  consume(events) {
    for (const e of events) {
      if (e.type === 'hurt') this.flash = .2;
      if (e.type === 'hit' && e.source === 'player') this.hitTime = .1;
      if (e.type === 'wave') {
        this.notice = `第 ${e.wave} 波来袭 · 守住庭院`;
        this.noticeTime = 3;
      }
      if (e.type === 'waveCleared' && this.game.mode === 'defense') {
        this.notice = `第 ${e.wave} 波已清空 · +${WEAPON_ECONOMY.waveReward} 金币`;
        this.noticeTime = 3;
      }
      if (e.type === 'respawn') {
        this.notice = this.game.mode === 'zombie' ? '尸群重新集结 · 寻找突破口' : '重新发芽 · 回到防线';
        this.noticeTime = 2;
      }
      if (e.type === 'start') {
        this.setBattleMode(this.game.mode);
        if (this.game.mode !== 'zombie') this.buildTray();
        this.newReward = null;
        this.notice = this.game.mode === 'zombie' ? this.game.raid.tutorial ? '尸军入门 · 跟着 5 步提示练习' : '先在营地墓位建墓 · 沿街道攻下A7 林荫道' : '你是最机动的防线 · 先种一株光铃花';
        this.noticeTime = 6;
        this.lastOffers = '';
        this.lastResult = '';
        this.helpOpen = false;
        this.graveManagementOpen = false;
        this.shopOpen = false;
        this.graveListKey = null;
        this.objectivesKey = '';
      }
      if (e.type === 'territoryCaptured' || e.type === 'capture') {
        this.notice = '领地已占领 · 前线建墓缩短增援距离';
        this.noticeTime = 4;
      }
      if (e.type === 'regionStart') {
        this.notice = `${this.regionName(e.regionId)} · 前线建墓，让增援更快抵达`;
        this.noticeTime = 4;
      }
      if (e.type === 'won' && this.game.mode !== 'zombie') {
        this.newReward = this.progress.complete(e.levelId);
      }
    }
  }
  setReason(reason) {
    if (this.nodes['pause-reason']) this.nodes['pause-reason'].textContent = reason;
  }
  renderQuality() {
    const quality = this.handlers?.getQuality?.();
    if (!quality) return;
    for (const id of ['quality-home', 'quality-pause']) {
      const select = $(id);
      if (select && select.value !== quality.selection) select.value = quality.selection;
    }
    const names = { low: '流畅', medium: '均衡', high: '高清' };
    const current = quality.selection === 'auto' ? `自动当前：${names[quality.level]}` : names[quality.level];
    const details = quality.level === 'high' ? '抗锯齿 + 动态阴影' : '抗锯齿已开启';
    const status = `${current} · ${details} · 即时生效`;
    const node = $('quality-status');
    if (node && node.textContent !== status) node.textContent = status;
  }
  advanceFeedback(dt) {
    this.flash = Math.max(0, this.flash - dt);
    this.hitTime = Math.max(0, this.hitTime - dt);
    this.noticeTime = Math.max(0, this.noticeTime - dt);
  }
  syncTouchLayout() {
    const touch = document.body.classList.contains('touch');
    if (touch === this.touch) return;
    this.touch = touch;
    if (touch) {
      $('shop-manage').append($('grave-management'));
    } else {
      $('hud').insertBefore($('grave-management'), $('shop-overlay'));
      $('shop-supplies').hidden = false;
      $('shop-manage').hidden = true;
    }
    $('hud').insertBefore($('raid-core'), $('raid-rest'));
  }
  syncDefenseHudLayout() {
    const compact = this.touch && this.game.mode !== 'zombie' && innerWidth >= innerHeight;
    if (compact === this.mobileDefenseHud) return;
    this.mobileDefenseHud = compact;
    document.body.classList.toggle('mobile-defense-hud', compact);
    const header = document.querySelector('.hud-top'), tray = $('plant-tray');
    if (compact) {
      header.append(tray);
      this.refreshDefenseHeader();
    } else {
      document.querySelector('.bottom-ui').insertBefore(tray, document.querySelector('.actions'));
      header.classList.remove('compact-rows');
      document.body.style.removeProperty('--defense-header-bottom');
      this.defenseHeaderBottom = null;
    }
  }
  refreshDefenseHeader() {
    if (!this.mobileDefenseHud) return;
    const header = document.querySelector('.hud-top');
    if (!header.getClientRects().length) return;
    header.classList.toggle('compact-rows', header.getBoundingClientRect().width < 480);
    const bottom = Math.ceil(header.getBoundingClientRect().bottom);
    if (bottom === this.defenseHeaderBottom) return;
    this.defenseHeaderBottom = bottom;
    document.body.style.setProperty('--defense-header-bottom', `${bottom}px`);
  }
  render(dt, view, portrait) {
    this.syncTouchLayout();
    this.renderQuality();
    const g = this.game,
      p = g.player,
      n = this.nodes;
    const zombie = g.mode === 'zombie';
    if (this.shopOpen && !g.shopPaused) this.shopOpen = false;
    $('battle-weapon').hidden = false;
    $('battle-weapon').textContent = zombie ? `爪击 ${p.clawsEquipped ? RAID_SHOP_ITEMS.claws.damage : ZOMBIE_CONFIG.clawDamage}${p.bootsEquipped ? ` · ${RAID_SHOP_ITEMS.boots.name}` : ''}` : g.weapon.name;
    this.setBattleMode(g.mode);
    document.body.classList.toggle('zombie-mode', zombie && g.state !== 'menu');
    document.body.classList.toggle('zombie-tutorial', zombie && Boolean(g.raid.tutorial) && g.state !== 'menu');
    $('raid-tutorial').hidden = !zombie || !g.raid.tutorial;
    this.syncDefenseHudLayout();
    document.body.classList.toggle('weapon-health-fallback', this.mobileDefenseHud && (!!g.placement || p.hp <= 0));
    document.body.classList.toggle('raid-selection', g.state === 'menu' && this.screen === 'raids');
    document.body.classList.toggle('raid-resting', zombie && g.state === 'rest');
    if (g.state === 'menu' || ['won', 'lost'].includes(g.state)) { this.graveManagementOpen = false; g.closeShop(); this.shopOpen = false; }
    const managing = this.graveManagementOpen || this.touch && this.shopOpen && this.shopTab === 'manage';
    $('grave-management').hidden = !zombie || !managing || g.paused || portrait;
    $('shop-overlay').hidden = !zombie || !this.shopOpen || g.paused || portrait;
    $('shop-button').hidden = !zombie || !['combat', 'rest'].includes(g.state);
    $('shop-button').disabled = (!g.running && !g.shopPaused) || g.paused || p.hp <= 0;
    $('shop-button').setAttribute('aria-expanded', String(this.shopOpen));
    document.body.classList.toggle('shop-open', zombie && this.shopOpen);
    document.body.classList.toggle('grave-management-open', zombie && this.graveManagementOpen);
    document.body.classList.toggle('grave-placement', zombie && g.placement?.type === 'grave');
    this.renderGraveBar(portrait);
    this.advanceFeedback(g.running ? dt : 0);
    $('damage-flash').classList.toggle('show', this.flash > 0);
    $('hit-marker').classList.toggle('show', this.hitTime > 0);
    n.menu.hidden = g.state !== 'menu' || this.screen !== 'home';
    $('levels').hidden = g.state !== 'menu' || this.screen !== 'levels';
    $('raids').hidden = g.state !== 'menu' || this.screen !== 'raids';
    $('loadout').hidden = g.state !== 'menu' || this.screen !== 'loadout';
    const showHud = n.hud.hidden && g.state !== 'menu';
    n.hud.hidden = g.state === 'menu';
    if (showHud) this.refreshDefenseHeader();
    n.help.hidden = !this.helpOpen;
    n.pause.hidden = !g.paused || portrait;
    $('pause-button').setAttribute('aria-expanded', String(!n.pause.hidden));
    n.upgrade.hidden = g.state !== 'upgrade' || g.paused;
    n.result.hidden = !['won', 'lost'].includes(g.state);
    n.rotate.hidden = !portrait;
    n['player-hp'].textContent = `${Math.ceil(p.hp)} / ${p.maxHP}`;
    n['player-bar'].style.width = `${Math.max(0, p.hp / p.maxHP) * 100}%`;
    if (zombie) this.renderRaid();
    else {
      n.wave.classList.remove('status-text');
      n.wave.innerHTML = `${String(g.state === 'prepare' ? Math.min(g.level.waves.length, g.wave + 1) : Math.max(1, g.wave)).padStart(2, '0')} <small>/ ${String(g.level.waves.length).padStart(2, '0')}</small>`;
      $('current-level').textContent = `${LEVELS.indexOf(g.level) + 1} · ${g.level.name}`;
      n.remaining.textContent = g.state === 'prepare' ? this.mobileDefenseHud ? `${Math.max(1, Math.ceil(g.preparation))}秒后` : '准备防线' : g.state === 'upgrade' ? '本波已清空' : `剩余 ${g.remaining}`;
      n['sun-count'].textContent = g.sun;
    }
    this.renderSound();
    const hideAnnouncement = g.placement || this.graveManagementOpen || this.shopOpen || zombie && (g.raid.tutorial || g.state === 'rest' || p.hp <= 0) || this.mobileDefenseHud && g.state === 'prepare';
    n.announcement.textContent = hideAnnouncement ? '' : !zombie && g.state === 'prepare' ? `下一波 ${Math.max(1, Math.ceil(g.preparation))} 秒后到达` : this.noticeTime > 0 ? this.notice : '';
    n.toast.textContent = !g.placement && !this.graveManagementOpen && !this.shopOpen && (!zombie || p.hp > 0) && g.messageTime > 0 ? g.message : '';
    n.respawn.hidden = p.hp > 0 || !g.running;
    if (p.hp <= 0) n.respawn.querySelector('b').textContent = Math.max(1, Math.ceil(p.deadTime));
    n['placement-controls'].hidden = !g.placement || !g.running;
    n.crosshair.hidden = Boolean(g.placement) || this.shopOpen || this.graveManagementOpen || p.hp <= 0;
    if (g.placement) {
      const status = g.placementStatus();
      n['placement-label'].textContent = status.reason;
      n['placement-controls'].classList.toggle('invalid', !status.valid);
      n['plant-confirm'].disabled = !status.valid;
      n['plant-confirm'].textContent = g.placement.type === 'grave' ? '建在这里' : g.placement.type === 'shovel' ? '铲除这株' : '种在这里';
    }
    $('shovel').classList.toggle('selected', g.placement?.type === 'shovel');
    $('shovel').setAttribute('aria-pressed', String(g.placement?.type === 'shovel'));
    for (const card of document.querySelectorAll('[data-plant]')) {
      const type = card.dataset.plant;
      card.querySelector('.cost').textContent = g.cost(type);
      card.classList.toggle('unaffordable', g.sun < g.cost(type));
      card.classList.toggle('selected', g.placement?.type === type);
    }
    for (const key of zombie ? ['dash'] : ['melee', 'heavy', 'dash']) {
      const button = $(key),
        value = p[key] || 0;
      button.classList.toggle('on-cooldown', value > 0);
      button.querySelector('.cooldown').textContent = value >= 1 ? Math.ceil(value) : value.toFixed(1);
      button.setAttribute('aria-label', `${zombie ? '冲撞' : key === 'heavy' ? '重击' : key === 'dash' ? '闪避' : '近战'}${value > 0 ? ` 冷却 ${value.toFixed(1)} 秒` : ''}`);
    }
    if (g.state === 'upgrade') {
      const key = `${g.wave}:${g.offers.map(u => u.id).join(',')}`;
      if (key !== this.lastOffers) {
        this.lastOffers = key;
        this.upgradeGuard.open();
        const container = $('upgrade-cards');
        container.replaceChildren();
        for (const upgrade of g.offers) {
          const card = document.createElement('button');
          card.className = `upgrade-card ${upgrade.color}`;
          card.innerHTML = `<span class="upgrade-icon">${icon(upgrade.icon)}</span><h3>${upgrade.title}</h3><p>${upgrade.detail}</p><span class="choose-label">选择成长 ${icon('arrow-up-right')}</span>`;
          let pointerSelection = false;
          card.addEventListener('pointerdown', e => {
            pointerSelection = e.button === 0 && this.upgradeGuard.allowsPointer(e.pointerId);
          });
          card.addEventListener('pointercancel', () => pointerSelection = false);
          card.addEventListener('click', e => {
            const allowed = e.detail === 0 ? this.upgradeGuard.ready() : pointerSelection;
            pointerSelection = false;
            if (!allowed) return;
            this.handlers.gesture();
            if (g.chooseUpgrade(upgrade.id)) {
              this.upgradeGuard.close();
              this.handlers.clear();
            }
          });
          container.append(card);
        }
      }
      const ready = this.upgradeGuard.ready();
      n.upgrade.classList.toggle('input-locked', !ready);
      $('upgrade-hint').textContent = `${ready ? '选择一项成长，继续守护庭院' : '松开射击，稍候选择成长'} · 本波 +${WEAPON_ECONOMY.waveReward} 金币已入账`;
      for (const card of document.querySelectorAll('.upgrade-card')) card.setAttribute('aria-disabled', String(!ready));
    } else this.upgradeGuard.close();
    const resultKey = `${g.mode}:${g.state}`;
    if (['won', 'lost'].includes(g.state) && this.lastResult !== resultKey) {
      this.lastResult = resultKey;
      const win = g.state === 'won';
      let stats;
      if (zombie) {
        const occupied = Object.entries(g.regionStates || {}).filter(([id, state]) => id !== 'camp' && state === 'owned').length;
        const tutorial = Boolean(g.raid.tutorial), next = RAID_LEVELS[RAID_LEVELS.findIndex(raid => raid.id === g.raid.id) + 1];
        $('result-title').textContent = win ? `${g.raid.name} · ${tutorial ? '教学完成' : '街区已占领'}` : tutorial ? '再练一次，跟随步骤完成教学' : '推进受阻';
        $('next-level').hidden = !win || !next;
        $('next-level').innerHTML = next ? `进入第二关 · ${next.name} ${icon('arrow-up-right')}` : '教学完成';
        stats = [['占领领地', `${occupied} / ${tutorial ? 1 : 3}`], ['建造墓地', g.stats.gravesBuilt || 0], ['产出尸军', g.stats.summoned || 0], ['拆掉守军', g.stats.plantsDestroyed || 0]];
      } else {
        $('result-title').textContent = win ? g.level === LEVELS.at(-1) ? '六关全部通关！' : `${g.level.name} · 防守成功` : '防线失守';
        $('next-level').innerHTML = `下一关配队 ${icon('arrow-up-right')}`;
        $('next-level').hidden = !win || g.level === LEVELS.at(-1);
        stats = [['击杀敌人', g.stats.kills], ['种下植物', g.stats.planted], ['玩家伤害', Math.round(g.stats.playerDamage)], ['植物伤害', Math.round(g.stats.plantDamage)]];
        stats.push(['本局金币', `+${this.weapons.runCoins}`], ['金币余额', this.weapons.coins]);
      }
      $('result-stats').innerHTML = stats.map(([name, value]) => `<div><small>${name}</small><strong>${value}</strong></div>`).join('');
    }
    if (!zombie) {
      this.nextMap -= dt;
      if (this.nextMap <= 0) {
        this.nextMap = .1;
        this.drawMap();
      }
    }
    if (!n.debug.hidden) n.debug.textContent = `${Math.round(view.fps)} FPS · ${view.renderer.info.render.calls} draws · ${Math.round(view.renderer.info.render.triangles / 1000)}k triangles · ${view.quality}\n敌 ${g.enemies.length} / 植 ${g.plants.length} / 弹 ${g.projectiles.length}`;
    this.renderGuidance(view, portrait);
    this.renderGraveLabels(view, portrait);
    this.renderRespawnLayout(portrait);
  }
  formatTime(value) {
    const seconds = Math.max(0, Math.ceil(value || 0));
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  }
  buildGraveBar() {
    const slots = $('grave-bar-slots');
    slots.replaceChildren(...Object.entries(GRAVES).map(([type, spec], index) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'plant-card grave-card';
      slot.dataset.graveOption = type;
      slot.innerHTML = `<kbd>${index + 1}</kbd><span class="grave-art grave-${type}" aria-hidden="true"><i></i><b></b></span><strong>${spec.name}</strong><small><span class="price">墓土 <b class="cost"></b></span><span class="locked-note">待解锁</span></small>`;
      return slot;
    }));
  }
  renderGraveBar(portrait) {
    const g = this.game, tutorial = Boolean(g.raid?.tutorial);
    const freeSlots = (g.map || MOUNTAIN_MAP).graveSlots.filter(slot => g.regionStates?.[slot.regionId] === 'owned' && !g.graves?.some(grave => grave.slotId === slot.id));
    const available = g.mode === 'zombie' && g.running && g.player.hp > 0 && !portrait && !g.paused &&
      !this.shopOpen && !this.graveManagementOpen && ['combat', 'rest'].includes(g.state);
    $('grave-bar').hidden = !available;
    $('shop-button').classList.toggle('build-ready', available && g.state === 'rest' && freeSlots.length > 0);
    // 收起时也保持卡片状态最新，重新出现时不会闪一帧旧数据
    const graves = g.graves || [], limit = ZOMBIE_CONFIG.graveLimit || 6, full = graves.length >= limit;
    $('grave-bar-summary').textContent = `已建 ${graves.length}/${limit} · 兵力 ${g.population || 0}/${g.maxPopulation || ZOMBIE_CONFIG.populationMax}`;
    for (const slot of $('grave-bar-slots').children) {
      const type = slot.dataset.graveOption, spec = GRAVES[type], unlocked = (g.unlockedGraves || []).includes(type);
      const selected = g.placement?.type === 'grave' && g.placement.graveType === type;
      const blocked = !unlocked ? tutorial ? '正式关开放' : type === 'football' ? '占领A7 林荫道后解锁' : '占领A6 路口后解锁'
        : full ? '墓地已满' : g.energy < spec.cost ? '墓土不足' : '';
      slot.querySelector('.cost').textContent = spec.cost;
      slot.classList.toggle('locked', !unlocked);
      slot.classList.toggle('unaffordable', unlocked && g.energy < spec.cost);
      slot.classList.toggle('selected', selected);
      slot.disabled = !unlocked || g.paused || g.player.hp <= 0;
      slot.setAttribute('aria-pressed', String(selected));
      slot.setAttribute('aria-label', `建造${spec.name}，${spec.cost} 墓土，每 ${spec.interval} 秒自动出兵，占 ${spec.population} 兵力${blocked ? `，${blocked}` : ''}`);
      slot.title = unlocked ? `${spec.name} · ${spec.cost} 墓土 · ${spec.interval} 秒出兵` : `${spec.name} · ${blocked}`;
    }
  }
  renderRaid() {
    const g = this.game;
    const tutorial = Boolean(g.raid.tutorial), rest = g.state === 'rest', fort = !tutorial && g.activeRegionId === 'fort';
    $('fire').querySelector('small').textContent = tutorial ? '按住爪击' : '按住撕咬';
    $('fire').setAttribute('aria-label', tutorial ? '按住爪击射手' : '按住撕咬植物或核心');
    $('restart-pause').textContent = tutorial ? '重启教学关' : '重启街区战役';
    this.nodes.wave.textContent = tutorial ? '教学无时限' : this.formatTime(rest ? g.restTimeLeft : g.raidTimeLeft);
    this.nodes.wave.classList.toggle('status-text', tutorial);
    $('current-level').textContent = tutorial ? '尸军入门 · 林荫道教学' : rest && !this.touch ? '占领后休整' : this.regionName(g.activeRegionId);
    this.nodes.remaining.textContent = rest ? '建墓调整 · 可提前进攻' : `进攻 ${Math.min(tutorial ? 1 : 3, (g.stageIndex || 0) + 1)} / ${tutorial ? 1 : 3} · 尸军 ${g.enemies.filter(e => e.hp > 0).length}`;
    this.nodes['sun-count'].textContent = Math.floor(g.energy);
    document.querySelector('.sun-panel').title = `墓土 ${Math.floor(g.energy)}`;
    document.querySelector('.wave-panel').classList.toggle('time-low', !tutorial && !rest && g.raidTimeLeft <= 30);
    $('raid-territory').textContent = this.regionName(g.activeRegionId);
    const firepower = ZOMBIE_CONFIG.regionDamageFactors?.[g.activeRegionId] || 1;
    $('raid-stage').textContent = tutorial ? 'A6 林荫道' : `火力 ${firepower}×`;
    $('raid-stage').title = tutorial ? '教学关 · 3 名普通射手 · 占领旗点即可完成' : `第 ${(g.stageIndex || 0) + 1} / 3 领地 · 守军火力 ${firepower} 倍`;
    const directive = g.directive;
    const distance = directive?.target ? Math.hypot(directive.target.x - g.player.x, (directive.target.y || 0) - (g.player.y || 0), directive.target.z - g.player.z) : null;
    $('raid-directive').dataset.kind = directive?.kind || '';
    $('raid-directive').dataset.tutorial = String(Boolean(g.raid.tutorial));
    $('directive-label').textContent = this.touch && directive?.kind === 'capture' ? '占领旗点' : this.touch && rest ? '休整 · 可建墓或继续进攻' : directive?.label || '沿唯一街道进攻';
    const hint = this.touch ? directive?.touchHint : directive?.hint;
    const distanceLabel = distance !== null ? `${Math.ceil(distance)} 米` : '';
    const status = !directive ? tutorial ? '跟随 5 步提示练习' : '跟随目标光柱逐级沿街' : directive.kind === 'move' ? '先练习移动' : directive.kind === 'shop' ? '购买补给后立即生效' : directive.kind === 'build' ? '紫色墓位 · 建墓自动出兵' : directive.kind === 'attack' ? `剩 ${directive.remaining} 个目标` : directive.kind === 'core' ? `剩 ${directive.remaining} 层护甲` : directive.kind === 'capture' ? '旗点 · 按住 E / 占领 3 秒' : `休整 ${Math.ceil(directive.remaining)} 秒 · 前线建墓`;
    $('directive-meta').textContent = this.touch && hint ? [distanceLabel, hint].filter(Boolean).join(' · ') : [status, distanceLabel, hint].filter(Boolean).join(' · ');
    const objectiveSummary = (g.objectives || []).map(objective => `${objective.done ? '已完成' : '未完成'}：${objective.label}`).join('；');
    $('directive-meta').title = objectiveSummary;
    $('raid-directive').setAttribute('aria-label', `下一步：${$('directive-label').textContent}。${$('directive-meta').textContent}。本领地目标：${objectiveSummary}`);
    this.renderTutorial();
    const objectiveKey = JSON.stringify(g.objectives || []);
    if (objectiveKey !== this.objectivesKey) {
      this.objectivesKey = objectiveKey;
      $('raid-objectives').replaceChildren(...(g.objectives || []).filter(objective => !['capture', 'core'].includes(objective.id)).map(objective => {
        const item = document.createElement('div');
        item.className = objective.done ? 'complete' : '';
        item.innerHTML = `${icon(objective.done ? 'check' : 'circle')} `;
        item.append(document.createTextNode(objective.label));
        item.setAttribute('aria-label', `${objective.done ? '已完成' : '未完成'}：${objective.label}`);
        return item;
      }));
    }
    const interaction = g.interaction || {};
    const capture = interaction.kind === 'capture';
    const duration = interaction.duration || g.captureDuration || 3;
    const captureProgress = interaction.progress ?? g.captureProgress ?? 0;
    $('capture-status').hidden = fort || rest || directive?.kind !== 'capture' || this.touch && captureProgress <= 0;
    $('capture-label').textContent = captureProgress > 0 ? `占领中 ${captureProgress.toFixed(1)} / ${duration} 秒` : interaction.reason || '清除关键守军 · 靠近旗点占领';
    $('capture-bar').style.width = `${Math.min(1, captureProgress / duration) * 100}%`;
    $('interact').hidden = rest || fort || Boolean(g.placement) || !capture || directive?.kind !== 'capture';
    $('interact').disabled = !interaction.available || !g.running || g.player.hp <= 0;
    $('interact').setAttribute('aria-label', interaction.available ? `按住占领${this.regionName(g.activeRegionId)} ${duration} 秒` : interaction.reason || '当前领地暂不可占领');
    $('interact').classList.toggle('capturing', captureProgress > 0);
    $('interact').querySelector('small').innerHTML = captureProgress > 0 ? `占领 ${captureProgress.toFixed(1)} 秒` : '按住占领 <kbd>E</kbd>';
    $('core-objective').hidden = tutorial || !fort || directive?.kind !== 'core';
    const layers = Math.max(0, Math.ceil(g.base.hp));
    $('core-layers').textContent = `护甲 ${layers} / ${g.base.maxHP}`;
    $('core-shields').setAttribute('aria-label', `核心剩余 ${layers} 层护甲`);
    for (const [i, shield] of [...$('core-shields').children].entries()) shield.classList.toggle('broken', i >= layers);
    const progress = Math.max(0, Math.min(g.coreBiteDuration, g.coreBiteProgress || 0));
    $('core-bite-bar').style.width = `${progress / g.coreBiteDuration * 100}%`;
    $('core-bite-label').textContent = layers === 0 ? '核心已攻破' : progress > 0 ? `正在啃咬 ${progress.toFixed(1)} / ${g.coreBiteDuration} 秒` : (g.objectives || []).some(objective => objective.id === 'defenders' && !objective.done) ? '先清关键守军 · 再啃咬核心' : '可按住助攻';
    $('raid-core').classList.toggle('biting', progress > 0);
    $('raid-replant').hidden = tutorial;
    $('raid-replant').textContent = rest ? '新领地墓位开放 · 墓地出兵、尸军集结' : '沿街道前进 · 黄色目标 · 紫色墓位';
    $('raid-rest').hidden = !rest || g.paused || this.graveManagementOpen || this.shopOpen || Boolean(g.placement);
    $('raid-rest-label').textContent = `休整 ${Math.max(0, Math.ceil(g.restTimeLeft || 0))} 秒 · 尸军集结、继续出兵`;
    $('raid-rest').style.top = this.touch && g.raid.tutorial ? `${document.querySelector('.hud-top').getBoundingClientRect().bottom + 8}px` : '';
    const graves = g.graves || [], active = graves.filter(grave => grave.active).length;
    $('grave-capacity').textContent = `已建 ${graves.length}/${ZOMBIE_CONFIG.graveLimit || 6}`;
    $('grave-manage-button').setAttribute('aria-expanded', String(this.graveManagementOpen));
    $('grave-management-summary').textContent = `已建造 ${graves.length}/${ZOMBIE_CONFIG.graveLimit || 6} · 出兵名额 ${active}/${ZOMBIE_CONFIG.productionLimit || 6} · 兵力 ${g.population || 0}/${g.maxPopulation || ZOMBIE_CONFIG.populationMax}`;
    this.renderGraveSummary();
    if (this.graveManagementOpen || this.touch && this.shopOpen && this.shopTab === 'manage') this.renderGraveManagement();
    this.renderShop();
  }
  renderTutorial() {
    const g = this.game, tutorial = g.tutorial;
    const panel = $('raid-tutorial');
    panel.hidden = !g.raid.tutorial || !tutorial;
    if (panel.hidden) return;
    const steps = ['move', 'build', 'shop', 'attack', 'capture'];
    const names = ['移动', '建墓', '购物', '爪击', '占领'];
    const index = tutorial.step === 'complete' ? steps.length : Math.max(0, steps.indexOf(tutorial.step));
    const title = index === steps.length ? '5 / 5 · 教学完成' : `${index + 1} / 5 · ${names[index]}`;
    let action = '';
    if (tutorial.step === 'move') action = this.touch ? '在木栅栏内，拖动左下摇杆走向紫色墓位。右侧滑动转向。' : '在木栅栏内，按 WASD 走向紫色墓位。移动鼠标转向。';
    if (tutorial.step === 'build') action = g.placement ? this.touch ? '走近紫色墓位，点击「建在这里」确认。' : '走近紫色墓位，按 E 或点击「建在这里」确认。' : this.touch ? '点底部「普通墓」图标；走近紫色墓位后点「建在这里」。' : '按 1 选择普通墓，走近紫色墓位，按 E 确认。';
    if (tutorial.step === 'shop') action = this.touch ? '点顶部「商店」→「补给」→「装备盾牌」，商品买完立即生效。' : '按 B 打开商店，点击「装备盾牌」购买，买完立即生效。';
    if (tutorial.step === 'attack') action = tutorial.firstClawHit ? this.touch ? '继续靠近射手，按住右下「爪击」；尸军会一起清除 3 名射手。' : '继续靠近射手，按住鼠标左键爪击；尸军会一起清除 3 名射手。' : this.touch ? `靠近射手至 ${ZOMBIE_CONFIG.clawRange} 米内，滑动右侧对准，按住右下「爪击」。` : `靠近射手至 ${ZOMBIE_CONFIG.clawRange} 米内，用准星对准，按住鼠标左键爪击。`;
    if (tutorial.step === 'capture') action = this.touch ? '3 名射手已清除。走近亮起的旗点，按住「占领」3 秒通关。' : '3 名射手已清除。走近亮起的旗点，按住 E 3 秒通关。';
    if (tutorial.step === 'complete') action = '入门练习完成，可以挑战第二关A 区推进战。';
    panel.dataset.step = tutorial.step;
    if ($('tutorial-title').textContent !== title) $('tutorial-title').textContent = title;
    if ($('tutorial-action').textContent !== action) $('tutorial-action').textContent = action;
    $('tutorial-note').textContent = index < 3 ? '安心练习 · 射手暂不攻击' : tutorial.step === 'attack' && !tutorial.firstClawHit ? '先亲手命中一次，尸军再加入进攻' : tutorial.step === 'attack' ? `剩余 ${g.plants.filter(plant => plant.hp > 0 && plant.regionId === g.activeRegionId).length} 名射手` : '占领这A6 林荫道即可完成教学';
    for (const [i, item] of [...$('tutorial-steps').children].entries()) {
      item.classList.toggle('complete', i < index);
      item.classList.toggle('current', i === index);
      item.querySelector('b').textContent = i < index ? '✓' : String(i + 1);
      item.setAttribute('aria-label', `${names[i]}：${i < index ? '已完成' : i === index ? '当前步骤' : '待完成'}`);
      if (i === index) item.setAttribute('aria-current', 'step'); else item.removeAttribute('aria-current');
    }
    if (this.touch) document.body.style.setProperty('--tutorial-placement-top', `${document.querySelector('.hud-top').getBoundingClientRect().bottom + 8}px`);
  }
  renderShop() {
    const g = this.game, p = g.player, hp = Math.max(0, p.shieldHP || 0);
    const maximum = p.maxShieldHP || ZOMBIE_CONFIG.shieldHP;
    const equipped = hp > 0, defending = Boolean(g.shieldDefending);
    $('shield-status').hidden = !equipped;
    $('shield-status').classList.toggle('lowered', equipped && !defending);
    $('shield-state').textContent = defending ? '举盾防御' : '攻击中 · 盾牌放下';
    $('shield-hp').textContent = `${Math.ceil(hp)} / ${maximum}`;
    $('shield-bar').style.width = `${maximum > 0 ? Math.min(1, hp / maximum) * 100 : 0}%`;
    $('shield-status').setAttribute('aria-label', `铁栅栏盾牌耐久 ${Math.ceil(hp)} / ${maximum}，${defending ? '举盾防御' : '攻击中，无法防御'}`);
    const army = (g.enemies || []).filter(ally => ally.hp > 0 && ally.hornTimeLeft > 0);
    const effects = [];
    if (army.length) effects.push(`鼓舞 ${Math.ceil(Math.max(...army.map(ally => ally.hornTimeLeft)))}s · ${army.length} 名`);
    if (g.smoke?.timeLeft > 0) effects.push(`烟雾 ${Math.ceil(g.smoke.timeLeft)}s`);
    $('raid-supplies-status').hidden = effects.length === 0;
    $('raid-supplies-status').textContent = effects.join(' · ');
    const teaching = Boolean(g.raid.tutorial && g.tutorial);
    $('shop-tutorial').hidden = !teaching;
    $('shop-tutorial').textContent = g.tutorial?.step === 'build' ? '教学第 2 步 · 选择「普通墓」，返回场景后确认建造。' : '教学第 3 步 · 点击「装备盾牌」购买；购买成功后返回战场。';
    $('buy-shield').closest('.shop-product').classList.toggle('tutorial-featured', teaching && g.tutorial.step === 'shop');
    if (!this.shopOpen) return;
    $('shop-balance').textContent = `持有 ${Math.floor(g.energy)} 墓土`;
    this.renderShopGraves();
    const actions = { shield: '装备盾牌', potion: '立即饮用', horn: '吹响号角', smoke: '脚下释放', claws: '装备铁爪', boots: '穿上战靴', fertilizer: '催生所选墓' };
    for (const [id, spec] of Object.entries(RAID_SHOP_ITEMS)) {
      const status = g.shopItemStatus(id, id === 'fertilizer' ? { graveId: this.shopGraveId } : {});
      const button = $(`buy-${id}`);
      $(`${id}-name`).textContent = spec.name;
      $(`${id}-price`).textContent = `${spec.cost} 墓土`;
      $(`${id}-spec`).textContent = spec.description;
      button.disabled = !status.canBuy;
      button.textContent = status.cooldownLeft > 0 ? `冷却 ${Math.ceil(status.cooldownLeft)} 秒` : status.equipped ? '本次生命已装备' : `${actions[id]} · ${spec.cost} 墓土`;
      let text = status.reason || '购买后立即生效';
      if (text.startsWith('墓土不足')) text = `墓土不足，还差 ${Math.ceil(spec.cost - g.energy)} 墓土`;
      if (id === 'shield' && status.equipped) text = `当前耐久 ${Math.ceil(hp)} / ${maximum} · 破损后可重购`;
      else if (id === 'potion' && status.canBuy) text = `恢复 ${Math.ceil(status.healAmount)} 生命 · 当前 ${Math.ceil(p.hp)} / ${p.maxHP}`;
      else if (id === 'horn' && status.canBuy) text = `附近可强化 ${status.affectedCount} 名友军`;
      else if (id === 'smoke' && status.canBuy) text = `脚下固定区域 · 当前覆盖 ${status.affectedCount} 名射手`;
      else if (id === 'fertilizer' && status.canBuy) text = '有效出兵时间 30 秒 · 等待时暂停消耗';
      $(`${id}-shop-state`).textContent = text;
      button.setAttribute('aria-label', `${spec.name}，${spec.cost} 墓土，${text}`);
      if (button.disabled && document.activeElement === button) $('shop-close').focus();
    }
    $('shop-feedback').textContent = p.hp <= 0 ? `阵亡后装备失效 · ${Math.max(1, Math.ceil(p.deadTime))} 秒后复活再购买` : g.paused ? '战斗已暂停，请继续战斗后再购买' : this.shopFeedback || (g.messageTime > 0 ? g.message : '战斗已暂停 · 购买成功或关闭商店后继续');
    if (this.touch && this.shopTab === 'manage') $('shop-feedback').textContent = '战斗已暂停 · 管理完成后关闭继续';
  }
  renderShopGraves() {
    const g = this.game, select = $('fertilizer-grave'), graves = g.graves || [];
    const selected = graves.find(grave => grave.id === this.shopGraveId);
    if (!selected) {
      const candidates = graves.filter(grave => g.shopItemStatus('fertilizer', { graveId: grave.id }).productionReady);
      candidates.sort((a, b) => Math.hypot(a.x - g.player.x, (a.y || 0) - (g.player.y || 0), a.z - g.player.z) - Math.hypot(b.x - g.player.x, (b.y || 0) - (g.player.y || 0), b.z - g.player.z));
      this.shopGraveId = candidates[0]?.id ?? null;
    }
    const key = graves.map(grave => `${grave.id}:${grave.type}:${grave.regionId}`).join('|');
    if (this.shopGraveOptionsKey !== key || !select.children.length) {
      this.shopGraveOptionsKey = key;
      const placeholder = document.createElement('option'); placeholder.value = '';
      placeholder.textContent = graves.length ? '请选择可出兵的墓' : '先建造一座墓地';
      const options = graves.map(grave => {
        const option = document.createElement('option'); option.value = String(grave.id); return option;
      });
      select.replaceChildren(placeholder, ...options);
    }
    for (const grave of graves) {
      const option = [...select.children].find(child => child.value === String(grave.id));
      const label = `${graves.indexOf(grave) + 1}号${GRAVES[grave.type].name} · ${this.regionName(grave.regionId)} · ${this.graveProduction(grave).label}`;
      if (option.textContent !== label) option.textContent = label;
    }
    select.disabled = !graves.length;
    const value = this.shopGraveId === null ? '' : String(this.shopGraveId);
    if (select.value !== value) select.value = value;
  }
  regionName(id) {
    return (this.game.map || MOUNTAIN_MAP).regions.find(region => region.id === id)?.name || 'A 区战场';
  }
  renderRespawnLayout(portrait) {
    const g = this.game, node = this.nodes.respawn;
    if (g.mode !== 'zombie') {
      node.style.removeProperty('left'); node.style.removeProperty('top');
      return;
    }
    if (node.hidden || portrait) return;
    const managing = this.graveManagementOpen || this.touch && this.shopOpen && this.shopTab === 'manage';
    if (managing) {
      node.hidden = true;
      $('grave-management-summary').textContent += ` · ${Math.max(1, Math.ceil(g.player.deadTime))} 秒后复活 · 军队继续推进`;
      return;
    }
    if (this.shopOpen) { node.hidden = true; return; }
    const rect = selector => {
      const el = document.querySelector(selector);
      return el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' ? el.getBoundingClientRect() : null;
    };
    const header = rect('.hud-top'), controls = ['#grave-bar', '#dash', '#fire', '#interact', '#joystick'].map(rect).filter(Boolean);
    const bounds = { left: header?.left || 12, right: header?.right || innerWidth - 12,
      top: (header?.bottom || 52) + 6, bottom: Math.min(innerHeight - 18, ...controls.map(r => r.top)) - 6 };
    const blocked = ['#raid-core', '#raid-rest', '#placement-controls', '#toast', '#announcement', '#grave-bar'].map(rect).filter(Boolean);
    const position = this.guidancePosition(node, (bounds.left + bounds.right) / 2, (bounds.top + bounds.bottom) / 2, bounds, blocked);
    if (position) { node.style.left = `${position.x}px`; node.style.top = `${position.y}px`; }
  }
  graveProduction(grave) {
    const state = this.graveProductionBase(grave), extra = this.graveFertilizerStatus(grave);
    return { ...state, label: `${state.label}${extra ? ` · ${extra}` : ''}` };
  }
  graveFertilizerStatus(grave) {
    if (!(grave.fertilizerTimeLeft > 0)) return '';
    return `催生 ${Math.ceil(grave.fertilizerTimeLeft)} 秒${grave.fertilizerPausedReason ? `（暂停：${grave.fertilizerPausedReason}）` : ' · 出兵 +25%'}`;
  }
  graveProductionBase(grave) {
    const spec = GRAVES[grave.type], build = Math.max(0, grave.buildTimeLeft || 0);
    const cooldown = Math.max(0, grave.spawnTimer || 0);
    const progress = build > 0 ? 1 - build / (grave.buildDuration || ZOMBIE_CONFIG.graveBuildTime || 3) : 1 - cooldown / spec.interval;
    if (build > 0) return { kind: 'building', label: `施工 ${Math.ceil(build)} 秒${!grave.active ? ' · 完工后停产' : ''}`, short: `建${Math.ceil(build)}s`, remaining: build, progress };
    if (!grave.active) return { kind: 'stopped', label: `已停产 · 冷却保留 ${Math.ceil(cooldown)} 秒`, short: `停${Math.ceil(cooldown)}s`, remaining: cooldown, progress };
    if (cooldown > 0) return { kind: 'cooldown', label: `下次出兵 ${Math.ceil(cooldown)} 秒`, short: `${Math.ceil(cooldown)}s`, remaining: cooldown, progress };
    if (grave.queuePosition > 0) {
      const reason = grave.queuePosition > 1 ? '等待前面的墓地出兵' : grave.waitReason;
      return { kind: 'waiting', label: `排队第${grave.queuePosition}位${reason ? ` · ${reason}` : ''}`, short: `队${grave.queuePosition}`, remaining: 0, progress };
    }
    if (grave.waitReason && grave.waitReason !== '建造中') {
      const short = { '本墓兵力已满': '源满', '人口已满': '人满', '出口拥挤': '堵口', '已停产': '停' }[grave.waitReason] || '等待';
      return { kind: 'waiting', label: `等待：${grave.waitReason}`, short, remaining: 0, progress };
    }
    return { kind: 'cooldown', label: `下次出兵 ${Math.ceil(cooldown)} 秒`, short: `${Math.ceil(cooldown)}s`, remaining: cooldown, progress };
  }
  renderGraveSummary() {
    const g = this.game, summary = $('grave-production-summary'), graves = g.graves || [];
    const pill = $('grave-manage-button'), stoppedCount = graves.filter(grave => !grave.active && !(grave.buildTimeLeft > 0)).length;
    pill.dataset.state = !graves.length ? 'empty' : stoppedCount ? 'stopped' : graves.some(grave => grave.active) ? 'ready' : 'building';
    if (!graves.length) {
      summary.textContent = '尚未建墓';
      summary.title = '在已占领墓位建墓后自动出兵';
    } else {
      const active = graves.filter(grave => grave.active), stopped = graves.length - active.length;
      if (summary.children.length !== active.length + Number(stopped > 0) || active.some((grave, i) => summary.children[i]?.dataset.productionGrave !== String(grave.id)) || stopped > 0 && !summary.lastElementChild?.hasAttribute('data-stopped-count')) {
        summary.replaceChildren(...active.map(grave => {
          const node = document.createElement('span'); node.dataset.productionGrave = String(grave.id); return node;
        }));
        if (stopped > 0) { const node = document.createElement('span'); node.dataset.stoppedCount = ''; summary.append(node); }
      }
      const names = { normal: '普', cone: '障', football: '球', giant: '巨' };
      const details = graves.map((grave, i) => {
        const state = this.graveProduction(grave), node = summary.querySelector(`[data-production-grave="${grave.id}"]`);
        const detail = `${i + 1}号${GRAVES[grave.type].name} · ${this.regionName(grave.regionId)} · ${state.label}`;
        if (node) {
          node.textContent = `${names[grave.type]}${i + 1} ${state.short}`;
          node.dataset.state = state.kind;
          node.dataset.remaining = String(state.remaining);
          node.title = detail;
        }
        return detail;
      });
      if (stopped > 0) {
        const building = graves.filter(grave => !grave.active && grave.buildTimeLeft > 0).length;
        summary.lastElementChild.textContent = `停产 ${stopped}${building ? ` · 施工 ${building}墓` : ''}`;
      }
      summary.title = `${g.paused ? '战斗暂停，生产计时冻结。' : ''}${details.join('；')}`;
    }
    $('grave-manage-button').setAttribute('aria-label', `墓地管理。${summary.title}`);
  }
  renderGraveLabels(view, portrait) {
    const g = this.game, graves = g.mode === 'zombie' ? g.graves || [] : [];
    const ids = new Set(graves.map(grave => grave.id));
    for (const [id, node] of this.graveLabels) if (!ids.has(id)) { node.remove(); this.graveLabels.delete(id); }
    for (const grave of graves) {
      if (!this.graveLabels.has(grave.id)) {
        const node = document.createElement('div'); node.className = 'grave-world-label';
        node.dataset.worldGrave = String(grave.id);
        node.innerHTML = '<strong></strong><small></small><span class="grave-production-bar"><i></i></span>';
        $('grave-world-labels').append(node); this.graveLabels.set(grave.id, node);
      }
      const node = this.graveLabels.get(grave.id), state = this.graveProduction(grave);
      node.hidden = true; node.dataset.state = state.kind;
      node.dataset.remaining = state.remaining === null ? '' : String(state.remaining);
      node.querySelector('strong').textContent = `${graves.indexOf(grave) + 1}号${GRAVES[grave.type].name}`;
      node.querySelector('small').textContent = state.label;
      node.querySelector('i').style.width = `${Math.max(0, Math.min(1, state.progress)) * 100}%`;
      node.setAttribute('aria-label', `${node.querySelector('strong').textContent}，${state.label}`);
    }
    if (!g.running || portrait || g.player.hp <= 0 || this.graveManagementOpen || this.shopOpen || g.placement) return;
    const rect = selector => {
      const node = document.querySelector(selector);
      return node && node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden' ? node.getBoundingClientRect() : null;
    };
    const header = rect('.hud-top'), controls = ['#grave-bar', '#dash', '#fire', '#interact', '#joystick'].map(rect).filter(Boolean);
    const bounds = { left: header?.left || 12, right: header?.right || innerWidth - 12,
      top: (header?.bottom || 52) + 8, bottom: Math.min(innerHeight - 18, ...controls.map(r => r.top)) - 6 };
    const blocked = ['#raid-core', '#raid-rest', '#announcement', '#toast', '#world-target-label', '#target-edge-arrow', '#grave-bar'].map(rect).filter(Boolean);
    blocked.push({ left: innerWidth / 2 - 30, right: innerWidth / 2 + 30, top: innerHeight / 2 - 30, bottom: innerHeight / 2 + 30 });
    const nearby = graves.map(grave => ({ grave, distance: Math.hypot(grave.x - g.player.x, (grave.y || 0) - (g.player.y || 0), grave.z - g.player.z) }))
      .filter(item => item.distance <= 32).sort((a, b) => a.distance - b.distance);
    const maximum = document.body.classList.contains('touch') ? 3 : 4;
    let visible = 0;
    for (const { grave } of nearby) {
      if (visible >= maximum) break;
      this.graveWorld.set(grave.x, (grave.y || 0) + 1.9, grave.z);
      this.graveProjected.copy(this.graveWorld).project(view.camera);
      this.graveCamera.copy(this.graveWorld).applyMatrix4(view.camera.matrixWorldInverse);
      const p = this.graveProjected;
      if (this.graveCamera.z >= 0 || Math.abs(p.x) > .96 || Math.abs(p.y) > .96 || p.z < -1 || p.z > 1) continue;
      const node = this.graveLabels.get(grave.id); node.hidden = false;
      const x = (p.x + 1) * innerWidth / 2, y = (1 - p.y) * innerHeight / 2 - node.offsetHeight / 2 - 5;
      const position = this.guidancePosition(node, x, y, bounds, blocked, document.body.classList.contains('touch') ? 120 : 70);
      if (!position) { node.hidden = true; continue; }
      node.style.left = `${position.x}px`; node.style.top = `${position.y}px`;
      blocked.push(node.getBoundingClientRect()); visible++;
    }
  }
  renderGuidance(view, portrait) {
    const g = this.game, directive = g.directive;
    const label = $('world-target-label'), arrow = $('target-edge-arrow');
    label.hidden = arrow.hidden = true;
    if (g.mode !== 'zombie' || !g.running || portrait || g.player.hp <= 0 || this.graveManagementOpen || this.shopOpen || g.placement || !directive?.target) return;
    const target = directive.target;
    const distance = Math.ceil(Math.hypot(target.x - g.player.x, (target.y || 0) - (g.player.y || 0), target.z - g.player.z));
    const color = typeof directive.color === 'number' ? `#${directive.color.toString(16).padStart(6, '0')}` : directive.color || '#ffe08a';
    for (const node of [label, arrow, $('raid-directive')]) {
      node.dataset.kind = directive.kind;
      node.dataset.targetId = String(target.id ?? '');
      node.style.setProperty('--guide-color', color);
    }
    const rect = selector => {
      const node = document.querySelector(selector);
      return node && node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden' ? node.getBoundingClientRect() : null;
    };
    const header = rect('.hud-top'), controls = ['#grave-bar', '#dash', '#fire', '#interact', '#joystick'].map(rect).filter(Boolean);
    const bounds = { left: header?.left || 12, right: header?.right || innerWidth - 12,
      top: (header?.bottom || 52) + 8, bottom: Math.min(innerHeight - 18, ...controls.map(r => r.top)) - 6 };
    const blocked = ['#raid-core', '#raid-rest', '#announcement', '#grave-bar'].map(rect).filter(Boolean);
    blocked.push({ left: innerWidth / 2 - 25, right: innerWidth / 2 + 25, top: innerHeight / 2 - 25, bottom: innerHeight / 2 + 25 });
    this.targetWorld.set(target.x, (target.y || 0) + 2.1, target.z);
    this.targetProjected.copy(this.targetWorld).project(view.camera);
    this.targetCamera.copy(this.targetWorld).applyMatrix4(view.camera.matrixWorldInverse);
    const p = this.targetProjected, inFront = this.targetCamera.z < 0;
    const buildHint = this.touch ? '底部快捷栏选普通墓' : '按 1 选普通墓 · E 确认';
    const name = directive.kind === 'build' ? '建造第一座墓' : directive.kind === 'capture' ? this.touch ? '占领旗点' : '占领旗点 · 按住 3 秒' : directive.kind === 'core' ? 'A4 核心' : directive.kind === 'rest' ? this.touch ? '前线墓位' : '前线墓位 · 1–4 建墓' : directive.label;
    label.querySelector('strong').textContent = name;
    label.querySelector('small').textContent = `${distance} 米${directive.kind === 'build' ? ` · ${buildHint}` : ''}`;
    const projectedX = (p.x + 1) * innerWidth / 2, projectedY = (1 - p.y) * innerHeight / 2;
    if (inFront && Math.abs(p.x) < .98 && Math.abs(p.y) < .98 && p.z >= -1 && p.z <= 1 && projectedY < bounds.bottom + 70) {
      label.hidden = false;
      const position = this.guidancePosition(label, projectedX, projectedY - label.offsetHeight / 2 - 12, bounds, blocked, 70);
      if (position) {
        label.style.left = `${position.x}px`; label.style.top = `${position.y}px`;
        return;
      }
      label.hidden = true;
    }
    const heading = Math.atan2(this.targetCamera.x, -this.targetCamera.z);
    let dx = inFront ? p.x : Math.sin(heading), dy = inFront ? -p.y : -Math.cos(heading);
    if (Math.hypot(dx, dy) < .001) { dx = 0; dy = 1; }
    const theta = Math.atan2(dy, dx), centerX = (bounds.left + bounds.right) / 2, centerY = (bounds.top + bounds.bottom) / 2;
    const tx = Math.abs(dx) > .001 ? (bounds.right - bounds.left) / 2 / Math.abs(dx) : Infinity;
    const ty = Math.abs(dy) > .001 ? (bounds.bottom - bounds.top) / 2 / Math.abs(dy) : Infinity;
    const ray = Math.min(tx, ty);
    arrow.querySelector('strong').textContent = directive.kind === 'build' ? '建造第一座墓' : directive.kind === 'capture' ? '占领旗点' : directive.kind === 'core' ? 'A4 核心' : directive.kind === 'rest' ? '前线墓位' : directive.label;
    arrow.querySelector('small').textContent = directive.kind === 'capture' && g.interaction?.available ? this.touch ? `按住占领 3 秒 · ${distance} 米` : `按住 E 占领 3 秒 · ${distance} 米` : `${!inFront ? '身后' : Math.abs(dx) > Math.abs(dy) ? dx > 0 ? '右侧' : '左侧' : dy > 0 ? '下方' : '上方'} · ${distance} 米${directive.kind === 'build' ? ` · ${buildHint}` : ''}`;
    arrow.querySelector('.arrow-pointer').style.transform = `rotate(${theta * 180 / Math.PI + 90}deg)`;
    arrow.hidden = false;
    const position = this.guidancePosition(arrow, centerX + dx * ray, centerY + dy * ray, bounds, blocked);
    if (!position) { arrow.hidden = true; return; }
    arrow.style.left = `${position.x}px`; arrow.style.top = `${position.y}px`;
  }
  guidancePosition(node, desiredX, desiredY, bounds, blocked, maxShift = Infinity) {
    const width = node.offsetWidth, height = node.offsetHeight, halfW = width / 2, halfH = height / 2;
    const lowX = bounds.left + halfW + 5, highX = bounds.right - halfW - 5;
    const lowY = bounds.top + halfH + 5, highY = bounds.bottom - halfH - 5;
    if (lowX > highX || lowY > highY) return null;
    const xs = [desiredX, (lowX + highX) / 2, lowX, highX,
      ...blocked.flatMap(r => [r.left - halfW - 7, r.right + halfW + 7])];
    const ys = [desiredY, lowY, highY, (lowY + highY) / 2,
      ...blocked.flatMap(r => [r.top - halfH - 7, r.bottom + halfH + 7])];
    const candidates = xs.flatMap(x => ys.map(y => ({ x: Math.max(lowX, Math.min(highX, x)), y: Math.max(lowY, Math.min(highY, y)) })));
    candidates.sort((a, b) => Math.hypot(a.x - desiredX, a.y - desiredY) - Math.hypot(b.x - desiredX, b.y - desiredY));
    return candidates.find(c => Math.hypot(c.x - desiredX, c.y - desiredY) <= maxShift && !blocked.some(r =>
      c.x - halfW < r.right + 4 && c.x + halfW > r.left - 4 && c.y - halfH < r.bottom + 4 && c.y + halfH > r.top - 4));
  }
  renderGraveManagement() {
    const g = this.game, graves = g.graves || [];
    const canManage = !g.paused && g.player.hp > 0 && (g.running || g.shopPaused);
    const note = document.querySelector('.grave-management-note');
    note.textContent = g.messageTime > 0 ? g.message : '最多 6 座墓同时出兵；停产只暂停出兵，施工仍继续。拆除返还 70% 墓土；遣散仅限休整。';
    note.classList.toggle('feedback', g.messageTime > 0);
    const currentIds = new Set(graves.map(grave => String(grave.id))), orphanSources = new Map();
    for (const unit of g.enemies) {
      if (unit.hp <= 0 || unit.graveId === undefined || currentIds.has(String(unit.graveId))) continue;
      const sourceId = String(unit.graveId);
      if (!orphanSources.has(sourceId)) orphanSources.set(sourceId, { id: unit.graveId, type: unit.type, removed: true, units: [] });
      orphanSources.get(sourceId).units.push(unit);
    }
    const sources = [...graves, ...orphanSources.values()];
    const key = sources.map(source => `${source.removed ? 'removed:' : ''}${source.id}:${source.type}`).join('|');
    if (this.graveListKey !== key || !$('grave-list').children.length) {
      this.graveListKey = key;
      $('grave-list').replaceChildren();
      for (const grave of sources) {
        const row = document.createElement('div');
        row.className = 'grave-row';
        row.dataset.graveRow = String(grave.id);
        const heading = document.createElement('strong');
        heading.textContent = `${GRAVES[grave.type].name} · ${grave.removed ? '已拆除墓的部队' : this.regionName(grave.regionId)}`;
        if (grave.removed) row.dataset.orphanGrave = String(grave.id);
        const status = document.createElement('span');
        status.className = 'grave-status';
        const actions = document.createElement('div');
        actions.className = 'grave-row-actions';
        for (const [action, label] of grave.removed ? [['disband', '遣散部队']] : [['toggle', '停产'], ['demolish', '拆除'], ['disband', '遣散部队']]) {
          const button = document.createElement('button');
          button.className = 'subtle compact';
          button.dataset.graveAction = action;
          button.dataset.graveId = String(grave.id);
          button.textContent = label;
          actions.append(button);
        }
        row.append(heading, status, actions);
        $('grave-list').append(row);
      }
      if (!sources.length) {
        const empty = document.createElement('p');
        empty.className = 'grave-empty';
        empty.textContent = '还没有墓地。靠近已占领领地的紫色墓位，选择墓类型后确认建造。';
        $('grave-list').append(empty);
      }
    }
    for (const row of document.querySelectorAll('[data-grave-row]')) {
      const grave = graves.find(item => String(item.id) === row.dataset.graveRow) || orphanSources.get(row.dataset.graveRow);
      if (!grave) continue;
      const spec = GRAVES[grave.type];
      const count = g.enemies.filter(unit => unit.hp > 0 && unit.graveId === grave.id).length;
      row.querySelector('.grave-status').textContent = grave.removed ? `保留 ${count} 名部队 · 占 ${count * spec.population} 兵力 · 休整时可遣散` : `${this.graveProduction(grave).label} · ${!grave.active ? '不占生产名额' : g.state === 'rest' ? '休整集结' : `每只占 ${spec.population} 兵力`}`;
      const toggle = row.querySelector('[data-grave-action="toggle"]');
      if (toggle) {
        toggle.textContent = grave.active ? '停产' : '启动';
        toggle.disabled = !canManage;
        toggle.setAttribute('aria-label', `${grave.active ? '停产' : '启动'}${spec.name}`);
      }
      const demolition = row.querySelector('[data-grave-action="demolish"]');
      if (demolition) {
        demolition.textContent = `拆除 +${Math.floor(spec.cost * 7 / 10)}`;
        demolition.disabled = !canManage;
        demolition.setAttribute('aria-label', `拆除${spec.name}，返还 ${Math.floor(spec.cost * 7 / 10)} 墓土`);
      }
      const disband = row.querySelector('[data-grave-action="disband"]');
      disband.textContent = `遣散 ${count}`;
      disband.disabled = g.state !== 'rest' || count === 0 || !canManage;
      disband.setAttribute('aria-label', g.state === 'rest' ? `遣散${grave.removed ? '已拆除' : ''}${spec.name}的 ${count} 名部队` : '只能在休整时遣散部队');
    }
  }
  drawMap() {
    if (this.game.mode === 'zombie') return;
    const ctx = this.map, g = this.game;
    ctx.clearRect(0, 0, 160, 160);
    ctx.save();
    ctx.beginPath();
    ctx.arc(80, 80, 77, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#294f38';
    ctx.fillRect(0, 0, 160, 160);
    ctx.strokeStyle = '#92ab6944';
    ctx.lineWidth = 1;
    ctx.strokeRect(35, 11, 90, 138);
    ctx.fillStyle = '#cadb9877';
    for (const x of MAP.lanes) ctx.fillRect(80 - (x + MAP.laneWidth / 2) * 3, 80 - MAP.laneEnd / 25 * 68, MAP.laneWidth * 3, (MAP.laneEnd - MAP.laneStart) / 25 * 68);
    ctx.fillRect(35, 80 - MAP.laneStart / 25 * 68, 90, (MAP.laneStart + 25) / 25 * 68);
    const point = e => ({
      // Looking into the courtyard (+Z), camera-right is world -X.
      x: 80 - e.x / 15 * 45,
      y: 80 - e.z / 25 * 68
    });
    ctx.fillStyle = '#ffe18b';
    const base = point(g.base);
    ctx.fillRect(base.x - 5, base.y - 4, 10, 8);
    for (const plant of g.plants) {
      const c = point(plant);
      ctx.fillStyle = plant.type === 'sun' ? '#f4d76b' : plant.type === 'wall' ? '#c2a174' : '#a2e677';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 3, 0, 6.28);
      ctx.fill();
    }
    for (const enemy of g.enemies) {
      const c = point(enemy);
      ctx.fillStyle = enemy.type === 'football' ? '#ffb087' : '#e97965';
      ctx.beginPath();
      ctx.arc(c.x, c.y, enemy.type === 'giant' ? 4 : enemy.type === 'football' ? 3.5 : 2.8, 0, 6.28);
      ctx.fill();
    }
    if (g.player.hp > 0) {
      const c = point(g.player);
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(-g.player.yaw);
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(-4, 5);
      ctx.lineTo(0, 3);
      ctx.lineTo(4, 5);
      ctx.closePath();
      ctx.fillStyle = '#fff6d9';
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}
