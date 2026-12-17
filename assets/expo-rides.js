// Hull forward is local +X. Camera yaw zero faces -Z.
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const smooth=t=>t*t*(3-2*t);
const climbS=11, cruiseS=16;

export function board(site){
  const balloon=site.kind==="balloon";
  return {site,elapsedS:0,durationS:balloon ? 2*climbS+cruiseS : 40,
    position:[...site.berth],yaw:site.yaw,heading:site.bearing,lift:0,
    outside:!balloon,look:0,tilt:0};
}

function floatBalloon(ride){
  const {site,elapsedS:t,durationS,position:p}=ride;
  const lift=smooth(Math.min(1,t/climbS,(durationS-t)/climbS));
  // Drift only after clearing the roofs. Retrace the vertical approach on descent.
  const drift=18*smooth(clamp((lift-.6)/.4,0,1));
  p[0]=site.berth[0]+drift*Math.sin(site.bearing);
  p[1]=site.berth[1]+lift*(74+1.1*Math.sin(t*.67));
  p[2]=site.berth[2]-drift*Math.cos(site.bearing);
  ride.lift=lift;
  ride.heading=site.bearing+.5*lift*Math.sin((t-durationS/2)*.15);
}

function sail(ride){
  const {site,elapsedS:t,durationS,position:p}=ride;
  // Ease away from the pier and coast back to rest on the same tangent.
  const rampS=3, edgeS=Math.min(t,durationS-t);
  const runS=edgeS<rampS ? edgeS*edgeS/(2*rampS) : edgeS-rampS/2;
  const angle=2*Math.PI*runS/(durationS-rampS)*(t<durationS/2 ? 1 : -1);
  const s=Math.sin(angle),c=Math.cos(angle);
  const forward=site.along*s+site.skew*(1-c), side=site.across*(1-c);
  const dx=Math.cos(site.yaw), dz=Math.sin(site.yaw);
  p[0]=site.berth[0]+dx*forward-dz*side;
  p[1]=.065*Math.sin(t*Math.PI*.8);
  p[2]=site.berth[2]+dz*forward+dx*side;
  ride.yaw=site.yaw+Math.atan2(site.across*s,site.along*c+site.skew*s);
  ride.heading=ride.yaw+Math.PI/2;
}

export function advance(ride,dtS){
  ride.elapsedS=Math.min(ride.durationS,ride.elapsedS+dtS);
  if(ride.site.kind==="balloon")floatBalloon(ride);
  else sail(ride);
  return ride.elapsedS===ride.durationS;
}

export function passengerPose({site,position:[x,y,z],yaw,heading}){
  if(site.kind==="balloon")return [x,y,z,heading];
  return [x+5.7*Math.cos(yaw),y+1.06,z+5.7*Math.sin(yaw),heading];
}

export function camera(ride,portrait){
  const {position,site,heading,look,tilt,outside}=ride, [x,y,z]=position;
  const balloon=site.kind==="balloon";
  const yaw=heading+look+(outside && !balloon ? -1.04 : 0);
  const view={expoFocus:position,expoRide:ride,yaw};
  if(outside){
    const distance=(balloon ? 33*site.size : 18)*(portrait ? 1.35 : 1);
    const pitch=clamp((balloon ? -.36 : -.42)+tilt,-1.18,-.15);
    const range=distance*Math.cos(pitch);
    view.eye=[x-range*Math.sin(yaw),y+(balloon ? 11*site.size : 1.8)-distance*Math.sin(pitch),z+range*Math.cos(yaw)];
    view.pitch=pitch;
  }else{
    const [px,py,pz]=passengerPose(ride);
    // Lean towards the rim at altitude to keep the lake visible below the horizon.
    const lean=balloon ? .62*site.size*ride.lift : 0;
    view.eye=[px+lean*Math.sin(yaw),py+1.72,pz-lean*Math.cos(yaw)];
    view.pitch=clamp((balloon ? -.08-.38*ride.lift : -.09)+tilt,-1.2,1.05);
  }
  return view;
}

export function progress({site,elapsedS,durationS,position}){
  if(site.kind==="balloon"){
    const phase=elapsedS<climbS ? "正在升空" : elapsedS<climbS+cruiseS ? "空中观景" : "正在降落";
    return [phase,"离地 "+Math.round(position[1]-site.floor)+" 米"];
  }
  return [elapsedS<durationS/2 ? "内湾巡游" : "正在返航",Math.ceil(durationS-elapsedS)+" 秒后靠岸"];
}
