export const WAITING=0, ABOARD=1, GLIDING=2, GROUND=3, PENDING=4, ELIMINATED=5;
import {PARACHUTE} from './commands.js';

export const BOARD_TICK=100, EXIT_TICK=310, LAND_BY_TICK=425, FLIGHT_HEIGHT=168;
const rise=2*Math.PI;

export function seedRandom(seed) {
  let value=2166136261;
  for(const c of seed) value=Math.imul(value^c.charCodeAt(0),16777619);
  return ()=>{
    value=(value+0x6d2b79f5)|0;
    let n=Math.imul(value^value>>>15,1|value);
    n^=n+Math.imul(n^n>>>7,61|n);
    return ((n^n>>>14)>>>0)/4294967296;
  };
}

function polygonArea(points) {
  return Math.abs(points.reduce((sum,[x,z],i)=>{
    const [nextX,nextZ]=points[(i+1)%points.length];
    return sum+x*nextZ-nextX*z;
  },0))/2;
}

export function createRoute(perimeter,seed) {
  const random=seedRandom(seed);
  const heading=(random()-.5)*1.04+(random()<.5?0:rise/2);
  const ux=Math.cos(heading), uz=Math.sin(heading), nx=-uz,nz=ux;
  const projected=perimeter.map(([x,z])=>x*nx+z*nz);
  const area=polygonArea(perimeter), target=.4+random()*.2;
  function split(offset) {
    const intersections=[], half=[];
    for(const [i,p] of perimeter.entries()) {
      const j=(i+1)%perimeter.length, q=perimeter[j], a=projected[i]-offset,b=projected[j]-offset;
      if(a<=0) half.push(p);
      if((a<=0)===(b<=0)) continue;
      const t=a/(a-b), x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;
      intersections.push(x*ux+z*uz); half.push([x,z]);
    }
    return {portion:polygonArea(half)/area,intersections};
  }
  let lo=Math.min(...projected),hi=Math.max(...projected);
  for(let i=0;i<24;i++) {
    const mid=(lo+hi)/2;
    if(split(mid).portion<target) lo=mid;
    else hi=mid;
  }
  const offset=(lo+hi)/2, {portion,intersections}=split(offset);
  const at=along=>[ux*along+nx*offset,uz*along+nz*offset];
  return {from:at(Math.min(...intersections)-26),to:at(Math.max(...intersections)+26),
    yaw:Math.atan2(ux,-uz),portion};
}

export function planeAt(route,tick) {
  const t=Math.max(0,Math.min(1,(tick-BOARD_TICK)/(EXIT_TICK-BOARD_TICK)));
  return [route.from[0]+(route.to[0]-route.from[0])*t,route.from[1]+(route.to[1]-route.from[1])*t];
}

export function flyPlayer(p,arena,route,tick,input,slot) {
  if(p.stage===WAITING && tick>=BOARD_TICK) {
    p.stage=ABOARD; p.feet=undefined; p.fallSpeed=null; p.swimming=false;
  }
  if(p.stage===ABOARD) {
    [p.x,p.z]=planeAt(route,tick); p.y=FLIGHT_HEIGHT;
    if(input?.[PARACHUTE] || tick>=EXIT_TICK) {
      const lane=(slot%7-3)*.82;
      p.stage=GLIDING;
      p.x+=Math.cos(route.yaw)*lane;
      p.z+=Math.sin(route.yaw)*lane;
      p.y-=11;
      [p.landingX,p.landingZ]=arena.nearest(p.x,p.z);
    }
    return;
  }
  if(p.stage!==GLIDING) return;
  const [dx=0,dz=0]=input || [], height=p.y-arena.heightAt(p.x,p.z);
  if(height>20 && tick<LAND_BY_TICK-10) {
    const scale=2.75/Math.max(1,Math.hypot(dx,dz));
    p.x=Math.max(arena.bounds.minX-45,Math.min(arena.bounds.maxX+45,p.x+dx*scale));
    p.z=Math.max(arena.bounds.minZ-45,Math.min(arena.bounds.maxZ+45,p.z+dz*scale));
    [p.landingX,p.landingZ]=arena.landingAt?.(p.x,p.z)!=null?[p.x,p.z]:arena.nearest(p.x,p.z);
  } else {
    const x=p.landingX-p.x,z=p.landingZ-p.z;
    const scale=Math.min(1,2.75/Math.max(.01,Math.hypot(x,z)));
    p.x+=x*scale; p.z+=z*scale;
  }
  const floor=arena.landingAt?.(p.landingX,p.landingZ) ?? arena.heightAt(p.landingX,p.landingZ);
  // Clear rooftops while committing to the nearest walkable landing.
  const gap=Math.hypot(p.x-p.landingX,p.z-p.landingZ);
  p.y=Math.max(floor+(gap>1?20:0),p.y-(height>48?2.45:1.65));
  if((gap<=1 && p.y<=floor) || tick>=LAND_BY_TICK) {
    p.x=p.landingX; p.z=p.landingZ; p.y=floor; p.stage=GROUND;
  }
}
