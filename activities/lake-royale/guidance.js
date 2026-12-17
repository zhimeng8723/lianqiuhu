import {ABOARD,BOARD_TICK,EXIT_TICK,GROUND,WAITING} from './flight.js';
import {GUN,isTaken} from './loot.js';
import {STEP_MS} from './timing.js';

export function mapFrame(bounds,width,height,focus) {
  const {minX,maxX,minZ,maxZ}=bounds;
  const scale=focus?width/340:Math.min(width/(maxX-minX+96),height/(maxZ-minZ+70));
  return {scale,x:focus?.x ?? (minX+maxX)/2,z:focus?.z ?? (minZ+maxZ)/2};
}

export function mapPoint(bounds,width,height,u,v) {
  const frame=mapFrame(bounds,width,height);
  const x=Math.round(frame.x+(u-.5)*width/frame.scale), z=Math.round(frame.z+(v-.5)*height/frame.scale);
  if(x>=bounds.minX && x<=bounds.maxX && z>=bounds.minZ && z<=bounds.maxZ) return {x,z};
  return null;
}

// Orthogonal projection onto the finite flight path, expressed in match ticks.
export function closestPass(route,pin,tick) {
  const [x,z]=route.from, dx=route.to[0]-x, dz=route.to[1]-z;
  const portion=Math.min(1,Math.max(0,((pin.x-x)*dx+(pin.z-z)*dz)/(dx*dx+dz*dz || 1)));
  const passTick=BOARD_TICK+portion*(EXIT_TICK-BOARD_TICK);
  return {x:x+dx*portion,z:z+dz*portion,seconds:Math.round((passTick-tick)*STEP_MS/1000)};
}

export function navigationTarget(p,zone,pin,loot,taken) {
  if(!p.hp || p.stage===WAITING) return null;
  const ground=p.stage===GROUND, outside=ground && Math.hypot(p.x-zone.x,p.z-zone.z)>zone.radius;
  const dx=zone.nextX-p.x, dz=zone.nextZ-p.z, distance=Math.hypot(dx,dz);
  if(pin && !outside) return {...pin,kind:'pin',label:p.stage===ABOARD?'落点':'标记'};
  const needsZone=ground && distance>zone.next;
  if(ground && !p.swimming && !p.weapons.some(Boolean) && !outside && !(needsZone && zone.shrinking)) {
    let nearest=null, best=Infinity;
    for(let i=0;i<loot.length;i++) {
      const item=loot[i];
      if(item.type!==GUN || isTaken(taken,i)) continue;
      const d=(p.x-item.x)**2+(p.z-item.z)**2;
      if(d<best) {best=d; nearest=item;}
    }
    if(nearest && best>3**2) return {kind:'supply',label:'补给',x:nearest.x,z:nearest.z};
  }
  if(needsZone) {
    const edge=1-zone.next/distance;
    return {kind:'safe',label:'进圈',x:p.x+dx*edge,z:p.z+dz*edge};
  }
  return null;
}

export function projectMarker(view,target) {
  const dx=target.x-view.eye[0], dy=target.y-view.eye[1], dz=target.z-view.eye[2];
  const dot=axis=>dx*axis[0]+dy*axis[1]+dz*axis[2];
  const forward=dot(view.forward), right=dot(view.right);
  const x=forward>0?right*view.fx/forward:(right<0?-2:2);
  const y=forward>0?dot(view.up)*view.fy/forward:0;
  const side=x<-.84?-1:x>.84?1:0;
  // Keep the distance label out of the central sight line.
  const top=Math.max(30,Math.min(65,50-y*50));
  return {left:50+Math.max(-42,Math.min(42,x*50)),top:side?45:Math.abs(x)<.16 && top<60?Math.min(top,43):top,side};
}
