import {altitudeMeters,ease} from './flight.js?v=drive-1';
import {s1Guide} from './guide-frame.js';

// Station metres in S1's axes. Looking down the path from the shipyard,
// the launch deck is rotated half a turn about Y.
export const towerM=286;
export const towerAngles=[0,1,2].map(i=>.10+i*Math.PI*2/3);
export const anchorM=13,parkedM=18,shoeY=444,dockedY=437,radiusM=s1Guide.radiusM;
export const fleet=[];
for(const [tower,radial] of towerAngles.entries()){
  // Face the windowed side (+Z) towards S1 on the deck and in flight.
  const angle=radial+Math.PI;
  const sin=Math.sin(angle),cos=Math.cos(angle);
  for(const offset of tower===2?[-21,21]:[-37,0,37]){
    const x=-sin*(towerM+3)-cos*offset,z=-cos*(towerM+3)+sin*offset;
    const guides=[];
    for(const u of [-s1Guide.xM,s1Guide.xM])for(const v of [-s1Guide.zM,s1Guide.zM]){
      guides.push({u,v,x:x+cos*u+sin*v,z:z-sin*u+cos*v});
    }
    const index=fleet.length;
    fleet.push({id:'S'+(index+2),tower,angle,sin,cos,x,z,offset,guides,
      departureSec:[1.6,3.7,.4,2.8,.9,4.4,2.1,3.2][index]});
  }
}

// Relative height keeps the convoy within sight through the compressed
// orbital climb. Sample absolute time so reverse seeks retrace it.
export function carHeight(lane,{timeSec,altitudeKm}){
  const start=lane.departureSec;
  const cruise=(2.5-start)*63+54*Math.sin(.21*timeSec+start)*(1-ease(48,56,timeSec));
  if(timeSec<16){
    const liftOff=parkedM-6.2+altitudeMeters(timeSec+2-start)-altitudeKm*1000;
    return liftOff+(cruise-liftOff)*ease(10,16,timeSec);
  }
  const approach=ease(56+start,63+start*1.8,timeSec);
  return cruise+(dockedY-cruise)*approach;
}

export function hitsFreight(x,h,z,margin){
  for(const lane of fleet){
    const dx=x-lane.x,dz=z-lane.z;
    const u=Math.abs(dx*lane.cos-dz*lane.sin),v=Math.abs(dx*lane.sin+dz*lane.cos);
    if(u>15+margin || v>9+margin)continue;
    if(h<=anchorM+margin && (h>=9-margin || u>=11-margin))return true;
    if(h>=anchorM-margin && h<=parkedM+s1Guide.tipY+margin &&
      u<=s1Guide.xM+1.2+margin && v<=s1Guide.zM+1.2+margin)return true;
    if(h>parkedM && Math.abs(u-s1Guide.xM)<.45+margin && Math.abs(v-s1Guide.zM)<.45+margin)return true;
  }
  return false;
}
