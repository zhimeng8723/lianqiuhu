// Collection and victory effects live outside the board so rendering a new
// game state cannot interrupt the cards already travelling to a foundation.
const COLLECTION_DURATION = 1690;
const VICTORY_DURATION = 2370;

function bounded(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function usableRect(rect) {
  return rect && ['left', 'top', 'width', 'height'].every((key) =>
    Number.isFinite(rect[key])) && rect.width > 0 && rect.height > 0;
}

function pointOnCurve(start, controlA, controlB, end, progress) {
  const inverse = 1 - progress;
  return {
    x: inverse ** 3 * start.x + 3 * inverse ** 2 * progress * controlA.x
      + 3 * inverse * progress ** 2 * controlB.x + progress ** 3 * end.x,
    y: inverse ** 3 * start.y + 3 * inverse ** 2 * progress * controlA.y
      + 3 * inverse * progress ** 2 * controlB.y + progress ** 3 * end.y,
  };
}

/**
 * Animate completed runs captured before the board is rendered again.
 * Each run contains { cards: [{ element, rect }], target: rect }.
 * The detached card elements are consumed by this effect, then removed.
 * Always await `finished` before opening a victory dialog; `cancel()` is
 * idempotent and resolves that same promise after clearing every artifact.
 */
export function playCompletionEffects({ runs = [], reducedMotion = false, victory = false } = {}) {
  let resolveFinished;
  const finished = new Promise((resolve) => { resolveFinished = resolve; });
  const animations = new Set();
  const timers = new Set();
  let stopped = false;
  let layer;

  function cancel() {
    if (stopped) return;
    stopped = true;
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
    for (const animation of animations) animation.cancel();
    animations.clear();
    layer?.remove();
    resolveFinished();
  }

  const result = { finished, cancel };
  if (typeof document === 'undefined' || !document.body) {
    cancel();
    return result;
  }

  const validRuns = Array.isArray(runs) ? runs.filter((run) => usableRect(run?.target)) : [];
  if (!validRuns.length && !victory) {
    cancel();
    return result;
  }

  function later(callback, delay) {
    const timer = setTimeout(() => {
      timers.delete(timer);
      if (!stopped) callback();
    }, delay);
    timers.add(timer);
  }

  function make(className, parent = layer) {
    const element = document.createElement('div');
    element.className = className;
    parent.append(element);
    return element;
  }

  function animate(element, keyframes, options) {
    if (typeof element.animate === 'function') {
      try {
        const animation = element.animate(keyframes, { fill: 'both', ...options });
        animations.add(animation);
        // Cancellation rejects Animation.finished in browsers. Consume that
        // rejection so replacing a game never leaves an unhandled promise.
        animation.finished.then(
          () => animations.delete(animation),
          () => animations.delete(animation),
        );
        return;
      } catch {
        // A static highlight is still useful when WAAPI is unavailable.
      }
    }
    const visible = keyframes.find((frame) => Number(frame.opacity ?? 1) > 0) || keyframes[0];
    if (visible.transform) element.style.transform = visible.transform;
    element.style.opacity = '1';
    later(() => { element.style.opacity = '0'; }, (options.delay || 0) + options.duration);
  }

  layer = document.createElement('div');
  layer.className = `spider-effects${reducedMotion ? ' spider-effects--still' : ''}`;
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  document.body.append(layer);

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  function position(element, x, y, width, height) {
    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
    if (width !== undefined) element.style.width = `${width}px`;
    if (height !== undefined) element.style.height = `${height}px`;
  }

  function slotBloom(target, delay, still = false) {
    const centerX = target.left + target.width / 2;
    const centerY = target.top + target.height / 2;
    const halo = make('spider-effect-slot-glow');
    position(halo, target.left - 7, target.top - 7, target.width + 14, target.height + 14);
    animate(halo, [
      { opacity: 0, transform: still ? 'none' : 'scale(.86)' },
      { opacity: 1, transform: 'scale(1)', offset: .22 },
      { opacity: .7, transform: 'scale(1)', offset: .65 },
      { opacity: 0, transform: still ? 'none' : 'scale(1.09)' },
    ], { duration: still ? 470 : 650, delay, easing: 'ease-out' });

    if (still) return;
    for (let index = 0; index < 2; index += 1) {
      const ring = make('spider-effect-ring');
      const size = Math.max(target.width, target.height) * .75;
      position(ring, centerX - size / 2, centerY - size / 2, size, size);
      animate(ring, [
        { opacity: 0, transform: 'scale(.5)' },
        { opacity: .95, transform: 'scale(.75)', offset: .15 },
        { opacity: 0, transform: 'scale(1.7)' },
      ], { duration: 520, delay: delay + index * 85, easing: 'cubic-bezier(.1,.6,.2,1)' });
    }

    for (let index = 0; index < 18; index += 1) {
      const angle = index / 18 * Math.PI * 2;
      const distance = 23 + (index % 4) * 12 + target.width * .2;
      const star = make(`spider-effect-spark${index % 3 ? '' : ' spider-effect-spark--purple'}`);
      star.textContent = index % 3 ? '✦' : '✧';
      position(star, centerX - 5, centerY - 5);
      star.style.fontSize = `${8 + index % 4 * 2}px`;
      animate(star, [
        { transform: 'translate(0,0) scale(.3)', opacity: 0 },
        { transform: `translate(${Math.cos(angle) * distance * .4}px,${Math.sin(angle) * distance * .4}px) scale(1.15)`, opacity: 1, offset: .24 },
        { transform: `translate(${Math.cos(angle) * distance}px,${Math.sin(angle) * distance + 12}px) scale(.3) rotate(${angle * 90}deg)`, opacity: 0 },
      ], { duration: 530, delay: delay + index % 3 * 24, easing: 'ease-out' });
    }
  }

  function flyRun(run, runIndex) {
    const cards = Array.isArray(run.cards)
      ? run.cards.filter((card) => card?.element?.nodeType === 1 && usableRect(card.rect))
      : [];
    const delay = Math.min(runIndex * 75, 225);
    const { target } = run;
    if (!cards.length) {
      slotBloom(target, delay);
      return;
    }

    const width = cards[0].rect.width;
    const height = cards[0].rect.height;
    const meanX = cards.reduce((sum, card) => sum + card.rect.left + card.rect.width / 2, 0) / cards.length;
    const meanY = cards.reduce((sum, card) => sum + card.rect.top + card.rect.height / 2, 0) / cards.length;
    const gatherX = bounded(meanX - width / 2, 12, Math.max(12, viewportWidth - width - 12));
    const gatherY = bounded(meanY - height / 2 - 12, 16, Math.max(16, viewportHeight - height - 22));
    const end = { x: target.left + (target.width - width) / 2, y: target.top + (target.height - height) / 2 };
    const arcHeight = Math.min(100, Math.max(30, Math.abs(end.x - gatherX) * .18));

    const gatheringGlow = make('spider-effect-gather-glow');
    position(gatheringGlow, gatherX - width * .3, gatherY - height * .2, width * 1.6, height * 1.4);
    animate(gatheringGlow, [
      { opacity: 0, transform: 'scale(.7)' },
      { opacity: .85, transform: 'scale(1)', offset: .4 },
      { opacity: 0, transform: 'scale(1.2)' },
    ], { duration: 780, delay, easing: 'ease-out' });

    cards.forEach(({ element, rect }, index) => {
      const wrapper = make('spider-effect-card');
      position(wrapper, 0, 0, rect.width, rect.height);
      wrapper.style.setProperty('--card-width', `${rect.width}px`);
      wrapper.style.setProperty('--card-height', `${rect.height}px`);
      wrapper.style.setProperty('--visible-strip', `${rect.height}px`);
      wrapper.style.zIndex = String(30 + index);
      element.classList.remove('selected', 'hint-source', 'hint-destination', 'drag-hidden', 'dealt');
      element.removeAttribute('id');
      element.removeAttribute('tabindex');
      for (const descendant of element.querySelectorAll('[id], [tabindex]')) {
        descendant.removeAttribute('id');
        descendant.removeAttribute('tabindex');
      }
      element.style.cssText = `left:0;top:0;width:100%;height:100%;transform:none;opacity:1;--card-width:${rect.width}px;--card-height:${rect.height}px;--visible-strip:${rect.height}px;`;
      wrapper.append(element);

      const relativeIndex = index - (cards.length - 1) / 2;
      const spread = Math.min(2.8, width * .028);
      const gather = { x: gatherX + relativeIndex * spread, y: gatherY + Math.abs(relativeIndex) * 1.2 };
      const controlA = { x: gather.x + (end.x - gather.x) * .28, y: Math.min(gather.y, end.y) - arcHeight };
      const controlB = { x: gather.x + (end.x - gather.x) * .8, y: end.y - arcHeight * .72 };
      const finalScale = Math.min(target.width / rect.width, target.height / rect.height) * .88;
      const keyframes = [
        { offset: 0, transform: `translate(${rect.left}px,${rect.top}px) rotate(0deg) scale(1)`, opacity: 1 },
        { offset: .25, transform: `translate(${gather.x}px,${gather.y}px) rotate(${relativeIndex * 1.5}deg) scale(1.04)`, opacity: 1 },
        { offset: .34, transform: `translate(${gather.x}px,${gather.y - 6}px) rotate(${relativeIndex * 1.5}deg) scale(1.04)`, opacity: 1 },
      ];
      for (let step = 1; step <= 12; step += 1) {
        const progress = step / 12;
        const point = pointOnCurve(gather, controlA, controlB, end, progress);
        const scale = 1.04 + (finalScale - 1.04) * progress;
        keyframes.push({
          offset: .34 + progress * .66,
          transform: `translate(${point.x}px,${point.y}px) rotate(${relativeIndex * 1.5 * (1 - progress)}deg) scale(${scale})`,
          opacity: progress > .84 ? Math.max(0, (1 - progress) / .16) : 1,
        });
      }
      animate(wrapper, keyframes, { duration: 1020, delay: delay + index * 18, easing: 'linear' });
    });

    // A luminous dotted ribbon traces the same arc behind the travelling cards.
    const ribbonStart = { x: gatherX + width / 2, y: gatherY + height / 2 };
    const ribbonEnd = { x: target.left + target.width / 2, y: target.top + target.height / 2 };
    const ribbonA = { x: ribbonStart.x + (ribbonEnd.x - ribbonStart.x) * .28, y: Math.min(ribbonStart.y, ribbonEnd.y) - arcHeight };
    const ribbonB = { x: ribbonStart.x + (ribbonEnd.x - ribbonStart.x) * .8, y: ribbonEnd.y - arcHeight * .72 };
    for (let index = 0; index < 22; index += 1) {
      const progress = index / 21;
      const point = pointOnCurve(ribbonStart, ribbonA, ribbonB, ribbonEnd, progress);
      const glint = make('spider-effect-trail');
      glint.textContent = index % 4 ? '·' : '✦';
      position(glint, point.x - 5, point.y - 5);
      glint.style.fontSize = index % 4 ? '21px' : '12px';
      animate(glint, [
        { opacity: 0, transform: 'scale(.3)' },
        { opacity: 1, transform: 'scale(1.2)', offset: .25 },
        { opacity: 0, transform: 'translateY(12px) scale(.2)' },
      ], { duration: 390, delay: delay + 350 + progress * 680, easing: 'ease-out' });
    }
    slotBloom(target, delay + 790);
  }

  function celebrateVictory() {
    const start = reducedMotion ? 0 : 1040;
    const duration = reducedMotion ? 850 : 1280;
    const veil = make('spider-effect-victory');
    const starburst = make('spider-effect-starburst', veil);
    const inscription = make('spider-effect-inscription', veil);
    const ornament = make('spider-effect-ornament', inscription);
    ornament.textContent = '✧  ☾  ✦';
    const title = make('spider-effect-title', inscription);
    title.textContent = '星愿达成';
    const subtitle = make('spider-effect-subtitle', inscription);
    subtitle.textContent = '✦  8 / 8  ✦';
    const caption = make('spider-effect-caption', inscription);
    caption.textContent = '所有星光，终于相逢';
    animate(veil, [
      { opacity: 0 },
      { opacity: 1, offset: reducedMotion ? .1 : .18 },
      { opacity: 1, offset: .82 },
      { opacity: 0 },
    ], { duration, delay: start, easing: 'ease-out' });

    if (reducedMotion) return;
    animate(starburst, [
      { transform: 'translate(-50%,-50%) rotate(-12deg) scale(.5)', opacity: 0 },
      { transform: 'translate(-50%,-50%) rotate(0deg) scale(1)', opacity: .85, offset: .35 },
      { transform: 'translate(-50%,-50%) rotate(12deg) scale(1.12)', opacity: .2 },
    ], { duration, delay: start, easing: 'ease-out' });
    animate(inscription, [
      { transform: 'translateY(12px) scale(.88)', opacity: 0 },
      { transform: 'translateY(0) scale(1.03)', opacity: 1, offset: .3 },
      { transform: 'translateY(0) scale(1)', opacity: 1, offset: .7 },
      { transform: 'translateY(-5px) scale(1)', opacity: 0 },
    ], { duration, delay: start + 30, easing: 'ease-out' });

    const count = viewportWidth < 800 ? 46 : 70;
    for (let index = 0; index < count; index += 1) {
      const star = make(`spider-effect-confetti${index % 3 ? '' : ' spider-effect-confetti--purple'}`);
      star.textContent = ['✦', '✧', '◆', '·'][index % 4];
      const startX = viewportWidth * (.12 + (index * .61803398875 % .76));
      const startY = viewportHeight * (.25 + index % 7 * .033);
      const angle = (index * 2.39996323) % (Math.PI * 2);
      const distance = 60 + index % 9 * 16;
      const destinationX = Math.cos(angle) * distance;
      const destinationY = Math.sin(angle) * distance + viewportHeight * .28;
      position(star, startX, startY);
      star.style.fontSize = `${9 + index % 6 * 3}px`;
      animate(star, [
        { transform: 'translate(0,0) rotate(0deg) scale(.3)', opacity: 0 },
        { transform: `translate(${destinationX * .2}px,${-30 - index % 5 * 8}px) rotate(${index * 7}deg) scale(1)`, opacity: 1, offset: .24 },
        { transform: `translate(${destinationX}px,${destinationY}px) rotate(${index * 17 + 80}deg) scale(.55)`, opacity: 0 },
      ], { duration: 1030, delay: start + index % 7 * 30, easing: 'cubic-bezier(.2,.55,.4,1)' });
    }
  }

  try {
    validRuns.forEach((run, index) => {
      if (reducedMotion) slotBloom(run.target, 0, true);
      else flyRun(run, index);
    });
    if (victory) celebrateVictory();
    later(cancel, reducedMotion ? (victory ? 900 : 500) : (victory ? VICTORY_DURATION : COLLECTION_DURATION));
  } catch {
    // Visual effects must never hold the board locked if an element disappears.
    cancel();
  }
  return result;
}
