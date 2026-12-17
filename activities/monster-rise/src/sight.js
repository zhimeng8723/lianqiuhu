import {solidObject,clamp} from './config.js';
import {heightAt} from './world.js';
import {segmentDistance} from './spatial.js';

/** Clip a view/projectile segment to the actual convex building footprint. */
export function footprintSegmentRange(footprint,a,b){
  const area=footprint.reduce((sum,p,i)=>{const q=footprint[(i+1)%footprint.length];return sum+p[0]*q[1]-q[0]*p[1];},0),sign=area>=0?1:-1;
  let entry=0,exit=1;
  for(let i=0;i<footprint.length;i++){
    const p=footprint[i],q=footprint[(i+1)%footprint.length],dx=q[0]-p[0],dz=q[1]-p[1];
    const start=sign*(dx*(a.z-p[1])-dz*(a.x-p[0])),delta=sign*(dx*(b.z-a.z)-dz*(b.x-a.x));
    if(Math.abs(delta)<1e-9){if(start<0)return null;continue;}
    const t=-start/delta;if(delta>0)entry=Math.max(entry,t);else exit=Math.min(exit,t);
    if(entry>exit)return null;
  }
  return [entry,exit];
}

/** Both projectiles and discovery use the actual endpoints, including flight altitude. */
export function clearSight(game,a,b) {
  const dx=b.x-a.x,dz=b.z-a.z,dist=Math.hypot(dx,dz),samples=Math.max(1,Math.ceil(dist/1.5));
  for(let i=1;i<samples;i++){
    const t=i/samples;if(heightAt(a.x+dx*t,a.z+dz*t)+.12>a.y+(b.y-a.y)*t)return false;
  }
  const candidates=game.grid.querySegment?game.grid.querySegment(a.x,a.z,b.x,b.z):game.grid.query((a.x+b.x)/2,(a.z+b.z)/2,dist/2+(game.state?.world.collisionRadius||8));
  return !candidates.some(o=>{
    if(!o.destroyed&&solidObject(o)&&o.footprint){
      const range=footprintSegmentRange(o.footprint,a,b);if(!range)return false;
      const ys=range.map(t=>a.y+(b.y-a.y)*t);return Math.max(...ys)>=o.y-.1&&Math.min(...ys)<o.y+o.height;
    }
    if(o.destroyed||!solidObject(o)||segmentDistance(o.x,o.z,a.x,a.z,b.x,b.z)>=o.radius)return false;
    const t=clamp(((o.x-a.x)*dx+(o.z-a.z)*dz)/(dist*dist||1),0,1),y=a.y+(b.y-a.y)*t;
    return y>=o.y-.1&&y<o.y+o.height;
  });
}
