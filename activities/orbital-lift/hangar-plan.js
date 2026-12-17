import {clamp} from './flight.js?v=drive-1';
import {fighters} from './wing-flight.js';
import {rampDoor,hall} from './hangar-port.js';

export const berths=[[-2.3,7.8,-.94,6.5],[-24,-6,-.65,7.8],[25,-4,.65,9]]
  .map(([x,z,yawRad,span],i)=>({...fighters[i],x,z,yawRad,span,number:'0'+(i+1),
    sin:Math.sin(yawRad),cos:Math.cos(yawRad)}));

export function arrival(){
  return {x:rampDoor.x,z:rampDoor.z-4,yawRad:-.24,pitchRad:-.07};
}

export const eyeHeight=z=>1.65+4*clamp((z-18)/16);

export function atRampExit({x,z,yawRad,pitchRad}){
  return Math.abs(x-rampDoor.x)<2.5 && z>=rampDoor.z-4.5 &&
    Math.cos(yawRad)<-.8 && Math.abs(pitchRad)<.8;
}

export function berthPoint(b,x,z){
  return {x:b.x+x*b.cos+z*b.sin,z:b.z-x*b.sin+z*b.cos};
}

function clearance(b,x,z){
  const dx=x-b.x,dz=z-b.z,u=dx*b.cos-dz*b.sin,v=dx*b.sin+dz*b.cos;
  return Math.min(
    Math.max(Math.abs(u)-2.65,Math.abs(v-.65)-7.25),
    Math.max(Math.abs(u)-b.span,Math.abs(v-2.5)-2.5),
    Math.max(Math.abs(u-3.1)-1.8,Math.abs(v+4.5)-.7),
    Math.hypot(u-7.25,v-5.8)-.65
  );
}

export function nearbyBerth({x,z}){
  return berths.find(b=>clearance(b,x,z)<3.2);
}

export function canStand(x,z){
  if(z>rampDoor.z-2 || z<hall.front+10 || Math.abs(x)>36)return false;
  if(z>17.65 && Math.abs(x-rampDoor.x)>4.4)return false;
  return berths.every(b=>clearance(b,x,z)>.48);
}

export function walkHangar(player,side,forward,dt,sprint){
  const d=dt*(sprint?10:6)/Math.max(1,Math.hypot(side,forward));
  const c=Math.cos(player.yawRad),s=Math.sin(player.yawRad);
  const steps=Math.max(1,Math.ceil(d/.2));
  const dx=d*(side*c-forward*s)/steps,dz=-d*(side*s+forward*c)/steps;
  for(let i=0;i<steps;i++){
    if(canStand(player.x+dx,player.z))player.x+=dx;
    if(canStand(player.x,player.z+dz))player.z+=dz;
  }
}
