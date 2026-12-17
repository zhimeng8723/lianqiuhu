import {EYE_HEIGHT} from './rifle.js';

// Keep the water in front of the campus renderer's 0.78 m near plane,
// including when the swimmer looks down at the widest field of view.
export const SWIM_EYE_HEIGHT=2.36;

export function eyeHeight(swimming) {
  return swimming?SWIM_EYE_HEIGHT:EYE_HEIGHT;
}
