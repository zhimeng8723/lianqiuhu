import {floor} from './collision.js';
import {maps} from './maps.js';

// Keep the final encounter visible while the simulation stays at 'dead'.
export function createBlackout(game,shake,reducedMotion) {
  const player={...game.player};
  const scene={...game,stage:'play',player};
  const ground=floor(maps[game.mapId],player,player.radius);
  const drop=Math.max(0,player.y-ground)+1.28;
  const motion=reducedMotion?0:shake;
  const durationMs=reducedMotion?380:880;
  let elapsedMs=0;
  return deltaMs=>{
    elapsedMs=Math.min(durationMs,elapsedMs+deltaMs);
    const fall=Math.min(1,Math.max(0,(elapsedMs-85)/465));
    const impact=Math.max(0,(elapsedMs-550)/330);
    const rebound=Math.sin(Math.PI*impact)*(1-impact);
    const weight=motion*(fall*fall-.09*rebound);
    return {scene,drop:drop*weight,rollRad:.58*weight,
      lower:Math.min(1,elapsedMs/260),done:elapsedMs>=durationMs};
  };
}
