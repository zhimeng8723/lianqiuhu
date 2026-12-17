import {clamp} from './flight.js?v=drive-1';
import {pad} from './deck-plan.js';
import {axisY,deckM,radiusM,rotorPose,spokes,tau} from './wheel.js';
import {freightY,railM} from './spine-plan.js';
import {hangarLift,hangarOrigin,launchGate,stationPoint} from './hangar-port.js';
import {berths} from './hangar-plan.js';
import {towerAngles,towerM} from './fleet-plan.js';
export {towerAngles};

// Metres from the centre of the docked S1 car. The three outboard cable
// bundles miss both the spinning rim and the fixed -Z departure corridor.
export const yard={height:2500,outerM:820,assemblyY:1730,serviceY:1490,towerM};
export const collarY=hangarLift.y;
export const hatchY=2.43;
export const berthLayer=1;
const gate=stationPoint(launchGate.x,launchGate.height/2,launchGate.z);
const onRing=(angle,r,y)=>[Math.sin(angle)*r,y,Math.cos(angle)*r];
const galleryAnchor=(timeSec,berth)=>rotorPose(timeSec,berth*tau/spokes,-pad.x,deckM-2,-pad.z).eye;

// The last number on a callout chooses its label column, not its 3D location.
export const sectors=[
  {id:'station',name:'全站',focus:[0,yard.height/2,0],range:3890,yaw:-.74,tilt:.29,
    labels:[
      ['配重端缆索',onRing(towerAngles[0],yard.towerM,2420),1],
      ['轨道总装坞',onRing(-1.8,650,yard.assemblyY),-1],
      ['系缆承力塔',onRing(towerAngles[0],yard.towerM,1020),1],
      ['乘员换乘区',[0,axisY,0],-1]
    ]},
  {id:'lift',name:'电梯对接',focus:[0,12,0],range:67,yaw:-.53,tilt:-.27,
    labels:[
      ['到达厅 · 33 m',[0,collarY,0],-1],
      ['接驳塔',[12.5,15,4.9],1],
      ['轿顶对接口',[0,hatchY,1.3],-1],
      ['S1 轿厢',[4,-1,1.5],1]
    ]},
  {id:'transfer',name:'乘员换乘',focus:[0,96,0],range:745,yaw:-.68,tilt:-.62,
    labels:[
      ['居住外环',onRing(-1.7,radiusM,axisY),-1],
      ['观景舱',galleryAnchor,1],
      ['货运栈桥',onRing(-1.2,railM,freightY),-1],
      ['电梯接驳环',[0,collarY,0],1]
    ]},
  {id:'departure',name:'01 出发厅',focus:gate,range:135,yaw:Math.PI+.03,tilt:.055,
    labels:[
      ['01 出舱口',stationPoint(launchGate.x,launchGate.height,launchGate.z),-1],
      ['右舷引导灯',stationPoint(launchGate.x+launchGate.width/2,4,launchGate.z),-1],
      ['登机闸',[hangarLift.x,hangarLift.y,hangarLift.z],1]
    ]},
  {id:'berths',name:'泊位剖视',focus:stationPoint(0,2,-8),range:171,yaw:0,tilt:1.23,
    labels:[
      ...berths.map(b=>[b.number+' · '+b.name,stationPoint(b.x,3.3,b.z),b.x>0?1:-1]),
      ['出航方向',gate,1],
      ['接驳环入口',[hangarLift.x,hangarLift.y,hangarLift.z],-1]
    ]},
  {id:'yard',name:'总装船坞',focus:[0,yard.assemblyY,0],range:2330,yaw:-.94,tilt:.76,
    labels:[
      ['上行索塔',onRing(towerAngles[2],yard.towerM,2350),-1],
      ['船坞外轨',onRing(.05,713,yard.assemblyY),1],
      ['检修环',onRing(-1.65,546,yard.serviceY),-1]
    ]}
];

export function panorama(player,aspect){
  const sector=sectors.find(s=>s.id===player.sector)??sectors[0];
  const cutaway=sector.id==='berths';
  const distance=sector.range*Math.max(1,(sector===sectors[0] ? .72 : 1.12)/aspect);
  const azimuth=sector.yaw+player.yaw;
  // Look under the approach bridges and keep the lens below the transfer deck.
  const ceiling=sector.id==='lift'?Math.asin((collarY-9-sector.focus[1])/distance):1.47;
  const elevation=clamp(sector.tilt-player.pitch,cutaway ? .68 : -1.47,ceiling);
  const radius=distance*Math.cos(elevation),[x,y,z]=sector.focus;
  return {eye:[x+Math.sin(azimuth)*radius,y+distance*Math.sin(elevation),z+Math.cos(azimuth)*radius],
    focus:sector.focus,distance,azimuth,elevation,bank:0,x:.5,y:.5,cutaway,tanHalfFov:.412/(player.zoom??1)};
}

// All exterior views have zero roll. Project in the camera's tangent frame
// so the same labels follow a drag, zoom or viewport rotation.
export function projectAnchor({eye,azimuth,elevation,tanHalfFov},point,width,height){
  const x=point[0]-eye[0],y=point[1]-eye[1],z=point[2]-eye[2];
  const sn=Math.sin(azimuth),cs=Math.cos(azimuth),r=x*sn+z*cs;
  const depth=-r*Math.cos(elevation)-y*Math.sin(elevation);
  if(depth<=0)return;
  const scale=.5*height/(depth*tanHalfFov);
  return [width*.5+(x*cs-z*sn)*scale,height*.5-(y*Math.cos(elevation)-r*Math.sin(elevation))*scale];
}
