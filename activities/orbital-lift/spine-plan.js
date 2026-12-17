import {clamp} from './flight.js?v=drive-1';
import {drift,newDrift} from './station-physics.js';
import {hangarLift} from './hangar-port.js';

// Fixed, non-spinning hull. Coordinates are orbital metres, +Y up the tether.
// Each storey sits inside one of the eight collars in the exterior model.
const collars=[
  {y:hangarLift.y,name:'接驳环',code:'DOCK',tint:0xffb355,quick:true},
  {y:51,name:'货运中枢',code:'CARGO',tint:0xff9952,quick:true},
  {y:62,name:'物资仓',code:'STORES',closed:true},
  {y:94,name:'转轴机房',code:'DRIVE',tint:0x68e6ff,end:30,quick:true},
  {y:120,name:'环境控制舱',code:'ECLSS',closed:true},
  {y:151,name:'科研舱',code:'LAB',closed:true},
  {y:179,name:'光伏维护舱',code:'POWER',tint:0x7cd6ff,end:29},
  {y:192,name:'通信塔顶',code:'COMMS',closed:true}
];
export const levels=collars.filter(l=>!l.closed),sealed=collars.filter(l=>l.closed);
export const freightY=levels[1].y,railM=115,hubM=20,halfH=2.36;
export const tau=2*Math.PI,freightAngle=i=>(i+.5)*tau/8;
export const onRail=i=>i%24>=3 && i%24<=21;
export const gantryAt=i=>i%6===3;
export const tankAt=i=>!gantryAt(i) && i%3===0;
export const shafts=[
  {x:0,z:hubM,low:levels[0].y,high:levels.at(-1).y,name:'中央竖井'},
  ...[-1,1].map(s=>({x:s*12.5,z:0,low:0,high:hangarLift.y,name:(s<0?'西':'东')+'接驳塔'}))
];
// Quick travel serves the three main stops. The service deck and side
// passages remain accessible through the shaft and corridors.
const quickStops=levels.filter(l=>l.quick);
export const driveStop=quickStops.findIndex(l=>l.code==='DRIVE');
export const dockStop=quickStops.findIndex(l=>l.code==='DOCK');
// The pressure lock is in its own east vestibule, clear of the lift shaft.
export const lockX=10.55,lockY=quickStops[driveStop].y,landingX=lockX+3.25;
export const atReturnLock=f=>!!f && Math.abs(f.y-lockY)<=halfH-1.02 && f.x>=lockX && f.x<=lockX+5.8 && Math.abs(f.z)<1.96;
const serial=i=>String(i+1).padStart(2,'0');
export const destinations=quickStops.map(({name,y,code})=>{
  if(code==='DOCK')return {name,y,x:0,z:0,yaw:0};
  if(code==='DRIVE')return {name,y,x:landingX,z:0,yaw:-Math.PI/2};
  return {name,y,x:3.8,z:hubM,yaw:-Math.PI/2};
});
export const hallDepthM=6.5;
const passageHalfM=2.1;
// A standoff rail keeps the visitor clear of the moving gate leaves.
export const departureStopM=5.4;
export function atDepartureGate(f){
  return !!f && Math.abs(f.y-hangarLift.y)<=halfH-1.02 &&
    Math.abs(f.x-hangarLift.x)<=passageHalfM && f.z>=hangarLift.z && f.z<hangarLift.z+departureStopM+2.5;
}

// Each polygon is described in its own tangent/radial frame. A branch starts
// exactly on a chord of its parent ring. The renderer uses these same joints.
export const cells=[];
function cell(level,a,lo,hi,half,name,options={}){
  const c={level,a,lo,hi,half,name,sn:Math.sin(a),cs:Math.cos(a),...options};
  cells.push(c);
  return c;
}
export function pointAt(c,u,r){
  return [u*c.cs+r*c.sn,r*c.cs-u*c.sn];
}
export const halfAt=(c,r)=>c.slope?c.slope*r:c.half;
function ring(level,r,half,n,name,build,section=()=>true){
  for(let i=0;i<n;i++){
    if(!section(i))continue;
    const a=i*tau/n;
    const c=cell(level,a,r-half,r+half,0,name+' '+serial(i),{
      slope:Math.tan(Math.PI/n),index:i,left:!section((i+n-1)%n),right:!section((i+1)%n)
    });
    build(c,i);
  }
}
function branch(c,hi,half,name,kind){
  c.out=half;c.destination=name;
  return cell(c.level,c.a,c.hi,hi,half,name,{kind,index:c.index});
}
for(const l of levels){
  // The roof seal and transfer tube are on the tether axis. Both exits of
  // the arrivals hall meet the ring on a chord, clear of the guide cables.
  if(l.code==='DOCK')cell(l,Math.PI,-hallDepthM,hallDepthM,4.5,'S1 电梯到达厅',
    {kind:'arrival',in:passageHalfM,out:passageHalfM});
  ring(l,hubM,2.7,l.code==='CARGO'?16:24,l.end?l.name+'环廊':l.name,(c,i)=>{
    if(i===0)c.shaft=shafts[0];
    if(l.code==='DOCK' && (i===0 || i===12)){
      c.in=passageHalfM;c.inName='S1 电梯到达厅';
      cell(l,c.a,hallDepthM,c.lo,passageHalfM,i?'出发连廊':'中央竖井连廊',{kind:'link',index:i});
      if(i)branch(c,-hangarLift.z,passageHalfM,'01 出发厅','departure');
    }else if(l.code==='DOCK' && (i===6 || i===18)){
      c.in=1.95;c.inName=shafts[i===6?2:1].name;
      cell(l,c.a,10.55,c.lo,1.95,shafts[i===6?2:1].name,{
        shaft:shafts[i===6?2:1],kind:'tower',index:i});
    }else if(l.code==='CARGO' && i%2){
      branch(c,36,2.55,'货运接廊 '+serial((i-1)/2),'link');
    }else if(l.code==='POWER' && (i===6 || i===18)){
      branch(c,346,2.82,(i===6?'东':'西')+'翼检修廊','solar');
    }else if(l.code==='DRIVE' && i===6){
      c.in=1.95;c.inName='轴心舱气闸';
      cell(l,c.a,lockX,c.lo,c.in,'转轴机房 · 气闸廊',{kind:'lock',index:i});
      branch(c,l.end,2.52,l.name+' '+serial(i),l.code);
    }else if(l.end){
      branch(c,l.end,2.52,l.name+' '+serial(i),l.code);
    }
  });
}
const cargo=levels[1];
ring(cargo,39,3,32,'货运分拣环',(c,i)=>{
  if(i%4===2){
    c.in=2.55;c.inName='返回中枢';
    branch(c,112,2.84,'货运栈桥 '+serial((i-2)/4),'link');
  }else branch(c,46.5,2.72,'集装仓 '+serial(i),'STORES');
});
ring(cargo,railM,3,48,'货运外廊',(c,i)=>{
  if(gantryAt(i)){
    c.in=2.84;c.inName='返回分拣环';
    branch(c,125,6.3,'装卸港 '+serial((i-3)/6),'port');
  }else if(tankAt(i)){
    c.out=6;c.destination='储罐舱 '+serial(i);
    cell(cargo,c.a,118,126.5,6,'储罐舱 '+serial(i),{kind:'tank',index:i});
  }else branch(c,121.2,5.65,'货箱舱 '+serial(i),'STORES');
},onRail);

// A small spatial index keeps even the long solar wings inexpensive to fly.
const buckets=new Map();
function key(x,y,z){return (y*128+Math.floor(x/12))*128+Math.floor(z/12);}
for(const c of cells){
  const corners=[c.lo,c.hi].flatMap(r=>[-1,1].map(s=>pointAt(c,s*halfAt(c,r),r)));
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1]);
  for(let x=Math.min(...xs)-1;x<Math.max(...xs)+13;x+=12){
    for(let z=Math.min(...zs)-1;z<Math.max(...zs)+13;z+=12){
      const k=key(x,c.level.y,z);
      if(!buckets.has(k))buckets.set(k,[]);
      buckets.get(k).push(c);
    }
  }
}
export function cellAt(x,y,z){
  const list=buckets.get(key(x,y,z));
  if(!list)return;
  for(const c of list){
    const r=x*c.sn+z*c.cs;
    if(r>=c.lo-1e-6 && r<=c.hi+1e-6 && Math.abs(x*c.cs-z*c.sn)<=halfAt(c,r)+1e-6)return c;
  }
}
export function shaftAt({x,y,z}){
  return shafts.find(s=>Math.abs(x-s.x)<=1.42 && Math.abs(z-s.z)<=1.42 && y>=s.low && y<=s.high);
}
export function levelAt(y){return levels.find(l=>Math.abs(l.y-y)<=halfH-1.02);}
function clear(x,y,z){
  const l=levelAt(y);
  if(!l)return y>=.55 && !!shaftAt({x,y,z});
  const c=cellAt(x,l.y,z);
  if(!c)return false;
  if(c.kind==='departure' && z<hangarLift.z+departureStopM)return false;
  if(c.kind==='tank' && Math.hypot(Math.abs(x*c.cs-z*c.sn)-3.18,x*c.sn+z*c.cs-123.6)<2.2)return false;
  for(const dx of [-.58,.58])for(const dz of [-.58,.58]){
    if(!cellAt(x+dx,l.y,z+dz))return false;
  }
  return true;
}

// Keep the swept collision test independent of the suit controller.
export function sweepSpine(f,dx,dy,dz){
  const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz))/.2);
  for(let i=0;i<n;i++){
    const x=f.x+dx/n,y=f.y+dy/n,z=f.z+dz/n;
    if(dx && clear(x,f.y,f.z))f.x=x;
    else if(dx)f.vx=f.ax=0;
    if(dz && clear(f.x,f.y,z))f.z=z;
    else if(dz)f.vz=f.az=0;
    if(dy && clear(f.x,y,f.z))f.y=y;
    else if(dy)f.vy=f.ay=0;
  }
}

function advanceSpine(f,dt){
  sweepSpine(f,f.vx*dt,f.vy*dt,f.vz*dt);
}

export function flySpine(f,dx,dz,lift,dt,fast){
  drift(f,dx,lift,dz,dt,fast,advanceSpine);
}

export function enterSpine(p,index){
  const d=destinations[index];
  if(!d || p.exterior || p.jump || p.wheel?.direction || p.wheel?.jump)return;
  const {yaw,pitch}=p.spine?.returnLook??p;
  p.spine={...newDrift(),x:d.x,y:d.y,z:d.z,returnLook:{yaw,pitch},fromLift:!!p.spine?.fromLift};
  p.yaw=d.yaw;p.pitch=0;
}
export function exitSpine(p){
  if(!p.spine)return;
  Object.assign(p,p.spine.returnLook);
  p.spine=null;
}
export function spinePose(p){
  const {x,y,z}=p.spine,eye=[x,y,z];
  return {eye,focus:[x,y,z-1],azimuth:0,elevation:0,distance:1,x:.5,y:.5,bank:0,
    tanHalfFov:Math.tan(Math.PI/5.5),room:{spine:p.spine,eye,yaw:p.yaw,pitch:clamp(p.pitch,-1.5,1.5)}};
}
