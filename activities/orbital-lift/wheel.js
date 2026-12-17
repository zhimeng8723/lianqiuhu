import {clamp,durationSec} from './flight.js?v=drive-1';
import {pad} from './deck-plan.js';
import {coast,drift,newDrift,gravityAt,omegaRad,radiusM,travel,travelTime} from './station-physics.js';
export {gravity,gravityAt,omegaRad,radiusM} from './station-physics.js';

// Metres in the unspun rotor. +X is prograde at A, -Y outboard, -Z Earth.
export const axisY=94,bearingM=48,deckM=88,serviceM=153,spokes=8;
export const tau=2*Math.PI,lapM=tau*radiusM,sectorM=lapM/spokes;
export const rideSec=travelTime(radiusM-deckM),eyeM=1.74,halfWidthM=4.2;
export const berths=Array.from('ABCDEFGH');
export const accents=[0x62e7ff,0x87f7ba,0xffbe6c,0xbdacff,0x67d5ff,0xff9985,0xffd375,0x83edce];
export const stops=[
  {r:0,name:'轴心舱'}, {r:bearingM,name:'轴承内环'}, {r:deckM,name:'观景层'},
  {r:serviceM,name:'冷却环'}, {r:radiusM,name:'居住外环'}
];
const wrap=(x,m)=>x-Math.floor(x/m)*m;
export const rotationAt=t=>tau*5/16+(t-durationSec)*omegaRad;
export const berthAt=w=>wrap(Math.round(w.arcM/sectorM),spokes);
// arcM always measures angle on the reference rim. Convert to local metres
// for walking, ballistic motion and distances to the nearest lift.
export const toBerthM=w=>(Math.round(w.arcM/sectorM)*sectorM-w.arcM)*w.floorM/radiusM;
export const canBoard=w=>!w.direction && !w.jump && (!w.floorM || Math.abs(toBerthM(w))<3.6);

export function boardWheel(p,targetM=radiusM){
  if(p.passage || p.spine || p.exterior || p.jump || !stops.some(s=>s.r===targetM))return;
  const current=p.wheel,fromM=current?.floorM??deckM;
  if(targetM===fromM || (current && !canBoard(current)))return;
  if(!current){
    // The quick link starts on the pad. When boarding in person keep
    // the lateral offset until the car has centred the passenger.
    const atLift=Math.max(Math.abs(p.x-pad.x),Math.abs(p.z-pad.z))<3.3;
    p.wheel={arcM:p.berth*sectorM,crossM:atLift?p.z-pad.z:0,sideM:atLift?p.x-pad.x:0,radiusM:fromM,floorM:fromM,
      savedYaw:p.yaw,savedPitch:p.pitch,jump:null,vMps:0};
    p.yaw=-Math.PI/2;p.pitch=.045;
  }
  const w=p.wheel;
  const start=w.floorM||eyeM;
  const arc=toBerthM(w),side=w.sideM,cross=w.crossM,out=w.radiusM-start;
  const offset=Math.hypot(arc,side,cross,out);
  const alignSec=offset<1e-7?0:travelTime(offset,3,3);
  const travelSec=travelTime((targetM||eyeM)-start);
  Object.assign(w,{direction:Math.sign(targetM-fromM),targetM,progress:0,alignSec,travelSec,
    durationSec:alignSec+travelSec,startArcM:w.arcM,startCrossM:cross,startSideM:side,
    startRadiusM:w.radiusM,aligning:alignSec>0,radialSpeed:0,radialAccel:0,
    vMps:0,crossSpeed:0,drift:null});
  p.vMps=p.crossSpeed=0;
}

export function leaveWheel(p){
  if(p.wheel)boardWheel(p,deckM);
}

export function rideSpoke(p,dt){
  const w=p.wheel;
  if(!w?.direction)return;
  w.progress=clamp(w.progress+dt/w.durationSec);
  if(w.progress>1-1e-9)w.progress=1;
  const time=w.progress*w.durationSec;
  const start=w.floorM||eyeM,end=w.targetM||eyeM;
  const arc=Math.round(w.startArcM/sectorM)*sectorM;
  w.aligning=time<w.alignSec;
  const remaining=w.aligning?1-travel(1,time,w.alignSec).distance:0;
  w.arcM=arc+(w.startArcM-arc)*remaining;
  w.crossM=w.startCrossM*remaining;
  w.sideM=w.startSideM*remaining;
  const rail=travel(end-start,time-w.alignSec,w.travelSec);
  w.radiusM=start+(w.startRadiusM-start)*remaining+rail.distance;
  w.radialSpeed=rail.speed;
  w.radialAccel=rail.acceleration;
  if(w.progress<1)return;
  w.direction=0;w.floorM=w.targetM;w.radiusM=end;
  if(!w.floorM)w.drift=newDrift();
  p.berth=berthAt(w);
  if(w.floorM===deckM){
    p.yaw=w.savedYaw;p.pitch=w.savedPitch;
    p.wheel=null;
  }
}

// The guides supply the tangential force to keep the car on its spoke.
// Positive down points outwards. A negative value loads the restraint.
export function liftLoad(w){
  if(w.aligning){
    const {speed,acceleration}=travel(1,w.progress*w.durationSec,w.alignSec);
    const turn=(Math.round(w.startArcM/sectorM)*sectorM-w.startArcM)/radiusM;
    const rate=omegaRad+turn*speed,alpha=turn*acceleration;
    const out=w.startRadiusM-(w.floorM||eyeM);
    const down=rate**2*w.radiusM+alpha*w.sideM+out*acceleration-2*rate*w.startSideM*speed;
    const side=rate**2*w.sideM-alpha*w.radiusM+w.startSideM*acceleration+2*rate*out*speed;
    return {down,side,total:Math.hypot(down,side,w.startCrossM*acceleration)};
  }
  const down=gravityAt(w.radiusM)-w.radialAccel;
  const side=-2*omegaRad*w.radialSpeed;
  return {down,side,total:Math.hypot(down,side)};
}

function advanceCore(body,dt){
  const {x,y,vx,vy}=body;
  const onWall=Math.abs(x)>=4 && x*vx>=0 && x*(gravityAt(x)+2*omegaRad*vy)>=0;
  const onDeck=(y<=-1.1+1e-9 || y>=1.54-1e-9) && y*vy>=0 && y*(gravityAt(y)-2*omegaRad*vx)>=0;
  if(!onWall && !onDeck)coast(body,dt);
  else{
    // While sliding along one face the other coordinate obeys q'' = ω²q.
    // Letting it coast through the wall first would create a spurious drift.
    const c=Math.cosh(omegaRad*dt),s=Math.sinh(omegaRad*dt);
    if(!onWall){body.x=x*c+vx*s/omegaRad;body.vx=vx*c+omegaRad*x*s;}
    if(!onDeck){body.y=y*c+vy*s/omegaRad;body.vy=vy*c+omegaRad*y*s;}
  }
  body.z+=body.vz*dt;
  // Cancel only the component into the bulkhead. The frame keeps rotating.
  const wall=onWall || Math.abs(body.x)>4,deck=onDeck || body.y< -1.1 || body.y>1.54;
  if(wall){body.x=clamp(body.x,-4,4);body.vx=0;}
  if(Math.abs(body.z)>4.8){body.z=clamp(body.z,-4.8,4.8);body.vz=body.az=0;}
  if(deck){body.y=clamp(body.y,-1.1,1.54);body.vy=0;}
  // A passenger resting against the turning wall is no longer free-falling.
  // Report the sustained contact load, excluding the collision impulse.
  if(wall)body.ax=-gravityAt(body.x)-2*omegaRad*body.vy;
  if(deck)body.ay=-gravityAt(body.y)+2*omegaRad*body.vx;
}

export function jumpWheel(w){
  if(w.direction || w.jump || !w.floorM)return;
  // Limit the launch impulse at low gravity so the head clears the roof.
  const r=w.floorM,tangent=omegaRad*r+w.vMps;
  const inward=Math.min(3.65,Math.abs(tangent)*Math.sqrt(3/r));
  w.jump={time:0,arcM:w.arcM,tangent,inward,crossSpeed:w.crossSpeed??0,
    landSec:2*r*inward/(tangent*tangent+inward*inward||1)};
}

export function moveOnWheel(w,dx,dz,dt,fast,lift=0){
  if(w.direction)return;
  const r=w.floorM;
  if(!r){
    const body=w.drift;
    body.x=w.sideM;body.y=eyeM-w.radiusM;body.z=w.crossM;
    drift(body,dx,lift,dz,dt,fast,advanceCore,true);
    w.sideM=body.x;w.radiusM=eyeM-body.y;w.crossM=body.z;
    return;
  }
  const width=r===radiusM?halfWidthM:2.55;
  if(w.jump){
    const j=w.jump,t=Math.min(j.time+dt,j.landSec);
    const radial=r-j.inward*t,tangent=j.tangent*t;
    w.arcM=wrap(j.arcM+radiusM*(Math.atan2(tangent,radial)-omegaRad*t),lapM);
    w.radiusM=Math.min(r,Math.hypot(radial,tangent));
    w.crossM=clamp(w.crossM+j.crossSpeed*(t-j.time),-width,width);
    if(Math.abs(w.crossM)===width)j.crossSpeed=0;
    dt-=t-j.time;
    j.time=t;
    if(t<j.landSec)return;
    w.radiusM=r;w.jump=null;
  }
  // Keep retrograde running below the inner ring's own tangential
  // speed, otherwise jumping could leave the player almost stationary in orbit.
  const speed=(fast?Math.min(12,.55*omegaRad*r):3.8)/Math.max(1,Math.hypot(dx,dz));
  w.vMps=dx*speed;w.crossSpeed=dz*speed;
  w.arcM=wrap(w.arcM+w.vMps*dt*radiusM/r,lapM);
  w.crossM=clamp(w.crossM+w.crossSpeed*dt,-width,width);
  if(Math.abs(w.crossM)===width)w.crossSpeed=0;
}

export function rotorPose(t,a,sideM,r,crossM,room){
  const azimuth=rotationAt(t)+a,y=axisY+crossM;
  const x=r*Math.sin(azimuth)+sideM*Math.cos(azimuth),z=r*Math.cos(azimuth)-sideM*Math.sin(azimuth);
  return {eye:[x,y,z],focus:[x,y-1,z],distance:1,azimuth,elevation:Math.PI/2,
    bank:0,x:.5,y:.5,tanHalfFov:Math.tan(Math.PI/6),room};
}

export function wheelPose(t,p){
  const w=p.wheel,a=w.arcM/radiusM,r=w.radiusM-eyeM;
  return rotorPose(t,a,w.sideM,r,w.crossM,{
    eye:[r*Math.sin(a)+w.sideM*Math.cos(a),-r*Math.cos(a)+w.sideM*Math.sin(a),w.crossM],
    yaw:p.yaw,pitch:p.pitch,wheel:w,angleRad:a});
}
