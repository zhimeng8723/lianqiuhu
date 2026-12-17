import {clamp,ease,durationSec} from './flight.js?v=orbit-2';
import {moveOnDeck,beds,helms,exhibits,flightSeat,pad} from './deck-plan.js';
import {eyeM,moveOnWheel,rideSpoke,wheelPose,rotorPose,deckM,gravityAt,tau,spokes,liftLoad} from './wheel.js';
import {coast,floorLoad,ringLoad,newDrift} from './station-physics.js';
import {dockStop,enterSpine,flySpine,spinePose} from './spine-plan.js';
import {advancePassage} from './airlock.js';

export const transferSec=76.6;
export function newWatch(){
  return {x:0,z:-.98,yaw:0,pitch:-.048,exterior:false,
    heightM:eyeM,vMps:0,crossSpeed:0,jump:null,wheel:null,spine:null,passage:null,berth:0,sector:'station',zoom:1,
    systems:{grow:false,spin:false,shades:false}};
}

export function arriveAtDock(player){
  enterSpine(player,dockStop);
  player.spine.fromLift=true;
}

// The transfer tube delivers the passenger through the central floor hatch.
// A seek, a skip and the final animated frame all use the same playable pose.
export function arrivalPose(timeSec){
  const player=newWatch();
  arriveAtDock(player);
  const rise=ease(transferSec,durationSec,timeSec);
  player.spine.y-=1.62*(1-rise);
  player.pitch=1.18*(rise-1);
  return spinePose(player);
}

const equipment=[
  {key:'wheel',items:[pad]},
  {key:'grow',items:beds,actions:['开启补光灯','关闭补光灯']},
  {key:'spin',items:[exhibits[1]],actions:['飞轮加速','飞轮减速']},
  {key:'shades',items:helms.filter(h=>h!==flightSeat),actions:['关闭舰桥遮板','打开舰桥遮板']},
  {key:'thunder-wing',items:[flightSeat]}
];
export function nearbySystem(player){
  if(player.exterior || player.spine || player.wheel)return;
  // Adjacent desks have overlapping reach. Select the nearest footprint.
  let nearest,limit=1.8;
  for(const system of equipment)for(const {x,z,w,d} of system.items){
    const distance=Math.hypot(Math.max(0,Math.abs(player.x-x)-w/2),Math.max(0,Math.abs(player.z-z)-d/2));
    if(distance<limit){nearest=system;limit=distance;}
  }
  return nearest;
}

export function floatingBody(p){
  return p.spine || p.wheel?.drift;
}

// A mode change discards held controls and stabilises the suit. A manual
// brake in flight instead applies a finite impulse over several frames.
export function brake(p){
  const body=floatingBody(p);
  if(body)Object.assign(body,newDrift());
  const floor=p.wheel??p;
  floor.vMps=floor.crossSpeed=0;
}

export function slowDrift(p){
  const body=floatingBody(p);
  if(body)body.braking=true;
}

export function passengerLoad(p){
  const w=p.wheel,body=floatingBody(p);
  if(body)return Math.hypot(body.ax,body.ay,body.az);
  if(p.jump || w?.jump)return 0;
  if(w?.direction)return liftLoad(w).total;
  if(w)return ringLoad(w.floorM,w.vMps);
  // The observation wing is a tangent plane, not a circular track.
  // The boot soles carry the sideways component as well as the normal.
  return Math.hypot(gravityAt(p.x-pad.x),floorLoad(deckM,p.vMps));
}

export function deckRadius(p){
  return Math.hypot(p.x-pad.x,deckM+eyeM-p.heightM);
}

export function jumpDeck(p){
  if(p.spine || p.jump || p.exterior || p.wheel)return;
  p.jump={x:p.x-pad.x,y:-deckM,vx:p.vMps,vy:2.48,vz:p.crossSpeed};
}

function landingTime(j,dt){
  let lo=0,hi=dt;
  const probe={};
  for(let i=0;i<26;i++){
    const mid=(lo+hi)/2;
    coast(Object.assign(probe,j),mid);
    if(probe.y< -deckM)hi=mid;
    else lo=mid;
  }
  return hi;
}

function flyDeck(p,dt){
  const j=p.jump;
  const next={};
  while(dt>0){
    let h=Math.min(dt,1/120);
    coast(Object.assign(next,j),h);
    const landed=next.y<=-deckM;
    if(landed){
      h=landingTime(j,h);
      coast(Object.assign(next,j),h);
    }
    const x=next.x+pad.x,z=p.z+j.vz*h;
    moveOnDeck(p,x-p.x,z-p.z);
    j.x=p.x-pad.x;j.y=next.y;j.vy=next.vy;
    j.vx=Math.abs(x-p.x)>1e-8?0:next.vx;
    if(Math.abs(z-p.z)>1e-8)j.vz=0;
    // Allow head clearance inside the round lock as well as under lintels.
    const ceiling=p.z>4.48 && p.z<8.12 && Math.abs(p.x)<1.45?
      1.45+Math.sqrt(Math.max(0,1.36**2-p.x**2)):3.18;
    p.heightM=Math.min(ceiling,eyeM+deckM+j.y);
    if(p.heightM===ceiling){j.y=ceiling-eyeM-deckM;j.vy=Math.min(0,j.vy);}
    dt-=h;
    if(landed){p.heightM=eyeM;p.jump=null;break;}
  }
  return dt;
}

export function walk(player,side,forward,dt,lift=0,fast=false){
  if(player.passage)return advancePassage(player,dt);
  if(player.exterior)return;
  const sin=Math.sin(player.yaw),cos=Math.cos(player.yaw);
  const dx=side*cos-forward*sin,dz=-forward*cos-side*sin;
  if(player.spine)return flySpine(player.spine,dx,dz,lift,dt,fast);
  if(player.wheel){
    if(player.wheel.direction)return rideSpoke(player,dt);
    return moveOnWheel(player.wheel,dx,dz,dt,fast,lift);
  }
  if(player.jump)dt=flyDeck(player,dt);
  if(dt<=0)return;
  const speed=(fast?7:3.25)/Math.max(1,Math.hypot(dx,dz));
  const x=player.x,z=player.z;
  moveOnDeck(player,dx*speed*dt,dz*speed*dt);
  player.vMps=Math.abs(player.x-x-dx*speed*dt)<1e-8?dx*speed:0;
  player.crossSpeed=Math.abs(player.z-z-dz*speed*dt)<1e-8?dz*speed:0;
}

export function interact(player){
  if(player.jump)return;
  const system=nearbySystem(player);
  if(!system)return;
  if(system.key==='wheel' || system.key==='thunder-wing')return system.key;
  player.systems[system.key]=!player.systems[system.key];
}

// For the forward window, local -Z points down the elevator (-Y in orbit).
// A second, player-scale depth pass keeps the room and the orbital trusses
// registered while preserving the precision of both sets of close details.
export function galleryPose(t,player=newWatch()){
  if(player.spine)return spinePose(player);
  if(player.wheel){
    const w=player.wheel;
    if(!w.aligning || w.floorM!==deckM)return wheelPose(t,player);
    // Keep the hall and pad visible until the passenger is inside the car.
    return galleryPose(t,{...player,wheel:null,x:pad.x+w.sideM,z:pad.z+w.crossM});
  }
  const walkIn=ease(transferSec,durationSec,t);
  const z=player.z+4.38*(1-walkIn),x=player.x;
  const pitch=clamp(player.pitch-.033*(1-walkIn),-1.43,1.43);
  return rotorPose(t,player.berth*tau/spokes,x-pad.x,deckM-player.heightM,z-pad.z,{
    eye:[x,player.heightM,z],pitch,yaw:player.yaw,berth:player.berth,
    open:ease(77,79.7,t),systems:player.systems});
}

export {panorama} from './terminal-plan.js';
