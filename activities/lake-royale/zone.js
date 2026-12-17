import {seedRandom} from './flight.js';

// Start tick, end tick, share of the original radius, damage per second.
export const circles=[
  [700,1050,.70,1], [1220,1550,.48,2], [1690,1970,.30,3.5],
  [2090,2330,.17,5.5], [2430,2630,.077,8.5], [2740,2960,.024,12.5]
];
export const LAST_TICK=3050;

export function createZonePlan(arena,seed) {
  const random=seedRandom(seed+'/zone'), sites=arena.zoneSites ?? arena.lootSites ?? [];
  let x=arena.cx,z=arena.cz,radius=arena.radius;
  return circles.map(([,,fraction])=>{
    const nextRadius=arena.radius*fraction;
    const reach=(radius-nextRadius)*.40;
    const candidates=sites.filter(([sx,sz])=>{
      const distance=Math.hypot(sx-x,sz-z);
      return distance<=reach && distance>=reach*.25;
    });
    if(candidates.length) [x,z]=candidates[Math.floor(random()*candidates.length)];
    radius=nextRadius;
    return {x,z,radius};
  });
}

export function zoneAt(arena,tick,plan) {
  let x=arena.cx,z=arena.cz,radius=arena.radius,damage=0;
  for(const [i,[start,end,fraction,dps]] of circles.entries()) {
    const {x:nextX=x,z:nextZ=z,radius:next=arena.radius*fraction}=plan?.[i] ?? {};
    if(tick<start) return {x,z,radius,nextX,nextZ,next,damage,phase:i,until:start,shrinking:false};
    damage=dps/10;
    if(tick<end) {
      const progress=(tick-start)/(end-start);
      return {x:x+(nextX-x)*progress,z:z+(nextZ-z)*progress,radius:radius+(next-radius)*progress,
        nextX,nextZ,next,damage,phase:i+1,until:end,shrinking:true};
    }
    x=nextX; z=nextZ; radius=next;
  }
  return {x,z,radius,nextX:x,nextZ:z,next:radius,damage,phase:circles.length,until:LAST_TICK,shrinking:false};
}
