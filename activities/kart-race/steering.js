// 轮心附近留出死区，拇指按到左右箭头时就能打满方向。
export function steeringFromOffset(offsetPx, radiusPx) {
  if (radiusPx <= 0) return 0;
  const distance = Math.abs(offsetPx) / radiusPx;
  if (distance <= 0.1) return 0;
  return Math.sign(offsetPx) * Math.min(1, (distance - 0.1) / 0.55);
}

export function bindSteeringWheel(wheel, { signal, canSteer, onPress }) {
  const view = wheel.ownerDocument.defaultView;
  let pointerId = null;
  let value = 0;

  function move(event) {
    if (event.pointerId !== pointerId) return;
    const bounds = wheel.getBoundingClientRect();
    const dx = event.clientX - (bounds.left + bounds.width / 2);
    const dy = event.clientY - (bounds.top + bounds.height / 2);
    // 园区在触屏竖屏时会将整个画面顺时针旋转 90 度。
    const offsetPx = view.LakeOrientation?.delta(dx, dy)[0] ?? dx;
    value = steeringFromOffset(offsetPx, bounds.width / 2);
    wheel.style.setProperty('--wheel-turn', `${value * 72}deg`);
  }

  function reset() {
    if (pointerId === null) return;
    const id = pointerId;
    pointerId = null;
    value = 0;
    wheel.style.removeProperty('--wheel-turn');
    wheel.classList.remove('pressed');
    if (wheel.hasPointerCapture(id)) wheel.releasePointerCapture(id);
  }

  wheel.addEventListener('pointerdown', event => {
    event.preventDefault();
    if (pointerId !== null || !canSteer()) return;
    wheel.setPointerCapture(event.pointerId);
    pointerId = event.pointerId;
    wheel.classList.add('pressed');
    move(event);
    onPress();
  }, { signal });
  wheel.addEventListener('pointermove', move, { signal });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    wheel.addEventListener(type, event => {
      if (event.pointerId === pointerId) reset();
    }, { signal });
  }
  view.addEventListener('resize', reset, { signal });
  return { reset, get value() { return value; } };
}
