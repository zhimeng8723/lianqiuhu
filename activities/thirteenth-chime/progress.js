import {levels} from './levels.js';

const key='playloop.thirteenth-chime.v1';
function valid(entry) {
  return Number.isSafeInteger(entry?.rounds) && entry.rounds>=0 &&
    Number.isFinite(entry.elapsed) && entry.elapsed>0;
}

export function createProgress(storage) {
  let data;
  try { data=JSON.parse(storage.getItem(key)); } catch { /* Private browsing or a damaged save. */ }
  const best=levels.map((_,i) => {
    const entry=data?.[i];
    return valid(entry) ? {rounds:entry.rounds,elapsed:entry.elapsed} : null;
  });
  // A single list is the source of truth for records and unlocked chapters.
  const progress={
    best,
    get completed() { return !!best.at(-1); },
    get unlocked() { return Math.min(best.length-1,best.findLastIndex(Boolean)+1); },
    save(game) {
      const {index,rounds,elapsed}=game;
      if(game.mode!=='won' || !Number.isInteger(index) || !levels[index] || !valid(game)) return false;
      const old=best[index];
      best[index]={
        rounds:Math.min(rounds,old?.rounds ?? Infinity),
        elapsed:Math.min(elapsed,old?.elapsed ?? Infinity)
      };
      try {
        storage.setItem(key,JSON.stringify(best));
        return true;
      } catch {
        // Retain the in-memory campaign even if the browser refuses a write.
        return false;
      }
    }
  };
  return progress;
}
