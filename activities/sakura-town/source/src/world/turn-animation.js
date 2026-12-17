/** Queue physical quarter-turns so wrapped save values never reverse the mechanism. */
export function createTurnAnimation(rotation, { direction = 1, duration = .48 } = {}) {
  const step = direction * Math.PI / 2;
  let turn = 0, restingAngle = 0, queued = 0, elapsed = 0;
  return {
    get moving() { return queued > 0; },
    get remaining() { return queued * duration - elapsed; },
    sync(nextTurn, { instant = false } = {}) {
      if (instant) {
        turn = nextTurn; restingAngle = nextTurn * step;
        queued = 0; elapsed = 0; rotation.y = restingAngle;
        return;
      }
      queued += (nextTurn - turn + 4) % 4;
      turn = nextTurn;
    },
    update(dt) {
      let remaining = Math.max(0, dt);
      while (queued && remaining > 0) {
        const advance = Math.min(remaining, duration - elapsed);
        elapsed += advance; remaining -= advance;
        const t = Math.min(1, elapsed / duration), eased = t * t * (3 - 2 * t);
        rotation.y = restingAngle + step * eased;
        if (elapsed >= duration) {
          restingAngle += step; rotation.y = restingAngle;
          queued--; elapsed = 0;
        }
      }
    },
  };
}
