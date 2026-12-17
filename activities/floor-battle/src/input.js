const DIRECTIONS = {
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1],
};

export function createInput({ stick, knob, jumpButton, active, onJump, onPause }) {
  const keys = new Set();
  let pointer = null;
  let axis = [0, 0];
  let sequence = 0;

  function jump() {
    if (!active()) return;
    sequence++;
    onJump();
  }

  function reset() {
    keys.clear();
    const capture = pointer;
    pointer = null;
    if (capture !== null && stick.hasPointerCapture(capture)) stick.releasePointerCapture(capture);
    axis = [0, 0];
    knob.style.transform = '';
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape' && !event.repeat) {
      onPause();
      return;
    }
    if (!active() || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === 'Space' || DIRECTIONS[event.code]) event.preventDefault();
    if (DIRECTIONS[event.code]) keys.add(event.code);
    if (event.code === 'Space' && !event.repeat) jump();
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });

  const move = (event) => {
    if (event.pointerId !== pointer) return;
    const rect = stick.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) / (rect.width * 0.32);
    const z = (event.clientY - rect.top - rect.height / 2) / (rect.height * 0.32);
    const magnitude = Math.max(1, Math.hypot(x, z));
    axis = [x / magnitude, z / magnitude];
    knob.style.transform = 'translate(' + axis[0] * 27 + 'px,' + axis[1] * 27 + 'px)';
  };
  stick.addEventListener('pointerdown', (event) => {
    if (pointer !== null || !active()) return;
    pointer = event.pointerId;
    stick.setPointerCapture(pointer);
    move(event);
  });
  stick.addEventListener('pointermove', move);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    stick.addEventListener(type, (event) => {
      if (event.pointerId !== pointer) return;
      reset();
    });
  }
  jumpButton.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    jump();
  });
  jumpButton.addEventListener('click', (event) => { if (event.detail === 0) jump(); });

  return {
    read() {
      let [x, z] = axis;
      for (const key of keys) {
        x += DIRECTIONS[key][0];
        z += DIRECTIONS[key][1];
      }
      const magnitude = Math.max(1, Math.hypot(x, z));
      return active() ? { x: x / magnitude, z: z / magnitude, jump: sequence } : { x: 0, z: 0, jump: sequence };
    },
    reset,
  };
}
