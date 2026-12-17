// 键鼠（支持 PointerLock 与拖拽兼容）+ 触屏双模式第一人称输入控制（支持触屏开火同步滑屏瞄准、开镜与切枪）

import {
  BTN_CROUCH,
  BTN_FIRE,
  BTN_JUMP,
  BTN_RELOAD,
  BTN_SCOPE,
  BTN_USE,
  packWeaponTap,
} from './rules.js';
import { BACKPACKS, C4, DEFAULT_BACKPACK, KNIFE, THROWABLES, isFirearm, isThrowable, nextThrowable } from './weapons.js';

// CF 和攻守桥共享输入。指针坐标在屏幕空间，摇杆和视角使用弹窗的局部坐标。
function localDelta(dx, dy) {
  return window.LakeOrientation?.delta(dx, dy) ?? [dx, dy];
}

export function bindInput(stage, aim, { onScoreboard, onBackpack, onUnlockAudio, signal }) {
  const keys = new Set();
  const canvas = stage.querySelector('.cf-view');
  const stick = stage.querySelector('.cf-stick');
  const knob = stick?.firstElementChild;
  const fireBtn = stage.querySelector('.cf-fire');
  const adsBtn = stage.querySelector('.cf-btn-ads');
  const crouchBtn = stage.querySelector('.cf-btn-crouch');
  const reloadBtn = stage.querySelector('.cf-btn-reload');
  const useBtn = stage.querySelector('.cf-btn-use');
  const jumpBtn = stage.querySelector('.cf-btn-jump');

  let stickId = null;
  let lookDrag = null;
  let fireDrag = null;
  let side = 0;
  let forward = 0;
  let fireHeld = false;
  let throwPointerId = null;
  let throwAvailable = false;
  let releasedAim = null;
  let scopeHeld = false;
  let crouchToggled = false;
  let useHeld = false;
  let tapSerial = 0;
  let pendingTap = false;
  let backpack = DEFAULT_BACKPACK;
  let round = 0;
  let backpackRequest = 0;
  let weaponId = BACKPACKS[backpack].primary;
  let utilityMask = 0;
  let hasBomb = false;
  let menuOpen = false;
  let pulseMask = 0;

  const opts = { signal };
  const preventCodes = new Set([
    'KeyW', 'KeyA', 'KeyS', 'KeyD',
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
    'Space', 'Tab', 'KeyR', 'KeyE', 'KeyB', 'KeyC',
    'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'ControlLeft',
  ]);

  function clearFire() {
    fireHeld = false;
    fireDrag = null;
    throwPointerId = null;
    fireBtn?.classList.remove('firing');
  }

  function startFire(pointerId) {
    if (isThrowable(weaponId)) {
      if (throwAvailable && throwPointerId === null) throwPointerId = pointerId;
    } else {
      fireHeld = true;
      pendingTap = true;
    }
  }

  function selectWeapon(id) {
    if (id !== weaponId) {
      weaponId = id;
      scopeHeld = false;
      clearFire();
      pendingTap = false;
      releasedAim = null;
    }
  }

  function selectSlot(slot) {
    const { primary, secondary } = BACKPACKS[backpack];
    const id = [primary, secondary, KNIFE, nextThrowable(weaponId, utilityMask), hasBomb ? C4 : undefined][slot];
    if (id !== undefined) selectWeapon(id);
  }

  window.addEventListener('keydown', e => {
    if (stage.inert) return;
    if (e.code === 'KeyB' || (e.code === 'Escape' && menuOpen)) {
      if (!e.repeat) onBackpack?.();
      e.preventDefault();
      return;
    }
    if (menuOpen || !preventCodes.has(e.code)) return;
    if ((e.code === 'Space' || e.code === 'Tab') && e.target?.closest?.('button')) return;
    e.preventDefault();
    keys.add(e.code);
    onUnlockAudio?.();

    if (!e.repeat) {
      if (e.code.startsWith('Digit')) selectSlot(Number(e.code.slice(-1)) - 1);
      else if (e.code === 'KeyR') pulseMask |= BTN_RELOAD;
      else if (e.code === 'Space') pulseMask |= BTN_JUMP;
      else if (e.code === 'Tab') onScoreboard?.(true);
    }
  }, opts);

  window.addEventListener('keyup', e => {
    keys.delete(e.code);
    if (e.code === 'Tab') onScoreboard?.(false);
  }, opts);

  // 鼠标 Pointer Lock（FPS 沉浸视角）+ 拖拽降级
  canvas.addEventListener('contextmenu', e => e.preventDefault(), opts);
  canvas.addEventListener('pointerdown', e => {
    if (menuOpen || stage.inert) return;
    onUnlockAudio?.();
    if (e.pointerType === 'mouse') {
      if (document.pointerLockElement !== canvas && canvas.requestPointerLock) {
        try {
          canvas.requestPointerLock()?.catch?.(() => {});
        } catch {
          // 降级为拖拽
        }
      }
      if (e.button === 0) startFire(e.pointerId);
      else if (e.button === 2 && isFirearm(weaponId)) {
        scopeHeld = !scopeHeld;
      }
      if (document.pointerLockElement !== canvas) {
        lookDrag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      }
      canvas.focus();
      return;
    }
    // 触屏空白区域拖动瞄准
    if (!lookDrag) {
      lookDrag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
    }
  }, opts);

  document.addEventListener('mousemove', e => {
    if (document.pointerLockElement !== canvas) return;
    const [dx, dy] = localDelta(e.movementX, e.movementY);
    const sens = scopeHeld ? (weaponId === 3 ? 0.00085 : 0.0014) : 0.0025;
    aim.yaw += dx * sens;
    aim.pitch = Math.max(-1.22, Math.min(1.22, aim.pitch - dy * sens));
  }, opts);

  canvas.addEventListener('pointermove', e => {
    if (!lookDrag || lookDrag.id !== e.pointerId || document.pointerLockElement === canvas) return;
    const [dx, dy] = localDelta(e.clientX - lookDrag.x, e.clientY - lookDrag.y);
    lookDrag.x = e.clientX;
    lookDrag.y = e.clientY;
    const baseSens = e.pointerType === 'touch' ? 0.0052 : 0.0038;
    const sens = scopeHeld ? baseSens * (weaponId === 3 ? 0.38 : 0.58) : baseSens;
    aim.yaw += dx * sens;
    aim.pitch = Math.max(-1.22, Math.min(1.22, aim.pitch - dy * sens));
  }, opts);

  window.addEventListener('pointerup', e => {
    if (e.pointerType !== 'mouse' || e.button === 0) {
      if (throwPointerId === e.pointerId) {
        releasedAim = { ...aim };
        pendingTap = true;
        clearFire();
      } else if (fireDrag?.id === e.pointerId || e.pointerType === 'mouse') {
        clearFire();
      }
    }
    if (lookDrag?.id === e.pointerId) lookDrag = null;
  }, opts);

  window.addEventListener('pointercancel', e => {
    if (throwPointerId === e.pointerId || fireDrag?.id === e.pointerId || e.pointerType === 'mouse') {
      clearFire();
      pendingTap = false;
      releasedAim = null;
    }
    if (lookDrag?.id === e.pointerId) lookDrag = null;
  }, opts);

  canvas.addEventListener('lostpointercapture', e => {
    if (lookDrag?.id === e.pointerId) lookDrag = null;
  }, opts);

  // 触屏摇杆与功能按钮
  function stickMove(e) {
    if (!stick || !knob) return;
    const rect = stick.getBoundingClientRect();
    const radius = rect.width * 0.36;
    const [dx, dy] = localDelta(e.clientX - rect.left - rect.width / 2, e.clientY - rect.top - rect.height / 2);
    const len = Math.max(radius, Math.hypot(dx, dy));
    side = dx / len;
    forward = -dy / len;
    knob.style.transform = `translate(${side * radius}px,${-forward * radius}px)`;
  }
  function releaseStick() {
    stickId = null;
    side = 0;
    forward = 0;
    if (knob) knob.style.transform = '';
  }

  stick?.addEventListener('pointerdown', e => {
    e.stopPropagation();
    onUnlockAudio?.();
    if (stickId !== null) return;
    stickId = e.pointerId;
    stick.setPointerCapture(stickId);
    stickMove(e);
  }, opts);
  stick?.addEventListener('pointermove', e => {
    if (e.pointerId === stickId) stickMove(e);
  }, opts);
  stick?.addEventListener('lostpointercapture', e => {
    if (stickId === e.pointerId) releaseStick();
  }, opts);

  // 手机端右侧开火键支持“按住开火同时滑动跟枪瞄准”（主流手游核心手感）
  fireBtn?.addEventListener('pointerdown', e => {
    e.stopPropagation();
    if (menuOpen || stage.inert || fireDrag) return;
    onUnlockAudio?.();
    fireBtn.setPointerCapture(e.pointerId);
    startFire(e.pointerId);
    fireDrag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    fireBtn.classList.add('firing');
  }, opts);
  fireBtn?.addEventListener('pointermove', e => {
    if (!fireDrag || fireDrag.id !== e.pointerId) return;
    const [dx, dy] = localDelta(e.clientX - fireDrag.x, e.clientY - fireDrag.y);
    fireDrag.x = e.clientX;
    fireDrag.y = e.clientY;
    const sens = scopeHeld ? (weaponId === 3 ? 0.0022 : 0.0034) : 0.0048;
    aim.yaw += dx * sens;
    aim.pitch = Math.max(-1.22, Math.min(1.22, aim.pitch - dy * sens));
  }, opts);
  fireBtn?.addEventListener('lostpointercapture', e => {
    if (fireDrag?.id === e.pointerId) clearFire();
  }, opts);

  useBtn?.addEventListener('pointerdown', e => {
    e.stopPropagation();
    onUnlockAudio?.();
    useBtn.setPointerCapture(e.pointerId);
    useHeld = true;
  }, opts);
  useBtn?.addEventListener('lostpointercapture', () => { useHeld = false; }, opts);

  adsBtn?.addEventListener('pointerdown', e => {
    e.stopPropagation();
    onUnlockAudio?.();
    if (isFirearm(weaponId)) scopeHeld = !scopeHeld;
  }, opts);
  for (const btn of stage.querySelectorAll('[data-equip]')) {
    btn.addEventListener('click', () => {
      if (menuOpen) return;
      selectSlot(Number(btn.dataset.equip));
      canvas.focus();
    }, opts);
  }
  crouchBtn?.addEventListener('pointerdown', e => {
    e.stopPropagation();
    onUnlockAudio?.();
    crouchToggled = !crouchToggled;
  }, opts);
  reloadBtn?.addEventListener('pointerdown', e => { e.stopPropagation(); onUnlockAudio?.(); pulseMask |= BTN_RELOAD; }, opts);
  jumpBtn?.addEventListener('pointerdown', e => { e.stopPropagation(); onUnlockAudio?.(); pulseMask |= BTN_JUMP; }, opts);

  function resetAll() {
    keys.clear();
    lookDrag = null;
    clearFire();
    scopeHeld = false;
    crouchToggled = false;
    useHeld = false;
    pulseMask = 0;
    pendingTap = false;
    releasedAim = null;
    releaseStick();
    onScoreboard?.(false);
    if (document.pointerLockElement === canvas) {
      document.exitPointerLock?.();
    }
  }
  window.addEventListener('blur', resetAll, opts);
  window.addEventListener('lakeorientationchange', resetAll, opts);
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement !== canvas && !fireDrag) {
      lookDrag = null;
      clearFire();
    }
  }, opts);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) resetAll();
  }, opts);
  signal.addEventListener('abort', resetAll, { once: true });

  return {
    reset: resetAll,
    setMenu(open) {
      menuOpen = open;
      resetAll();
    },
    requestBackpack(id) {
      if (id === backpack) {
        backpackRequest = 0;
        return;
      }
      backpackRequest = round * BACKPACKS.length + id;
    },
    syncEquipment(player, nextRound, canThrow, carryingBomb = false) {
      if ((!canThrow && isThrowable(weaponId)) || nextRound !== round) {
        clearFire();
        pendingTap = false;
        releasedAim = null;
      }
      throwAvailable = canThrow;
      hasBomb = Boolean(carryingBomb);
      if (nextRound !== round || player.backpack !== backpack) {
        round = nextRound;
        backpack = player.backpack;
        backpackRequest = 0;
        selectWeapon(BACKPACKS[backpack].primary);
      }
      if (!player.canChangeBackpack) backpackRequest = 0;
      utilityMask = player.throwableMask;
      const utilityIndex = THROWABLES.indexOf(weaponId);
      if (utilityIndex >= 0 && !(utilityMask & (1 << utilityIndex))) {
        selectWeapon(nextThrowable(weaponId, utilityMask) ?? BACKPACKS[backpack].primary);
      }
      if (!hasBomb && weaponId === C4) {
        selectWeapon(BACKPACKS[backpack].primary);
      }
    },
    hasPendingTap() {
      return pendingTap;
    },
    get throwAiming() {
      return throwPointerId !== null;
    },
    sample(dt) {
      if (pendingTap) tapSerial++;
      pendingTap = false;
      const throwAim = releasedAim;
      releasedAim = null;
      const held = c => (keys.has(c) ? 1 : 0);
      aim.yaw += (held('ArrowRight') - held('ArrowLeft')) * dt * 2.1;
      const f = forward + held('KeyW') + held('ArrowUp') - held('KeyS') - held('ArrowDown');
      const s = side + held('KeyD') - held('KeyA');
      const mag = Math.max(1, Math.hypot(f, s));
      const mx = (Math.sin(aim.yaw) * f + Math.cos(aim.yaw) * s) / mag;
      const mz = (-Math.cos(aim.yaw) * f + Math.sin(aim.yaw) * s) / mag;

      let buttons = pulseMask;
      pulseMask = 0;
      if (fireHeld) buttons |= BTN_FIRE;
      if (held('Space')) buttons |= BTN_JUMP;
      if (held('KeyC') || held('ControlLeft') || crouchToggled) buttons |= BTN_CROUCH;
      if (held('KeyR')) buttons |= BTN_RELOAD;
      if (held('KeyE') || useHeld) buttons |= BTN_USE;
      if (scopeHeld) buttons |= BTN_SCOPE;

      const { yaw, pitch } = throwAim ?? aim;
      const normYaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
      const requested = backpackRequest ? BACKPACKS[backpackRequest % BACKPACKS.length].primary : weaponId;
      return [mx, mz, normYaw, pitch, buttons, packWeaponTap(requested, tapSerial), backpackRequest];
    },
  };
}
