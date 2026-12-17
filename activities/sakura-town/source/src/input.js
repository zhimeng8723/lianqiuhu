export function createInput(canvas, { onInteract, onMenu, onRotate, onZoom, onShortcut = () => {}, isMenuOpen = () => false, canLockPointer = () => true }) {
  const keys = new Set(), coarse = matchMedia('(pointer:coarse)');
  const stick = { x: 0, z: 0 }, pointers = new Map();
  let joystickRunning = false, joystick, knob, active;
  let locked = false, lockPending = false, releaseRequested = false;
  function releasePointer() {
    releaseRequested = true;
    if (document.pointerLockElement === canvas) document.exitPointerLock();
  }
  function requestPointer() {
    if (coarse.matches || isMenuOpen() || !canLockPointer() || lockPending || document.pointerLockElement === canvas || !canvas.requestPointerLock) return;
    releaseRequested = false; lockPending = true;
    try {
      // Older browsers return void; newer browsers reject when activation expires.
      const request = canvas.requestPointerLock();
      request?.catch(() => {}).finally(() => { lockPending = false; });
    } catch { lockPending = false; }
  }
  document.addEventListener('pointerlockchange', () => {
    const wasLocked = locked;
    locked = document.pointerLockElement === canvas; lockPending = false;
    clear();
    if (locked && (releaseRequested || coarse.matches || isMenuOpen() || !canLockPointer())) { releasePointer(); return; }
    // Browsers may consume Escape without sending keydown while the pointer is locked.
    if (wasLocked && !locked && !releaseRequested && !isMenuOpen()) onMenu('pause');
  });
  document.addEventListener('pointerlockerror', () => { lockPending = false; });
  document.addEventListener('mousemove', event => {
    if (document.pointerLockElement !== canvas || coarse.matches || isMenuOpen() || !canLockPointer()) return;
    onRotate(event.movementX * 0.006, event.movementY * 0.004);
  });
  function stopJoystick() {
    const pointer = active;
    active = null; joystickRunning = false; stick.x = stick.z = 0;
    if (knob) knob.style.transform = '';
    joystick?.classList.remove('running');
    if (pointer != null && joystick?.hasPointerCapture(pointer)) joystick.releasePointerCapture(pointer);
  }
  function clear() {
    keys.clear(); stopJoystick();
    const captured = [...pointers.keys()]; pointers.clear();
    for (const pointer of captured) if (canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
  }
  window.addEventListener('keydown', event => {
    if (/INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || event.target.isContentEditable || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.code === 'Escape') { clear(); releasePointer(); if (!event.repeat) onMenu('pause'); return; }
    const shortcut = { KeyH: 'hint', KeyJ: 'journal', KeyP: 'pause' }[event.code];
    if (!coarse.matches && shortcut) {
      event.preventDefault();
      if (!event.repeat) onShortcut(shortcut);
      return;
    }
    if (isMenuOpen()) { clear(); return; }
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(event.code)) event.preventDefault();
    keys.add(event.code);
    if (event.repeat) return;
    if (event.code === 'KeyE' || event.code === 'Space') onInteract();
  });
  window.addEventListener('keyup', event => keys.delete(event.code));
  window.addEventListener('blur', () => { clear(); releasePointer(); });
  document.addEventListener('visibilitychange', () => { clear(); if (document.hidden) releasePointer(); });
  coarse.addEventListener?.('change', () => { clear(); if (coarse.matches) releasePointer(); });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('pointerdown', e => {
    if (isMenuOpen()) { clear(); return; }
    const touch = e.pointerType === 'touch';
    if (!touch) { if (e.button === 0) requestPointer(); return; }
    if (touch && e.clientX < window.innerWidth / 2) return;
    canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, touch });
  });
  canvas.addEventListener('pointermove', e => {
    if (isMenuOpen()) { clear(); return; }
    const previous = pointers.get(e.pointerId); if (!previous) return;
    const touches = [...pointers.values()].filter(pointer => pointer.touch).slice(0, 2);
    if (previous.touch && touches.length === 2) {
      const [a, b] = touches, distance = Math.hypot(a.x - b.x, a.y - b.y);
      const canZoom = touches.includes(previous) && touches.every(pointer => pointer.x >= window.innerWidth / 2) && e.clientX >= window.innerWidth / 2;
      previous.x = e.clientX; previous.y = e.clientY;
      // Only canvas touches participate: the movement joystick never becomes a pinch finger.
      if (canZoom) onZoom((distance - Math.hypot(a.x - b.x, a.y - b.y)) * 0.018);
      return;
    }
    // Keep touch rotation inside the right half, including when a captured finger crosses the center.
    if (!previous.touch || (previous.x >= window.innerWidth / 2 && e.clientX >= window.innerWidth / 2)) {
      onRotate((e.clientX - previous.x) * 0.006, (e.clientY - previous.y) * 0.004);
    }
    previous.x = e.clientX; previous.y = e.clientY;
  });
  const release = e => pointers.delete(e.pointerId);
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release); canvas.addEventListener('lostpointercapture', release);
  canvas.addEventListener('wheel', e => { e.preventDefault(); if (isMenuOpen()) clear(); else onZoom(e.deltaY * 0.009); }, { passive: false });
  function attachJoystick() {
    joystick = document.querySelector('#joystick'); knob = document.querySelector('#stick-knob');
    const update = e => {
      if (isMenuOpen()) { clear(); return; }
      const r = joystick.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
      const length = Math.hypot(dx, dy), limit = r.width * 0.3, scale = length > limit ? limit / length : 1;
      if (limit <= 0) { stopJoystick(); return; }
      const amount = length / limit;
      if (amount >= 0.78) joystickRunning = true;
      else if (amount <= 0.65) joystickRunning = false;
      joystick.classList.toggle('running', joystickRunning);
      stick.x = amount <= 0.08 ? 0 : dx * scale / limit; stick.z = amount <= 0.08 ? 0 : dy * scale / limit;
      knob.style.transform = amount <= 0.08 ? '' : `translate(${dx * scale}px,${dy * scale}px)`;
    };
    joystick.addEventListener('pointerdown', e => { e.preventDefault(); if (isMenuOpen() || active != null) return; active = e.pointerId; joystick.setPointerCapture(active); update(e); });
    joystick.addEventListener('pointermove', e => { if (e.pointerId === active) update(e); });
    const stop = e => { if (e.pointerId === active) stopJoystick(); };
    joystick.addEventListener('pointerup', stop); joystick.addEventListener('pointercancel', stop); joystick.addEventListener('lostpointercapture', stop);
  }
  return {
    clear, attachJoystick, coarse, requestPointer, releasePointer,
    get pointerLocked() { return document.pointerLockElement === canvas; },
    read() {
      if (isMenuOpen()) clear();
      let x = Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft')) + stick.x;
      let z = Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp')) + stick.z;
      const length = Math.hypot(x, z); if (length > 1) { x /= length; z /= length; }
      return { x, z, running: joystickRunning || keys.has('ShiftLeft') || keys.has('ShiftRight') };
    },
  };
}
