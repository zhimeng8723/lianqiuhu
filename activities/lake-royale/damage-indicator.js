import {sectorRadians} from './bearing.js';
import {STEP_MS} from './timing.js';

const durationMs=1000;

export function drawDamageIndicator(element,player,tick,viewYawRad,sinceSnapshotMs) {
  const ageMs=player?.hurtTick?(tick-player.hurtTick)*STEP_MS+sinceSnapshotMs:Infinity;
  if(ageMs<0 || ageMs>=durationMs) {
    if(!element.hidden) element.hidden=true;
    return;
  }
  const angle=sectorRadians(player.hurtSector)-viewYawRad;
  element.hidden=false;
  element.style.transform=`translate(-50%,-50%) rotate(${angle}rad)`;
  element.style.opacity=String(Math.min(1,(durationMs-ageMs)/400));
}
