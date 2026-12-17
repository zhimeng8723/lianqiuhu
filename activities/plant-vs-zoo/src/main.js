import { Game } from './engine.js';
import { View } from './render.js';
import { Controls } from './input.js';
import { UI } from './ui.js';
import { Audio } from './audio.js';
import { CampaignProgress } from './progress.js';
import { WeaponProgress } from './weapon-progress.js';
import { GraphicsQuality } from './graphics.js';

const canvas = document.getElementById('game'),
  game = new Game(),
  audio = new Audio();
const query = new URLSearchParams(location.search);
let storage;
try { storage = localStorage; } catch { /* Session progress works without storage access. */ }
const progress = new CampaignProgress(storage);
const weapons = new WeaponProgress(storage);
const touch = matchMedia('(pointer: coarse)').matches || query.get('touch') === '1';
const graphics = new GraphicsQuality(storage, touch);
let view,
  controls,
  ui,
  accumulator = 0,
  last = performance.now(),
  portrait = false;
function unlock() {
  audio.unlock();
}
function releaseLock() {
  if (document.pointerLockElement === canvas) document.exitPointerLock();
}
function resetFrameClock() {
  accumulator = 0;
  last = performance.now();
}
const handlers = {
  gesture: unlock,
  previewMode: mode => view.setMenuPreview(mode),
  getQuality: () => ({ selection: graphics.selection, level: graphics.level }),
  setQuality: value => view.setQuality(value),
  clear: () => {
    controls.clear();
    accumulator = 0;
    controls.lockPointer();
  },
  selectedPlant: () => ui.selected,
  freeCursor: () => Boolean(ui?.graveManagementOpen || ui?.shopOpen),
  shop: tab => {
    unlock();
    controls.clear();
    ui.toggleShop(tab);
    resetFrameClock();
    audio.setActive(game.running);
    if (handlers.freeCursor()) releaseLock();else controls.lockPointer();
  },
  closePanels: () => {
    controls.clear();
    game.closeShop();
    ui.graveManagementOpen = false;
    ui.shopOpen = false;
    resetFrameClock();
    audio.setActive(game.running);
    controls.lockPointer();
  },
  graveManagement: () => handlers.manageGraves(),
  manageGraves: () => {
    unlock();
    controls.clear();
    ui.toggleGraveManagement();
    resetFrameClock();
    audio.setActive(game.running);
    if (handlers.freeCursor()) releaseLock();else controls.lockPointer();
  },
  start: options => {
    unlock();
    const selection = options || (game.mode === 'zombie'
      ? { mode: 'zombie', raidId: game.raid.id }
      : { levelId: game.level.id, loadout: game.loadout, weaponId: game.weaponId, weaponUpgrades: { ...game.weaponUpgrades } });
    if (!game.start(selection)) return;
    weapons.beginRun(game.runId, game.mode);
    audio.setActive(true);
    ui.graveManagementOpen = false;
    ui.shopOpen = false;
    view.reset(game);
    controls.clear();
    accumulator = 0;
    checkOrientation();
    controls.lockPointer();
  },
  pause: reason => {
    if (!game.running && !game.shopPaused) return;
    game.pause();
    game.closeShop();
    ui.shopOpen = false;
    ui.graveManagementOpen = false;
    controls.clear();
    releaseLock();
    ui.setReason(reason);
    audio.setActive(false);
    resetFrameClock();
  },
  resume: () => {
    if (portrait || document.hidden) return;
    unlock();
    controls.clear();
    game.resume();
    audio.setActive(game.running);
    resetFrameClock();
    controls.lockPointer();
  },
  menu: () => {
    const zombie = game.mode === 'zombie';
    game.reset();
    view.reset(game);
    controls.clear();
    ui.helpOpen = false;
    ui.graveManagementOpen = false;
    ui.shopOpen = false;
    if (zombie) ui.showRaids();else ui.showLevels();
    accumulator = 0;
    releaseLock();
    audio.setActive(false);
  }
};
function checkOrientation() {
  portrait = innerWidth < innerHeight;
  if (portrait && (game.running || game.shopPaused)) handlers.pause('屏幕已旋转，横屏后继续');
}
function showError(message) {
  document.getElementById('error-text').textContent = message;
  document.getElementById('error').hidden = false;
}
try {
  view = new View(canvas, touch, graphics);
  controls = new Controls(canvas, game, view, handlers, touch);
  ui = new UI(game, audio, handlers, progress, weapons);
  checkOrientation();
  if (query.get('debug') === '1') {
    document.getElementById('debug').hidden = false;
    // Explicitly opted-in developer diagnostics for browser QA; never present in ordinary sessions.
    window.SproutDebug = {
      game,
      view,
      controls,
      audio,
      ui,
      progress,
      weapons,
      start: handlers.start,
      pause: handlers.pause,
      resume: handlers.resume,
      menu: handlers.menu,
      stress(count = 40) {
        for (let i = 0; i < count; i++) game.spawnEnemy(i % 3 ? 'normal' : 'cone', {
          x: (i % 10 - 4.5) * 2.5,
          z: 2 + Math.floor(i / 10) * 2
        });
      }
    };
  }
  window.addEventListener('resize', () => {
    controls.clear();
    view.resize();
    checkOrientation();
  });
  window.visualViewport?.addEventListener('resize', () => view.resize());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) handlers.pause('离开庭院时已暂停');else {
      last = performance.now();
      accumulator = 0;
    }
  });
  window.addEventListener('blur', () => { handlers.pause('窗口失去焦点，战斗已暂停'); });
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    handlers.pause('图形上下文中断');
    parent.postMessage({type:'garden-error'}, location.origin);
  });
  function frame(now) {
    const frameDt = Math.max(0, (now - last) / 1000);
    const dt = Math.min(.05, frameDt);
    last = now;
    checkOrientation();
    if (game.running) {
      accumulator += dt;
      let steps = 0;
      while (accumulator >= 1 / 60 && steps++ < 4) {
        game.step(1 / 60, controls.read());
        accumulator -= 1 / 60;
        if (!game.running) break;
      }
    } else accumulator = 0;
    const events = game.drainEvents();
    weapons.consume(events);
    if (game.mode === 'zombie' && events.some(e => e.type === 'playerDeath')) {
      controls.clear();
      game.closeShop();
      ui.shopOpen = false;
    }
    if (game.mode === 'zombie' && events.some(e => e.type === 'respawn')) view.reset(game);
    view.effects.consume(events, game.mode);
    audio.setActive(game.running);
    audio.consume(events, game.mode);
    ui.consume(events);
    if (['upgrade', 'won', 'lost'].includes(game.state)) {
      controls.clear();
      releaseLock();
    }
    audio.setActive(game.running);
    audio.update();
    view.setMenuSplit(game.state === 'menu' && ui.screen === 'home');
    view.render(game, dt, frameDt);
    ui.render(dt, view, portrait);
    requestAnimationFrame(frame);
  }
  ui.showRaids();
  window.gardenActivity = {
    pause() { controls.clear(); handlers.pause('返回战场后可继续'); },
    result() {
      if (game.state === 'won') return {status:'completed', score:game.mode === 'zombie' ? game.stats.plantsDestroyed || 0 : game.wave};
      return {status:'exit'};
    }
  };
  window.addEventListener('pagehide', () => {
    audio.setActive(false);
    audio.context?.close().catch(() => {});
    view.renderer.dispose();
    view.renderer.forceContextLoss();
  }, {once:true});
  parent.postMessage({type:'garden-ready'}, location.origin);
  requestAnimationFrame(frame);
} catch (error) {
  console.error(error);
  parent.postMessage({type:'garden-error'}, location.origin);
  showError('请使用支持 WebGL 的现代浏览器，通过 npm start 或静态 HTTP 服务打开本项目。');
}
