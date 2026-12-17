const FLIGHT_DURATION = 460;
const REVEAL_DURATION = 140;

function usableRect(rect) {
  return rect && ['left', 'top', 'width', 'height'].every(key => Number.isFinite(rect[key]))
    && rect.width > 0 && rect.height > 0;
}

function intersects(rect, bounds) {
  return rect.left < bounds.left + bounds.width && rect.left + rect.width > bounds.left
    && rect.top < bounds.top + bounds.height && rect.top + rect.height > bounds.top;
}

/** Fly the supplied cards from the stock to their laid-out positions. */
export function playDealEffects({ cards = [], source, reducedMotion = false } = {}) {
  let resolveFinished;
  const finished = new Promise(resolve => { resolveFinished = resolve; });
  const animations = new Set();
  const originals = new Set();
  let stopped = false;
  let layer;

  function cancel() {
    if (stopped) return;
    stopped = true;
    for (const animation of animations) animation.cancel();
    animations.clear();
    for (const element of originals) element.classList.remove('dealing-target');
    originals.clear();
    layer?.remove();
    resolveFinished();
  }

  const result = { finished, cancel };
  if (typeof document === 'undefined' || !document.body) {
    cancel();
    return result;
  }

  const viewport = { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  const entries = [];
  for (const card of Array.isArray(cards) ? cards : []) {
    const element = card?.element;
    if (!element?.cloneNode || !element.classList) continue;
    const target = card.target || element.getBoundingClientRect();
    if (!usableRect(target) || !intersects(target, viewport)) continue;
    // Long columns may extend below the scrolling board. Keep those real cards
    // visible instead of hiding them behind a flight the player cannot see.
    const board = element.closest?.('.tableau-viewport');
    if (board && !intersects(target, board.getBoundingClientRect())) continue;
    entries.push({ element, target, delay: Math.max(0, Number(card.delay) || 0) });
  }
  if (!entries.length) {
    cancel();
    return result;
  }

  let remaining = entries.length;
  function completeOne() {
    if (!stopped && --remaining === 0) cancel();
  }

  function animate(element, keyframes, options, onFinished) {
    if (typeof element.animate !== 'function') { onFinished(); return; }
    try {
      const animation = element.animate(keyframes, options);
      animations.add(animation);
      // Cancellation rejects Animation.finished. Consume both outcomes so undo,
      // navigation and orientation changes cannot leave an unhandled rejection.
      Promise.resolve(animation.finished).then(() => {
        animations.delete(animation);
        if (!stopped) onFinished();
      }, () => {
        animations.delete(animation);
        if (!stopped) onFinished();
      });
    } catch { onFinished(); }
  }

  function reveal(element) {
    element.classList.remove('dealing-target');
    originals.delete(element);
    if (!element.isConnected) { completeOne(); return; }
    animate(element, [
      { opacity: reducedMotion ? .55 : 1, filter: 'brightness(1.18)' },
      { opacity: 1, filter: 'brightness(1)' },
    ], { duration: REVEAL_DURATION, easing: 'ease-out' }, completeOne);
  }

  if (reducedMotion || !usableRect(source)) {
    entries.forEach(({ element }) => reveal(element));
    return result;
  }

  layer = document.createElement('div');
  layer.className = 'spider-effects spider-deal-effects';
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  document.body.append(layer);

  entries.forEach(({ element, target, delay }, index) => {
    const flight = document.createElement('div');
    flight.className = 'spider-deal-flight';
    Object.assign(flight.style, {
      left: `${target.left}px`, top: `${target.top}px`,
      width: `${target.width}px`, height: `${target.height}px`, zIndex: String(index + 1),
    });
    flight.style.setProperty('--card-width', `${target.width}px`);
    flight.style.setProperty('--card-height', `${target.height}px`);
    const clone = element.cloneNode(true);
    clone.removeAttribute('style');
    clone.removeAttribute('id');
    clone.tabIndex = -1;
    clone.setAttribute('aria-hidden', 'true');
    clone.classList.remove('dealing-target', 'dealt', 'selected', 'hint-source', 'hint-destination', 'drop-target', 'drag-hidden');
    clone.querySelectorAll('[id]').forEach(child => child.removeAttribute('id'));
    clone.querySelectorAll('button, a, input, [tabindex]').forEach(child => { child.tabIndex = -1; });
    flight.append(clone);
    layer.append(flight);
    element.classList.add('dealing-target');
    originals.add(element);

    const dx = source.left + source.width / 2 - target.left - target.width / 2;
    const dy = source.top + source.height / 2 - target.top - target.height / 2;
    const scale = Math.max(.3, Math.min(.8, source.height / target.height));
    const arc = Math.min(78, Math.max(24, Math.abs(dx) * .08));
    const angle = dx < 0 ? -8 : 8;
    animate(flight, [
      { opacity: 0, transform: `translate(${dx}px, ${dy}px) rotate(${angle}deg) scale(${scale})` },
      { opacity: 1, transform: `translate(${dx * .94}px, ${dy * .94 - arc * .25}px) rotate(${angle}deg) scale(${scale})`, offset: .08 },
      { opacity: 1, transform: `translate(${dx * .42}px, ${dy * .42 - arc}px) rotate(${angle * -.35}deg) scale(.96)`, offset: .55 },
      { opacity: 1, transform: 'translate(0, -3px) rotate(-.6deg) scale(1.015)', offset: .88 },
      { opacity: 1, transform: 'translate(0, 0) rotate(0) scale(1)' },
    ], { duration: FLIGHT_DURATION, delay, fill: 'both', easing: 'cubic-bezier(.18,.65,.3,1)' }, () => {
      flight.remove();
      reveal(element);
    });
  });
  return result;
}
