import {clamp} from './config.js';

/** Pay half of a tough target's reward for actual damage and the rest on defeat. */
export function dropDamageEnergy(game,target,def,previousHp){
  const total=def.energy;
  let value=target.hp<=0?total:0;
  if(def.building||def.vehicle||def.boss){
    const maxHp=target.maxHp,damageBudget=Math.floor(total/2);
    // Derive paid progress from HP so saves and overkill cannot duplicate energy.
    const earned=hp=>Math.floor(damageBudget*clamp((maxHp-hp)/maxHp,0,1));
    value=earned(target.hp)-earned(previousHp)+(target.hp<=0?total-damageBudget:0);
  }
  if(value>0)game.dropEnergy(target.x,target.z,value);
  return total;
}
