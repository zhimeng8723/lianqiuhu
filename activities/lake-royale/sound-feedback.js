import {BOARD_TICK,GROUND,WAITING} from './flight.js';
import {STEP_MS} from './timing.js';

// Consume authoritative snapshots so blocked movement and repeated packets stay silent.
export function createSoundFeedback(audio,arena) {
  let previous=null, distance=0, lastCountdown=Infinity;
  return {
    update(state,mine) {
      const player=state.players[mine], tick=state.tick;
      if(!player) return;
      if(player.stage===WAITING && player.hp>0) {
        const seconds=Math.ceil((BOARD_TICK-tick)*STEP_MS/1000);
        if(seconds>=1 && seconds<=10 && seconds<lastCountdown) {
          lastCountdown=seconds;
          audio.playBeep(seconds<=3?1320:1000,seconds<=3?.12:.07,.1);
        }
      }
      if(previous && tick<=previous.tick) return;
      const floor=(player.stage===WAITING || player.stage===GROUND) && !player.swimming && player.hp>0
        ? arena.floorAt(player.x,player.z,player.y):null;
      const grounded=floor!==null && Math.abs(player.y-floor)<.14;
      if(previous && grounded && previous.grounded && player.stage===previous.stage && tick-previous.tick<=5) {
        distance+=Math.hypot(player.x-previous.x,player.z-previous.z);
        if(distance>=2.4) {audio.playStep(); distance%=2.4;}
      } else distance=0;
      previous={tick,x:player.x,z:player.z,stage:player.stage,grounded};
    }
  };
}
