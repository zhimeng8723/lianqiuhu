import { emit, hz } from './ai.js';
import { move, wall } from './collision.js';
import { maps } from './maps.js';

export const dashTicks = Math.round(.15*hz);
export const dashRechargeTicks = 4*hz;
const dashMetres = 4.5;

// Runs on the player's clock, including during 凝时. Lock direction once so
// turning to follow a target does not bend the trajectory.
export function tickDash(g,input) {
  const p = g.player;
  const recharge = g.mod==='shift' ? dashRechargeTicks/2 : dashRechargeTicks;
  if (p.dashCooldown && --p.dashCooldown===0) {
    p.dashCharges++;
    if (p.dashCharges<2) p.dashCooldown = recharge;
  }
  if (input.dash && !p.dashLeft && p.dashCharges>0) {
    const {forward=0,right=0} = input, length = Math.hypot(forward,right);
    const f = length<.12 ? 1 : forward/length, r = length<.12 ? 0 : right/length;
    const sin = Math.sin(p.yaw), cos = Math.cos(p.yaw);
    p.dashX = r*cos-f*sin;
    p.dashZ = -f*cos-r*sin;
    p.dashLeft = dashTicks;
    p.dashCharges--;
    if (!p.dashCooldown) p.dashCooldown = recharge;
    p.immunity = Math.max(p.immunity,Math.round(.2*hz));
    emit(g,'dash',p,{dx:p.dashX,dz:p.dashZ});
  }
  if (!p.dashLeft) return;

  // Strong opening burst, then brake. Split each tick into short moves so
  // the normal slide/collision checks also catch thin obstacles at speed.
  const distance = dashMetres*2*p.dashLeft/(dashTicks*(dashTicks+1));
  const steps = Math.ceil(distance/.25);
  for (let i=0;i<steps;i++) {
    move(maps[g.mapId],p,p.dashX*distance/steps,p.dashZ*distance/steps,p.radius,g.enemies);
  }
  p.dashLeft--;
  return true;
}

// A dead or occluded source only grants an interception. A phase change
// can empty the entire projectile list between successive reflections.
export function reflectOrbs(g,damage) {
  const p = g.player, map = maps[g.mapId];
  for (let i=g.projectiles.length-1;i>=0;i--) {
    const orb = g.projectiles[i];
    if (!orb) break;
    const dx = p.x-orb.x, dy = p.y+1-orb.y, dz = p.z-orb.z;
    if (Math.hypot(dx,dy,dz)>2.8 || wall(map,orb.x,orb.y,orb.z,dx,dy,dz,1)<1) continue;
    g.projectiles.splice(i,1);
    const a = g.enemies.find(e=>e.id===orb.source);
    const end = a && {x:a.x,y:a.y+a.height*.55,z:a.z};
    const clear = end && wall(map,orb.x,orb.y,orb.z,end.x-orb.x,end.y-orb.y,end.z-orb.z,1)>=1;
    emit(g,'reflect',orb,{end:clear ? end : null});
    if (clear) damage(g,a,g.freeze ? 144 : 96,end);
  }
}
