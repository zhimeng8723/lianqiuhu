import { BREAK_TICKS, FRAME, WARNING_TICKS } from './simulation.js';

export const FALL_TICKS = 30;
export const FLASH_TICKS = 8;

export function tileDisplay(deadline, tick) {
  if (!deadline) return { stage: 'fresh', left: BREAK_TICKS, amount: 0 };
  const left = deadline - tick;
  if (left > WARNING_TICKS) {
    return { stage: 'stressed', left, amount: Math.max(0, Math.min(1, 1 - left / BREAK_TICKS)) };
  }
  if (left > 0) return { stage: 'warning', left, amount: 1 - left / WARNING_TICKS };
  if (left > -FALL_TICKS) return { stage: 'falling', left, amount: -left / FALL_TICKS };
  return { stage: 'gone', left, amount: 1 };
}

export function presentationClock() {
  let previousTick = -1;
  let stamp = 0;
  return (tick, now, running) => {
    if (tick !== previousTick) {
      previousTick = tick;
      stamp = now;
    }
    return running ? tick + Math.max(0, Math.min(0.95, (now - stamp) / FRAME)) : tick;
  };
}
