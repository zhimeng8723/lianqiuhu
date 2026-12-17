// Pure world-space helpers. Accept plain {x,y,z} objects or Three.js vectors.
export function clamp(value,min,max){
  return Math.min(max,Math.max(min,value));
}

/** A swept projectile hit, including a stationary segment and endpoint contact. */
export function segmentSphereHit(start,end,center,radius){
  const dx=end.x-start.x,dy=end.y-start.y,dz=end.z-start.z;
  const lengthSq=dx*dx+dy*dy+dz*dz;
  const t=lengthSq>0?clamp(((center.x-start.x)*dx+(center.y-start.y)*dy+(center.z-start.z)*dz)/lengthSq,0,1):0;
  const x=start.x+dx*t-center.x,y=start.y+dy*t-center.y,z=start.z+dz*t-center.z;
  return x*x+y*y+z*z<=Math.max(0,radius)**2;
}

/** Sweep both moving bodies in relative space, using their combined hit radius. */
export function relativeSphereHit(firstPrev,firstPos,secondPrev,secondPos,radius){
  const start={x:firstPrev.x-secondPrev.x,y:firstPrev.y-secondPrev.y,z:firstPrev.z-secondPrev.z};
  const end={x:firstPos.x-secondPos.x,y:firstPos.y-secondPos.y,z:firstPos.z-secondPos.z};
  return segmentSphereHit(start,end,{x:0,y:0,z:0},radius);
}

/** Width is the beam radius. Its finite segment, not an infinite ray, deals damage. */
export function beamSphereHit(origin,dir,length,width,target,radius){
  const norm=Math.hypot(dir.x,dir.y,dir.z);
  if(norm===0||length<=0)return false;
  const distance=Math.max(0,length)/norm;
  const end={x:origin.x+dir.x*distance,y:origin.y+dir.y*distance,z:origin.z+dir.z*distance};
  // Do not hit anything behind the emitter, even if its sphere touches the cap.
  const forward=(target.x-origin.x)*dir.x+(target.y-origin.y)*dir.y+(target.z-origin.z)*dir.z;
  return forward>=0&&segmentSphereHit(origin,end,target,Math.max(0,width)+Math.max(0,radius));
}

/** Acquire the closest living target inside the forward cone and weapon range. */
export function selectForwardTarget(origin,forward,candidates,range=190,coneCos=.65){
  const forwardLength=Math.hypot(forward.x,forward.y,forward.z);
  if(forwardLength===0||range<=0)return null;
  let selected=null,nearestSq=range*range;
  for(const candidate of candidates){
    if(!candidate||candidate.hp<=0||!candidate.position)continue;
    const position=candidate.position;
    const dx=position.x-origin.x,dy=position.y-origin.y,dz=position.z-origin.z;
    const distanceSq=dx*dx+dy*dy+dz*dz;
    if(distanceSq===0||distanceSq>nearestSq)continue;
    const alignment=(dx*forward.x+dy*forward.y+dz*forward.z)/(Math.sqrt(distanceSq)*forwardLength);
    if(alignment<coneCos)continue;
    selected=candidate;
    nearestSq=distanceSq;
  }
  return selected;
}

/** Cannon assist favors the reticle, with a small preference for the current lock.
 * Distance only breaks angular ties; nearby off-axis enemies must not steal aim.
 * The previous target still obeys the same hard cone, range and living checks.
 */
export function selectAimTarget(origin,forward,candidates,{range=190,coneCos=Math.cos(3*Math.PI/180),previousTarget=null,stickyAngle=.35*Math.PI/180}={}){
  const forwardLength=Math.hypot(forward.x,forward.y,forward.z);
  if(forwardLength===0||range<=0)return null;
  let selected=null,bestScore=Infinity,nearestSq=Infinity;
  for(const candidate of candidates){
    if(!candidate||candidate.hp<=0||candidate.active===false||!candidate.position)continue;
    const position=candidate.position;
    const dx=position.x-origin.x,dy=position.y-origin.y,dz=position.z-origin.z;
    const distanceSq=dx*dx+dy*dy+dz*dz;
    if(distanceSq===0||distanceSq>range*range)continue;
    const alignment=(dx*forward.x+dy*forward.y+dz*forward.z)/(Math.sqrt(distanceSq)*forwardLength);
    if(alignment<coneCos)continue;
    const score=Math.acos(clamp(alignment,-1,1))-(candidate===previousTarget?Math.max(0,stickyAngle):0);
    if(score<bestScore-1e-10||Math.abs(score-bestScore)<=1e-10&&distanceSq<nearestSq){
      selected=candidate;bestScore=score;nearestSq=distanceSq;
    }
  }
  return selected;
}

/** Solve a constant-speed shot against a moving target in one coordinate frame.
 * targetVelocity must be the observed position delta / dt, including X/Y motion.
 * Floating-origin callers use observed target velocity and projectile drift in
 * that same frame, NOT the target's physical -Z velocity. For a shot inheriting
 * the player's forward speed, initial floating-frame projectile drift is zero.
 * point is the compensated aim point; the target itself arrives at impactPoint.
 * Returns null for unreachable targets or predictions beyond maxTime.
 */
export function projectileIntercept(origin,targetPosition,targetVelocity,projectileSpeed,inheritedVelocity={x:0,y:0,z:0},maxTime=1.1){
  if(!(projectileSpeed>0)||!(maxTime>0))return null;
  const rx=targetPosition.x-origin.x,ry=targetPosition.y-origin.y,rz=targetPosition.z-origin.z;
  const vx=targetVelocity.x-inheritedVelocity.x,vy=targetVelocity.y-inheritedVelocity.y,vz=targetVelocity.z-inheritedVelocity.z;
  const velocitySq=vx*vx+vy*vy+vz*vz,speedSq=projectileSpeed*projectileSpeed;
  const a=velocitySq-speedSq,b=2*(rx*vx+ry*vy+rz*vz),c=rx*rx+ry*ry+rz*rz;
  if(c===0)return null;
  let time=Infinity;
  if(Math.abs(a)<=1e-10*Math.max(velocitySq,speedSq,1)){
    if(b<0)time=-c/b;
  } else {
    const discriminant=b*b-4*a*c;
    if(discriminant<0)return null;
    // This form avoids cancellation when one quadratic root is very small.
    const q=-.5*(b+(b>=0?1:-1)*Math.sqrt(discriminant));
    const first=q/a,second=q===0?Infinity:c/q;
    if(first>0)time=first;
    if(second>0)time=Math.min(time,second);
  }
  if(!Number.isFinite(time)||time>maxTime)return null;
  const point={x:targetPosition.x+vx*time,y:targetPosition.y+vy*time,z:targetPosition.z+vz*time};
  const length=projectileSpeed*time;
  const direction={x:(point.x-origin.x)/length,y:(point.y-origin.y)/length,z:(point.z-origin.z)/length};
  const impactPoint={x:targetPosition.x+targetVelocity.x*time,y:targetPosition.y+targetVelocity.y*time,z:targetPosition.z+targetVelocity.z*time};
  return {time,point,direction,impactPoint};
}

/** Clamp even a predicted lead direction to the cannon's fixed assist angle. */
export function constrainAimDirection(forward,desired,maxAngle){
  const baseLength=Math.hypot(forward.x,forward.y,forward.z),desiredLength=Math.hypot(desired.x,desired.y,desired.z);
  if(baseLength===0)return {x:0,y:0,z:0};
  const base={x:forward.x/baseLength,y:forward.y/baseLength,z:forward.z/baseLength};
  if(desiredLength===0)return base;
  const aim={x:desired.x/desiredLength,y:desired.y/desiredLength,z:desired.z/desiredLength};
  const alignment=clamp(base.x*aim.x+base.y*aim.y+base.z*aim.z,-1,1);
  const limit=clamp(maxAngle,0,Math.PI),cos=Math.cos(limit);
  if(alignment>=cos)return aim;
  let x=aim.x-base.x*alignment,y=aim.y-base.y*alignment,z=aim.z-base.z*alignment;
  let length=Math.hypot(x,y,z);
  if(length<1e-10){
    // Exact opposition has no preferred tangent; choose a stable perpendicular.
    if(Math.abs(base.x)<.9){x=1-base.x*base.x;y=-base.x*base.y;z=-base.x*base.z;}
    else {x=-base.y*base.x;y=1-base.y*base.y;z=-base.y*base.z;}
    length=Math.hypot(x,y,z);
  }
  const scale=Math.sin(limit)/length;
  return {x:base.x*cos+x*scale,y:base.y*cos+y*scale,z:base.z*cos+z*scale};
}

/** Roll cost is charged once by the caller; no energy regenerates during a roll. */
export function stepEnergy(energy,boosting,rolling,dt,config){
  const elapsed=Math.max(0,dt);
  const delta=rolling?0:boosting?-config.boostDrain*elapsed:config.recovery*elapsed;
  return clamp(energy+delta,0,config.maxEnergy);
}
