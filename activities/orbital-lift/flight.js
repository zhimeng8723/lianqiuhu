// Screen time, not an engineering ascent profile. Compress successive decades of altitude.
export const durationSec=80;
export const rendezvousSec=58;
export const contactSec=71;
export const lockedSec=75;
export const stationAltitudeM=35786000;
export const dockEndSec=10.6;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function ease(a,b,x) {
  const f=clamp((x-a)/(b-a));
  return f*f*(3-2*f);
}
// Continuous powered climb after release. The two terms control launch
// torque and its increasing contribution as more drives come online.
const drive=(1550-.5*16**2)/16**4;
const keys=[[18,1550],[20,2420],[22,3870],[25,10000],[30,31000],[34,80000],
  [40,250000],[45,1700000],[50,9000000],[55,30000000],[rendezvousSec,stationAltitudeM-520]];
const heights=keys.map(([,m])=>Math.log1p(m/20));
const slopes=keys.slice(1).map(([t],i)=>(heights[i+1]-heights[i])/(t-keys[i][0]));
const tangent=keys.map((_,i)=>{
  const a=slopes[i-1],b=slopes[i];
  return a && b ? 2*a*b/(a+b) : 0;
});
// Use local metres for final approach: a float32 Earth-centred coordinate would
// jump in four-metre increments here. The last two seconds end with zero speed.
const approach=[[rendezvousSec,520,-155],[61,157,-78],[63,60,-29],[65,19,-13],
  [67,4,-3.2],[69,.48,-.48],[contactSec,0,0]];
// Match the derivative of log1p(m/20) to the incoming local speed.
tangent[tangent.length-1]=-approach[0][2]/(keys.at(-1)[1]+20);
tangent[0]=(16+4*drive*16**3)/(1550+20);

// Differentiate the same Hermite polynomial as the height. This is a
// screen-time derivative, including time compression, not a crew g-load.
function hermite(sec,a,b,d0,d1,v0,v1){
  const dt=b-a,u=(sec-a)/dt;
  const p=dt*v0,q=3*(d1-d0)-2*p-dt*v1,r=2*(d0-d1)+p+dt*v1;
  return [d0+u*(p+u*(q+u*r)),(p+u*(2*q+3*u*r))/dt,(2*q+6*u*r)/(dt*dt)];
}
export function driveState(sec){
  if(sec<=2)return {heightM:0,speedMps:0,accelerationMps2:0};
  if(sec<18){
    const t=sec-2;
    return {heightM:.5*t*t+drive*t**4,speedMps:t+4*drive*t**3,accelerationMps2:1+12*drive*t*t};
  }
  if(sec<rendezvousSec){
    const i=keys.findIndex(([end])=>end>sec)-1;
    const [h,v,a]=hermite(sec,keys[i][0],keys[i+1][0],heights[i],heights[i+1],tangent[i],tangent[i+1]);
    const scale=20*Math.exp(h);
    return {heightM:scale-20,speedMps:scale*v,accelerationMps2:scale*(a+v*v)};
  }
  if(sec>=contactSec)return {heightM:stationAltitudeM,speedMps:0,accelerationMps2:0,gap:0};
  const i=approach.findIndex(([end])=>end>sec);
  const [a,d0,v0]=approach[i-1],[b,d1,v1]=approach[i];
  const [gap,v,accel]=hermite(sec,a,b,d0,d1,v0,v1);
  return {heightM:stationAltitudeM-gap,speedMps:-v,accelerationMps2:-accel,gap};
}
export function altitudeMeters(sec){return driveState(sec).heightM;}
export function journey(timeSec) {
  const {heightM,speedMps,accelerationMps2,gap}=driveState(timeSec);
  const altitudeKm=heightM*.001;
  const phase=timeSec<2?'舱门锁定':timeSec<7?'离开地面站':altitudeKm<1?'俯瞰发射场':
    altitudeKm<11?'穿越对流层':altitudeKm<50?'平流层':altitudeKm<85?'中间层':
    altitudeKm<100?'进入热层':altitudeKm<500?'越过卡门线':altitudeKm<2000?'近地空间':
    timeSec<rendezvousSec?'飞向同步轨道':timeSec<63?'空间站进近':timeSec<69?'对准接驳口':
    timeSec<72?'软捕获':timeSec<lockedSec?'机械锁紧':'对接完成';
  return {timeSec,altitudeKm,speedMps,accelerationMps2,phase,cloud:timeSec>=9?1:0,planet:ease(60,95,altitudeKm),
    stationDistanceM:gap??stationAltitudeM-heightM,
    capture:ease(69,72,timeSec),lock:ease(72,lockedSec,timeSec)};
}
