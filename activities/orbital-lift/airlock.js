import {ease} from './flight.js?v=drive-1';
import {atReturnLock,driveStop,enterSpine,exitSpine,lockX,lockY} from './spine-plan.js';
import {berthAt,eyeM,sectorM} from './wheel.js';
import {newDrift} from './station-physics.js';

const coreDoorZ=-5.24;
const inCore=p=>p.wheel?.floorM===0 && !p.wheel.direction;

// Intersect a view ray with the door leaves, in the local frame on each side.
// Screen offsets are fractions of half the viewport height, positive up.
export function hitsDoor(p,u=0,v=0){
  const f=p.spine,w=p.wheel;
  if(p.passage || (f?!atReturnLock(f):!inCore(p)))return false;
  const scale=Math.tan(Math.PI/(f?5.5:6));
  const forward=Math.cos(p.pitch)-v*scale*Math.sin(p.pitch);
  const dy=Math.sin(p.pitch)+v*scale*Math.cos(p.pitch);
  const dx=u*scale*Math.cos(p.yaw)-forward*Math.sin(p.yaw);
  const dz=-forward*Math.cos(p.yaw)-u*scale*Math.sin(p.yaw);
  const depth=f?(lockX-f.x)/dx:(coreDoorZ-w.crossM)/dz;
  if(!(depth>0 && depth<13))return false;
  const x=f?f.z+depth*dz:w.sideM+depth*dx;
  const y=(f?f.y-lockY:eyeM-w.radiusM)+depth*dy;
  return Math.abs(x)<1.93 && y> -1.7 && y<2.37;
}

export function nearDoor(p){
  if(p.passage)return false;
  if(p.spine)return atReturnLock(p.spine);
  return inCore(p) && ((p.wheel.crossM< -1.35 && Math.abs(p.wheel.sideM)<2.5) || hitsDoor(p));
}

export function beginPassage(p,u=0,v=0){
  if(!nearDoor(p) && !hitsDoor(p,u,v))return;
  p.passage={elapsed:0,toFixed:!p.spine,crossed:false,opening:0,fade:0};
}

// The rotating and fixed frames meet through a synchronising lock. Dampen
// relative velocity before releasing control and emerge facing into the room.
function landAtCore(p){
  const old=p.wheel;
  if(old)p.berth=berthAt(old);
  p.wheel={floorM:0,radiusM:eyeM,arcM:p.berth*sectorM,sideM:0,crossM:-2.85,
    savedYaw:old?.savedYaw??p.yaw,savedPitch:old?.savedPitch??p.pitch,
    vMps:0,crossSpeed:0,direction:0,jump:null,drift:newDrift()};
  p.yaw=Math.PI;p.pitch=0;
}

export function advancePassage(p,dt){
  const a=p.passage;
  a.elapsed+=dt;
  const t=a.elapsed;
  a.opening=ease(0,.52,t)*(1-ease(.85,1.34,t));
  a.fade=ease(.36,.64,t)*(1-ease(.76,1.08,t));
  if(!a.crossed && t>=.69){
    if(!a.toFixed)exitSpine(p);
    landAtCore(p);
    if(a.toFixed)enterSpine(p,driveStop);
    a.crossed=true;
  }
  if(t>=1.35)p.passage=null;
}
