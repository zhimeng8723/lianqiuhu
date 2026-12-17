import { MIN_BOOST_GAUGE } from './physics.js';

// 倒计时看绿灯，比赛中只看剩余气量。喷射余时和小喷都不代表有气可用。
export function updateBoostButton(button, gauge, countdown, launchReady) {
  const level = countdown ? (launchReady ? 'launch' : 'wait')
    : gauge >= 1 ? 'full' : gauge >= MIN_BOOST_GAUGE ? 'ready' : 'charging';
  const percent = Math.floor(gauge * 100) + '%';
  if (button.dataset.level === level && button.lastElementChild.textContent === percent) return;
  button.dataset.level = level;
  button.style.setProperty('--charge', percent);
  button.lastElementChild.textContent = percent;
  button.setAttribute('aria-disabled', String(level === 'wait' || level === 'charging'));
}

// 每个键独立捕获一个触点。方向盘已占用主触点时，第二指通常不会产生 click。
export function bindTouchActions(buttons, { signal, canDrive, onPress }) {
  const held = new Map();
  function release(button, pointerId) {
    if (held.get(button) !== pointerId) return;
    held.delete(button);
    button.classList.remove('pressed');
    if (button.hasPointerCapture(pointerId)) button.releasePointerCapture(pointerId);
  }
  for (const button of buttons) {
    button.addEventListener('pointerdown', event => {
      if (!canDrive() || event.button !== 0 || held.has(button)) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      held.set(button, event.pointerId);
      button.classList.add('pressed');
      onPress(button.dataset.touch);
    }, { signal });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(type, event => release(button, event.pointerId), { signal });
    }
  }
  function reset() {
    for (const [button, pointerId] of held) release(button, pointerId);
  }
  return { reset, isHeld: button => held.has(button) };
}
