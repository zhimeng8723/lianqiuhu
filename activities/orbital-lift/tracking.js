import {ease,clamp,dockEndSec} from './flight.js?v=drive-1';

import {orbitalCenter} from './planet.js?v=deck-1';
import {arrivalPose,galleryPose,transferSec} from './watch.js';

// Time, orbital azimuth/elevation, lens distance, focus x/y/z, bank, screen x/y.
// Cubic tangents are limited at extrema to avoid crossing the glazing at 26 s.
const path=[
  [0,0,-.274,16.63,0,0,0,0,.5,.5],
  [1.85,.053,-.252,15.95,0,0,0,0,.5,.49],
  [3.4,.205,-.212,15.45,0,0,0,0,.5,.44],
  [5.6,.34,-.19,16.35,0,0,0,0,.5,.42],
  [8.2,.14,-.264,18.6,0,0,0,0,.5,.44],
  [10.5,-.19,-.18,18.1,0,0,0,0,.5,.44],
  [12.25,-.35,.135,16.9,0,0,0,0,.5,.44],
  [14.35,-.45,.89,21.8,0,0,0,0,.5,.43],
  [16.7,-.57,1.29,30.7,0,0,0,0,.5,.4],
  [19,-.94,1.08,34,0,0,0,0,.45,.41],
  [20.8,-1.01,.62,23,0,0,0,-.04,.45,.43],
  [23.1,-.54,.03,16,-.32,0,.2,-.07,.48,.48],
  [24.8,-.29,-.07,6.8,-1.74,.22,1.42,-.04,.5,.5],
  [26.5,-.095,0,2.67,-1.36,.48,1.69,0,.50,.5],
  [27.95,.065,.026,2.77,-.48,.49,1.67,.008,.50,.5],
  [30.86,.345,.17,12.3,0,.08,0,.025,.50,.51],
  [35,.51,.19,25,0,0,0,.01,.51,.49],
  [39,.04,.16,33,0,0,0,-.018,.50,.42],
  [42,-.12,.26,32,0,0,0,.04,.51,.38],
  [45,-.30,.48,23.5,0,0,0,.18,.59,.37],
  [49,-.51,.86,28,0,0,0,.54,.718,.37],
  [53,-.99,1.05,39,0,0,0,1.21,.76,.41],
  [55,-1.08,1,48,0,0,0,1.43,.78,.425],
  // Follow the tether up out of the Earth shot. The station is still
  // outside the frustum when it becomes active, 520 m above the roof.
  [56,-1.09,.86,54,0,0,0,1.24,.73,.45],
  // Keep S1 clear of the three cars on the far tower during the pullback.
  [58,-.58,-.055,149,0,5,0,.32,.55,.51],
  [59.3,-.57,-.45,960,0,371,0,-.34,.515,.55],
  [60.8,-.59,-.49,3700,0,1360,0,-.66,.5,.54],
  [61.8,-.44,-.49,3470,0,1230,0,-.59,.5,.53],
  [63.5,-.26,-.59,523,0,105,0,-.15,.50,.5],
  [65,.035,-.44,83,0,10,0,-.034,.5,.5],
  [66.7,.24,-.26,33,0,3,0,-.01,.5,.5],
  [69,.34,-.09,24,0,1.4,0,0,.50,.49],
  [71,.27,.1,19,1.62,1.23,0,0,.5,.49],
  [72.4,.18,.225,15.7,2.54,1.69,0,0,.5,.5],
  [74.1,.072,.28,10.2,1.15,2.24,0,0,.5,.5],
  [75.6,.016,.26,7.45,.19,2.56,0,0,.5,.5],
  [76.6,0,.21,6.7,0,2.65,0,0,.5,.5]
];
for(const row of path)row.push(Math.log(row[3]));
function velocity(index,k) {
  const p=path[index-1],q=path[index],r=path[index+1];
  if(!p||!r)return 0;
  const a=(q[k]-p[k])/(q[0]-p[0]),b=(r[k]-q[k])/(r[0]-q[0]);
  return a*b>0?2*a*b/(a+b):0;
}

// One lens in cabin coordinates for the native campus, the car and the cloud pass.
// Until the ground disappears the native projection requires a centred, level lens.
export function ridePose(shot,aspect) {
  if(shot.timeSec>=transferSec)return shot.player?galleryPose(shot.timeSec,shot.player):arrivalPose(shot.timeSec);
  const t=shot.timeSec,path=tracking(t,aspect,orbitalCenter(t,aspect));
  const free=(.45-.34*ease(20,25,t)+.38*ease(28,32,t))*(1-ease(39,48,t))
    +.08*ease(58,64,t)*(1-ease(72,76,t));
  const drive=shot.reducedMotion?0:ease(2,8,t)*(1-ease(14,19,t));
  const pulse=drive*Math.sin(t*31+1.9*t*t);
  const azimuth=path.azimuth+(shot.yawRad||0)*free+.0019*pulse;
  const lowest=Math.asin(Math.max(-1,(-4.65-1000*shot.altitudeKm)/path.distance));
  const elevation=clamp(path.elevation-clamp(shot.pitchRad||0,-1.3,1.3)*free,lowest,1.5);
  // The camera lags the carriage under load. Use lens shift before the
  // sky transition only through a shared adjustment of the look direction.
  const surge=ease(3,12,t)*(1-ease(13,17,t));
  const impulse=shot.reducedMotion?0:Math.min(1,Math.max(0,shot.accelerationMps2||0)/24)*surge;
  const fovDeg=43+(shot.reducedMotion?2:10)*surge;
  const radius=path.distance*Math.cos(elevation),[u,h,v]=path.focus;
  const eye=[u+Math.sin(azimuth)*radius,h+path.distance*Math.sin(elevation),v+Math.cos(azimuth)*radius];
  const release=ease(19,23,t);
  const lag=impulse*.071+drive*.0027*(Math.sin(t*41)+.44*pulse);
  const focus=[u,h-lag*path.distance,v];
  const tilt=Math.atan2(eye[1]-focus[1],radius);
  return {...path,eye,focus,azimuth,elevation:tilt,tanHalfFov:Math.tan(fovDeg*Math.PI/360),
    bank:path.bank*release,x:.5+(path.x-.5)*release,y:.5+(path.y-.5)*release};
}

export function campusCamera(anchor,door,floor,shot,pose,aspect) {
  const dx=door[0]-anchor[0],dz=door[1]-anchor[1],length=Math.hypot(dx,dz);
  const s=dz/length,c=dx/length,[x,y,z]=pose.eye;
  return {eye:[anchor[0]+s*x+c*z,floor+6.2+shot.altitudeKm*1000+y,anchor[1]-c*x+s*z],
    yaw:Math.atan2(-c,s)-pose.azimuth,pitch:-pose.elevation,
    orbitalLift:shot.timeSec<dockEndSec?"dock":"ascent",
    zoom:1/((aspect<1?1.46:1.79)*pose.tanHalfFov),far:4800,aerial:shot.timeSec>8};
}
export function tracking(t,aspect,earth) {
  const i=Math.max(1,path.findIndex(row=>row[0]>=clamp(t,0,transferSec)));
  const p=path[i-1],q=path[i],dt=q[0]-p[0],f=clamp((t-p[0])/dt);
  const sample=k=>p[k]+(q[k]-p[k])*ease(0,1,f)+dt*f*(1-f)*((1-f)*velocity(i-1,k)-f*velocity(i,k));
  const x=sample(8),y=sample(9),align=ease(42,50,t)*(1-ease(55,56.5,t));
  // Rotate about the lens so that the vanishing point of the vertical tethers
  // lands on Earth, even when the aspect ratio changes during the pullback.
  const dx=(x-earth.x)*aspect,dy=earth.y-y;
  const bank=sample(7)*(1-align)+Math.atan2(dx,dy)*align;
  const elevation=sample(2)*(1-align)+Math.atan2(1,2*Math.tan(43*Math.PI/360)*Math.hypot(dx,dy))*align;
  const narrow=Math.max(1,1.63/aspect);
  const wide=ease(58,60.5,t)*(1-ease(62,64,t));
  const framing=narrow+(Math.sqrt(narrow)-narrow)*ease(57,60,t);
  // Across the kilometre-scale pullback control magnification, not metres
  // per frame. Portrait framing keeps the long axis close to vertical.
  const distance=t<56?sample(3):Math.exp(sample(10));
  return {azimuth:sample(1),elevation,distance:distance*framing,
    focus:[sample(4),sample(5),sample(6)],bank:bank*(1-wide*clamp(1.5-aspect)),x,y};
}
