import { SAVE_KEY } from './config.js';
import { parseSave, serialize } from './state.js';

export { SAVE_KEY, parseSave, serialize };

export function loadState(storage) {
  try { return parseSave((storage ?? globalThis.localStorage).getItem(SAVE_KEY)); }
  catch { return null; }
}

export function saveState(state, storage) {
  try { (storage ?? globalThis.localStorage).setItem(SAVE_KEY, serialize(state)); return true; }
  catch { return false; }
}
