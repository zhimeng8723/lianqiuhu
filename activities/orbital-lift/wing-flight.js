import {ease,clamp} from './flight.js?v=drive-1';
import {departurePoint} from './hangar-port.js';

export const fighters=[
  {id:'bullet',name:'游隼',role:'敏捷截击'},
  {id:'missile',name:'苍穹',role:'攻防均衡'},
  {id:'laser',name:'磐石',role:'重装强袭'}
];

export const launchSec=10.5;

// Positions in station metres, velocities in metres per second. All three
// approaches converge in the open aperture with the same exit velocity.
function arc(a,b,va,vb,duration,u){
  return a+(b-a)*u*u*(3-2*u)+duration*u*(1-u)*(va*(1-u)-vb*u);
}
function position(t,b){
  const exit=departurePoint;
  if(t<4){
    const u=clamp((t-1.65)/2.35);
    return {
      x:arc(b.x,exit.x,0,7,2.35,u),z:arc(b.z,exit.z,0,-44,2.35,u),
      y:1.8+2.5*ease(.7,2,t)+arc(0,exit.y-4.3,0,4,2.35,u)
    };
  }
  const u=clamp((t-4)/1.5);
  if(t<5.5)return {
    x:arc(exit.x,15,7,0,1.5,u),z:arc(exit.z,-132,-44,-68,1.5,u),
    y:arc(exit.y,15,4,6,1.5,u)
  };
  const f=clamp((t-5.5)/5);
  return {x:arc(15,-132,0,-36,5,f),z:arc(-132,-464,-68,-65,5,f),y:arc(15,35,6,0,5,f)};
}

export function launchPower(t){
  return {thrust:.36*ease(.2,1.45,t)+.64*ease(1.7,2.65,t),clear:ease(4.1,5.6,t)};
}

export function launchPose(t,b){
  const p=position(t,b),start=position(t-.01,b),end=position(t+.01,b);
  const yaw=Math.atan2(start.x-end.x,start.z-end.z);
  const drive=ease(1.65,2.5,t);
  const rollRad=.34*Math.sin(Math.PI*ease(5,9.65,t));
  return {...p,...launchPower(t),travel:b.z-p.z,
    yawRad:b.yawRad*(1-drive)+drive*yaw,
    pitchRad:.105*ease(.75,1.9,t)*(1-ease(4.8,10,t)),
    rollRad,gear:1-ease(1.45,2.25,t),stairs:1-ease(0,.7,t),
    phase:t<1.7?'解除停靠 · '+b.number+' 泊位':t<4?'离开机库 · 01 号门':t<7.6?'穿越星槎舰群':'外围星环'
  };
}

// Pull back at the sill to frame both jambs and the selected ship together.
// The last shot matches the game's above-tail view.
export function launchCamera(t,b,p){
  const chase=ease(.25,4.4,t),reveal=ease(4.6,7.55,t),join=ease(7.55,launchSec,t);
  const doorway=ease(2.3,3.95,t)*(1-ease(4,5.9,t));
  const side=b.x<-15?1:-1;
  const angle=p.yawRad+side*(.67*(1-chase)+.29*reveal*(1-join));
  // The combat renderer normalizes the longest hull dimension to six units.
  const metresPerUnit=(b.id==='laser'?18:17)/6;
  const distance=18-3*chase+39*reveal+(9*metresPerUnit-54)*join+20*doorway;
  const ahead=2+5*chase+21*reveal-27*join;
  const height=3.6-1.8*chase+12*reveal+(3.4*metresPerUnit+.5-13.8)*join;
  const aimHeight=(1.1+4*reveal)*(1-join)+(height-.05*(distance+ahead))*join;
  return {
    eye:[p.x+distance*Math.sin(angle),p.y+height,p.z+distance*Math.cos(angle)],
    target:[p.x-ahead*Math.sin(p.yawRad),p.y+aimHeight,p.z-ahead*Math.cos(p.yawRad)],
    rollRad:-p.rollRad*.64,fov:49+12*chase-6*reveal+10*join
  };
}
