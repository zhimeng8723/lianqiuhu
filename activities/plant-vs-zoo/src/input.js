// Require a fresh press after the upgrade overlay opens and rapid combat clicks stop.
export class UpgradeSelectionGuard {
  constructor() {
    this.active = false;
    this.held = new Set();
    this.accepted = new Map();
    this.readyAt = 0;
  }
  open(now = performance.now()) {
    this.active = true;
    this.readyAt = now + 600;
    this.accepted.clear();
  }
  close() {
    this.active = false;
    this.accepted.clear();
  }
  ready(now = performance.now()) {
    return this.active && now >= this.readyAt && this.held.size === 0;
  }
  press(id, now = performance.now()) {
    const allowed = this.ready(now);
    this.held.add(id);
    this.accepted.set(id, allowed);
    if (this.active && !allowed) this.readyAt = Math.max(this.readyAt, now + 450);
  }
  release(id, now = performance.now(), cancelled = false) {
    this.held.delete(id);
    if (this.active && (!this.accepted.get(id) || cancelled)) this.readyAt = Math.max(this.readyAt, now + 450);
    if (cancelled) this.accepted.delete(id);
  }
  allowsPointer(id) {
    return this.active && this.accepted.get(id) === true;
  }
  resetPointers(now = performance.now()) {
    this.held.clear();
    this.accepted.clear();
    if (this.active) this.readyAt = Math.max(this.readyAt, now + 450);
  }
}
export class InputState {
  constructor() {
    this.keys = new Set();
    this.pointers = new Map();
    this.edges = new Set();
    this.axis = {
      x: 0,
      y: 0
    };
    this.mouseFire = false;
  }
  clear() {
    this.keys.clear();
    this.pointers.clear();
    this.edges.clear();
    this.axis = {
      x: 0,
      y: 0
    };
    this.mouseFire = false;
  }
  get firing() {
    return this.mouseFire || [...this.pointers.values()].some(p => p.role === 'fire');
  }
  get interacting() {
    return this.keys.has('e') || [...this.pointers.values()].some(p => p.role === 'interact');
  }
  release(id) {
    const p = this.pointers.get(id);
    this.pointers.delete(id);
    if (p?.role === 'joy') this.axis = {
      x: 0,
      y: 0
    };
    if (p?.role === 'mouse') this.mouseFire = false;
    return p;
  }
  read(yaw, aim, assisted = false) {
    const x = this.axis.x + Number(this.keys.has('d') || this.keys.has('arrowright')) - Number(this.keys.has('a') || this.keys.has('arrowleft'));
    const forward = -this.axis.y + Number(this.keys.has('w') || this.keys.has('arrowup')) - Number(this.keys.has('s') || this.keys.has('arrowdown'));
    const command = {
      move: {
        x: Math.sin(yaw) * forward - Math.cos(yaw) * x,
        z: Math.cos(yaw) * forward + Math.sin(yaw) * x
      },
      aim,
      yaw,
      assisted,
      fire: this.firing,
      interactHeld: this.interacting
    };
    for (const action of this.edges) command[action] = true;
    this.edges.clear();
    return command;
  }
}
export class Controls {
  constructor(canvas, game, view, handlers, touch = false) {
    this.canvas = canvas;
    this.game = game;
    this.view = view;
    this.handlers = handlers;
    this.state = new InputState();
    this.touch = touch;
    this.wasLocked = false;
    this.lockPending = false;
    this.joy = document.querySelector('#joystick');
    this.knob = document.querySelector('#joy-knob');
    this.setTouch(touch);
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    // A second mouse button does not emit pointerdown while the first is held.
    canvas.addEventListener('mousedown', e => {
      if (e.button === 2 && (e.buttons & 1) && game.running && game.player.hp > 0 && !handlers.freeCursor?.()) {
        handlers.gesture();
        if (game.placement) game.cancelPlant();
        else this.state.edges.add('melee');
      }
    });
    window.addEventListener('mouseup', e => {
      if (e.button === 0) this.state.mouseFire = false;
    });
    const surfaces = [canvas, this.joy, ...document.querySelectorAll('[data-action]')];
    for (const surface of surfaces) {
      surface.addEventListener('pointerdown', e => this.down(e, surface));
      surface.addEventListener('lostpointercapture', e => this.release(e.pointerId));
    }
    window.addEventListener('pointermove', e => this.move(e));
    window.addEventListener('pointerup', e => this.release(e.pointerId));
    window.addEventListener('pointercancel', e => this.release(e.pointerId));
    window.addEventListener('mousemove', e => {
      if (document.pointerLockElement === canvas && game.running && !handlers.freeCursor?.()) this.view.look(e.movementX, e.movementY);
    });
    document.addEventListener('pointerlockchange', () => {
      const locked = document.pointerLockElement === canvas;
      this.lockPending = false;
      if (this.wasLocked && !locked && game.running && !handlers.freeCursor?.()) {
        this.clear();
        handlers.pause('鼠标已释放');
      }
      this.wasLocked = locked;
    });
    document.addEventListener('pointerlockerror', () => this.lockFailed());
    window.addEventListener('keydown', e => this.keyDown(e));
    window.addEventListener('keyup', e => this.state.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.clear());
    for (const button of document.querySelectorAll('[data-action]')) button.addEventListener('click', e => {
      if (e.detail === 0 && game.running && !handlers.freeCursor?.()) {
        handlers.gesture();
        const action = button.dataset.action;
        if (action === 'fire') this.state.mouseFire = !this.state.mouseFire;else this.state.edges.add(action);
      }
    });
  }
  setTouch(value) {
    if (this.touch !== value) this.clear();
    this.touch = value;
    document.body.classList.toggle('touch', value);
  }
  lockFailed() {
    this.lockPending = false;
    if (this.game.running && !this.touch) this.game.notify('浏览器未能锁定鼠标，点击战场重试；也可按住左键拖动瞄准');
  }
  lockPointer() {
    if (this.touch || !this.game.running || this.handlers.freeCursor?.() || document.pointerLockElement === this.canvas || this.lockPending) return;
    if (!this.canvas.requestPointerLock) {
      this.lockFailed();
      return;
    }
    this.lockPending = true;
    try {
      const promise = this.canvas.requestPointerLock();
      promise?.catch(() => this.lockFailed());
    } catch {
      this.lockFailed();
    }
  }
  down(e, surface) {
    if (!this.game.running || this.game.player.hp <= 0 || this.handlers.freeCursor?.()) return;
    if (e.pointerType === 'touch') this.setTouch(true);else if (e.pointerType === 'mouse' && !matchMedia('(pointer: coarse)').matches) this.setTouch(false);
    this.handlers.gesture();
    e.preventDefault();
    if (e.pointerType === 'mouse' && surface === this.canvas) {
      if (e.button === 2) {
        if (this.game.placement) this.game.cancelPlant();
        else this.state.edges.add('melee');
        return;
      }
      if (this.game.placement && e.button === 0) {
        this.game.confirmPlant();
        return;
      }
      this.state.mouseFire = e.button === 0;
      this.state.pointers.set(e.pointerId, {
        role: 'mouse',
        x: e.clientX,
        y: e.clientY
      });
      this.lockPointer();
      // Pointer capture competes with Pointer Lock. Mouse release is handled on window.
      return;
    } else {
      const action = surface.dataset.action;
      let role = action || 'look';
      if (surface === this.joy || surface === this.canvas && e.clientX < innerWidth * .4 && e.clientY > innerHeight * .35) role = 'joy';
      if ([...this.state.pointers.values()].some(p => p.role === role) && ['joy', 'look', 'fire'].includes(role)) return;
      const pointer = {
        role,
        x: e.clientX,
        y: e.clientY,
        startX: e.clientX,
        startY: e.clientY
      };
      if (role === 'joy') {
        const rect = this.joy.getBoundingClientRect();
        if (surface === this.joy) {
          pointer.startX = rect.left + rect.width / 2;
          pointer.startY = rect.top + rect.height / 2;
        } else {
          const header = document.querySelector('.hud-top').getBoundingClientRect();
          const footer = document.querySelector('.bottom-ui').getBoundingClientRect();
          const centerX = Math.max(header.left + rect.width / 2, Math.min(innerWidth * .4 - rect.width / 2, e.clientX));
          const centerY = Math.max(header.bottom + rect.height / 2 + 8, Math.min(footer.bottom - rect.height / 2 - 8, e.clientY));
          // Clamp the visible base to the safe area, retaining the finger's input origin.
          this.joy.style.left = `${centerX - rect.width / 2}px`;
          this.joy.style.top = `${centerY - rect.height / 2}px`;
          this.joy.style.bottom = 'auto';
        }
      } else if (action && !['fire', 'interact'].includes(action)) this.state.edges.add(action);
      this.state.pointers.set(e.pointerId, pointer);
      surface.classList.add('pressed');
    }
    try {
      surface.setPointerCapture(e.pointerId);
    } catch {/* Global pointerup also clears state. */}
  }
  move(e) {
    const pointer = this.state.pointers.get(e.pointerId);
    if (!pointer || !this.game.running || this.handlers.freeCursor?.()) return;
    if (pointer.role === 'joy') {
      const radius = this.joy.clientWidth * .35,
        dx = e.clientX - pointer.startX,
        dy = e.clientY - pointer.startY,
        len = Math.hypot(dx, dy),
        factor = Math.min(1, radius / (len || 1));
      this.state.axis = {
        x: dx * factor / radius,
        y: dy * factor / radius
      };
      this.knob.style.transform = `translate(${dx * factor}px,${dy * factor}px)`;
    } else if (
      (pointer.role === 'look' || pointer.role === 'mouse' || (pointer.role === 'fire' && this.game.mode === 'zombie'))
      && document.pointerLockElement !== this.canvas
    ) this.view.look(e.clientX - pointer.x, e.clientY - pointer.y);
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  }
  release(id) {
    const p = this.state.release(id);
    if (p?.role === 'joy') {
      this.knob.style.transform = '';
      this.joy.style.left = this.joy.style.top = this.joy.style.bottom = '';
    }
    if (p?.role === 'fire') document.querySelector('#fire').classList.remove('pressed');
    if (p?.role) document.querySelector(`[data-action="${p.role}"]`)?.classList.remove('pressed');
  }
  clear() {
    this.state.clear();
    this.knob.style.transform = '';
    this.joy.style.left = this.joy.style.top = this.joy.style.bottom = '';
    for (const b of document.querySelectorAll('[data-action]')) b.classList.remove('pressed');
  }
  keyDown(e) {
    const key = e.key.toLowerCase();
    if (this.game.shopPaused && !this.game.paused && e.target?.tagName === 'SELECT' && !['escape', 'b', 'x'].includes(key)) return;
    if (this.handlers.freeCursor?.() && [' ', 'enter'].includes(key)) return;
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'q', 'e', '1', '2', '3', '4', '5', 'x', 'c', 'escape'].includes(key) || this.game.mode === 'zombie' && ['r', 'b'].includes(key)) e.preventDefault();
    if (key === 'escape') {
      if (e.repeat) return;
      if (this.handlers.freeCursor?.() && !this.game.paused) {
        this.handlers.closePanels?.();
        return;
      }
      if (this.game.placement) {
        this.game.cancelPlant();
        if (document.pointerLockElement === this.canvas) this.handlers.pause('战斗已暂停');
        return;
      }
      if (this.game.paused) this.handlers.resume();else if (this.game.running) this.handlers.pause('战斗已暂停');
      return;
    }
    // Shop navigation remains available while its own pause freezes simulation.
    if (this.game.mode === 'zombie' && this.game.shopPaused && !this.game.paused) {
      if (e.repeat) return;
      this.handlers.gesture();
      if (key === 'b') this.handlers.shop?.();
      else if (key === 'x') this.handlers.graveManagement?.();
      else if (['1', '2', '3', '4'].includes(key)) {
        this.handlers.closePanels?.();
        if (this.game.running) this.game.selectGrave(['normal', 'cone', 'football', 'giant'][Number(key) - 1]);
      }
      return;
    }
    if (!this.game.running) return;
    this.handlers.gesture();
    if (this.game.mode === 'zombie' && ['b', 'x'].includes(key)) {
      if (!e.repeat) {
        if (key === 'b') this.handlers.shop?.();else this.handlers.graveManagement?.();
      }
      return;
    }
    if (this.handlers.freeCursor?.()) {
      if (this.game.mode === 'zombie' && ['1', '2', '3', '4'].includes(key) && !e.repeat) {
        this.handlers.closePanels?.();
        this.game.selectGrave(['normal', 'cone', 'football', 'giant'][Number(key) - 1]);
      }
      return;
    }
    this.state.keys.add(key);
    if (e.repeat) return;
    if (this.game.mode === 'zombie') {
      if (['1', '2', '3', '4'].includes(key)) {
        this.game.selectGrave(['normal', 'cone', 'football', 'giant'][Number(key) - 1]);
      }
      if (key === 'e' && this.game.placement) {
        this.game.confirmPlant();
        this.state.keys.delete('e');
      }
      if (key === 'c') this.game.cancelPlant();
      if (key === 'r') this.game.continueRaid();
      if (key === 'q' || key === ' ' || key === 'shift') this.state.edges.add('dash');
      return;
    }
    if (['1', '2', '3', '4', '5'].includes(key)) this.game.selectPlant(this.game.loadout[Number(key) - 1]);
    if (key === 'x') this.game.selectShovel();
    if (key === 'c') this.game.cancelPlant();
    if (key === 'e') {
      if (this.game.placement) this.game.confirmPlant();else this.game.selectPlant(this.handlers.selectedPlant());
    }
    if (key === 'q') this.state.edges.add('heavy');
    if (key === ' ') this.state.edges.add('dash');
  }
  read() {
    if (this.handlers.freeCursor?.()) this.state.clear();
    return this.state.read(this.view.yaw, this.view.aim(this.game), this.touch);
  }
}
