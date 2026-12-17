import {ELIMINATED,PENDING} from './flight.js';

export const FALL_MS=950, ELIMINATION_MS=1800;

export function createEliminationEffects() {
  const starts=[];
  return {
    update(players,previous,now) {
      players.forEach((player,i)=>{
        if(player.stage!==ELIMINATED) starts[i]=undefined;
        else if(previous?.[i]?.hp>0 && previous[i].stage!==PENDING && starts[i]===undefined) starts[i]=now;
      });
    },
    age(i,now) {return starts[i]===undefined?Infinity:now-starts[i];}
  };
}
