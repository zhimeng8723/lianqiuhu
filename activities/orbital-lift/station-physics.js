// The station centre is our freely falling origin. Local X is prograde,
// Y points towards the axle at the lift and Z runs along the axle.
export const gravity=9.80665,radiusM=202,omegaRad=Math.sqrt(gravity/radiusM);
export const gravityAt=r=>omegaRad*omegaRad*r;
export const ringLoad=(r,vMps)=>(omegaRad*r+vMps)**2/r;
export const floorLoad=(r,vMps)=>gravityAt(r)+2*omegaRad*vMps;

// x,y,vx,vy are all measured in the turning cabin. Transform the velocity
// into inertial space, advance along a straight line, then rotate both back.
// This also works at r=0 and for trajectories crossing the axle.
export function coast(body,dt){
  const {x,y,vx,vy}=body;
  const u=vx-omegaRad*y,v=vy+omegaRad*x;
  const c=Math.cos(omegaRad*dt),s=Math.sin(omegaRad*dt);
  body.x=(x+u*dt)*c+(y+v*dt)*s;
  body.y=(y+v*dt)*c-(x+u*dt)*s;
  body.vx=u*c+v*s+omegaRad*body.y;
  body.vy=v*c-u*s-omegaRad*body.x;
}

export function newDrift(){
  return {vx:0,vy:0,vz:0,ax:0,ay:0,az:0,braking:false,thrust:0};
}

export const speedOf=body=>Math.hypot(body.vx,body.vy,body.vz);

// A velocity command drives bounded suit thrust. Releasing the controls
// leaves momentum intact. Brake targets rest relative to the local walls.
export function drift(body,dx,dy,dz,dt,fast,advance,rotating=false){
  if(dt<=0)return;
  const input=Math.hypot(dx,dy,dz);
  if(input)body.braking=false;
  const speed=(rotating?2.8:fast?11:4.5)/Math.max(1,input);
  const limit=body.braking?6:fast?5:3;
  const steps=Math.ceil(dt*120),h=dt/steps;
  for(let i=0;i<steps;i++){
    body.ax=body.ay=body.az=body.thrust=0;
    let remaining=h;
    if(input || body.braking){
      const delta=Math.hypot(dx*speed-body.vx,dy*speed-body.vy,dz*speed-body.vz);
      // Apply the impulse halfway through the burn, including a partial
      // burn when reaching cruise speed or stopping before the next tick.
      const halfBurn=Math.min(h,delta/limit)/2;
      if(halfBurn)advance(body,halfBurn);
      remaining-=halfBurn;
      const u=dx*speed-body.vx,v=dy*speed-body.vy,w=dz*speed-body.vz;
      const k=limit/Math.max(limit*h,Math.hypot(u,v,w));
      body.ax=u*k;body.ay=v*k;body.az=w*k;
      body.thrust=Math.hypot(body.ax,body.ay,body.az);
      body.vx+=body.ax*h;body.vy+=body.ay*h;body.vz+=body.az*h;
      if(body.braking && speedOf(body)<.005){
        body.vx=body.vy=body.vz=0;
        body.braking=false;
      }
    }
    advance(body,remaining);
  }
}

// Fifth-order position profile. Its peak slope is 15/8 and its peak
// second derivative is 10/sqrt(3). Both derivatives vanish at the stops.
export function travelTime(distanceM,speedMps=11,accelMps2=2.6){
  const d=Math.abs(distanceM);
  return Math.max(1.875*d/speedMps,Math.sqrt(10*d/(Math.sqrt(3)*accelMps2)));
}
export function travel(distanceM,sec,durationSec){
  const u=Math.min(1,Math.max(0,sec/durationSec)),v=1-u;
  return {
    distance:distanceM*u*u*u*(10-15*u+6*u*u),
    speed:distanceM*30*u*u*v*v/durationSec,
    acceleration:distanceM*60*u*v*(1-2*u)/(durationSec*durationSec)
  };
}
