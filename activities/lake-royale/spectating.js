import {ABOARD,GLIDING,GROUND,WAITING} from './flight.js';

export function spectatorTargets(players) {
  const targets=[];
  players.forEach((p,i)=>{
    if(p.hp>0 && (p.stage===GROUND || p.stage===GLIDING || p.stage===ABOARD || p.stage===WAITING)) targets.push(i);
  });
  return targets;
}

export function selectSpectator(targets,current,step=0) {
  if(!targets.length) return -1;
  const index=targets.indexOf(current);
  if(index<0) return targets.find(i=>i>current) ?? targets[0];
  return targets[(index+step+targets.length)%targets.length];
}
